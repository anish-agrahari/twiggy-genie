import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import './App.css'

const API_URL = import.meta.env.VITE_API_BASE_URL

function Recommendations() {
  const navigate = useNavigate()

  const [recommendations, setRecommendations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [addingDishId, setAddingDishId] = useState(null)
  const [cartMessage, setCartMessage] = useState('')
  const [cartError, setCartError] = useState('')

  useEffect(() => {
    const fetchRecommendations = async () => {
      const token = sessionStorage.getItem('access_token')

      if (!token) {
        navigate('/login')
        return
      }

      try {
        const response = await axios.get(
          `${API_URL}/api/recommendations/`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        )

        setRecommendations(response.data)
      } catch (err) {
        if (err.response?.status === 401) {
          sessionStorage.removeItem('access_token')
          navigate('/login')
          return
        }

        setError(
          err.response?.data?.detail ||
          'Unable to load recommendations.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchRecommendations()
  }, [navigate])

  const handleAddToCart = async (dishId) => {
  const token = sessionStorage.getItem('access_token')

  if (!token) {
    navigate('/login')
    return
  }

  setAddingDishId(dishId)
  setCartMessage('')
  setCartError('')

  try {
    await axios.post(
      `${API_URL}/api/cart/items`,
      {
        dish_id: String(dishId),
        quantity: 1,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    )

    setCartMessage('Dish added to your cart successfully!')
  } catch (err) {
    if (err.response?.status === 401) {
      sessionStorage.removeItem('access_token')
      navigate('/login')
      return
    }

    setCartError(
      err.response?.data?.detail ||
      'Unable to add this dish to your cart.'
    )
  } finally {
    setAddingDishId(null)
  }
}

  return (
    <div className="recommendations-page">
      <h1>Recommended For You</h1>
      <p>Discover dishes selected according to your preferences.</p>

      {loading && <p>Finding the best dishes for you...</p>}

      {error && <p className="cart-error">{error}</p>}

      {!loading && !error && recommendations.length === 0 && (
        <p>No recommendations available right now.</p>
      )}

      {cartMessage && (
        <p className="cart-success">{cartMessage}</p>
    )}

        {cartError && (
        <p className="cart-error">{cartError}</p>
        )}

      {!loading && !error && recommendations.length > 0 && (
  <div className="restaurant-grid">
    {recommendations.map((dish) => (
      <div className="restaurant-card" key={dish.dish_id}>
        <div className="restaurant-info">
          <h3>{dish.dish_name}</h3>

          <p>{dish.restaurant_name}</p>
          <p>{dish.cuisine} • {dish.city}</p>

          <p>⭐ {dish.rating ?? 'Not rated'}</p>
          <p>₹{dish.price}</p>
          <p>🕒 {dish.prep_minutes} minutes</p>

          {dish.jain_friendly && (
            <p>🌱 Jain-friendly</p>
          )}

          <Link
            to={`/restaurants/${dish.restaurant_id}`}
            className="login-btn"
          >
            View Restaurant
          </Link>

          <button
            className="add-cart-btn"
            onClick={() => handleAddToCart(dish.dish_id)}
            disabled={addingDishId === dish.dish_id}
          >
            {addingDishId === dish.dish_id
                ? 'Adding...'
                : 'Add to Cart'}
            </button>
        </div>
      </div>
    ))}
  </div>
)}

      <Link to="/" className="login-btn">
        Back to Home
      </Link>
    </div>
  )
}

export default Recommendations