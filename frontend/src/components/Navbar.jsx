import { Link } from 'react-router-dom';

function Navbar({ user, cartCount, onLogout }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          Library &amp; Book Rental
        </Link>

        <nav className="nav-links">
          <Link to="/">Catalog</Link>
          <Link to="/cart">Cart ({cartCount})</Link>

          {user ? (
            <>
              <Link to="/orders">My Orders</Link>
              <span className="user-greeting">Hello, {user.name}</span>
              <button type="button" className="btn btn-secondary" onClick={onLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
