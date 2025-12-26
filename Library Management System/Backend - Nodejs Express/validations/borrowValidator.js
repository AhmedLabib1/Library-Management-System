const { body, param } = require('express-validator');
const validationMiddleware = require('../middlewares/validatorMiddleware');
const BorrowedModel = require('../models/borrowModel');

exports.borrowValidator = [
    body('bookId')
        .notEmpty()
        .withMessage('Book ID is required')
        .isInt({ min: 1 })
        .withMessage('Book ID must be a positive integer')

        .custom(async (value, { req }) => {
            const memberId = req.user.MemberID;
            const bookId = value;

            const existing = await BorrowedModel.getOne(memberId, bookId);
            if (existing) {
                throw new Error('You have already borrowed this book');
            }
        }),

    validationMiddleware
];

exports.returnValidator = [
    param('bookId')
        .notEmpty()
        .withMessage('Book ID is required')
        .isInt({ min: 1 })
        .withMessage('Book ID must be a positive integer'),
    validationMiddleware
];


exports.adminBorrowRecordValidator = [
    param('memberId')
        .notEmpty()
        .withMessage('Member ID is required')
        .isInt({ min: 1 })
        .withMessage('Member ID must be a positive integer'),

    param('bookId')
        .notEmpty()
        .withMessage('Book ID is required')
        .isInt({ min: 1 })
        .withMessage('Book ID must be a positive integer'),

    validationMiddleware
];
