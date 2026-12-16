import { useEffect, useState } from 'react';
import api from '../api/api.js';
import BookCard from '../components/BookCard.jsx';
import { addToGuestCart } from '../utils/cartStorage.js';

function CatalogPage({ user, refreshCartCount }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  // Search, filter, and pagination state
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [format, setFormat] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalBooks, setTotalBooks] = useState(0);

  // Fetch books whenever search, filters, or page changes
  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await api.get('/books', {
          params: {
            search: appliedSearch,
            category,
            format,
            availability,
            page,
            limit: 10
          }
        });

        setBooks(response.data.books);
        setTotalPages(response.data.totalPages);
        setTotalBooks(response.data.totalBooks);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load books');
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [appliedSearch, category, format, availability, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setAppliedSearch('');
    setCategory('all');
    setFormat('all');
    setAvailability('all');
    setPage(1);
  };

  // Add book to MongoDB cart (logged-in) or localStorage cart (guest)
  const handleAddToCart = async (book, selectedFormat) => {
    setMessage('');
    setError('');

    try {
      if (user) {
        await api.post('/cart', {
          bookId: book._id,
          selectedFormat,
          quantity: 1
        });
      } else {
        addToGuestCart(book, selectedFormat, 1);
      }

      await refreshCartCount();
      setMessage(`Added "${book.title}" (${selectedFormat}) to your cart.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add book to cart');
    }
  };

  return (
    <div>
      <h1>Book Catalog</h1>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Search and Combined Filters */}
      <form className="filters-bar" onSubmit={handleSearchSubmit}>
        <input
          type="text"
          placeholder="Search by title, author, or description..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Categories</option>
          <option value="Fiction">Fiction</option>
          <option value="Non-Fiction">Non-Fiction</option>
          <option value="Academic">Academic</option>
          <option value="Comics">Comics</option>
        </select>

        <select
          value={format}
          onChange={(e) => {
            setFormat(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Formats</option>
          <option value="Hardcover">Hardcover</option>
          <option value="Paperback">Paperback</option>
          <option value="E-Book">E-Book</option>
        </select>

        <select
          value={availability}
          onChange={(e) => {
            setAvailability(e.target.value);
            setPage(1);
          }}
        >
          <option value="all">All Books</option>
          <option value="available">Available Only</option>
        </select>

        <button type="submit" className="btn">
          Search
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
          Reset
        </button>
      </form>

      {loading ? (
        <p>Loading books...</p>
      ) : books.length === 0 ? (
        <p>No books found matching your filters.</p>
      ) : (
        <>
          <div className="book-grid">
            {books.map((book) => (
              <BookCard key={book._id} book={book} onAddToCart={handleAddToCart} />
            ))}
          </div>

          <div className="pagination">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={page <= 1}
              onClick={() => setPage((prev) => prev - 1)}
            >
              Previous
            </button>

            <span>
              Page {page} of {totalPages} ({totalBooks} books)
            </span>

            <button
              type="button"
              className="btn btn-secondary"
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => prev + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default CatalogPage;
