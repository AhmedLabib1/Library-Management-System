// models/bookModel.js
const { getPool, sql } = require('../config/db');

class BookModel {

    // Get all books
    static async getAll() {
        const pool = await getPool();
        const result = await pool.request()
            .query(`
                SELECT BookID, BookName, BorrowCount, AuthorName, NumberOfCopies, Category
                FROM Books
            `);

        return result.recordset;
    }

    // Get a book by ID
    static async getById(bookId) {
        const pool = await getPool();
        const result = await pool.request()
            .input('BookID', sql.Int, bookId)
            .query(`
                SELECT BookID, BookName, BorrowCount, AuthorName, NumberOfCopies, Category
                FROM Books
                WHERE BookID = @BookID
            `);

        return result.recordset[0];
    }

    // Create a new book
    static async create({ bookName, authorName, numberOfCopies = 1, category = 'General' }) {
        const pool = await getPool();
        const result = await pool.request()
            .input('BookName', sql.VarChar(200), bookName)
            .input('AuthorName', sql.VarChar(200), authorName)
            .input('NumberOfCopies', sql.Int, numberOfCopies)
            .input('Category', sql.VarChar(100), category)
            .query(`
                INSERT INTO Books (BookName, AuthorName, NumberOfCopies, Category)
                OUTPUT INSERTED.*
                VALUES (@BookName, @AuthorName, @NumberOfCopies, @Category)
            `);

        return result.recordset[0];
    }

    static async update(bookId, { bookName, authorName, numberOfCopies, category }) {
        const pool = await getPool();
        const result = await pool.request()
            .input('BookID', sql.Int, bookId)
            .input('BookName', sql.VarChar(200), bookName)
            .input('AuthorName', sql.VarChar(200), authorName)
            .input('NumberOfCopies', sql.Int, numberOfCopies ?? null)
            .input('Category', sql.VarChar(100), category ?? null)
            .query(`
                UPDATE Books
                SET 
                    BookName = COALESCE(@BookName, BookName),
                    AuthorName = COALESCE(@AuthorName, AuthorName),
                    NumberOfCopies = COALESCE(@NumberOfCopies, NumberOfCopies),
                    Category = COALESCE(@Category, Category)
                OUTPUT INSERTED.*
                WHERE BookID = @BookID
            `);

        return result.recordset[0];
    }

    // Delete a book
    static async delete(bookId) {
        const pool = await getPool();
        const result = await pool.request()
            .input('BookID', sql.Int, bookId)
            .query(`
                DELETE FROM Books
                OUTPUT DELETED.*
                WHERE BookID = @BookID
            `);

        return result.recordset[0];
    }

    // Increment borrow count
    static async incrementBorrowCount(bookId) {
        const pool = await getPool();
        const result = await pool.request()
            .input('BookID', sql.Int, bookId)
            .query(`
                UPDATE Books
                SET BorrowCount = BorrowCount + 1
                OUTPUT INSERTED.*
                WHERE BookID = @BookID
            `);

        return result.recordset[0];
    }
}

module.exports = BookModel;
