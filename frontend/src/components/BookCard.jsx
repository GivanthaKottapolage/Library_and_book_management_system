import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getCoverImageUrl } from '../api/api.js';

function BookCard({ book, onAddToCart }) {
  // Default selected format to the first format the book supports
  const [selectedFormat, setSelectedFormat] = useState(book.formats?.[0] || 'Paperback');

  return (
    <div className="book-card">
      <div>
        <Link to={`/books/${book._id}`}>
          <img
            src={getCoverImageUrl(book.coverImageId)}
            alt={book.title}
            className="book-cover"
          />
        </Link>

        <h3 className="book-title">
          <Link to={`/books/${book._id}`}>{book.title}</Link>
        </h3>
        <p className="book-meta">By {book.author}</p>
        <p className="book-meta">Category: {book.category}</p>
        <p className="book-meta">
          {book.availableCopies > 0
            ? `Available: ${book.availableCopies} copies`
            : 'Out of Stock'}
        </p>
      </div>

      <div className="book-actions">
        <select
          value={selectedFormat}
          onChange={(e) => setSelectedFormat(e.target.value)}
          aria-label={`Format for ${book.title}`}
        >
          {book.formats.map((format) => (
            <option key={format} value={format}>
              {format}
            </option>
          ))}
        </select>

        <button
          type="button"
          className="btn"
          onClick={() => onAddToCart(book, selectedFormat)}
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}

export default BookCard;
