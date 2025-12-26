const { body } = require('express-validator');
const validationMiddleware = require('../middlewares/validatorMiddleware');

// REGISTER Validator
exports.registerValidator = [
    body('name')
        .notEmpty().withMessage('Name is required')
        .isLength({ min: 3 }).withMessage('Name must be at least 3 characters'),

    body('email')
        .notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Invalid email format'),

    body('phone')
        .notEmpty().withMessage('Phone number is required')
        .isMobilePhone().withMessage('Invalid phone number'),

    body('password')
        .notEmpty().withMessage('Password is required')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),

    validationMiddleware
];

// LOGIN Validator
exports.loginValidator = [
    body('email')
        .notEmpty().withMessage('email is required'),

    body('password')
        .notEmpty().withMessage('Password is required'),

    validationMiddleware
];
