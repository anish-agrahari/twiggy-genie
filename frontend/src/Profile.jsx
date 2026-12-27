
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import './App.css'

const API_URL = import.meta.env.VITE_API_BASE_URL

function Profile() {
  const navigate = useNavigate()

  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const fetchProfile = async () => {
      const token = sessionStorage.getItem('access_token')

      if (!token) {
        navigate('/login')
        return
      }

      try {
        const response = await axios.get(`${API_URL}/api/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })

        setProfile(response.data)
      } catch (err) {
        if (err.response?.status === 401) {
          sessionStorage.removeItem('access_token')
          navigate('/login')
        } else {
          setError('Unable to load your profile. Please try again.')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [navigate])

  const handleChange = (event) => {
    const { name, value } = event.target

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleAllergenChange = (event) => {
    const { value, checked } = event.target

    setProfile((previous) => ({
      ...previous,
      allergens: checked
        ? [...(previous.allergens || []), value]
        : (previous.allergens || []).filter((item) => item !== value),
    }))
  }

  const handleSave = async (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    setSaving(true)

    try {
      const token = sessionStorage.getItem('access_token')

      const response = await axios.patch(
        `${API_URL}/api/auth/me`,
        {
          name: profile.name,
          diet: profile.diet,
          allergens: profile.allergens,
          address: profile.address || null,
          city: profile.city,
          budget: Number(profile.budget),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      )

      setProfile(response.data)
      setMessage('Profile updated successfully!')
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        'Unable to update your profile. Please try again.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem('access_token')
    navigate('/login')
  }

  if (loading) {
    return <div className="profile-message">Loading your profile...</div>
  }

  if (!profile) {
    return (
      <div className="profile-message">
        {error || 'Profile unavailable.'}
        <p><Link to="/">Back to home</Link></p>
      </div>
    )
  }

  const allergenOptions = [
    'peanuts', 'dairy', 'gluten', 'soy', 'shellfish', 'eggs',
  ]

  return (
    <div className="profile-page">
      <header className="profile-navbar">
        <Link to="/" className="brand">
          🌿 Twiggy<span className="brand-accent">Genie</span>
        </Link>

        <div>
          <Link to="/">Home</Link>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="profile-container">
        <div className="profile-heading">
          <span className="eyebrow">YOUR ACCOUNT</span>
          <h1>My Profile</h1>
          <p>Manage your personal information and food preferences.</p>
        </div>

        <form className="profile-card" onSubmit={handleSave}>
          <h2>Personal information</h2>

          <label htmlFor="profile-name">Full name</label>
          <input
            id="profile-name"
            name="name"
            value={profile.name || ''}
            onChange={handleChange}
            minLength={2}
            maxLength={100}
            required
          />

          <label>Email address</label>
          <input value={profile.email || ''} disabled />

          <label htmlFor="profile-city">City</label>
          <input
            id="profile-city"
            name="city"
            value={profile.city || ''}
            onChange={handleChange}
            minLength={2}
            maxLength={100}
            required
          />

          <label htmlFor="profile-address">Delivery address</label>
          <textarea
            id="profile-address"
            name="address"
            value={profile.address || ''}
            onChange={handleChange}
            rows={3}
            maxLength={500}
          />

          <hr />

          <h2>Food preferences</h2>

          <label htmlFor="profile-diet">Diet preference</label>
          <select
            id="profile-diet"
            name="diet"
            value={profile.diet || 'veg'}
            onChange={handleChange}
          >
            <option value="veg">Vegetarian</option>
            <option value="jain">Jain</option>
            <option value="eggetarian">Eggetarian</option>
            <option value="nonveg">Non-vegetarian</option>
          </select>

          <label>Allergens</label>
          <div className="profile-allergens">
            {allergenOptions.map((allergen) => (
              <label key={allergen}>
                <input
                  type="checkbox"
                  value={allergen}
                  checked={(profile.allergens || []).includes(allergen)}
                  onChange={handleAllergenChange}
                />
                {allergen.charAt(0).toUpperCase() + allergen.slice(1)}
              </label>
            ))}
          </div>

          <label htmlFor="profile-budget">Food budget (₹)</label>
          <input
            id="profile-budget"
            name="budget"
            type="number"
            min={1}
            max={100000}
            value={profile.budget ?? 500}
            onChange={handleChange}
            required
          />

          {error && <p className="auth-error">{String(error)}</p>}
          {message && <p className="profile-success">{message}</p>}

          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      </main>
    </div>
  )
}

export default Profile