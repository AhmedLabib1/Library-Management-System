const asyncHandler = require('express-async-handler');
const AppError = require('../utils/appError');
const BookModel = require('../models/bookModel');

// GET ALL BOOKS
exports.getAllBooks = asyncHandler(async (req, res, next) => {
    const books = await BookModel.getAll();
    res.status(200).json({
        status: 'success',
        results: books.length,
        data: books
    });
});

// GET BOOK BY ID
exports.getBookById = asyncHandler(async (req, res, next) => {
    const { id } = req.params;

    const book = await BookModel.getById(id);
    if (!book) return next(new AppError('Book not found', 404));

    res.status(200).json({
        status: 'success',
        data: book
    });
});

// CREATE NEW BOOK
exports.createBook = asyncHandler(async (req, res, next) => {
    const { bookName, authorName, numberOfCopies, category } = req.body;

    if (!bookName || !authorName) {
        return next(new AppError('Book name and author name are required', 400));
    }

    const created = await BookModel.create({
        bookName,
        authorName,
        numberOfCopies: Number(numberOfCopies) || 1,
        category: category || 'General'
    });

    res.status(201).json({
        status: 'success',
        data: created
    });
});

// UPDATE BOOK
exports.updateBook = asyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const { bookName, authorName, numberOfCopies, category } = req.body;

    const existing = await BookModel.getById(id);
    if (!existing) {
        return next(new AppError('Book not found', 404));
    }

    const updated = await BookModel.update(id, {
        bookName,
        authorName,
        numberOfCopies,
        category
    });

    res.status(200).json({
        status: 'success',
        data: updated
    });
});

// DELETE BOOK
exports.deleteBook = asyncHandler(async (req, res, next) => {
    const { id } = req.params;

    const deleted = await BookModel.delete(id);
    if (!deleted) {
        return next(new AppError('Book not found or already deleted', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Book deleted successfully',
        data: deleted
    });
});

// INCREMENT BORROW COUNT
exports.incrementBorrowCount = asyncHandler(async (req, res, next) => {
    const { id } = req.params;

    const book = await BookModel.incrementBorrowCount(id);
    if (!book) {
        return next(new AppError('Book not found', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Borrow count incremented',
        data: book
    });
});
