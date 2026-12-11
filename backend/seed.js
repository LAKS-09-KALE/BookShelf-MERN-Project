require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Book = require('./models/Book');

const sampleBooks = [
  ['The Alchemist', 'Paulo Coelho', 'Fiction', 1988, '9780061122415', 'A young shepherd follows his dream and discovers the meaning of his journey.'],
  ['Atomic Habits', 'James Clear', 'Self Help', 2018, '9780735211292', 'A practical guide to building good habits and breaking bad ones.'],
  ['Ikigai', 'Hector Garcia', 'Self Help', 2016, '9780143130727', 'A thoughtful exploration of the Japanese idea of a meaningful life.'],
  ['The Psychology of Money', 'Morgan Housel', 'Finance', 2020, '9780857197689', 'Timeless lessons about wealth, greed and happiness.'],
  ['Clean Code', 'Robert C. Martin', 'Technology', 2008, '9780132350884', 'A handbook of agile software craftsmanship.'],
  ['Rich Dad Poor Dad', 'Robert T. Kiyosaki', 'Finance', 1997, '9781612680194', 'Lessons about money, assets and financial independence.'],
  ['Wings of Fire', 'A. P. J. Abdul Kalam', 'Biography', 1999, '9788173711466', 'The inspiring autobiography of Dr. APJ Abdul Kalam.'],
  ['The Pragmatic Programmer', 'Andrew Hunt', 'Technology', 1999, '9780201616224', 'Practical advice for becoming a better software developer.'],
  ['Think Like a Monk', 'Jay Shetty', 'Self Help', 2020, '9781982134488', 'Tools for overcoming negativity and finding purpose.'],
  ['Harry Potter and the Philosopher’s Stone', 'J. K. Rowling', 'Fantasy', 1997, '9780747532699', 'A young wizard discovers a magical world.']
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const email = 'demo@bookshelf.com';
    let user = await User.findOne({ email });
    if (!user) user = await User.create({ name: 'BookShelf Demo', email, password: await bcrypt.hash('Demo@123', 10) });
    const count = await Book.countDocuments({ createdBy: user._id });
    if (!count) await Book.insertMany(sampleBooks.map(([title, author, category, publishedYear, isbn, description], i) => ({ title, author, category, isbn, description, quantity: 2 + (i % 8), createdBy: user._id })));
    console.log(`Seed complete. Demo login: ${email} / Demo@123. Books present: ${await Book.countDocuments({ createdBy: user._id })}`);
  } catch (error) { console.error(error); process.exitCode = 1; }
  finally { await mongoose.disconnect(); }
})();
