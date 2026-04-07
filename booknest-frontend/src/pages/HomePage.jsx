import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, BookOpen, Shield, Star, Truck, Zap } from 'lucide-react'
import { catalogAPI } from '../services/api'
import BookCard from '../components/catalog/BookCard'
import { SkeletonCard, PageWrapper, SectionHeader } from '../components/ui'

export default function HomePage() {
  const navigate = useNavigate()

  const { data: booksData, isLoading: booksLoading } = useQuery({
    queryKey: ['home-books'],
    queryFn: async () => {
      const r = await catalogAPI.getBooks({ page: 0, size: 8, sortBy: 'title', direction: 'asc' })
      return r.data
    }
  })

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const r = await catalogAPI.getCategories()
      return r.data
    }
  })

  const books = booksData?.content ?? []

  const features = [
    { icon: Zap,    title: 'Instant Access',    desc: 'Browse thousands of titles available immediately' },
    { icon: Shield, title: 'Secure Payments',   desc: 'Razorpay-powered checkout with full encryption' },
    { icon: Truck,  title: 'Fast Delivery',     desc: 'COD and online payment, delivered to your door' },
    { icon: Star,   title: 'Verified Reviews',  desc: 'Authentic reviews from verified purchasers only' },
  ]

  return (
    <PageWrapper>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative min-h-[88vh] flex items-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-ink-950 via-ink-900 to-ink-800" />
          <div className="absolute top-0 right-0 w-2/3 h-full opacity-10"
            style={{ background: 'radial-gradient(ellipse at 70% 40%, #c8a45a 0%, transparent 60%)' }} />
          <div className="absolute bottom-0 left-0 w-1/2 h-2/3 opacity-5"
            style={{ background: 'radial-gradient(ellipse at 20% 80%, #2d3f6e 0%, transparent 60%)' }} />
          {/* Floating book shapes */}
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute opacity-[0.03] rounded-sm"
              style={{
                width: `${40 + i * 15}px`,
                height: `${60 + i * 20}px`,
                left: `${10 + i * 15}%`,
                top: `${20 + (i % 3) * 25}%`,
                background: '#c8a45a',
                transform: `rotate(${-10 + i * 7}deg)`,
                animation: `float ${4 + i}s ease-in-out infinite`,
                animationDelay: `${i * 0.5}s`
              }}
            />
          ))}
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 grid lg:grid-cols-2 gap-12 items-center">
          {/* Text */}
          <div className="animate-fade-up">
            <div className="section-tag mb-6">Premium Bookstore</div>
            <h1 className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-cream-100 leading-[1.05] mb-6 text-balance">
              Your Literary{' '}
              <em className="not-italic text-gradient">Universe</em>{' '}
              Awaits
            </h1>
            <p className="text-lg text-cream-200/60 font-body leading-relaxed mb-8 max-w-md">
              Discover thousands of books across every genre. From timeless classics to contemporary masterpieces — all in one beautifully curated collection.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/shop" className="btn-primary text-base px-7 py-3.5 gap-2.5">
                Explore Catalogue <ArrowRight size={16} />
              </Link>
              <Link to="/register" className="btn-secondary text-base px-7 py-3.5">
                Join Free
              </Link>
            </div>
            {/* Stats */}
            <div className="flex items-center gap-6 mt-10 pt-8 border-t border-white/[0.06]">
              {[['10K+','Books'], ['50K+','Readers'], ['4.9★','Rating']].map(([n, l]) => (
                <div key={l}>
                  <p className="font-display text-2xl font-bold text-amber-book">{n}</p>
                  <p className="text-xs text-cream-200/40 font-sans">{l}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Book stack visual */}
          <div className="hidden lg:flex items-center justify-center animate-fade-up delay-200">
            <div className="relative w-80 h-96">
              {['Software Engineering', 'Clean Architecture', 'The Pragmatic Programmer', 'Design Patterns'].map((title, i) => (
                <div
                  key={title}
                  className="absolute rounded-xl shadow-book border border-white/20 animate-float"
                  style={{
                    width: '160px', height: '220px',
                    left: `${20 + i * 30}px`,
                    top: `${20 + (i % 2) * 30}px`,
                    zIndex: 4 - i,
                    animationDelay: `${i * 0.7}s`,
                    background: `linear-gradient(135deg, ${['#c17b5c','#7a9e87','#b8974a','#a07850'][i]}dd, ${['#c17b5c','#7a9e87','#b8974a','#a07850'][i]}99)`,
                    transform: `rotate(${-8 + i * 4}deg)`,
                  }}
                >
                  <div className="p-4 h-full flex flex-col justify-between">
                    <div>
                      <div className="w-5 h-0.5 bg-white/40 mb-2" />
                      <p className="text-white/95 text-xs font-display font-semibold leading-snug">{title}</p>
                    </div>
                    <p className="text-white/30 text-[9px] font-sans">BookNest</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Categories ──────────────────────────────────────── */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
          <SectionHeader tag="Browse By Genre" title="Categories" />
          <div className="flex flex-wrap gap-3">
            {categories.map((cat, i) => (
              <Link
                key={cat.id}
                to={`/shop?categoryId=${cat.id}`}
                className="px-5 py-2.5 rounded-xl text-sm font-sans border border-white/[0.08] text-cream-200/60 hover:text-amber-book hover:border-amber-book/40 hover:bg-amber-book/5 transition-all duration-200"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Featured Books ───────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <SectionHeader
          tag="Our Collection"
          title="Featured Books"
          subtitle="Handpicked titles across genres, from classic literature to technical masterpieces"
          action={
            <Link to="/shop" className="btn-secondary text-sm hidden sm:flex">
              View all <ArrowRight size={14} />
            </Link>
          }
        />

        {booksLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array(8).fill(0).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-20">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/15 border border-white/30 mb-4">
              <BookOpen size={28} className="text-white" />
            </div>
            <p className="text-lg font-sans font-semibold text-cream-100 mb-2">No Books Available Yet</p>
            <p className="text-cream-200 font-sans mb-6">Our collection is growing every day. Check back soon for new titles!</p>
            <Link to="/shop" className="btn-primary text-sm px-6 py-2.5 inline-flex gap-2">
              Browse Catalogue <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {books.map((book, i) => (
              <div key={book.id} className="animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                <BookCard book={book} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Features ────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <div
              key={f.title}
              className="card-hover p-6 animate-fade-up"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="w-10 h-10 rounded-xl bg-amber-book/10 border border-amber-book/20 flex items-center justify-center mb-4">
                <f.icon size={18} className="text-amber-book" />
              </div>
              <h3 className="font-sans font-semibold text-cream-100 mb-1.5">{f.title}</h3>
              <p className="text-xs text-cream-200/40 font-sans leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA Banner ──────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-8">
        <div className="relative rounded-3xl overflow-hidden p-8 sm:p-12 text-center"
          style={{ background: 'linear-gradient(135deg, #1a2550 0%, #0f172e 100%)' }}>
          <div className="absolute inset-0 opacity-20"
            style={{ background: 'radial-gradient(ellipse at 50% 0%, #ffffff 0%, transparent 60%)' }} />
          <div className="relative">
            <p className="section-tag mb-4 justify-center">Start Today</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
              Ready to Start Reading?
            </h2>
            <p className="text-cream-200 font-body mb-8 max-w-md mx-auto">
              Create your free account and get access to our entire catalogue. Your next favourite book is waiting.
            </p>
            <Link to="/register" className="btn-primary text-base px-8 py-3.5 mx-auto">
              Create Free Account <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </PageWrapper>
  )
}
