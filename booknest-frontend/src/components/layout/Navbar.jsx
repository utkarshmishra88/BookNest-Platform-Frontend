import React, { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, Bell, Search, Menu, X, BookOpen, Heart, User, LogOut, Settings, Package, Wallet } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useAuthStore, useCartStore } from '../../context/store'
import { notificationAPI, cartAPI } from '../../services/api'
import { NotifDot, Spinner } from '../ui'
import toast from 'react-hot-toast'

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { isAuthenticated, user, logout } = useAuthStore()
  const { itemCount, setItemCount } = useCartStore()

  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [scrolled, setScrolled] = useState(false)

  const searchRef = useRef(null)
  const profileRef = useRef(null)
  const notifRef = useRef(null)

  // Scroll effect
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Focus search input
  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 100)
  }, [searchOpen])

  // Close dropdowns on outside click
  useEffect(() => {
    const handler = (e) => {
      if (!profileRef.current?.contains(e.target)) setProfileOpen(false)
      if (!notifRef.current?.contains(e.target)) setNotifOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Fetch unread count
  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['unread-count'],
    queryFn: async () => {
      const r = await notificationAPI.getUnread()
      return r.data
    },
    enabled: isAuthenticated,
    refetchInterval: 30000,
  })

  // Fetch cart count
  const { data: cart } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const r = await cartAPI.getCart()
      return r.data
    },
    enabled: isAuthenticated,
    onSuccess: (d) => setItemCount(d?.items?.length ?? 0),
  })

  // Fetch notifications preview
  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications-preview'],
    queryFn: async () => {
      const r = await notificationAPI.getAll()
      return r.data?.slice(0, 5) ?? []
    },
    enabled: isAuthenticated && notifOpen,
  })

  const handleSearch = (e) => {
    e.preventDefault()
    if (query.trim()) {
      navigate(`/shop?keyword=${encodeURIComponent(query.trim())}`)
      setSearchOpen(false)
      setQuery('')
    }
  }

  const handleLogout = async () => {
    try { await notificationAPI.getUnread() } catch (_) {}
    logout()
    toast.success('Logged out successfully')
    navigate('/')
    setProfileOpen(false)
  }

  const navLinks = [
    { to: '/shop',      label: 'Catalogue' },
    { to: '/wishlist',  label: 'Wishlist' },
    { to: '/orders',    label: 'Orders' },
  ]

  const cartCount = cart?.items?.length ?? itemCount

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-ink-950/95 backdrop-blur-xl border-b border-white/[0.06] shadow-book'
          : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 flex-shrink-0 group">
            <div className="w-8 h-8 rounded-lg bg-amber-600/20 border border-amber-600/40 flex items-center justify-center group-hover:bg-amber-600/30 transition-colors">
              <BookOpen size={16} className="text-amber-600" />
            </div>
            <span className="font-display text-lg font-semibold text-cream-100 hidden sm:block">
              Book<span className="text-amber-600">Nest</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(l => (
              <Link
                key={l.to}
                to={l.to}
                className={`px-3 py-2 rounded-lg text-sm font-sans transition-colors duration-200 ${
                  location.pathname === l.to
                    ? 'text-amber-600 bg-amber-600/10'
                    : 'text-cream-200/70 hover:text-cream-100 hover:bg-white/[0.04]'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Search bar (desktop) */}
          <div className="hidden lg:flex flex-1 max-w-xs">
            <form onSubmit={handleSearch} className="relative w-full">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-200/30 pointer-events-none" />
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search books, authors…"
                className="input pl-9 py-2 text-xs h-9 bg-ink-800/50"
              />
            </form>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-1">

            {/* Mobile search toggle */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="lg:hidden btn-ghost p-2.5 rounded-xl"
            >
              <Search size={18} />
            </button>

            {isAuthenticated ? (
              <>
                {/* Notifications */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={() => setNotifOpen(!notifOpen)}
                    className="relative btn-ghost p-2.5 rounded-xl"
                  >
                    <Bell size={18} />
                    <NotifDot count={unreadCount} />
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 top-full mt-2 w-80 card shadow-book animate-scale-in overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
                        <span className="text-sm font-sans font-medium text-cream-100">Notifications</span>
                        {unreadCount > 0 && (
                          <button
                            onClick={async () => {
                              await notificationAPI.markAllRead()
                              setNotifOpen(false)
                            }}
                            className="text-xs text-amber-600 hover:text-amber-500 transition-colors font-sans"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="text-center text-cream-200/40 text-xs py-8 font-sans">No notifications yet</p>
                        ) : (
                          notifications.map(n => (
                            <div key={n.notificationId} className={`px-4 py-3 border-b border-white/[0.04] hover:bg-white/[0.02] transition-colors ${!n.isRead ? 'bg-amber-book/[0.03]' : ''}`}>
                              <div className="flex items-start gap-2.5">
                                {!n.isRead && <div className="w-1.5 h-1.5 rounded-full bg-amber-book mt-1.5 flex-shrink-0" />}
                                <div className={!n.isRead ? '' : 'ml-4'}>
                                  <span className="badge badge-blue text-[10px] mb-1">{n.type}</span>
                                  <p className="text-xs text-cream-200/70 font-sans leading-relaxed">{n.message}</p>
                                  <p className="text-[10px] text-cream-200/30 font-sans mt-1">
                                    {new Date(n.createdAt).toLocaleDateString('en-IN')}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                      <Link
                        to="/notifications"
                        onClick={() => setNotifOpen(false)}
                        className="block text-center text-xs text-amber-book hover:text-amber-warm py-3 font-sans border-t border-white/[0.06] transition-colors"
                      >
                        View all notifications
                      </Link>
                    </div>
                  )}
                </div>

                {/* Cart */}
                <Link to="/cart" className="relative btn-ghost p-2.5 rounded-xl">
                  <ShoppingCart size={18} />
                  {cartCount > 0 && <NotifDot count={cartCount} />}
                </Link>

                {/* Profile dropdown */}
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl hover:bg-white/[0.04] transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-amber-book/20 border border-amber-book/30 flex items-center justify-center">
                      <span className="text-xs font-sans font-semibold text-amber-book">
                        {user?.fullName?.[0]?.toUpperCase() ?? 'U'}
                      </span>
                    </div>
                    <span className="text-xs font-sans text-cream-200/70 hidden sm:block max-w-[80px] truncate">
                      {user?.fullName?.split(' ')[0] ?? 'Account'}
                    </span>
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 top-full mt-2 w-52 card shadow-book animate-scale-in overflow-hidden">
                      <div className="px-4 py-3 border-b border-white/[0.06]">
                        <p className="text-sm font-sans font-medium text-cream-100 truncate">{user?.fullName}</p>
                        <p className="text-xs text-cream-200/40 font-sans truncate">{user?.email}</p>
                      </div>
                      {[
                        { to: '/profile',       icon: User,     label: 'My Profile' },
                        { to: '/orders',        icon: Package,  label: 'My Orders' },
                        { to: '/wallet',        icon: Wallet,   label: 'Wallet' },
                        { to: '/wishlist',      icon: Heart,    label: 'Wishlist' },
                        { to: '/notifications', icon: Bell,     label: 'Notifications' },
                      ].map(item => (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-cream-200/60 hover:text-cream-100 hover:bg-white/[0.04] transition-colors font-sans"
                        >
                          <item.icon size={14} />
                          {item.label}
                        </Link>
                      ))}
                      <div className="border-t border-white/[0.06]">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-rose-book hover:bg-rose-book/[0.06] transition-colors font-sans"
                        >
                          <LogOut size={14} />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login"    className="btn-ghost text-sm px-3 py-2">Sign In</Link>
                <Link to="/register" className="btn-primary text-sm px-4 py-2">Join Free</Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden btn-ghost p-2.5 rounded-xl"
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile search */}
        {searchOpen && (
          <div className="lg:hidden px-4 pb-3 border-b border-white/[0.06] bg-ink-950/95 backdrop-blur-xl animate-fade-in">
            <form onSubmit={handleSearch} className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-200/30 pointer-events-none" />
              <input
                ref={searchRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search books, authors…"
                className="input pl-9 py-2.5 text-sm"
              />
            </form>
          </div>
        )}

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-white/[0.06] bg-ink-950/98 backdrop-blur-xl animate-fade-in">
            <div className="px-4 py-3 space-y-1">
              {navLinks.map(l => (
                <Link
                  key={l.to}
                  to={l.to}
                  onClick={() => setMenuOpen(false)}
                  className={`nav-item ${location.pathname === l.to ? 'active' : ''}`}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Spacer */}
      <div className="h-16" />
    </>
  )
}
