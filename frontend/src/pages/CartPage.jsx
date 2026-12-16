import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { getCoverImageUrl } from '../api/api.js';
import {
  clearGuestCart,
  getGuestCart,
  removeFromGuestCart,
  updateGuestCartQuantity
} from '../utils/cartStorage.js';

const RENTAL_FEE_PER_BOOK = 5; // Matches backend default $5 flat fee per copy

function CartPage({ user, refreshCartCount }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [checkoutResult, setCheckoutResult] = useState(null);

  const navigate = useNavigate();

  // Load MongoDB cart for logged-in user, or localStorage cart for guest
  const loadCart = async () => {
    setLoading(true);
    setError('');

    try {
      if (user) {
        const response = await api.get('/cart');
        setItems(response.data.cart.items || []);
      } else {
        setItems(getGuestCart());
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load cart');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, [user]);

  const handleQuantityChange = async (item, newQty) => {
    if (newQty < 1) return;
    setError('');
    setMessage('');

    try {
      if (user) {
        const response = await api.put(`/cart/${item._id}`, { quantity: newQty });
        setItems(response.data.cart.items || []);
      } else {
        const updated = updateGuestCartQuantity(item.bookId, item.selectedFormat, newQty);
        setItems(updated);
      }
      await refreshCartCount();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update quantity');
    }
  };

  const handleRemoveItem = async (item) => {
    setError('');
    setMessage('');

    try {
      if (user) {
        const response = await api.delete(`/cart/${item._id}`);
        setItems(response.data.cart.items || []);
      } else {
        const updated = removeFromGuestCart(item.bookId, item.selectedFormat);
        setItems(updated);
      }
      await refreshCartCount();
      setMessage('Item removed from cart.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove item');
    }
  };

  const handleClearCart = async () => {
    setError('');
    setMessage('');

    try {
      if (user) {
        await api.delete('/cart');
      } else {
        clearGuestCart();
      }
      setItems([]);
      await refreshCartCount();
      setMessage('Cart cleared.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to clear cart');
    }
  };

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }

    setCheckingOut(true);
    setError('');
    setMessage('');

    try {
      const response = await api.post('/orders/checkout');
      setCheckoutResult(response.data);
      setItems([]);
      await refreshCartCount();
      setMessage(response.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed');
    } finally {
      setCheckingOut(false);
    }
  };

  const totalCopies = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalFee = totalCopies * RENTAL_FEE_PER_BOOK;

  return (
    <div>
      <h1>Rental Cart</h1>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-error">{error}</div>}

      {/* Show Order Confirmation after successful checkout */}
      {checkoutResult && (
        <div className="order-card" style={{ marginBottom: '20px' }}>
          <h2>Order Confirmed!</h2>
          <p>
            <strong>Order ID:</strong> {checkoutResult.order._id}
          </p>
          <p>
            <strong>Order Date:</strong>{' '}
            {new Date(checkoutResult.order.orderDate).toLocaleDateString()}
          </p>
          <p>
            <strong>Due Date (14 days):</strong>{' '}
            {new Date(checkoutResult.order.dueDate).toLocaleDateString()}
          </p>
          <p>
            <strong>Total Rental Fee:</strong> ${checkoutResult.order.totalRentalFee}
          </p>
          {checkoutResult.emailStatus?.previewUrl && (
            <p>
              <strong>Ethereal Email Preview:</strong>{' '}
              <a
                href={checkoutResult.emailStatus.previewUrl}
                target="_blank"
                rel="noreferrer"
              >
                View Confirmation Email
              </a>
            </p>
          )}
          <p>
            <Link to="/orders">Go to My Orders &rarr;</Link>
          </p>
        </div>
      )}

      {loading ? (
        <p>Loading cart...</p>
      ) : items.length === 0 ? (
        <div>
          <p>Your rental cart is empty.</p>
          <Link to="/" className="btn">
            Browse Books
          </Link>
        </div>
      ) : (
        <>
          {items.map((item) => {
            const bookData = item.book || {};
            const bookId = bookData._id || item.bookId;
            const itemKey = item._id || `${bookId}-${item.selectedFormat}`;

            return (
              <div key={itemKey} className="cart-item">
                <div className="cart-item-left">
                  {bookData.coverImageId && (
                    <img
                      src={getCoverImageUrl(bookData.coverImageId)}
                      alt={bookData.title}
                      className="cart-thumb"
                    />
                  )}
                  <div>
                    <h3 style={{ margin: '0 0 4px' }}>
                      <Link to={`/books/${bookId}`}>{bookData.title || 'Book'}</Link>
                    </h3>
                    <p className="book-meta">
                      Format: <strong>{item.selectedFormat}</strong> | Available:{' '}
                      {bookData.availableCopies ?? 'N/A'}
                    </p>
                    <p className="book-meta">
                      Fee: ${item.quantity * RENTAL_FEE_PER_BOOK} (${RENTAL_FEE_PER_BOOK} each)
                    </p>
                  </div>
                </div>

                <div className="cart-item-controls">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    disabled={item.quantity <= 1}
                    onClick={() => handleQuantityChange(item, item.quantity - 1)}
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => handleQuantityChange(item, item.quantity + 1)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => handleRemoveItem(item)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}

          <div className="summary-box">
            <p>
              <strong>Total Books:</strong> {totalCopies}
            </p>
            <p>
              <strong>Total Rental Fee (${RENTAL_FEE_PER_BOOK} per book):</strong> ${totalFee}
            </p>
            <p className="book-meta">Rental period: 14 days from checkout</p>

            {!user && (
              <p className="book-meta">
                You are browsing as a guest. Log in to complete checkout—your cart will be saved automatically.
              </p>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '12px' }}>
              <button
                type="button"
                className="btn"
                disabled={checkingOut}
                onClick={handleCheckout}
              >
                {user
                  ? checkingOut
                    ? 'Processing Checkout...'
                    : 'Proceed to Checkout'
                  : 'Login to Checkout'}
              </button>

              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleClearCart}
              >
                Clear Cart
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default CartPage;
