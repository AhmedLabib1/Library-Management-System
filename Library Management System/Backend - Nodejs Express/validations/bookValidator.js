const { body } = require('express-validator');
const validationMiddleware = require('../middlewares/validatorMiddleware');

exports.createBookValidator = [
    body('bookName')
        .trim()
        .notEmpty()
        .withMessage('Book name is required')
        .isLength({ max: 200 })
        .withMessage('Book name cannot exceed 200 characters'),

    body('borrowCount')
        .optional()
        .isInt({ min: 0 })
        .withMessage('Borrow count must be a non-negative integer'),

    body('authorName')
        .trim()
        .notEmpty()
        .withMessage('Author name is required')
        .isLength({ max: 200 })
        .withMessage('Author name cannot exceed 200 characters'),

    body('numberOfCopies')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Number of copies must be a positive integer'),

    body('category')
        .optional()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Category cannot exceed 100 characters'),

    validationMiddleware
];

exports.updateBookValidator = [
    body('bookName')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Book name cannot be empty')
        .isLength({ max: 200 })
        .withMessage('Book name cannot exceed 200 characters'),

    body('authorName')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Author name cannot be empty')
        .isLength({ max: 200 })
        .withMessage('Author name cannot exceed 200 characters'),

    body('numberOfCopies')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Number of copies must be a positive integer'),

    body('category')
        .optional()
        .trim()
        .isLength({ max: 100 })
        .withMessage('Category cannot exceed 100 characters'),

    validationMiddleware
];
