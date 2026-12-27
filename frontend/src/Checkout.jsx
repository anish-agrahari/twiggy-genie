
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import './App.css'

const API_URL = import.meta.env.VITE_API_BASE_URL

function Checkout() {
  const navigate = useNavigate()
  const token = sessionStorage.getItem('access_token')

  const [profile, setProfile] = useState(null)
  const [cart, setCart] = useState(null)
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [loading, setLoading] = useState(true)
  const [placingOrder, setPlacingOrder] = useState(false)
  const [error, setError] = useState('')
  const [pendingOrderId, setPendingOrderId] = useState(null)
  const [confirmation, setConfirmation] = useState(null)

  const headers = {
    Authorization: `Bearer ${token}`
  }

  useEffect(() => {
    const loadCheckout = async () => {
      if (!token) {
        navigate('/login')
        return
      }

      try {
        const [profileResponse, cartResponse] = await Promise.all([
          axios.get(`${API_URL}/api/auth/me`, { headers }),
          axios.get(`${API_URL}/api/cart/`, { headers })
        ])

        setProfile(profileResponse.data)
        setCart(cartResponse.data)
      } catch (err) {
        if (err.response?.status === 401) {
          sessionStorage.removeItem('access_token')
          navigate('/login')
        } else {
          setError(
            err.response?.data?.detail || 'Unable to load checkout details.'
          )
        }
      } finally {
        setLoading(false)
      }
    }

    loadCheckout()
  }, [])

  const handlePlaceOrder = async () => {
    setPlacingOrder(true)
    setError('')

    try {
      let orderId = pendingOrderId

      // Create the order only once.
      if (!orderId) {
        const orderResponse = await axios.post(
          `${API_URL}/api/orders/`,
          {},
          { headers }
        )

        orderId = orderResponse.data.id
        setPendingOrderId(orderId)
      }

      // Create the payment for the order.
      const paymentResponse = await axios.post(
        `${API_URL}/api/payments/`,
        {
          order_id: orderId,
          payment_method: paymentMethod
        },
        { headers }
      )

      setConfirmation({
        orderId,
        paymentStatus: paymentResponse.data.payment_status,
        paymentMethod: paymentResponse.data.payment_method,
        amount: paymentResponse.data.amount
      })
    } catch (err) {
      if (err.response?.status === 401) {
        sessionStorage.removeItem('access_token')
        navigate('/login')
        return
      }

      setError(
        err.response?.data?.detail ||
        'Unable to complete your order. Please try again.'
      )
    } finally {
      setPlacingOrder(false)
    }
  }

  if (loading) {
    return <div className="cart-message">Loading checkout...</div>
  }

  if (confirmation) {
    return (
      <div className="checkout-page">
        <div className="checkout-success">
          <div className="success-icon">✓</div>
          <h1>Order Placed Successfully!</h1>
          <p>Thank you for ordering with Twiggy Genie.</p>

          <div className="confirmation-details">
            <p>
              <strong>Order ID:</strong> #{confirmation.orderId}
            </p>
            <p>
              <strong>Amount:</strong> ₹
              {Number(confirmation.amount).toFixed(2)}
            </p>
            <p>
              <strong>Payment:</strong>{' '}
              {confirmation.paymentMethod === 'cod'
                ? 'Cash on Delivery'
                : 'Online Payment'}
            </p>
            <p>
              <strong>Payment Status:</strong>{' '}
              {confirmation.paymentStatus}
            </p>
          </div>

          <button
            className="checkout-btn"
            onClick={() => navigate('/')}
          >
            Continue Shopping
          </button>
        </div>
      </div>
    )
  }

  if (!cart?.items?.length) {
    return (
      <div className="checkout-page">
        <div className="checkout-success">
          <h2>Your cart is empty</h2>
          <Link to="/">Explore Restaurants</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="checkout-page">
      <nav className="profile-navbar">
        <Link to="/" className="brand">Twiggy Genie</Link>
        <div>
          <Link to="/">Home</Link>
          <Link to="/profile">My Account</Link>
        </div>
      </nav>

      <main className="checkout-container">
        <div className="cart-heading">
          <span className="eyebrow">ALMOST THERE</span>
          <h1>Checkout</h1>
          <p>Confirm your delivery details and payment method.</p>
        </div>

        {error && <p className="cart-error">{error}</p>}

        <div className="checkout-layout">
          <section className="checkout-details">
            <div className="checkout-card">
              <h2>Delivery Details</h2>
              <p><strong>{profile?.name}</strong></p>
              <p>{profile?.address || 'No address added'}</p>
              <p>{profile?.city}</p>

              {!profile?.address && (
                <p className="checkout-note">
                  Please add your delivery address in My Account.
                </p>
              )}

              <Link to="/profile">Edit Profile / Address</Link>
            </div>

            <div className="checkout-card">
              <h2>Payment Method</h2>

              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                />
                <span>
                  <strong>Cash on Delivery</strong>
                  <small>Pay when your order arrives.</small>
                </span>
              </label>

              <label className="payment-option">
                <input
                  type="radio"
                  name="payment"
                  value="online"
                  checked={paymentMethod === 'online'}
                  onChange={() => setPaymentMethod('online')}
                />
                <span>
                  <strong>Online Payment (Simulation)</strong>
                  <small>
                    Demo payment only. No real money will be charged.
                  </small>
                </span>
              </label>
            </div>
          </section>

          <aside className="checkout-card checkout-order-summary">
            <h2>Order Summary</h2>

            {cart.items.map((item) => (
              <div className="checkout-item" key={item.id}>
                <span>
                  {item.dish_name} × {item.quantity}
                </span>
                <strong>
                  ₹{Number(item.line_total).toFixed(2)}
                </strong>
              </div>
            ))}

            <hr />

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
              onClick={handlePlaceOrder}
              disabled={placingOrder || (!pendingOrderId && !profile?.address)}
            >
              {placingOrder
                ? 'Processing...'
                : pendingOrderId
                  ? 'Complete Payment'
                  : 'Place Order'}
            </button>

            {!profile?.address && (
              <p className="checkout-note">
                Add a delivery address before placing your order.
              </p>
            )}
          </aside>
        </div>
      </main>
    </div>
  )
}

export default Checkout
