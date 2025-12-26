const express = require('express');

const {
    getByMember,
    borrow,
    returnBook,
    getAll,
    getOne,
    deleteOne
} = require('../api/borrowController');

const { borrowValidator, 
        returnValidator, 
        adminBorrowRecordValidator } = require('../validations/borrowValidator');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

const router = express.Router();

// (MEMBER + ADMIN) Get all borrowed books for a specific member
router.get('/member/:memberId', protect, getByMember);

// =====================
// MEMBER ONLY
// =====================
router.post('/borrow', protect, restrictTo('member'), borrowValidator, borrow);
router.delete('/return/:bookId', protect, restrictTo('member'), returnValidator, returnBook);

// =====================
// ADMIN ONLY
// =====================

// Get all borrowed records
router.get('/', protect, restrictTo('admin'), getAll);

// Get one specific borrowed record (memberId + bookId)
router.get('/:memberId/:bookId', protect, restrictTo('admin'), adminBorrowRecordValidator, getOne);

// Delete a borrowed record
router.delete('/:memberId/:bookId', protect, restrictTo('admin'), adminBorrowRecordValidator, deleteOne);

module.exports = router;
