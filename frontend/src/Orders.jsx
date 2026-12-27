
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import './App.css'

const API_URL = import.meta.env.VITE_API_BASE_URL

function Orders() {
  const navigate = useNavigate()
  const token = sessionStorage.getItem('access_token')

  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [cancellingId, setCancellingId] = useState(null)

  const headers = {
    Authorization: `Bearer ${token}`
  }

  const fetchOrders = async () => {
    if (!token) {
      navigate('/login')
      return
    }

    try {
      const response = await axios.get(
        `${API_URL}/api/orders/`,
        { headers }
      )
      setOrders(response.data)
      setError('')
    } catch (err) {
      if (err.response?.status === 401) {
        sessionStorage.removeItem('access_token')
        navigate('/login')
      } else {
        setError(
          err.response?.data?.detail || 'Unable to load your orders.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this order?'
    )

    if (!confirmed) return

    setCancellingId(orderId)
    setError('')

    try {
      const response = await axios.patch(
        `${API_URL}/api/orders/${orderId}/cancel`,
        {},
        { headers }
      )

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.id === orderId ? response.data : order
        )
      )
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to cancel this order.'
      )
    } finally {
      setCancellingId(null)
    }
  }

  if (loading) {
    return <div className="cart-message">Loading your orders...</div>
  }

  return (
    <div className="orders-page">
      <nav className="profile-navbar">
        <Link to="/" className="brand">Twiggy Genie</Link>
        <div>
          <Link to="/">Home</Link>
          <Link to="/profile">My Account</Link>
          <Link to="/cart">Cart</Link>
        </div>
      </nav>

      <main className="orders-container">
        <div className="cart-heading">
          <span className="eyebrow">YOUR ACTIVITY</span>
          <h1>My Orders</h1>
          <p>View and manage your previous orders.</p>
        </div>

        {error && <p className="cart-error">{error}</p>}

        {orders.length === 0 ? (
          <div className="empty-cart">
            <div className="empty-cart-icon">📦</div>
            <h2>No orders yet</h2>
            <p>Your placed orders will appear here.</p>
            <Link to="/" className="continue-shopping-btn">
              Explore Restaurants
            </Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <article className="order-card" key={order.id}>
                <div className="order-card-header">
                  <div>
                    <span className="order-label">ORDER NUMBER</span>
                    <h2>{order.order_number}</h2>
                    <p>
                      {new Date(order.created_at).toLocaleString()}
                    </p>
                  </div>

                  <span
                    className={`order-status ${
                      order.status === 'cancelled'
                        ? 'status-cancelled'
                        : 'status-placed'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="order-card-items">
                  {order.items.map((item) => (
                    <div className="order-item" key={item.id}>
                      <div>
                        <strong>{item.dish_name}</strong>
                        <p>
                          ₹{Number(item.unit_price).toFixed(2)} × {item.quantity}
                        </p>
                      </div>
                      <strong>
                        ₹{Number(item.line_total).toFixed(2)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="order-card-footer">
                  <div>
                    <span>Total Amount</span>
                    <strong>
                      ₹{Number(order.total_amount).toFixed(2)}
                    </strong>
                  </div>

                  {order.status === 'placed' && (
                    <button
                      className="cancel-order-btn"
                      onClick={() => handleCancelOrder(order.id)}
                      disabled={cancellingId === order.id}
                    >
                      {cancellingId === order.id
                        ? 'Cancelling...'
                        : 'Cancel Order'}
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default Orders
