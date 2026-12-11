import React from "react";

const BookCard = ({
  book,
  onEdit,
  onDelete,
  onIssue,
  onReturn,
}) => {
  if (!book) return null;

  const {
    _id,
    title,
    author,
    isbn,
    category,
    quantity = 0,
    description,
  } = book;

  return (
    <div className="book-card">

      <div className="book-card-header">
        <span className="book-category">
          {category || "General"}
        </span>

        <span className={quantity > 0 ? "available" : "unavailable"}>
          {quantity > 0 ? "Available" : "Out of Stock"}
        </span>
      </div>

      <div className="book-card-body">
        <h3>{title}</h3>

        <p><strong>Author:</strong> {author}</p>
        <p><strong>ISBN:</strong> {isbn || "N/A"}</p>
        <p><strong>Quantity:</strong> {quantity}</p>

        <p className="book-description">
          {description || "No description available."}
        </p>
      </div>

      <div className="book-card-actions">

        <button
          type="button"
          onClick={() => onEdit?.(book)}
        >
          Edit
        </button>

        <button
          type="button"
          onClick={() => onDelete?.(_id)}
        >
          Delete
        </button>

        {quantity > 0 && (
          <button
            type="button"
            onClick={() => onIssue?.(book)}
          >
            Issue Book
          </button>
        )}

        <button
          type="button"
          onClick={() => onReturn?.(book)}
        >
          Return Book
        </button>

      </div>
    </div>
  );
};

export default BookCard;
