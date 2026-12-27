
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import './App.css'

const API_URL = import.meta.env.VITE_API_BASE_URL

function Cart() {
  const navigate = useNavigate()

  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingItem, setUpdatingItem] = useState(null)

  const token = sessionStorage.getItem('access_token')

  const fetchCart = async () => {
    if (!token) {
      navigate('/login')
      return
    }

    try {
      const response = await axios.get(`${API_URL}/api/cart/`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setCart(response.data)
      setError('')
    } catch (err) {
      if (err.response?.status === 401) {
        sessionStorage.removeItem('access_token')
        navigate('/login')
      } else if (err.response?.status === 404) {
        setCart({ items: [], subtotal: 0 })
      } else {
        setError(err.response?.data?.detail || 'Unable to load your cart.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCart()
  }, [])

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1 || quantity > 20) return

    setUpdatingItem(itemId)
    setError('')

    try {
      const response = await axios.patch(
        `${API_URL}/api/cart/items/${itemId}`,
        { quantity },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setCart(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to update quantity.')
    } finally {
      setUpdatingItem(null)
    }
  }

  const removeItem = async (itemId) => {
    setUpdatingItem(itemId)
    setError('')

    try {
      const response = await axios.delete(
        `${API_URL}/api/cart/items/${itemId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      )
      setCart(response.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Unable to remove this dish.')
    } finally {
      setUpdatingItem(null)
    }
  }

  if (loading) return <div className="cart-message">Loading your cart...</div>

  return (
    <div className="cart-page">
      <nav className="profile-navbar">
        <Link to="/" className="brand">Twiggy Genie</Link>
        <div>
          <Link to="/">Home</Link>
          <Link to="/profile">My Account</Link>
        </div>
      </nav>

      <main className="cart-container">
        <div className="cart-heading">
          <span className="eyebrow">YOUR ORDER</span>
          <h1>My Cart</h1>
          <p>Review your delicious choices before checkout.</p>
        </div>

        {error && <p className="cart-error">{error}</p>}

        {!cart?.items?.length ? (
          <div className="empty-cart">
            <div className="empty-cart-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added any dishes yet.</p>
            <Link to="/" className="continue-shopping-btn">
              Explore Restaurants
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <section className="cart-items">
              {cart.items.map((item) => (
                <article className="cart-item" key={item.id}>
                  <div className="cart-item-info">
                    <h3>{item.dish_name}</h3>
                    <p>₹{Number(item.unit_price).toFixed(2)} each</p>
                    <strong>
                      ₹{Number(item.line_total).toFixed(2)}
                    </strong>
                  </div>

                  <div className="cart-item-actions">
                    <div className="quantity-control">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={updatingItem === item.id || item.quantity <= 1}
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={updatingItem === item.id || item.quantity >= 20}
                      >
                        +
                      </button>
                    </div>

                    <button
                      className="remove-cart-btn"
                      onClick={() => removeItem(item.id)}
                      disabled={updatingItem === item.id}
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </section>

            <aside className="cart-summary">
              <h2>Order Summary</h2>
              <div className="summary-row">
                <span>Subtotal</span>
                <strong>₹{Number(cart.subtotal).toFixed(2)}</strong>
              </div>
              <div className="summary-row">
                <span>Delivery Fee</span>
                <strong>Free</strong>
              </div>
              <hr />
              <div className="summary-row summary-total">
                <span>Total</span>
                <strong>₹{Number(cart.subtotal).toFixed(2)}</strong>
              </div>
              <button
                className="checkout-btn"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout
              </button>
            </aside>
          </div>
        )}
      </main>
    </div>
  )
}

export default Cart
