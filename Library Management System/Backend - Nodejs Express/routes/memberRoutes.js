const express = require('express');

const {
    getAllMembers,
    getMemberById,
    getMemberByName,
    updateMember,
    deleteMember
} = require('../api/memberController');

const {
    updateMemberValidator,
    getMemberValidator,
    searchMemberByNameValidator,
    deleteMemberValidator
} = require('../validations/memberValidator');

const { protect, restrictTo } = require('../middlewares/authMiddleware');

const router = express.Router();

// Protect all member routes and restrict creation/updating/deleting to admins
router.use(protect);
router.use(restrictTo('admin'));

// Get all members
router.get('/', getAllMembers);

// Get a member by name (search)
router.get('/name/:name', searchMemberByNameValidator, getMemberByName);

// Get a member by ID
router.get('/:id', getMemberValidator, getMemberById);

// Update a member
router.put('/:id', updateMemberValidator, updateMember);

// Delete a member
router.delete('/:id', deleteMemberValidator, deleteMember);

module.exports = router;
