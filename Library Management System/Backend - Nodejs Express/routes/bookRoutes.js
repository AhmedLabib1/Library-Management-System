const express = require('express');

const { getAllBooks,
        getBookById,
        createBook,
        updateBook,
        deleteBook} = require('../api/bookController');

const {createBookValidator,
        updateBookValidator } = require('../validations/bookValidator');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

const router = express.Router();

// PUBLIC ROUTES
router.get('/', getAllBooks);
router.get('/:id', getBookById);

// ADMIN ONLY ROUTES
router.use(protect);
router.use(restrictTo('admin'));

router.post('/', createBookValidator, createBook);
router.put('/:id', updateBookValidator, updateBook);
router.delete('/:id', deleteBook);

module.exports = router;
