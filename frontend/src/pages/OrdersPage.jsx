import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/api.js';

function OrdersPage({ user }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await api.get('/orders/my-orders');
        setOrders(response.data.orders || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  if (!user) {
    return (
      <div>
        <h1>My Orders</h1>
        <p>
          Please <Link to="/login">login</Link> to view your rental history.
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1>My Rental Orders</h1>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading orders...</p>
      ) : orders.length === 0 ? (
        <div>
          <p>You have not rented any books yet.</p>
          <Link to="/" className="btn">
            Browse Catalog
          </Link>
        </div>
      ) : (
        orders.map((order) => (
          <div key={order._id} className="order-card">
            <p>
              <strong>Order ID:</strong> {order._id} | <strong>Status:</strong> {order.status}
            </p>
            <p>
              <strong>Order Date:</strong> {new Date(order.orderDate).toLocaleDateString()} |{' '}
              <strong>Due Date:</strong> {new Date(order.dueDate).toLocaleDateString()}
            </p>
            <p>
              <strong>Total Rental Fee:</strong> ${order.totalRentalFee}
            </p>

            <ul>
              {order.books.map((item, index) => (
                <li key={`${order._id}-${index}`}>
                  {item.title} — {item.selectedFormat} x {item.quantity} (${item.rentalFee})
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </div>
  );
}

export default OrdersPage;
