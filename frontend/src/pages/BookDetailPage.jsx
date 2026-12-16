import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { getCoverImageUrl } from '../api/api.js';
import { addToGuestCart } from '../utils/cartStorage.js';

function BookDetailPage({ user, refreshCartCount }) {
  const { id } = useParams();

  const [book, setBook] = useState(null);
  const [selectedFormat, setSelectedFormat] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchBookDetails = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await api.get(`/books/${id}`);
        const fetchedBook = response.data.book;
        setBook(fetchedBook);
        setSelectedFormat(fetchedBook.formats?.[0] || 'Paperback');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load book details');
      } finally {
        setLoading(false);
      }
    };

    fetchBookDetails();
  }, [id]);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    const parsedQty = parseInt(quantity, 10);
    if (!parsedQty || parsedQty < 1) {
      setError('Quantity must be at least 1.');
      return;
    }

    try {
      if (user) {
        await api.post('/cart', {
          bookId: book._id,
          selectedFormat,
          quantity: parsedQty
        });
      } else {
        addToGuestCart(book, selectedFormat, parsedQty);
      }

      await refreshCartCount();
      setMessage(`Added ${parsedQty} x "${book.title}" (${selectedFormat}) to your cart.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add book to cart');
    }
  };

  if (loading) return <p>Loading book details...</p>;
  if (error && !book) return <div className="alert alert-error">{error}</div>;
  if (!book) return <p>Book not found.</p>;

  return (
    <div>
      <p>
        <Link to="/">&larr; Back to Catalog</Link>
      </p>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      <div className="detail-layout">
        <img
          src={getCoverImageUrl(book.coverImageId)}
          alt={book.title}
          className="detail-cover"
        />

        <div className="detail-info">
          <h1>{book.title}</h1>
          <p>
            <strong>Author:</strong> {book.author}
          </p>
          <p>
            <strong>Category:</strong> {book.category}
          </p>
          <p>
            <strong>Formats Available:</strong> {book.formats.join(', ')}
          </p>
          <p>
            <strong>Available Copies:</strong>{' '}
            {book.availableCopies > 0 ? book.availableCopies : 'Out of Stock'}
          </p>
          <p>{book.description}</p>

          <form onSubmit={handleAddToCart} style={{ marginTop: '16px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            <label>
              Format:{' '}
              <select
                value={selectedFormat}
                onChange={(e) => setSelectedFormat(e.target.value)}
              >
                {book.formats.map((format) => (
                  <option key={format} value={format}>
                    {format}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Qty:{' '}
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                style={{ width: '75px' }}
              />
            </label>

            <button type="submit" className="btn">
              Add to Cart
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default BookDetailPage;
