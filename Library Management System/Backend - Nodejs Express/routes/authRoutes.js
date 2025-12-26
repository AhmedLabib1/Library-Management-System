const express = require('express');
const { register, login, getMe } = require('../api/authController');
const { registerValidator, loginValidator } = require('../validations/authValidator');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Public Auth Routes
router.post('/register', registerValidator, register);
router.post('/login', loginValidator, login);

// Protected Route (requires valid token)
router.get('/me', protect, getMe);

module.exports = router;
