const fs = require("fs");
const path = require("path");
require("colors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const { getPool, sql } = require("../../../config/db");

// Load environment variables
dotenv.config({ path: path.join(__dirname, "../../../config.env") });

// Read dummy members JSON
const members = JSON.parse(
  fs.readFileSync("utils/dummyData/Members/members.json", "utf-8")
);

// Insert members into DB
const insertData = async () => {
  try {
    const pool = await getPool();

    await Promise.all(
      members.map(async (member) => {
        const hashedPassword = await bcrypt.hash(member.Password, 10);

        return pool
          .request()
          .input("MemberName", sql.VarChar(100), member.MemberName)
          .input("Email", sql.VarChar(255), member.Email)
          .input("Phone", sql.VarChar(20), member.Phone)
          .input("Password", sql.VarChar(100), hashedPassword) // hashed
          .input("IsAdmin", sql.Bit, member.IsAdmin || 0)
          .input("TotalFine", sql.Decimal(10, 2), member.TotalFine || 0)
          .query(
            `INSERT INTO Members (MemberName, Email, Phone, Password, IsAdmin, TotalFine)
             VALUES (@MemberName, @Email, @Phone, @Password, @IsAdmin, @TotalFine)`
          );
      })
    );

    console.log("Members Inserted".green.inverse);
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Delete all members and reset identity
const destroyData = async () => {
  try {
    const pool = await getPool();
    await pool.request().query("DELETE FROM Members");
    await pool.request().query("DBCC CHECKIDENT ('Members', RESEED, 0)");
    console.log("Members Destroyed and IDENTITY reset".red.inverse);
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// CLI argument handling
if (process.argv[2] === "-i") {
  insertData();
} else if (process.argv[2] === "-d") {
  destroyData();
} else {
  console.log("Use -i to insert data or -d to destroy data".yellow);
  process.exit();
}

// node utils/dummyData/Members/memberSeeder.js -i
// node utils/dummyData/Members/memberSeeder.js -d
