const { getPool, sql } = require('../config/db');

class MemberModel {
    static async getAll() {
        const pool = await getPool();
        const result = await pool.request().query('SELECT * FROM Members');
        return result.recordset;
    }

    static async getById(memberId) {
        const pool = await getPool();
        const result = await pool.request()
            .input('MemberID', sql.Int, memberId)
            .query('SELECT * FROM Members WHERE MemberID = @MemberID');
        return result.recordset[0];
    }

    static async create({ name, email, phone, password, isAdmin = 0 }) {
        const pool = await getPool();
        const result = await pool.request()
            .input('MemberName', sql.VarChar(100), name)
            .input('Email', sql.VarChar(255), email)
            .input('Phone', sql.VarChar(20), phone)
            .input('Password', sql.VarChar(100), password)
            .input('IsAdmin', sql.Bit, isAdmin)
            .query(`
                INSERT INTO Members (MemberName, Email, Phone, Password, IsAdmin)
                VALUES (@MemberName, @Email, @Phone, @Password, @IsAdmin);
                SELECT * FROM Members WHERE MemberID = SCOPE_IDENTITY();
            `);
        return result.recordset[0];
    }

    static async update(memberId, { name, password, isAdmin, totalFine }) {
        const pool = await getPool();
        const result = await pool.request()
            .input('MemberID', sql.Int, memberId)
            .input('MemberName', sql.VarChar(100), name)
            .input('Password', sql.VarChar(100), password)
            .input('IsAdmin', sql.Bit, isAdmin)
            .input('TotalFine', sql.Decimal(10, 2), totalFine)
            .query(`
                UPDATE Members
                SET MemberName = @MemberName,
                    Password = @Password,
                    IsAdmin = @IsAdmin,
                    TotalFine = @TotalFine
                WHERE MemberID = @MemberID;
                SELECT * FROM Members WHERE MemberID = @MemberID;
            `);
        return result.recordset[0];
    }

    static async delete(memberId) {
        const pool = await getPool();
        const result = await pool.request()
            .input('MemberID', sql.Int, memberId)
            .query('DELETE FROM Members WHERE MemberID = @MemberID');
        return result.rowsAffected[0];
    }

    static async getByName(name) {
        const pool = await getPool();
        const result = await pool.request()
            .input('MemberName', sql.VarChar(100), name)
            .query('SELECT * FROM Members WHERE MemberName = @MemberName');
        return result.recordset[0];
    }

    static async getByEmail(email) {
        const pool = await getPool();
        const result = await pool.request()
            .input('Email', sql.VarChar(255), email)
            .query('SELECT * FROM Members WHERE Email = @Email');
        return result.recordset[0];
    }
}

module.exports = MemberModel;
