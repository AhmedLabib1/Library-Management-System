const API_URL = "http://localhost:5000/api";

async function handleLogin() {
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
        alert("Please enter both email and password");
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.message || "Invalid email or password");
            return;
        }

        if (data.data.isAdmin !== 1 && data.data.isAdmin !== true) {
            alert("Access denied. Admin only.");
            return;
        }

        // SAVE AUTH DATA
        localStorage.setItem("adminToken", data.token);
        localStorage.setItem("isAdmin", "true");
        localStorage.setItem("adminData", data.data);

        alert(`Welcome ${data.data.name}!`);
        window.location.href = "../Admin-Dashboard-Page/admin-dashboard.html";

    } catch (err) {
        console.error("Login error:", err);
        alert("Connection error. Is the backend running?");
    }
}

// Login on Enter
document.addEventListener("keypress", e => {
    if (e.key === "Enter") handleLogin();
});

// DO NOT auto redirect (this caused the loop)
