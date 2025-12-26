const express = require('express');
const {
    getAllReservations,
    getReservation,
    reserveBook,
    cancelReservation,
    deleteReservation
} = require('../api/reservedController');

const { protect, restrictTo } = require('../middlewares/authMiddleware');
const {
    reserveBookValidator,
    cancelReservationValidator,
    getReservationValidator,
    deleteReservationValidator
} = require('../validations/reservedValidator');

const router = express.Router();

// ---------------- PUBLIC ROUTES ----------------
// Members can reserve a book or cancel their own reservation
router.post('/', protect, reserveBookValidator, reserveBook);       // Reserve a book
router.delete('/', protect, cancelReservationValidator, cancelReservation); // Cancel their reservation

// ---------------- ADMIN ROUTES ----------------
router.use(protect);             // All routes below require login
router.use(restrictTo('admin')); // All routes below require admin privileges

router.get('/', getAllReservations);                                    // Get all reservations
router.get('/:memberId/:bookId', getReservationValidator, getReservation);      // Get a specific reservation
router.delete('/:memberId/:bookId', deleteReservationValidator, deleteReservation); // Delete any reservation

module.exports = router;
