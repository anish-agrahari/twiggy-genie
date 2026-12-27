
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import './index.css'
import Profile from './Profile.jsx'
import Cart from './Cart.jsx'
import Checkout from './Checkout.jsx'
import Orders from './Orders.jsx'
import Recommendations from './Recommendations.jsx'
import ExploreDishes from './ExploreDishes.jsx'

import App from './App.jsx'
import RestaurantDetails from './RestaurantDetails.jsx'
import Login from './Login.jsx'
import Signup from './Signup.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/restaurants/:restaurantId" element={<RestaurantDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/recommendations" element={<Recommendations />} />
        <Route path="/explore" element={<ExploreDishes />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
