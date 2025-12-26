const { getPool, sql } = require('../config/db');

class ReservedModel {

    // Get all reservations
    static async getAll() {
        const pool = await getPool();
        const result = await pool.request().query(`
            SELECT 
                r.MemberID,
                m.MemberName,
                r.BookID,
                b.BookName,
                r.ReservedDate
            FROM Reserved r
            JOIN Members m ON r.MemberID = m.MemberID
            JOIN Books b ON r.BookID = b.BookID
        `);
        return result.recordset;
    }

    // Get a specific reservation by MemberID + BookID
    static async getOne(memberId, bookId) {
        const pool = await getPool();
        const result = await pool.request()
            .input('MemberID', sql.Int, memberId)
            .input('BookID', sql.Int, bookId)
            .query(`
                SELECT 
                    r.MemberID,
                    m.MemberName,
                    r.BookID,
                    b.BookName,
                    r.ReservedDate
                FROM Reserved r
                JOIN Members m ON r.MemberID = m.MemberID
                JOIN Books b ON r.BookID = b.BookID
                WHERE r.MemberID = @MemberID AND r.BookID = @BookID
            `);

        return result.recordset[0];
    }

    // Reserve a book
    static async reserve(memberId, bookId) {
        const pool = await getPool();
        const result = await pool.request()
            .input('MemberID', sql.Int, memberId)
            .input('BookID', sql.Int, bookId)
            .query(`
                INSERT INTO Reserved (MemberID, BookID)
                VALUES (@MemberID, @BookID);

                SELECT 
                    r.MemberID,
                    m.MemberName,
                    r.BookID,
                    b.BookName,
                    r.ReservedDate
                FROM Reserved r
                JOIN Members m ON r.MemberID = m.MemberID
                JOIN Books b ON r.BookID = b.BookID
                WHERE r.MemberID = @MemberID AND r.BookID = @BookID;
            `);

        return result.recordset[0];
    }

    // Cancel a reservation
    static async cancel(memberId, bookId) {
        const pool = await getPool();
        const result = await pool.request()
            .input('MemberID', sql.Int, memberId)
            .input('BookID', sql.Int, bookId)
            .query(`
                DELETE FROM Reserved
                WHERE MemberID = @MemberID AND BookID = @BookID
            `);

        return result.rowsAffected[0]; // 1 if canceled, 0 if not found
    }

    // Delete reservation (admin use)
    static async delete(memberId, bookId) {
        return await this.cancel(memberId, bookId);
    }
}

module.exports = ReservedModel;
