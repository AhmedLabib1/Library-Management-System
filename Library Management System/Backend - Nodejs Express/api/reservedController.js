const asyncHandler = require('express-async-handler');
const AppError = require('../utils/appError');
const ReservedModel = require('../models/reservedModel');

// ---------------- GET ALL RESERVATIONS ----------------
exports.getAllReservations = asyncHandler(async (req, res, next) => {
    const reservations = await ReservedModel.getAll();
    res.status(200).json({
        status: 'success',
        results: reservations.length,
        data: reservations
    });
});

// ---------------- GET A SPECIFIC RESERVATION ----------------
exports.getReservation = asyncHandler(async (req, res, next) => {
    const { memberId, bookId } = req.params;
    const reservation = await ReservedModel.getOne(memberId, bookId);

    if (!reservation) {
        return next(new AppError('Reservation not found', 404));
    }

    res.status(200).json({
        status: 'success',
        data: reservation
    });
});

// ---------------- CREATE / RESERVE A BOOK ----------------
exports.reserveBook = asyncHandler(async (req, res, next) => {
    const { memberId, bookId } = req.body;

    if (!memberId || !bookId) {
        return next(new AppError('MemberID and BookID are required', 400));
    }

    // Check if already reserved
    const existing = await ReservedModel.getOne(memberId, bookId);
    if (existing) {
        return next(new AppError('Book already reserved by this member', 400));
    }

    const reserved = await ReservedModel.reserve(memberId, bookId);
    res.status(201).json({
        status: 'success',
        data: reserved
    });
});

// ---------------- CANCEL A RESERVATION ----------------
exports.cancelReservation = asyncHandler(async (req, res, next) => {
    const { memberId, bookId } = req.body;

    if (!memberId || !bookId) {
        return next(new AppError('MemberID and BookID are required', 400));
    }

    const canceled = await ReservedModel.cancel(memberId, bookId);

    if (!canceled) {
        return next(new AppError('Reservation not found', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Reservation canceled successfully'
    });
});

// ---------------- DELETE A RESERVATION (ADMIN) ----------------
exports.deleteReservation = asyncHandler(async (req, res, next) => {
    const { memberId, bookId } = req.params;

    const deleted = await ReservedModel.delete(memberId, bookId);

    if (!deleted) {
        return next(new AppError('Reservation not found', 404));
    }

    res.status(200).json({
        status: 'success',
        message: 'Reservation deleted successfully'
    });
});
