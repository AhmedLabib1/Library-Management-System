const jwt = require("jsonwebtoken");
const asyncHandler = require("express-async-handler");
const AppError = require("../utils/appError");
const MemberModel = require("../models/memberModel");

exports.protect = asyncHandler(async (req, res, next) => {
    let token;

    // From headers
    if (
        req.headers.authorization &&
        req.headers.authorization.startsWith("Bearer")
    ) {
        token = req.headers.authorization.split(" ")[1];
    }

    if (!token) return next(new AppError("You are not logged in", 401));

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Check if user exists
    const currentUser = await MemberModel.getById(decoded.id);

    if (!currentUser) {
        return next(
            new AppError("User belonging to this token no longer exists", 401)
        );
    }

    // Attach the user object
    req.user = currentUser;

    next();
});

exports.restrictTo = (...roles) => (req, res, next) => {
    const role = req.user.IsAdmin ? "admin" : "member";

    if (!roles.includes(role)) {
        return next(
            new AppError("You do not have permission to perform this action", 403)
        );
    }

    next();
};
