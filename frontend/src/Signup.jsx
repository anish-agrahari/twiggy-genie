
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import './App.css'

const API_URL = import.meta.env.VITE_API_BASE_URL

function Signup() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    diet: 'veg',
    allergens: [],
    city: '',
    address: '',
    budget: 500,
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleAllergenChange = (event) => {
    const { value, checked } = event.target

    setForm((previous) => ({
      ...previous,
      allergens: checked
        ? [...previous.allergens, value]
        : previous.allergens.filter((item) => item !== value),
    }))
  }

  const handleSignup = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      await axios.post(`${API_URL}/api/auth/register`, {
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        city: form.city.trim(),
        address: form.address.trim() || null,
        budget: Number(form.budget),
      })

      navigate('/login', {
        state: { message: 'Account created successfully. Please log in.' },
      })
    } catch (err) {
      console.error('Signup error:', err)
      setError(
        err.response?.data?.detail ||
        'Registration failed. Please check your details and try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card signup-card">
        <Link to="/" className="brand auth-brand">
          🌿 Twiggy<span className="brand-accent">Genie</span>
        </Link>

        <span className="eyebrow">JOIN TWIGGY GENIE</span>
        <h1>Create your account</h1>
        <p className="auth-subtitle">
          Tell us a little about yourself to get started.
        </p>

        <form onSubmit={handleSignup} className="auth-form">
          <label htmlFor="name">Full name</label>
          <input
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Your name"
            minLength={2}
            maxLength={100}
            required
          />

          <label htmlFor="signup-email">Email address</label>
          <input
            id="signup-email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            required
          />

          <label htmlFor="signup-password">Password</label>
          <input
            id="signup-password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="At least 8 characters"
            minLength={8}
            maxLength={128}
            required
          />

          <label htmlFor="diet">Food preference</label>
          <select
            id="diet"
            name="diet"
            value={form.diet}
            onChange={handleChange}
          >
            <option value="veg">Vegetarian</option>
            <option value="jain">Jain</option>
            <option value="eggetarian">Eggetarian</option>
            <option value="nonveg">Non-vegetarian</option>
          </select>

          <label>Allergens (optional)</label>
          <div className="allergen-options">
            {['peanuts', 'dairy', 'gluten', 'soy', 'shellfish', 'eggs'].map(
              (allergen) => (
                <label key={allergen} className="allergen-option">
                  <input
                    type="checkbox"
                    value={allergen}
                    checked={form.allergens.includes(allergen)}
                    onChange={handleAllergenChange}
                  />
                  {allergen.charAt(0).toUpperCase() + allergen.slice(1)}
                </label>
              )
            )}
          </div>

          <label htmlFor="city">City</label>
          <input
            id="city"
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="e.g. Mumbai"
            minLength={2}
            maxLength={100}
            required
          />

          <label htmlFor="address">Delivery address (optional)</label>
          <textarea
            id="address"
            name="address"
            value={form.address}
            onChange={handleChange}
            placeholder="Enter your delivery address"
            rows={3}
          />

          <label htmlFor="budget">Food budget (₹)</label>
          <input
            id="budget"
            name="budget"
            type="number"
            value={form.budget}
            onChange={handleChange}
            min={1}
            max={100000}
            required
          />

          {error && <p className="auth-error">{String(error)}</p>}

          <button type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>

        <Link to="/" className="auth-back">
          ← Back to restaurants
        </Link>
      </div>
    </div>
  )
}

export default Signup