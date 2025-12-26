const API_URL = "http://localhost:5000/api"; // Change if your port is different

// Fixed typo: was "amdinToken"
const token = localStorage.getItem("adminToken") || localStorage.getItem("token");

const headers = {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json"
};

async function fetchStats() {
    try {
        // Total Books
        const booksRes = await fetch(`${API_URL}/books`);
        const booksData = await booksRes.json();
        document.getElementById("totalBooks").innerText = booksData.results || 0;

        // Total Members
        const membersRes = await fetch(`${API_URL}/members`, { headers });
        if (membersRes.ok) {
            const membersData = await membersRes.json();
            document.getElementById("totalMembers").innerText = membersData.results || 0;
        }

        // Currently Borrowed
        const borrowedRes = await fetch(`${API_URL}/borrowed`, { headers });
        if (borrowedRes.ok) {
            const borrowedData = await borrowedRes.json();
            document.getElementById("borrowedCount").innerText = borrowedData.results || 0;
        }

        // Reservations
        const resvRes = await fetch(`${API_URL}/reserved`, { headers });
        if (resvRes.ok) {
            const resvData = await resvRes.json();
            document.getElementById("reservationCount").innerText = resvData.results || resvData.data.length || 0;
        }

        // Load the three sections
        await loadRecentBorrows();
        await loadOverdueBooks();
        await loadPopularBooks();

    } catch (err) {
        console.error("Dashboard fetch error:", err);
    }
}

// 1. Recent Borrows
async function loadRecentBorrows() {
    const container = document.getElementById("recentBorrows");
    try {
        const res = await fetch(`${API_URL}/borrowed`, { headers });
        if (!res.ok) throw new Error("Failed to fetch borrowed books");
        const { data } = await res.json();

        if (!data || data.length === 0) {
            container.innerHTML = "<p>No recent borrows</p>";
            return;
        }

        const recent = data.slice(0, 7);

        container.innerHTML = recent.map(b => `
            <div class="list-item">
                <div>
                    <div class="title">${b.BookName || 'Unknown Book'}</div>
                    <div class="info">${b.MemberName || 'Unknown Member'} • ${new Date(b.BorrowDate).toLocaleDateString()}</div>
                </div>
            </div>
        `).join("");

    } catch (err) {
        console.error("Recent borrows error:", err);
        container.innerHTML = "<p>Failed to load</p>";
    }
}

// 2. Overdue Books - Fixed negative days & returned books
async function loadOverdueBooks() {
    const container = document.getElementById("overdueBooks");
    try {
        const res = await fetch(`${API_URL}/borrowed`, { headers });
        if (!res.ok) throw new Error();
        const { data } = await res.json();
        const now = Date.now();

        const overdue = data.filter(b => {
            if (b.ReturnDate) return false; // already returned
            const borrowDate = new Date(b.BorrowDate).getTime();
            const daysBorrowed = Math.floor((now - borrowDate) / (1000 * 60 * 60 * 24));
            return daysBorrowed > 14;
        });

        if (overdue.length === 0) {
            container.innerHTML = "<p>All books returned on time!</p>";
            return;
        }

        container.innerHTML = overdue.map(b => {
            const borrowDate = new Date(b.BorrowDate).getTime();
            const daysBorrowed = Math.floor((now - borrowDate) / (1000 * 60 * 60 * 24));
            const daysOver = daysBorrowed - 14;
            const fine = daysOver * 5;

            return `
                <div class="list-item overdue">
                    <div>
                        <div class="title">${b.BookName}</div>
                        <div class="info">${b.MemberName} • ${daysOver} day${daysOver > 1 ? 's' : ''} overdue</div>
                    </div>
                    <strong style="color:#ef4444">₹${fine}</strong>
                </div>
            `;
        }).join("");

    } catch (err) {
        console.error("Overdue error:", err);
        container.innerHTML = "<p>Failed to load</p>";
    }
}

// 3. Most Popular Books
async function loadPopularBooks() {
    const container = document.getElementById("popularBooks");
    try {
        const booksRes = await fetch(`${API_URL}/books`);
        const booksData = await booksRes.json();
        const books = booksData.data || [];

        const sorted = books
            .sort((a, b) => (b.BorrowCount || 0) - (a.BorrowCount || 0))
            .slice(0, 5);

        if (sorted.length === 0) {
            container.innerHTML = "<p>No borrow data yet</p>";
            return;
        }

        container.innerHTML = sorted.map((book, i) => `
            <div class="list-item">
                <div style="display:flex; align-items:center; gap:12px">
                    <span class="popular-rank">#${i + 1}</span>
                    <div>
                        <div class="title">${book.BookName}</div>
                        <div class="info">${book.AuthorName}</div>
                    </div>
                </div>
                <strong>${book.BorrowCount || 0} borrow${book.BorrowCount !== 1 ? 's' : ''}</strong>
            </div>
        `).join("");

    } catch (err) {
        console.error("Popular books error:", err);
        container.innerHTML = "<p>Failed to load</p>";
    }
}

// Logout
function logout() {
    localStorage.clear();
    window.location.href = "../Admin-Login-Page/admin-login.html";
}

// Initial load
fetchStats();

// Auto-refresh every 30 seconds
setInterval(fetchStats, 3000);