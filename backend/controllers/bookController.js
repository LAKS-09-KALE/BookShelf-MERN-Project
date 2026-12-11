const mongoose = require('mongoose');
const Book = require('../models/Book');

exports.getBooks = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 100));
    const search = String(req.query.search || '').trim();
    const filter = { createdBy: req.user._id };
    if (search) {
      const safe = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(safe, 'i');
      filter.$or = [{ title: regex }, { author: regex }, { category: regex }, { isbn: regex }];
    }
    const [books, total] = await Promise.all([
      Book.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Book.countDocuments(filter)
    ]);
    res.json({ books, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getBook = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid book ID' });
    const book = await Book.findOne({ _id: req.params.id, createdBy: req.user._id });
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json({ book });
  } catch (error) { res.status(500).json({ message: error.message }); }
};

exports.addBook = async (req, res) => {
  try {
    const { title, author, isbn, category, quantity, description } = req.body;
    if (!title?.trim() || !author?.trim()) return res.status(400).json({ message: 'Title and author are required' });
    const book = await Book.create({ title, author, isbn, category, quantity: quantity === undefined ? 1 : quantity, description, createdBy: req.user._id });
    res.status(201).json({ message: 'Book added successfully', book });
  } catch (error) { res.status(400).json({ message: error.message }); }
};

exports.updateBook = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid book ID' });
    const allowed = ['title', 'author', 'isbn', 'category', 'quantity', 'description'];
    const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    const book = await Book.findOneAndUpdate({ _id: req.params.id, createdBy: req.user._id }, updates, { new: true, runValidators: true });
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json({ message: 'Book updated successfully', book });
  } catch (error) { res.status(400).json({ message: error.message }); }
};

exports.deleteBook = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid book ID' });
    const book = await Book.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json({ message: 'Book deleted successfully' });
  } catch (error) { res.status(400).json({ message: error.message }); }
};
