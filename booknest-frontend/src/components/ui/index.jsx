import React from 'react'
import { Star, Loader2 } from 'lucide-react'

// ── Star Rating ──────────────────────────────────────────────────
export function StarRating({ rating = 0, max = 5, size = 14, interactive = false, onChange }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }, (_, i) => (
        <Star
          key={i}
          size={size}
          className={`transition-colors ${i < Math.round(rating) ? 'star-filled fill-amber-warm' : 'star-empty'} ${interactive ? 'cursor-pointer hover:text-amber-warm' : ''}`}
          onClick={() => interactive && onChange?.(i + 1)}
        />
      ))}
    </div>
  )
}

// ── Loading Spinner ───────────────────────────────────────────────
export function Spinner({ size = 20, className = '' }) {
  return <Loader2 size={size} className={`animate-spin text-amber-book ${className}`} />
}

// ── Skeleton Blocks ───────────────────────────────────────────────
export function SkeletonCard() {
  return (
    <div className="card p-4 space-y-3">
      <div className="skeleton h-52 w-full rounded-xl" />
      <div className="skeleton h-4 w-3/4 rounded" />
      <div className="skeleton h-3 w-1/2 rounded" />
      <div className="skeleton h-4 w-1/4 rounded" />
    </div>
  )
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 p-4">
      <div className="skeleton h-12 w-12 rounded-xl flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-4 w-2/3 rounded" />
        <div className="skeleton h-3 w-1/3 rounded" />
      </div>
      <div className="skeleton h-8 w-20 rounded-lg" />
    </div>
  )
}

// ── Empty State ────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, subtitle, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-6">
      <div className="w-20 h-20 rounded-2xl bg-ink-800 border border-white/[0.06] flex items-center justify-center mb-5">
        {Icon && <Icon size={32} className="text-cream-200/20" />}
      </div>
      <h3 className="font-display text-xl text-cream-100/70 mb-2">{title}</h3>
      {subtitle && <p className="text-sm text-cream-200/40 font-sans max-w-xs mb-6">{subtitle}</p>}
      {action}
    </div>
  )
}

// ── Section Header ────────────────────────────────────────────────
export function SectionHeader({ tag, title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between gap-4 mb-8">
      <div>
        {tag && <p className="section-tag mb-2">{tag}</p>}
        <h2 className="font-display text-2xl md:text-3xl text-cream-100">{title}</h2>
        {subtitle && <p className="text-cream-200/50 text-sm font-sans mt-1">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

// ── Modal ─────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, maxWidth = 'max-w-lg' }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative ${maxWidth} w-full card p-6 animate-scale-in`}>
        {title && (
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-white/[0.06]">
            <h3 className="font-display text-lg text-cream-100">{title}</h3>
            <button onClick={onClose} className="btn-ghost p-2 rounded-lg text-cream-200/50 hover:text-cream-100">✕</button>
          </div>
        )}
        {children}
      </div>
    </div>
  )
}

// ── Status Badge ──────────────────────────────────────────────────
export function StatusBadge({ status }) {
  const map = {
    PLACED:          'badge-amber',
    CONFIRMED:       'badge-blue',
    SHIPPED:         'badge-blue',
    DISPATCHED:      'badge-blue',
    DELIVERED:       'badge-green',
    CANCELLED:       'badge-red',
    SUCCESS:         'badge-green',
    PENDING_DELIVERY:'badge-amber',
    CREATED:         'badge-blue',
    FAILED:          'badge-red',
  }
  return <span className={`badge ${map[status] || 'badge-blue'}`}>{status?.replace('_', ' ')}</span>
}

// ── Price display ─────────────────────────────────────────────────
export function Price({ amount, className = '' }) {
  return (
    <span className={`font-sans font-semibold ${className}`}>
      ₹{Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 0 })}
    </span>
  )
}

// ── Form field wrapper ────────────────────────────────────────────
export function Field({ label, error, children }) {
  return (
    <div>
      {label && <label className="label">{label}</label>}
      {children}
      {error && <p className="mt-1.5 text-xs text-rose-book font-sans">{error}</p>}
    </div>
  )
}

// ── Quantity Stepper ──────────────────────────────────────────────
export function QuantityStepper({ value, onChange, min = 1, max = 99 }) {
  return (
    <div className="flex items-center gap-1 bg-ink-800 border border-white/[0.08] rounded-xl p-1">
      <button
        onClick={() => value > min && onChange(value - 1)}
        className="w-8 h-8 rounded-lg text-cream-200/60 hover:text-cream-100 hover:bg-white/[0.06] transition-colors flex items-center justify-center text-lg leading-none"
        disabled={value <= min}
      >−</button>
      <span className="w-8 text-center text-sm font-sans font-medium text-cream-100">{value}</span>
      <button
        onClick={() => value < max && onChange(value + 1)}
        className="w-8 h-8 rounded-lg text-cream-200/60 hover:text-cream-100 hover:bg-white/[0.06] transition-colors flex items-center justify-center text-lg leading-none"
        disabled={value >= max}
      >+</button>
    </div>
  )
}

// ── Book Cover placeholder ────────────────────────────────────────
export function BookCover({ title, author, color = '#2d3f6e', className = '' }) {
  const colors = ['#1e3a5f','#2d4a3e','#4a2d5f','#5f2d2d','#2d4a5f','#5f4a2d']
  const bg = colors[Math.abs(title?.charCodeAt(0) ?? 0) % colors.length]
  return (
    <div
      className={`relative flex flex-col justify-between p-3 rounded-lg overflow-hidden select-none ${className}`}
      style={{ background: `linear-gradient(135deg, ${bg}ee, ${bg}88)` }}
    >
      <div className="absolute inset-0 opacity-10" style={{
        backgroundImage: "repeating-linear-gradient(0deg,transparent,transparent 20px,rgba(255,255,255,0.1) 20px,rgba(255,255,255,0.1) 21px)"
      }} />
      <div className="absolute top-0 right-0 w-8 h-full bg-black/20 shadow-lg" />
      <div className="relative">
        <div className="w-6 h-0.5 bg-white/30 mb-2" />
        <p className="text-white/90 text-xs font-display leading-snug line-clamp-4 font-semibold">{title}</p>
      </div>
      <p className="relative text-white/50 text-[9px] font-sans truncate">{author}</p>
    </div>
  )
}

// ── Notification dot ──────────────────────────────────────────────
export function NotifDot({ count }) {
  if (!count) return null
  return (
    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-amber-book text-ink-950 text-[10px] font-sans font-bold flex items-center justify-center px-1 leading-none">
      {count > 99 ? '99+' : count}
    </span>
  )
}

// ── Page wrapper ──────────────────────────────────────────────────
export function PageWrapper({ children, className = '' }) {
  return (
    <div className={`page-enter min-h-screen ${className}`}>
      {children}
    </div>
  )
}

// ── Divider ──────────────────────────────────────────────────────
export function Divider({ className = '' }) {
  return <div className={`divider ${className}`} />
}
