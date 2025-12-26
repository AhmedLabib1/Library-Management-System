const API_URL = "http://localhost:5000/api";
const token = localStorage.getItem("adminToken") || localStorage.getItem("token");
const headers = { "Authorization": `Bearer ${token}` };

let borrowed = [];
let reserved = [];

// Load data on start
window.onload = () => loadAllData();

// Fetch both borrowed and reserved
async function loadAllData() {
    try {
        const [borrowedRes, reservedRes] = await Promise.all([
            fetch(`${API_URL}/borrowed`, { headers }),
            fetch(`${API_URL}/reserved`, { headers })
        ]);

        if (borrowedRes.ok) {
            const data = await borrowedRes.json();
            borrowed = data.data || [];
        }

        if (reservedRes.ok) {
            const data = await reservedRes.json();
            reserved = data.data || [];
        }

        renderBorrowed();
        renderReserved();
    } catch (err) {
        alert("Failed to load data. Are you logged in as admin?");
    }
}

// Tab switching
function showTab(tab) {
    document.querySelectorAll(".tab-content").forEach(t => t.style.display = "none");
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));

    if (tab === "borrowed") {
        document.getElementById("borrowedTab").style.display = "block";
        document.querySelector(".tab-btn").classList.add("active");
    } else {
        document.getElementById("reservedTab").style.display = "block";
        document.querySelectorAll(".tab-btn")[1].classList.add("active");
    }

    applySearch();
}

// Search filter
function applySearch() {
    const search = document.getElementById("searchInput").value.toLowerCase();
    renderBorrowed(search);
    renderReserved(search);
}

// Render Borrowed Books
function renderBorrowed(filter = "") {
    const tbody = document.getElementById("borrowedBody");
    let filtered = borrowed.filter(item =>
        item.MemberName.toLowerCase().includes(filter) ||
        item.BookName.toLowerCase().includes(filter)
    );

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#6b7280;">No active borrows</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(item => {
        const borrowDate = new Date(item.BorrowDate);
        const dueDate = new Date(item.ReturnDate);
        const now = new Date();
        const daysLeft = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));

        let statusClass = "status-on-time";
        let statusText = "On Time";

        if (daysLeft < 0) {
            statusClass = "status-overdue";
            statusText = `${Math.abs(daysLeft)} days overdue`;
        } else if (daysLeft <= 1) {
            statusClass = "status-due-soon";
            statusText = "Due soon";
        }

        return `
            <tr>
                <td><strong>${item.MemberName}</strong></td>
                <td>${item.BookName}</td>
                <td>${borrowDate.toLocaleDateString()}</td>
                <td>${dueDate.toLocaleDateString()}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>
                    <button class="action-btn btn-return" onclick="forceReturn(${item.MemberID}, ${item.BookID})">
                        Force Return
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

// Render Reservations
function renderReserved(filter = "") {
    const tbody = document.getElementById("reservedBody");
    let filtered = reserved.filter(item =>
        item.MemberName.toLowerCase().includes(filter) ||
        item.BookName.toLowerCase().includes(filter)
    );

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:#6b7280;">No reservations</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(item => {
        const reservedDate = new Date(item.ReservedDate).toLocaleDateString();
        return `
            <tr>
                <td><strong>${item.MemberName}</strong></td>
                <td>${item.BookName}</td>
                <td>${reservedDate}</td>
                <td>
                    <button class="action-btn btn-cancel" onclick="cancelReservation(${item.MemberID}, ${item.BookID})">
                        Cancel
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

// Force return a book (admin override)
async function forceReturn(memberId, bookId) {
    if (!confirm("Force return this book? BorrowCount will decrease.")) return;

    try {
        const res = await fetch(`${API_URL}/borrowed/${memberId}/${bookId}`, {
            method: "DELETE",
            headers
        });

        if (res.ok) {
            alert("Book returned successfully");
            loadAllData();
        } else {
            alert("Failed to return book");
        }
    } catch (err) {
        alert("Error occurred");
    }
}

// Cancel reservation (admin)
async function cancelReservation(memberId, bookId) {
    if (!confirm("Cancel this reservation?")) return;

    try {
        const res = await fetch(`${API_URL}/reserved/${memberId}/${bookId}`, {
            method: "DELETE",
            headers
        });

        if (res.ok) {
            alert("Reservation canceled");
            loadAllData();
        } else {
            alert("Failed to cancel");
        }
    } catch (err) {
        alert("Error occurred");
    }
}

// Logout
function handleLogout() {
    localStorage.clear();
    window.location.href = "../Admin-Login-Page/admin-login.html";
}