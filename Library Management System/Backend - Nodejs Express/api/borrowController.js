const asyncHandler = require('express-async-handler');
const AppError = require('../utils/appError');
const BorrowedModel = require('../models/borrowModel');

// ======================
// MEMBER + ADMIN (shared)
// ======================

// @desc    Get all borrowed books by a member
// @route   GET /api/borrowed/member/:memberId
// @access  Member/Admin
exports.getByMember = asyncHandler(async (req, res, next) => {
    const { memberId } = req.params;

    const records = await BorrowedModel.getByMember(memberId);

    res.status(200).json({
        status: 'success',
        results: records.length,
        data: records
    });
});

// ======================
// MEMBER ONLY
// ======================

// @desc    Borrow a book (logged-in member)
// @route   POST /api/borrowed/borrow
// @access  Member
exports.borrow = asyncHandler(async (req, res, next) => {
    const memberId = req.user.MemberID;      // logged-in user
    const { bookId } = req.body;

    if (!bookId) {
        return next(new AppError('Book ID is required', 400));
    }

    const result = await BorrowedModel.borrow(memberId, bookId);

    res.status(201).json({
        status: 'success',
        message: 'Book borrowed successfully',
        data: result
    });
});

// @desc    Return a book (logged-in member)
// @route   DELETE /api/borrowed/return/:bookId
// @access  Member
exports.returnBook = asyncHandler(async (req, res, next) => {
    const memberId = req.user.MemberID;      // logged-in user
    const { bookId } = req.params;

    const rows = await BorrowedModel.returnBook(memberId, bookId);

    if (rows === 0) {
        return next(new AppError('This borrow record does not exist', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Book returned successfully'
    });
});

// ======================
// ADMIN ONLY
// ======================

// @desc    Get all borrowed records
// @route   GET /api/borrowed
// @access  Admin
exports.getAll = asyncHandler(async (req, res, next) => {
    const records = await BorrowedModel.getAll();

    res.status(200).json({
        status: 'success',
        results: records.length,
        data: records
    });
});

// @desc    Get specific borrowed record (member + book)
// @route   GET /api/borrowed/:memberId/:bookId
// @access  Admin
exports.getOne = asyncHandler(async (req, res, next) => {
    const { memberId, bookId } = req.params;

    const record = await BorrowedModel.getOne(memberId, bookId);

    if (!record) {
        return next(new AppError('Borrowed record not found', 404));
    }

    res.status(200).json({
        status: 'success',
        data: record
    });
});

// @desc    Delete a borrowed record (Admin)
// @route   DELETE /api/borrowed/:memberId/:bookId
// @access  Admin
exports.deleteOne = asyncHandler(async (req, res, next) => {
    const { memberId, bookId } = req.params;

    const rows = await BorrowedModel.deleteOne(memberId, bookId);

    if (rows === 0) {
        return next(new AppError('Record not found', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Borrowed record removed by admin'
    });
});
