const API_URL = "http://localhost:5000/api";
const token = localStorage.getItem("adminToken") || localStorage.getItem("token");

const headers = {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json"
};

let allBooks = [];
let currentEditID = null;

// Load everything
window.onload = () => loadBooks();

// Load books + extract authors
async function loadBooks() {
    try {
        const res = await fetch(`${API_URL}/books`);
        if (!res.ok) throw new Error("Failed to load books");

        const { data } = await res.json();
        allBooks = data || [];

        // Extract unique authors
        const authors = [...new Set(allBooks.map(b => b.AuthorName).filter(Boolean))].sort();
        const authorSelect = document.getElementById("filterAuthor");
        authorSelect.innerHTML = `<option value="">All Authors</option>`;
        authors.forEach(a => {
            authorSelect.innerHTML += `<option value="${a}">${a}</option>`;
        });

        applyFilters();
    } catch (err) {
        document.getElementById("booksTableBody").innerHTML = `
            <tr><td colspan="6" style="text-align:center; color:#ef4444;">Failed to load books</td></tr>
        `;
    }
}

// Filter logic
function applyFilters() {
    const search = document.getElementById("searchInput").value.toLowerCase();
    const author = document.getElementById("filterAuthor").value;
    const copiesFilter = document.getElementById("filterCopies").value;

    let filtered = allBooks.filter(book => {
        const matchesSearch = book.BookName.toLowerCase().includes(search) ||
                             book.AuthorName.toLowerCase().includes(search);
        const matchesAuthor = !author || book.AuthorName === author;
        const matchesCopies = !copiesFilter || book.NumberOfCopies >= parseInt(copiesFilter);

        return matchesSearch && matchesAuthor && matchesCopies;
    });

    renderBooks(filtered);
}

// Render table
function renderBooks(books) {
    const tbody = document.getElementById("booksTableBody");
    if (books.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#6b7280;">No books found</td></tr>`;
        return;
    }

    tbody.innerHTML = books.map(book => `
        <tr>
            <td class="book-title">${book.BookName}</td>
            <td>${book.AuthorName}</td>
            <td><span class="category-badge">${book.Category || "General"}</span></td>
            <td>${book.NumberOfCopies}</td>
            <td>${book.BorrowCount || 0}</td>
            <td class="action-btns">
                <button class="btn-edit" onclick="editBook(${book.BookID})">
                    <i class="fas fa-edit"></i> Edit
                </button>
                <button class="btn-delete" onclick="deleteBook(${book.BookID})">
                    <i class="fas fa-trash"></i> Delete
                </button>
            </td>
        </tr>
    `).join("");
}

// Modal
function openModal() {
    currentEditID = null;
    document.getElementById("modalTitle").textContent = "Add New Book";
    document.getElementById("bookTitle").value = "";
    document.getElementById("bookAuthor").value = "";
    document.getElementById("bookCategory").value = "";
    document.getElementById("bookCopies").value = "";

    document.getElementById("saveBtn").onclick = saveBook;
    document.getElementById("bookModal").classList.add("show");
}

function closeModal() {
    document.getElementById("bookModal").classList.remove("show");
}

// Save (Add)
async function saveBook() {
    const title = document.getElementById("bookTitle").value.trim();
    const author = document.getElementById("bookAuthor").value.trim();
    const category = document.getElementById("bookCategory").value.trim() || "General";
    const copies = document.getElementById("bookCopies").value || 1;

    if (!title || !author) {
        alert("Book Title and Author Name are required!");
        return;
    }

    try {
        await fetch(`${API_URL}/books`, {
            method: "POST",
            headers,
            body: JSON.stringify({
                bookName: title,
                authorName: author,
                category,
                numberOfCopies: parseInt(copies)
            })
        });

        closeModal();
        loadBooks();
    } catch (err) {
        alert("Failed to add book");
    }
}

// Edit
function editBook(id) {
    const book = allBooks.find(b => b.BookID === id);
    if (!book) return;

    currentEditID = id;
    document.getElementById("modalTitle").textContent = "Edit Book";
    document.getElementById("bookTitle").value = book.BookName;
    document.getElementById("bookAuthor").value = book.AuthorName;
    document.getElementById("bookCategory").value = book.Category === "General" ? "" : book.Category;
    document.getElementById("bookCopies").value = book.NumberOfCopies;

    document.getElementById("saveBtn").onclick = updateBook;
    document.getElementById("bookModal").classList.add("show");
}

// Update
async function updateBook() {
    const title = document.getElementById("bookTitle").value.trim();
    const author = document.getElementById("bookAuthor").value.trim();
    const category = document.getElementById("bookCategory").value.trim() || "General";
    const copies = document.getElementById("bookCopies").value || 1;

    if (!title || !author) {
        alert("Book Title and Author Name are required!");
        return;
    }

    try {
        await fetch(`${API_URL}/books/${currentEditID}`, {
            method: "PUT",
            headers,
            body: JSON.stringify({
                bookName: title,
                authorName: author,
                category,
                numberOfCopies: parseInt(copies)
            })
        });

        closeModal();
        loadBooks();
    } catch (err) {
        alert("Failed to update book");
    }
}

// Delete
async function deleteBook(id) {
    if (!confirm("Delete this book permanently?")) return;

    try {
        await fetch(`${API_URL}/books/${id}`, { method: "DELETE", headers });
        loadBooks();
    } catch (err) {
        alert("Failed to delete book");
    }
}

// Logout
function handleLogout() {
    localStorage.clear();
    window.location.href = "../Admin-Login-Page/admin-login.html";
}