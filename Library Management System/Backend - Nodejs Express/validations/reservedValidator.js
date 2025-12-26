const { body, param } = require('express-validator');
const validationMiddleware = require('../middlewares/validatorMiddleware');

exports.reserveBookValidator = [
    body('memberId')
        .notEmpty()
        .withMessage('Member ID is required')
        .isInt({ min: 1 })
        .withMessage('Member ID must be a positive integer'),
    body('bookId')
        .notEmpty()
        .withMessage('Book ID is required')
        .isInt({ min: 1 })
        .withMessage('Book ID must be a positive integer'),
    
    validationMiddleware
];

exports.cancelReservationValidator = [
    body('memberId')
        .notEmpty()
        .withMessage('Member ID is required')
        .isInt({ min: 1 })
        .withMessage('Member ID must be a positive integer'),
    body('bookId')
        .notEmpty()
        .withMessage('Book ID is required')
        .isInt({ min: 1 })
        .withMessage('Book ID must be a positive integer'),

    validationMiddleware
];

exports.getReservationValidator = [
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

exports.deleteReservationValidator = [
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
