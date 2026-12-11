
const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true
    },

    author: {
      type: String,
      required: [true, 'Author name is required'],
      trim: true
    },

    isbn: {
      type: String,
      trim: true,
      default: ''
    },

    category: {
      type: String,
      trim: true,
      default: ''
    },

    quantity: {
      type: Number,
      default: 1,
      min: 0
    },

    description: {
      type: String,
      trim: true,
      default: ''
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Book', bookSchema);
