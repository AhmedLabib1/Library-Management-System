USE master;
ALTER DATABASE LibrarySystem SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
DROP DATABASE LibrarySystem;
GO

DROP TABLE IF EXISTS Borrowed;
DROP TABLE IF EXISTS Reserved;
DROP TABLE IF EXISTS Books;
DROP TABLE IF EXISTS Members;
GO

CREATE DATABASE LibrarySystem;
GO

USE LibrarySystem;
GO

----------------------------------------------------
-- MEMBERS TABLE (Updated to match memberModel.js)
----------------------------------------------------
CREATE TABLE Members (
    MemberID INT IDENTITY(1,1) PRIMARY KEY,
    MemberName VARCHAR(100) NOT NULL,
    Email VARCHAR(255) NOT NULL UNIQUE,
    Phone VARCHAR(20) NULL,
    Password VARCHAR(100) NOT NULL,
    IsAdmin BIT NOT NULL DEFAULT 0,
    TotalFine DECIMAL(10,2) NOT NULL DEFAULT 0
);

----------------------------------------------------
-- BOOKS TABLE
----------------------------------------------------
CREATE TABLE Books (
    BookID INT IDENTITY(1,1) PRIMARY KEY,
    BookName VARCHAR(200) NOT NULL,
    BorrowCount INT NOT NULL DEFAULT 0,
    AuthorName VARCHAR(200) NOT NULL,
    NumberOfCopies INT NOT NULL DEFAULT 1,
    Category VARCHAR(100) NOT NULL DEFAULT 'General'
);

----------------------------------------------------
-- BORROWED TABLE (RELATION)
----------------------------------------------------
CREATE TABLE Borrowed (
    MemberID INT NOT NULL,
    BookID INT NOT NULL,
    BorrowDate DATE NOT NULL DEFAULT GETDATE(),
    ReturnDate DATE NOT NULL DEFAULT DATEADD(DAY, 3, GETDATE()),

    PRIMARY KEY (MemberID, BookID),

    FOREIGN KEY (MemberID) REFERENCES Members(MemberID),
    FOREIGN KEY (BookID) REFERENCES Books(BookID)
);

----------------------------------------------------
-- RESERVED TABLE (RELATION)
----------------------------------------------------
CREATE TABLE Reserved (
    MemberID INT NOT NULL,
    BookID INT NOT NULL,
    ReservedDate DATE NOT NULL DEFAULT GETDATE(),

    PRIMARY KEY (MemberID, BookID),

    FOREIGN KEY (MemberID) REFERENCES Members(MemberID),
    FOREIGN KEY (BookID) REFERENCES Books(BookID)
);


INSERT INTO Members (MemberName, Email, Phone, Password, IsAdmin, TotalFine)
VALUES ('Ahmed Labib', 'ahmed@example.com', '0123456789', '$2b$12$i9NJyyOb5doaSc9mqrXVQeT4UeXFqoeuU7f3y6LzuBZlHggkMXx5q', 1, 0.00);