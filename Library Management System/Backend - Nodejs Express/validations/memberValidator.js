const { body, param } = require('express-validator');
const validationMiddleware = require('../middlewares/validatorMiddleware');

// UPDATE Member Validator
exports.updateMemberValidator = [
    param('id')
        .notEmpty().withMessage('Member ID is required')
        .isInt().withMessage('Member ID must be a valid integer'),

    body('name')
        .optional()
        .isLength({ min: 3 }).withMessage('Name must be at least 3 characters'),

    body('password')
        .optional()
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),

    body('isAdmin')
        .optional()
        .isBoolean().withMessage('isAdmin must be true or false'),

    body('totalFine')
        .optional()
        .isFloat({ min: 0 }).withMessage('Total fine must be >= 0'),

    validationMiddleware,
];

// GET Member by ID
exports.getMemberValidator = [
    param('id')
        .notEmpty().withMessage('Member ID is required')
        .isInt().withMessage('Member ID must be a valid integer'),

    validationMiddleware,
];

// SEARCH Member by Name
exports.searchMemberByNameValidator = [
    param('name')
        .notEmpty().withMessage('Name is required')
        .isLength({ min: 3 }).withMessage('Name must be at least 3 characters'),

    validationMiddleware,
];

// DELETE Member Validator
exports.deleteMemberValidator = [
    param('id')
        .notEmpty().withMessage('Member ID is required')
        .isInt().withMessage('Member ID must be a valid integer'),

    validationMiddleware,
];
