const asyncHandler = require('express-async-handler');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const MemberModel = require('../models/memberModel');
const AppError = require('../utils/appError');

// Helper to generate token
const signToken = (id, isAdmin) =>
    jwt.sign(
        { id, isAdmin },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

// REGISTER MEMBER
exports.register = asyncHandler(async (req, res, next) => {
    const { name, email, phone, password } = req.body;
    console.log("Name: ", name);
    console.log("email: ", email);
    console.log("phone: ", phone);
    console.log("password: ", password);

    // Check if email already exists
    const existing = await MemberModel.getByEmail(email);
    if (existing) {
        return next(new AppError('Email already registered', 400));
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create new member (isAdmin = 0 by default)
    const created = await MemberModel.create({
        name,
        email,
        phone,
        password: hashedPassword,
        isAdmin: 0
    });

    // Generate JWT
    const token = signToken(created.MemberID, 0);

    res.status(201).json({
        status: 'success',
        token,
        data: {
            id: created.MemberID,
            name: created.MemberName,
            email: created.Email,
            phone: created.Phone,
            isAdmin: 0
        }
    });
});


// LOGIN MEMBER & ADMIN
exports.login = asyncHandler(async (req, res, next) => {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
        return next(new AppError('Email and password are required', 400));
    }

    // Check if the user exists using email
    const user = await MemberModel.getByEmail(email);
    if (!user) {
        return next(new AppError('Invalid email or password', 401));
    }

    // Validate password
    const isValid = await bcrypt.compare(password, user.Password);
    if (!isValid) {
        return next(new AppError('Invalid email or password', 401));
    }

    // Generate JWT
    const token = signToken(user.MemberID, user.IsAdmin);

    // Send response
    res.status(200).json({
        status: 'success',
        token,
        data: {
            id: user.MemberID,
            name: user.MemberName,
            email: user.Email,
            isAdmin: user.IsAdmin
        }
    });
});


// GET CURRENT USER
exports.getMe = asyncHandler(async (req, res, next) => {
    res.status(200).json({
        status: 'success',
        data: req.user
    });
});
