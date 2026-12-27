
import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import './App.css'

const API_URL = import.meta.env.VITE_API_BASE_URL

function getDishEmoji(name = '') {
  const dish = name.toLowerCase()

  if (dish.includes('pizza')) return '🍕'
  if (dish.includes('dosa')) return '🥞'
  if (dish.includes('biryani')) return '🍛'
  if (dish.includes('chicken')) return '🍗'
  if (dish.includes('burger')) return '🍔'
  if (dish.includes('noodle')) return '🍜'
  if (dish.includes('rice')) return '🍚'
  if (dish.includes('samosa')) return '🥟'
  if (dish.includes('vada')) return '🍩'
  if (dish.includes('idli')) return '🥘'
  if (dish.includes('salad')) return '🥗'
  if (dish.includes('sandwich')) return '🥪'
  if (dish.includes('cake')) return '🍰'
  if (dish.includes('ice cream')) return '🍨'
  if (dish.includes('paneer')) return '🍲'

  return '🍽️'
}

function RestaurantDetails() {
  const { restaurantId } = useParams()

  const navigate = useNavigate()

  const [addingDishId, setAddingDishId] = useState(null)
  const [cartMessage, setCartMessage] = useState('')
  const [cartError, setCartError] = useState('')

  const [restaurant, setRestaurant] = useState(null)
  const [dishes, setDishes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
      err.response?.data?.detail || 'Unable to add this dish to your cart.'
    )
  } finally {
    setAddingDishId(null)
  }
}

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true)
        setError('')

        const [restaurantResponse, dishesResponse] = await Promise.all([
          axios.get(`${API_URL}/api/restaurants/${restaurantId}`),
          axios.get(`${API_URL}/api/dishes/`, {
            params: { restaurant_id: restaurantId },
          }),
        ])

        setRestaurant(restaurantResponse.data)
        setDishes(dishesResponse.data)
      } catch (err) {
        console.error('Restaurant details error:', err)
        setError('Unable to load restaurant details. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchDetails()
  }, [restaurantId])

  if (loading) {
    return (
      <div className="details-message">
        <span>🍽️</span>
        <h2>Preparing your menu...</h2>
        <p>Please wait while we load the restaurant details.</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="details-message">
        <span>⚠️</span>
        <h2>Something went wrong</h2>
        <p>{error}</p>
        <Link to="/" className="details-back-button">
          Back to restaurants
        </Link>
      </div>
    )
  }

  return (
    <div className="app restaurant-details-page">
      <header className="navbar">
        <Link className="brand" to="/">
          <span>🌿</span>
          <span>Twiggy<span className="brand-accent">Genie</span></span>
        </Link>

        <Link to="/" className="details-back-button">
          ← Back to restaurants
        </Link>
      </header>

      <main className="details-main">
        <section className="restaurant-profile">
          <div className="restaurant-profile-content">
            <span className="eyebrow">YOUR NEXT FOOD EXPERIENCE</span>

            <h1>{restaurant.name}</h1>

            <p className="restaurant-location">
              🍴 {restaurant.cuisine} <span>·</span> 📍 {restaurant.city}
            </p>

            <div className="restaurant-highlights">
              <span className="detail-rating">
                ★ {restaurant.rating ?? 'Not rated'}
              </span>

              <span className={restaurant.is_open ? 'detail-open' : 'detail-closed'}>
                {restaurant.is_open ? '● Open now' : '● Currently closed'}
              </span>

              {restaurant.price_band != null && (
                <span className="detail-price">
                  {'₹'.repeat(Math.max(1, Math.min(4, restaurant.price_band)))}
                </span>
              )}
            </div>

            {restaurant.description && (
              <p className="restaurant-description">
                {restaurant.description}
              </p>
            )}

            {restaurant.open_hours && (
              <p className="restaurant-hours">
                🕒 Opening hours: {restaurant.open_hours}
              </p>
            )}
          </div>

          <div className="restaurant-profile-art">
            <span>{getDishEmoji(restaurant.cuisine)}</span>
            <p>Made with flavour ❤️</p>
          </div>
        </section>

        <section className="menu-section">
            {cartMessage && (
        <p className="cart-success">{cartMessage}</p>
        )}

        {cartError && (
        <p className="cart-error">{cartError}</p>
        )}
          <div className="menu-section-heading">
            <div>
              <span className="eyebrow">MADE FRESH FOR YOU</span>
              <h2>Explore the menu</h2>
              <p>Find something delicious to enjoy today.</p>
            </div>

            <span className="dish-count">
              {dishes.length} {dishes.length === 1 ? 'dish' : 'dishes'}
            </span>
          </div>

          <div className="restaurant-grid dish-grid">
            {dishes.map((dish) => (
              <article className="restaurant-card dish-card" key={dish.id}>
                <div className="restaurant-image dish-image">
                  <span className="food-emoji">
                    {getDishEmoji(dish.name)}
                  </span>

                  <span className={`dish-type ${dish.veg_type}`}>
                    {dish.veg_type === 'veg'
                      ? '🟢 Vegetarian'
                      : dish.veg_type === 'nonveg'
                        ? '🔴 Non-vegetarian'
                        : '🟡 Egg'}
                  </span>
                </div>

                <div className="restaurant-info dish-info">
                  <div className="restaurant-title">
                    <h3>{dish.name}</h3>

                    {dish.rating != null && (
                      <span className="rating">
                        ★ {Number(dish.rating).toFixed(1)}
                      </span>
                    )}
                  </div>

                  <div className="dish-features">
                    {dish.jain_friendly && (
                      <span>🌱 Jain friendly</span>
                    )}

                    {dish.spice_level && (
                      <span>🌶️ {dish.spice_level}</span>
                    )}
                  </div>

                  <div className="restaurant-meta dish-meta">
                    <strong>₹{Number(dish.price).toFixed(2)}</strong>

                {dish.prep_minutes != null && (
                <span>🕒 {dish.prep_minutes} min</span>
                    )}
                    </div>

                <button
                className="add-cart-btn"
                onClick={() => handleAddToCart(dish.id)}
                disabled={addingDishId === dish.id || !restaurant.is_open}
                >
                {addingDishId === dish.id
                ? 'Adding...'
                : restaurant.is_open
                ? '🛒 Add to Cart'
                : 'Restaurant Closed'}
            </button>
                </div>
              </article>
            ))}
          </div>

          {dishes.length === 0 && (
            <div className="empty-state">
              <span>🍽️</span>
              <h3>No dishes available</h3>
              <p>This restaurant has no dishes listed yet.</p>
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <Link className="brand" to="/">
          🌿 Twiggy<span className="brand-accent">Genie</span>
        </Link>
        <p>Made with care. Served with flavour. © 2026 Twiggy Genie.</p>
      </footer>
    </div>
  )
}

export default RestaurantDetails
