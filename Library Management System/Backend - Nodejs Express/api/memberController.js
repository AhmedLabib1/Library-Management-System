const asyncHandler = require('express-async-handler');
const MemberModel = require('../models/memberModel');
const AppError = require('../utils/appError');

// GET ALL MEMBERS
exports.getAllMembers = asyncHandler(async (req, res, next) => {
    const members = await MemberModel.getAll();
    res.status(200).json({
        status: 'success',
        results: members.length,
        data: members
    });
});

// GET MEMBER BY ID
exports.getMemberById = asyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const member = await MemberModel.getById(id);

    if (!member) return next(new AppError('Member not found', 404));

    res.status(200).json(member);
});

// GET MEMBER BY NAME
exports.getMemberByName = asyncHandler(async (req, res, next) => {
    const { name } = req.params;

    const member = await MemberModel.getByName(name);

    if (!member) return next(new AppError('Member not found', 404));

    res.status(200).json(member);
});

// UPDATE MEMBER
exports.updateMember = asyncHandler(async (req, res, next) => {
    const { id } = req.params;
    const { name, password, isAdmin, totalFine } = req.body;

    const updatedMember = await MemberModel.update(id, {
        name,
        password,
        isAdmin,
        totalFine
    });

    if (!updatedMember) return next(new AppError('Member not found', 404));

    res.status(200).json(updatedMember);
});

// DELETE MEMBER
exports.deleteMember = asyncHandler(async (req, res, next) => {
    const { id } = req.params;

    const deleted = await MemberModel.delete(id);

    if (!deleted) return next(new AppError('Member not found', 404));

    res.status(200).json({ message: 'Member deleted successfully' });
});
