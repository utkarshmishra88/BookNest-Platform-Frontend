import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { BookOpen, Eye, EyeOff, Github } from 'lucide-react'
import { authDirectAPI } from '../services/api'
import { useAuthStore } from '../context/store'
import { Field, Spinner } from '../components/ui'
import toast from 'react-hot-toast'
import api from '../services/axiosConfig';

function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-ink-900 to-ink-950">
        <div className="absolute inset-0 opacity-10"
          style={{ background: 'radial-gradient(ellipse at 30% 60%, #ffffff 0%, transparent 50%)' }} />
        <div className="absolute inset-0 bg-paper opacity-30" />

        <div className="relative flex flex-col justify-between p-12 w-full h-full">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-600/20 border border-amber-600/40 flex items-center justify-center">
              <BookOpen size={18} className="text-amber-600" />
            </div>
            <span className="font-display text-xl font-semibold text-cream-100">
              Book<span className="text-amber-600">Nest</span>
            </span>
          </Link>
          <div>
            <blockquote className="font-display text-3xl italic text-cream-100/90 leading-relaxed mb-6">
              "A reader lives a thousand lives before he dies. The man who never reads lives only one."
            </blockquote>
            <cite className="text-cream-200/70 font-sans text-sm not-italic">— George R.R. Martin</cite>
          </div>
          <div className="flex items-center gap-6">
            {[['10K+','Books'],['50K+','Readers'],['4.9★','Rating']].map(([n,l]) => (
              <div key={l}>
                <p className="font-display text-2xl font-bold text-amber-600">{n}</p>
                <p className="text-xs text-cream-200/60 font-sans">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-ink-950">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <Link to="/" className="flex items-center gap-2.5 justify-center mb-8 lg:hidden">
            <div className="w-9 h-9 rounded-xl bg-amber-600/20 border border-amber-600/40 flex items-center justify-center">
              <BookOpen size={18} className="text-amber-600" />
            </div>
            <span className="font-display text-xl font-semibold text-cream-100">
              Book<span className="text-amber-600">Nest</span>
            </span>
          </Link>

          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold text-cream-100 mb-2">{title}</h1>
            <p className="text-cream-200/50 font-sans text-sm">{subtitle}</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  )
}

// ── LOGIN ─────────────────────────────────────────────────────────
export function LoginPage() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [showPwd, setShowPwd] = useState(false)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm()

  const onSubmit = async (data) => {
    try {
      const res = await authDirectAPI.login({ email: data.email, password: data.password })
      const token = res.data.token
      // Fetch profile
      const profileRes = await authDirectAPI.profile()
      // The profile endpoint needs the token — set it temporarily
      setAuth(token, profileRes.data)
      toast.success('Welcome back!')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || err.response?.data || 'Invalid credentials')
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your BookNest account">
      {/* GitHub OAuth */}
      <a
        href="http://localhost:8081/oauth2/authorization/github"
        className="btn-secondary w-full justify-center mb-6"
      >
        <Github size={16} />
        Continue with GitHub
      </a>

      <div className="relative flex items-center gap-3 mb-6">
        <div className="flex-1 h-px bg-white/[0.06]" />
        <span className="text-xs text-cream-200/30 font-sans">or sign in with email</span>
        <div className="flex-1 h-px bg-white/[0.06]" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Field label="Email address" error={errors.email?.message}>
          <input
            {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })}
            type="email"
            placeholder="you@example.com"
            className="input"
            autoComplete="email"
          />
        </Field>

        <Field label="Password" error={errors.password?.message}>
          <div className="relative">
            <input
              {...register('password', { required: 'Password is required' })}
              type={showPwd ? 'text' : 'password'}
              placeholder="Your password"
              className="input pr-10"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPwd(!showPwd)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-cream-200/30 hover:text-cream-200/70 transition-colors"
            >
              {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </Field>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center py-3">
          {isSubmitting ? <Spinner size={16} /> : 'Sign In'}
        </button>
      </form>

      <p className="text-center text-sm text-cream-200/40 font-sans mt-6">
        Don't have an account?{' '}
        <Link to="/register" className="text-amber-book hover:text-amber-warm transition-colors">
          Create one free
        </Link>
      </p>
    </AuthLayout>
  )
}

// ── REGISTER ──────────────────────────────────────────────────────
export function RegisterPage() {
  const navigate = useNavigate()
  const { setAuth } = useAuthStore()
  const [showPwd, setShowPwd] = useState(false)
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm()

  const onSubmit = async (data) => {
    try {
      await authDirectAPI.register({
        fullName: data.fullName,
        email: data.email,
        passwordHash: data.password,
        mobile: data.mobile ? Number(data.mobile) : undefined,
      })
      // Auto login
      const res = await authDirectAPI.login({ email: data.email, password: data.password })
      setAuth(res.data.token, { fullName: data.fullName, email: data.email, role: 'CUSTOMER' })
      toast.success('Account created! Welcome to BookNest 🎉')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data || 'Registration failed')
    }
  }

  return (
    <AuthLayout title="Create account" subtitle="Join thousands of book lovers on BookNest">
      <a href="http://localhost:8081/oauth2/authorization/github" className="btn-secondary w-full justify-center mb-6">
        <Github size={16} /> Sign up with GitHub
      </a>
      <div className="relative flex items-center gap-3 mb-6">
        <div className="flex-1 h-px bg-white/[0.06]" />
        <span className="text-xs text-cream-200/30 font-sans">or register with email</span>
        <div className="flex-1 h-px bg-white/[0.06]" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Field label="Full name" error={errors.fullName?.message}>
          <input {...register('fullName', { required: 'Name is required' })} placeholder="Your full name" className="input" />
        </Field>
        <Field label="Email address" error={errors.email?.message}>
          <input {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email' } })} type="email" placeholder="you@example.com" className="input" autoComplete="email" />
        </Field>
        <Field label="Mobile number (optional)" error={errors.mobile?.message}>
          <input {...register('mobile', { minLength: { value: 10, message: 'Enter a valid number' } })} type="tel" placeholder="9876543210" className="input" />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <div className="relative">
            <input
              {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Minimum 6 characters' } })}
              type={showPwd ? 'text' : 'password'}
              placeholder="Create a password"
              className="input pr-10"
              autoComplete="new-password"
            />
            <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-cream-200/30 hover:text-cream-200/70 transition-colors">
              {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </Field>
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full justify-center py-3">
          {isSubmitting ? <Spinner size={16} /> : 'Create Account'}
        </button>
      </form>

      <p className="text-center text-sm text-cream-200/40 font-sans mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-amber-book hover:text-amber-warm transition-colors">Sign in</Link>
      </p>
    </AuthLayout>
  )
}
