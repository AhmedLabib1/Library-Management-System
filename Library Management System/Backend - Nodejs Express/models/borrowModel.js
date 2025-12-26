const { getPool, sql } = require('../config/db');

class LibraryModel {

    // ------------------------------
    // COMMON (Member + Admin)
    // ------------------------------

    // Get all borrowed books for a specific member
    static async getByMember(memberId) {
        const pool = await getPool();
        const result = await pool.request()
            .input('MemberID', sql.Int, memberId)
            .query(`
                SELECT 
                    b.MemberID,
                    m.MemberName,
                    b.BookID,
                    k.BookName,
                    b.BorrowDate,
                    b.ReturnDate
                FROM Borrowed b
                JOIN Members m ON b.MemberID = m.MemberID
                JOIN Books k ON b.BookID = k.BookID
                WHERE b.MemberID = @MemberID
            `);
        return result.recordset;
    }

    // ------------------------------
    // MEMBER ACTIONS
    // ------------------------------

    // Borrow a book for the logged-in member
    static async borrow(memberId, bookId) {
        const pool = await getPool();
        const transaction = pool.transaction();

        try {
            await transaction.begin();
            const request = transaction.request()
                .input('MemberID', sql.Int, memberId)
                .input('BookID', sql.Int, bookId);

            // Check availability
            const availableCheck = await request.query(`
                SELECT NumberOfCopies, BorrowCount
                FROM Books
                WHERE BookID = @BookID
            `);

            if (availableCheck.recordset.length === 0) {
                throw new Error('Book not found');
            }

            const { NumberOfCopies, BorrowCount } = availableCheck.recordset[0];
            if (BorrowCount >= NumberOfCopies) {
                throw new Error('No copies available to borrow');
            }

            // Insert borrow record
            await request.query(`
                INSERT INTO Borrowed (MemberID, BookID)
                VALUES (@MemberID, @BookID)
            `);

            // Update BorrowCount
            await request.query(`
                UPDATE Books
                SET BorrowCount = BorrowCount + 1
                WHERE BookID = @BookID
            `);

            // Get the inserted borrow record
            const result = await request.query(`
                SELECT 
                    b.MemberID,
                    m.MemberName,
                    b.BookID,
                    k.BookName,
                    b.BorrowDate,
                    b.ReturnDate
                FROM Borrowed b
                JOIN Members m ON b.MemberID = m.MemberID
                JOIN Books k ON b.BookID = k.BookID
                WHERE b.MemberID = @MemberID AND b.BookID = @BookID
            `);

            await transaction.commit();
            return result.recordset[0];

        } catch (err) {
            await transaction.rollback();
            throw err;
        }
    }

    // Return a book for the logged-in member
    static async returnBook(memberId, bookId) {
        const pool = await getPool();
        const transaction = pool.transaction();

        try {
            await transaction.begin();
            const request = transaction.request()
                .input('MemberID', sql.Int, memberId)
                .input('BookID', sql.Int, bookId);

            // Delete borrow record
            const deleteResult = await request.query(`
                DELETE FROM Borrowed
                WHERE MemberID = @MemberID AND BookID = @BookID
            `);

            // Decrease BorrowCount
            await request.query(`
                UPDATE Books
                SET BorrowCount = BorrowCount - 1
                WHERE BookID = @BookID
            `);

            await transaction.commit();
            return deleteResult.rowsAffected[0]; // 1 if success

        } catch (err) {
            await transaction.rollback();
            throw err;
        }
    }

    // ------------------------------
    // ADMIN ACTIONS
    // ------------------------------

    // Get all borrowed books
    static async getAll() {
        const pool = await getPool();
        const result = await pool.request().query(`
            SELECT 
                b.MemberID,
                m.MemberName,
                b.BookID,
                k.BookName,
                b.BorrowDate,
                b.ReturnDate
            FROM Borrowed b
            JOIN Members m ON b.MemberID = m.MemberID
            JOIN Books k ON b.BookID = k.BookID
        `);
        return result.recordset;
    }

    // Get a specific borrowed record
    static async getOne(memberId, bookId) {
        const pool = await getPool();
        const result = await pool.request()
            .input('MemberID', sql.Int, memberId)
            .input('BookID', sql.Int, bookId)
            .query(`
                SELECT 
                    b.MemberID,
                    m.MemberName,
                    b.BookID,
                    k.BookName,
                    b.BorrowDate,
                    b.ReturnDate
                FROM Borrowed b
                JOIN Members m ON b.MemberID = m.MemberID
                JOIN Books k ON b.BookID = k.BookID
                WHERE b.MemberID = @MemberID AND b.BookID = @BookID
            `);
        return result.recordset[0];
    }

    // Delete a specific borrowed record (Admin only)
    static async deleteOne(memberId, bookId) {
        const pool = await getPool();
        const result = await pool.request()
            .input('MemberID', sql.Int, memberId)
            .input('BookID', sql.Int, bookId)
            .query(`
                DELETE FROM Borrowed
                WHERE MemberID = @MemberID AND BookID = @BookID
            `);
        return result.rowsAffected[0]; // 1 if deleted, 0 if not found
    }

}

module.exports = LibraryModel;
