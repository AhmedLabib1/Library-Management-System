const fs = require("fs");
const path = require("path");
require("colors");
const dotenv = require("dotenv");
const { getPool, sql } = require("../../../config/db");

// Load .env
dotenv.config({ path: path.join(__dirname, "../../../config.env") });

// Read books JSON
const books = JSON.parse(
  fs.readFileSync("utils/dummyData/Books/books.json", "utf-8")
);

// Insert books
const insertData = async () => {
  try {
    const pool = await getPool();

    await Promise.all(
      books.map(async (book) =>
        pool
          .request()
          .input("BookName", sql.VarChar(200), book.BookName)
          .input("BorrowCount", sql.Int, book.BorrowCount || 0)
          .input("AuthorName", sql.VarChar(200), book.AuthorName)
          .input("NumberOfCopies", sql.Int, book.NumberOfCopies || 1)
          .query(
            `INSERT INTO Books (BookName, BorrowCount, AuthorName, NumberOfCopies)
             VALUES (@BookName, @BorrowCount, @AuthorName, @NumberOfCopies)`
          )
      )
    );

    console.log("Books Inserted".green.inverse);
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// Delete all books and reset identity
const destroyData = async () => {
  try {
    const pool = await getPool();
    await pool.request().query("DELETE FROM Books");
    await pool.request().query("DBCC CHECKIDENT ('Books', RESEED, 0)");
    console.log("Books Destroyed and IDENTITY reset".red.inverse);
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

// CLI handlers
if (process.argv[2] === "-i") insertData();
else if (process.argv[2] === "-d") destroyData();
else {
  console.log("Use -i to insert or -d to delete dummy books".yellow);
  process.exit();
}

// node utils/dummyData/Books/bookSeeder.js -i
// node utils/dummyData/Books/bookSeeder.js -d
