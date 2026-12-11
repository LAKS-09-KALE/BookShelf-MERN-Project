
const express = require('express');
const router = express.Router();

const protect = require('../middleware/authMiddleware');
const {
  getBooks,
  getBook,
  addBook,
  updateBook,
  deleteBook
} = require('../controllers/bookController');

router.use(protect);

router.get('/', getBooks);
router.get('/:id', getBook);
router.post('/', addBook);
router.put('/:id', updateBook);
router.delete('/:id', deleteBook);

module.exports = router;
