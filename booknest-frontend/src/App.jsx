import React from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from './context/store'
import Navbar from './components/layout/Navbar'
import Footer from './components/layout/Footer'

// Pages
import HomePage        from './pages/HomePage'
import ShopPage        from './pages/ShopPage'
import BookDetailPage  from './pages/BookDetailPage'
import CartPage        from './pages/CartPage'
import OrdersPage      from './pages/OrdersPage'
import WalletPage      from './pages/WalletPage'
import WishlistPage    from './pages/WishlistPage'
import ProfilePage     from './pages/ProfilePage'
import NotificationsPage from './pages/NotificationsPage'
import AdminPage       from './pages/AdminPage'
import { LoginPage, RegisterPage } from './pages/AuthPages'

// ── Protected Route ───────────────────────────────────────────────
function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, user } = useAuthStore()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  if (adminOnly && user?.role !== 'ADMIN') {
    return <Navigate to="/" replace />
  }
  return children
}

// ── Auth Route (redirect if already logged in) ────────────────────
function AuthRoute({ children }) {
  const { isAuthenticated } = useAuthStore()
  if (isAuthenticated) return <Navigate to="/" replace />
  return children
}

// ── Layout wrapper ────────────────────────────────────────────────
function Layout({ children, hideFooter = false }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      {!hideFooter && <Footer />}
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Layout><HomePage /></Layout>} />
      <Route path="/shop" element={<Layout><ShopPage /></Layout>} />
      <Route path="/books/:id" element={<Layout><BookDetailPage /></Layout>} />

      {/* Auth (redirect if logged in) */}
      <Route path="/login" element={<AuthRoute><LoginPage /></AuthRoute>} />
      <Route path="/register" element={<AuthRoute><RegisterPage /></AuthRoute>} />

      {/* Protected — any logged-in user */}
      <Route path="/cart" element={
        <ProtectedRoute><Layout><CartPage /></Layout></ProtectedRoute>
      } />
      <Route path="/orders" element={
        <ProtectedRoute><Layout><OrdersPage /></Layout></ProtectedRoute>
      } />
      <Route path="/wallet" element={
        <ProtectedRoute><Layout><WalletPage /></Layout></ProtectedRoute>
      } />
      <Route path="/wishlist" element={
        <ProtectedRoute><Layout><WishlistPage /></Layout></ProtectedRoute>
      } />
      <Route path="/profile" element={
        <ProtectedRoute><Layout><ProfilePage /></Layout></ProtectedRoute>
      } />
      <Route path="/notifications" element={
        <ProtectedRoute><Layout><NotificationsPage /></Layout></ProtectedRoute>
      } />

      {/* Admin only */}
      <Route path="/admin" element={
        <ProtectedRoute adminOnly>
          <Layout><AdminPage /></Layout>
        </ProtectedRoute>
      } />

      {/* 404 */}
      <Route path="*" element={
        <Layout>
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-6">
            <p className="font-display text-8xl font-bold text-amber-book/20 mb-4">404</p>
            <h1 className="font-display text-3xl text-cream-100 mb-2">Page not found</h1>
            <p className="text-cream-200/40 font-sans mb-6">This page doesn't exist in our catalogue.</p>
            <a href="/" className="btn-primary">Return Home</a>
          </div>
        </Layout>
      } />
    </Routes>
  )
}
