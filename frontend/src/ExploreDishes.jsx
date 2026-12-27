import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import './App.css'

const API_URL = import.meta.env.VITE_API_BASE_URL

function ExploreDishes() {
    const [dishes, setDishes] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const [currentPage, setCurrentPage] = useState(1)
    const [pageSize] = useState(100)

    const [hasMore, setHasMore] = useState(false)
    const [totalCount, setTotalCount] = useState(0)

    const [search, setSearch] = useState('')
    const [vegType, setVegType] = useState('')
    const [maxPrice, setMaxPrice] = useState('')
    const [minRating, setMinRating] = useState('')
    const [cuisine, setCuisine] = useState('')
    const [jainFriendly, setJainFriendly] = useState(false)
    const [sort, setSort] = useState('')

    const fetchDishes = async (page = currentPage) => {
        setLoading(true)
        setError('')

        try {
            const params = {}
            params.skip = (page - 1) * pageSize
            params.limit = pageSize

            if (search.trim()) params.search = search.trim()
            if (vegType) params.veg_type = vegType
            if (cuisine) params.cuisine = cuisine
            if (maxPrice) params.max_price = Number(maxPrice)
            if (minRating) params.min_rating = Number(minRating)
            if (jainFriendly) params.jain_friendly = true
            if (sort) params.sort_by = sort

            const response = await axios.get(
                `${API_URL}/api/dishes/`,
                { params }
            )

            setDishes(response.data)
            setHasMore(response.data.length === pageSize)
            setTotalCount(Number(response.headers['x-total-count'] || 0))
        } catch (err) {
            setError(
                err.response?.data?.detail ||
                'Unable to load dishes.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDishes()
    }, [])

    return (
        <div className="explore-page">
            <h1>Explore Dishes 🍽️</h1>
            <p>Find your favourite food from Twiggy Genie restaurants.</p>

            <Link to="/" className="login-btn">
                Back to Home
            </Link>

            <div className="dish-filters">
                <input
                    type="text"
                    placeholder="Search dishes..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    value={vegType}
                    onChange={(e) => setVegType(e.target.value)}
                >
                    <option value="">All Food Types</option>
                    <option value="veg">Vegetarian</option>
                    <option value="nonveg">Non-Vegetarian</option>
                    <option value="egg">Egg</option>
                </select>

                <input
                    type="number"
                    placeholder="Maximum price"
                    min="1"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                />

                <select
                    value={minRating}
                    onChange={(e) => setMinRating(e.target.value)}
                >
                    <option value="">All Ratings</option>
                    <option value="3">3+ Stars</option>
                    <option value="4">4+ Stars</option>
                    <option value="4.5">4.5+ Stars</option>
                </select>

                <label>
                    <input
                        type="checkbox"
                        checked={jainFriendly}
                        onChange={(e) => setJainFriendly(e.target.checked)}
                    />
                    Jain-friendly only
                </label>

                <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                >
                    <option value="">Default Sorting</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="rating_desc">Highest Rated</option>
                </select>

                <select
                    value={cuisine}
                    onChange={(e) => setCuisine(e.target.value)}
                >
                    <option value="">All Cuisines</option>
                    <option value="Indian">Indian</option>
                    <option value="North Indian">North Indian</option>
                    <option value="South Indian">South Indian</option>
                    <option value="Chinese">Chinese</option>
                    <option value="Italian">Italian</option>
                    <option value="Continental">Continental</option>
                </select>

                <button
                    onClick={() => {
                        setCurrentPage(1)
                        fetchDishes(1)
                    }}
                    className="add-cart-btn"
                >
                    Search Dishes
                </button>
            </div>

            {loading && <p>Loading dishes...</p>}
            {error && <p className="cart-error">{error}</p>}

            {!loading && !error && (
                <p>
                    {totalCount} dishes found · Page {currentPage} of{' '}
                    {Math.max(1, Math.ceil(totalCount / pageSize))}
                </p>
            )}

            {!loading && !error && dishes.length > 0 && (
                <div className="restaurant-grid">
                    {dishes.map((dish) => (
                        <div className="restaurant-card" key={dish.id}>
                            <div className="restaurant-info">
                                <h3>{dish.name}</h3>

                                <p>
                                    🏪 {dish.restaurant_name || 'Restaurant unavailable'}
                                </p>

                                <p>
                                    🍽️ {dish.cuisine || 'Cuisine unavailable'}
                                </p>

                                <p>
                                    {dish.veg_type === 'veg'
                                        ? '🟢 Vegetarian'
                                        : dish.veg_type === 'egg'
                                            ? '🥚 Egg'
                                            : '🔴 Non-Vegetarian'}
                                </p>

                                <p>⭐ {dish.rating ?? 'Not rated'}</p>
                                <p>₹{dish.price}</p>
                                <p>🌶️ Spice level: {dish.spice_level ?? 'N/A'}</p>
                                <p>🕒 {dish.prep_minutes ?? 'N/A'} minutes</p>

                                {dish.jain_friendly && (
                                    <p>🌱 Jain-friendly</p>
                                )}

                                <Link
                                    to={`/restaurants/${dish.restaurant_id}`}
                                    className="login-btn"
                                >
                                    View Restaurant
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {!loading && !error && dishes.length === 0 && (
                <p>No dishes found. Try changing your filters.</p>
            )}

            {!loading && !error && dishes.length > 0 && (
                <div className="pagination">
                    <button
                        className="add-cart-btn"
                        disabled={currentPage === 1}
                        onClick={() => {
                            const previousPage = currentPage - 1
                            setCurrentPage(previousPage)
                            fetchDishes(previousPage)
                        }}
                    >
                        Previous
                    </button>

                    <span>Page {currentPage}</span>

                    <button
                        className="add-cart-btn"
                        disabled={!hasMore}
                        onClick={() => {
                            const nextPage = currentPage + 1
                            setCurrentPage(nextPage)
                            fetchDishes(nextPage)
                        }}
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    )
}

export default ExploreDishes