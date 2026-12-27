
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import './App.css'

const API_URL = import.meta.env.VITE_API_BASE_URL

const categories = [
  { name: 'All', emoji: '🍽️' },
  { name: 'Indian', emoji: '🍛' },
  { name: 'Chinese', emoji: '🍜' },
  { name: 'Italian', emoji: '🍕' },
  { name: 'Continental', emoji: '🥗' },
]

function getFoodEmoji(cuisine = '') {
  const value = cuisine.toLowerCase()

  if (value.includes('pizza') || value.includes('italian')) return '🍕'
  if (value.includes('chinese') || value.includes('asian')) return '🍜'
  if (value.includes('indian')) return '🍛'
  if (value.includes('south indian')) return '🥘'
  if (value.includes('healthy') || value.includes('salad')) return '🥗'

  return '🍽️'
}

function getPrice(priceBand) {
  const band = Number(priceBand)

  if (!Number.isFinite(band) || band < 1) return 'Price unavailable'

  return '₹'.repeat(Math.min(band, 4))
}

function App() {
  const [restaurants, setRestaurants] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Check whether a login token exists
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => Boolean(sessionStorage.getItem('access_token'))
  )

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await axios.get(
          `${API_URL}/api/restaurants/`
        )

        setRestaurants(response.data)
      } catch (err) {
        console.error('Restaurant API error:', err)
        setError(
          'Unable to load restaurants. Please check whether the backend is running.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchRestaurants()
  }, [])

  const handleLogout = () => {
    sessionStorage.removeItem('access_token')
    setIsLoggedIn(false)
  }

  const filteredRestaurants = restaurants.filter((restaurant) => {
    const matchesSearch =
      restaurant.name.toLowerCase().includes(search.toLowerCase()) ||
      (restaurant.cuisine || '').toLowerCase().includes(search.toLowerCase()) ||
      (restaurant.city || '').toLowerCase().includes(search.toLowerCase())

    const matchesCategory =
      category === 'All' ||
      (restaurant.cuisine || '').toLowerCase().includes(category.toLowerCase())

    return matchesSearch && matchesCategory
  })

  return (
    <div className="app">
      <header className="navbar">
        <Link className="brand" to="/">
          <span className="brand-icon">🌿</span>
          <span>Twiggy<span className="brand-accent">Genie</span></span>
        </Link>

        <nav className="nav-links">
          <a href="#home">Home</a>
          <a href="#restaurants">Restaurants</a>
          <a href="#about">About</a>
        </nav>

        
<div className="nav-actions">
  {isLoggedIn ? (
    <>
  <Link to="/profile" className="login-btn">
    My Account
  </Link>

  <Link to="/orders" className="login-btn">
    My Orders
  </Link>

  <Link to="/recommendations" className="login-btn">
  For You ✨
  </Link>

  <Link to="/explore" className="login-btn">
  Explore Dishes 🍽️
  </Link>

  <button className="signup-btn" onClick={handleLogout}>
    Logout
  </button>
</>
  ) : (
    <>
      <Link to="/login" className="login-btn">
        Log in
      </Link>

      <Link to="/signup" className="signup-btn">
        Sign up
      </Link>
    </>
  )}

  <Link to="/cart" className="login-btn">
    🛒 Cart
  </Link>
</div>
</header>


      <main>
        <section className="hero-section" id="home">
          <div className="hero-content">
            <span className="eyebrow">✨ GOOD FOOD, GOOD MOOD</span>

            <h1>
              Your cravings,
              <br />
              our <span>Genie.</span>
            </h1>

            <p>
              Discover delicious food from your favourite restaurants.
              Fresh flavours, delivered right to your doorstep.
            </p>

            <div className="search-box">
              <span>🔍</span>
              <input
                type="text"
                placeholder="Search restaurants, cuisines or cities..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              <button
                onClick={() =>
                  document.getElementById('restaurants')?.scrollIntoView({
                    behavior: 'smooth',
                  })
                }
              >
                Search
              </button>
            </div>

            <div className="hero-note">
              <span>✓</span> Fresh food
              <span>✓</span> Easy ordering
              <span>✓</span> Made for you
            </div>
          </div>

          <div className="hero-art">
            <div className="hero-circle">
              <span className="hero-food">🍱</span>
            </div>
            <div className="floating-card floating-top">
              ⭐ Discover great food
            </div>
            <div className="floating-card floating-bottom">
              🛵 Deliciousness on its way!
            </div>
          </div>
        </section>

        <section className="restaurants-section" id="restaurants">
          <div className="section-heading">
            <div>
              <span className="eyebrow">EXPLORE YOUR OPTIONS</span>
              <h2>Find your next favourite</h2>
              <p>Discover restaurants serving something special.</p>
            </div>

            <span className="restaurant-count">
              {loading ? 'Loading...' : `${filteredRestaurants.length} restaurants`}
            </span>
          </div>

          <div className="category-list">
            {categories.map((item) => (
              <button
                key={item.name}
                className={`category-btn ${category === item.name ? 'active' : ''}`}
                onClick={() => setCategory(item.name)}
              >
                <span>{item.emoji}</span>
                {item.name}
              </button>
            ))}
          </div>

          {loading && (
            <div className="empty-state">
              <h3>Loading restaurants...</h3>
              <p>Fetching fresh restaurant data.</p>
            </div>
          )}

          {!loading && error && (
            <div className="empty-state">
              <span>⚠️</span>
              <h3>Something went wrong</h3>
              <p>{error}</p>
              <button onClick={() => window.location.reload()}>
                Try again
              </button>
            </div>
          )}

          {!loading && !error && (
            <>
              <div className="restaurant-grid">
                {filteredRestaurants.map((restaurant) => (
                  <Link
                    to={`/restaurants/${restaurant.id}`}
                    className="restaurant-card"
                    key={restaurant.id}
                  >
                    <div className="restaurant-image">
                      <span className="food-emoji">
                        {getFoodEmoji(restaurant.cuisine)}
                      </span>
                      <span className="restaurant-tag">
                        {restaurant.is_open ? 'Open' : 'Closed'}
                      </span>
                    </div>

                    <div className="restaurant-info">
                      <div className="restaurant-title">
                        <h3>{restaurant.name}</h3>
                        <span className="rating">
                          ★ {restaurant.rating ?? 'N/A'}
                        </span>
                      </div>

                      <p>{restaurant.cuisine} · {restaurant.city}</p>

                      <div className="restaurant-meta">
                        <span>🕒 {restaurant.open_hours || 'Hours unavailable'}</span>
                        <span>{getPrice(restaurant.price_band)}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {filteredRestaurants.length === 0 && (
                <div className="empty-state">
                  <span>🔎</span>
                  <h3>No restaurants found</h3>
                  <p>Try another search or select a different category.</p>
                  <button
                    onClick={() => {
                      setSearch('')
                      setCategory('All')
                    }}
                  >
                    Clear filters
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        <section className="about-section" id="about">
          <span>🌱</span>
          <div>
            <h2>Food that feels right.</h2>
            <p>
              Twiggy Genie is here to make discovering and ordering food
              simple, enjoyable and personal.
            </p>
          </div>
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

export default App
