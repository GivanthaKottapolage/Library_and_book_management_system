import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import api from './api/api.js';
import Navbar from './components/Navbar.jsx';
import CatalogPage from './pages/CatalogPage.jsx';
import BookDetailPage from './pages/BookDetailPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import CartPage from './pages/CartPage.jsx';
import OrdersPage from './pages/OrdersPage.jsx';
import { clearGuestCart, getGuestCart } from './utils/cartStorage.js';

function App() {
  const [user, setUser] = useState(null);
  const [cartCount, setCartCount] = useState(0);
  const [authReady, setAuthReady] = useState(false);

  // Count total book copies in MongoDB cart (logged-in) or localStorage (guest)
  const refreshCartCount = async (currentUser = user) => {
    if (currentUser) {
      try {
        const response = await api.get('/cart');
        const items = response.data.cart.items || [];
        const total = items.reduce((sum, item) => sum + item.quantity, 0);
        setCartCount(total);
        return;
      } catch (error) {
        setCartCount(0);
        return;
      }
    }

    const guestItems = getGuestCart();
    const total = guestItems.reduce((sum, item) => sum + item.quantity, 0);
    setCartCount(total);
  };

  // Restore logged-in user session on page reload if JWT exists
  useEffect(() => {
    const restoreSession = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        await refreshCartCount(null);
        setAuthReady(true);
        return;
      }

      try {
        const response = await api.get('/auth/me');
        setUser(response.data.user);
        await refreshCartCount(response.data.user);
      } catch (error) {
        // Clear invalid or expired token
        localStorage.removeItem('token');
        setUser(null);
        await refreshCartCount(null);
      } finally {
        setAuthReady(true);
      }
    };

    restoreSession();
  }, []);

  // Called after Login or Register: save token, merge guest cart, and refresh cart count
  const handleAuthSuccess = async (token, loggedInUser) => {
    localStorage.setItem('token', token);
    setUser(loggedInUser);

    const guestItems = getGuestCart();
    if (guestItems.length > 0) {
      try {
        await api.post('/cart/merge', {
          items: guestItems.map((item) => ({
            bookId: item.bookId,
            selectedFormat: item.selectedFormat,
            quantity: item.quantity
          }))
        });
        // Clear guest localStorage only after successful merge
        clearGuestCart();
      } catch (error) {
        console.error('Guest cart merge failed:', error);
      }
    }

    await refreshCartCount(loggedInUser);
  };

  const handleLogout = async () => {
    localStorage.removeItem('token');
    setUser(null);
    await refreshCartCount(null);
  };

  if (!authReady) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div>
      <Navbar user={user} cartCount={cartCount} onLogout={handleLogout} />

      <main className="container">
        <Routes>
          <Route
            path="/"
            element={<CatalogPage user={user} refreshCartCount={refreshCartCount} />}
          />
          <Route
            path="/books/:id"
            element={<BookDetailPage user={user} refreshCartCount={refreshCartCount} />}
          />
          <Route
            path="/login"
            element={<LoginPage onAuthSuccess={handleAuthSuccess} />}
          />
          <Route
            path="/register"
            element={<RegisterPage onAuthSuccess={handleAuthSuccess} />}
          />
          <Route
            path="/cart"
            element={<CartPage user={user} refreshCartCount={refreshCartCount} />}
          />
          <Route path="/orders" element={<OrdersPage user={user} />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
