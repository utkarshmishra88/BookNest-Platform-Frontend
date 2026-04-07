import React, { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ArrowLeft, Heart, ShoppingCart, Star, Trash2, Edit2, Check } from 'lucide-react'
import { catalogAPI, cartAPI, wishlistAPI, reviewAPI } from '../services/api'
import { useAuthStore } from '../context/store'
import { StarRating, StatusBadge, Price, Spinner, BookCover, EmptyState, Divider } from '../components/ui'
import toast from 'react-hot-toast'

export default function BookDetailPage() {
  const { id }           = useParams()
  const { isAuthenticated, user } = useAuthStore()
  const qc               = useQueryClient()
  const [qty, setQty]    = useState(1)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [editId, setEditId]   = useState(null)

  const { data: book, isLoading } = useQuery({
    queryKey: ['book', id],
    queryFn: async () => (await catalogAPI.getBook(id)).data,
  })

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', id],
    queryFn: async () => (await reviewAPI.getByBook(id)).data,
  })

  const { data: avgRating = 0 } = useQuery({
    queryKey: ['avg-rating', id],
    queryFn: async () => (await reviewAPI.getAvgRating(id)).data,
  })

  const addToCart = async () => {
    if (!isAuthenticated) { toast.error('Please sign in'); return }
    try {
      await cartAPI.addItem(id, qty)
      qc.invalidateQueries(['cart'])
      toast.success(`Added ${qty} copy${qty > 1 ? 'ies' : ''} to cart`)
    } catch (e) { toast.error(e.response?.data || 'Failed') }
  }

  const addToWishlist = async () => {
    if (!isAuthenticated) { toast.error('Please sign in'); return }
    try {
      await wishlistAPI.addBook(id, book.title, book.price)
      toast.success('Saved to wishlist')
    } catch (e) { toast.error('Already in wishlist') }
  }

  const submitReview = async () => {
    if (!isAuthenticated) { toast.error('Please sign in'); return }
    try {
      if (editId) {
        await reviewAPI.updateReview(editId, { rating, comment })
        toast.success('Review updated')
        setEditId(null)
      } else {
        await reviewAPI.addReview({ bookId: Number(id), userId: user?.userId ?? 1, rating, comment, verified: false })
        toast.success('Review submitted')
      }
      setComment(''); setRating(5)
      qc.invalidateQueries(['reviews', id])
      qc.invalidateQueries(['avg-rating', id])
    } catch (e) { toast.error(e.response?.data || 'Failed to submit review') }
  }

  const deleteReview = async (reviewId) => {
    try {
      await reviewAPI.deleteReview(reviewId)
      qc.invalidateQueries(['reviews', id])
      qc.invalidateQueries(['avg-rating', id])
      toast.success('Review removed')
    } catch (_) { toast.error('Failed') }
  }

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid md:grid-cols-[280px,1fr] gap-10">
          <div className="skeleton h-96 rounded-2xl" />
          <div className="space-y-4">
            {[200, 120, 80, 160].map(w => <div key={w} className="skeleton h-5 rounded" style={{ width: `${w}px` }} />)}
          </div>
        </div>
      </div>
    )
  }

  if (!book) return <div className="text-center py-20 text-cream-200/40">Book not found</div>

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 page-enter">
      <Link to="/shop" className="inline-flex items-center gap-2 text-sm text-cream-200/50 hover:text-amber-book transition-colors mb-8 font-sans">
        <ArrowLeft size={14} /> Back to catalogue
      </Link>

      <div className="grid md:grid-cols-[300px,1fr] gap-10 mb-12">
        {/* Cover */}
        <div className="space-y-4">
          <BookCover title={book.title} author={book.author} className="w-full aspect-[3/4]" />
          <div className="space-y-3">
            <button onClick={addToCart} disabled={(book.stockQuantity ?? 0) === 0} className="btn-primary w-full justify-center gap-2">
              <ShoppingCart size={16} />
              {(book.stockQuantity ?? 0) === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button onClick={addToWishlist} className="btn-secondary w-full justify-center gap-2">
              <Heart size={16} /> Save to Wishlist
            </button>
          </div>
          {/* Qty stepper */}
          {(book.stockQuantity ?? 0) > 0 && (
            <div className="flex items-center justify-between card p-3">
              <span className="text-xs text-cream-200/50 font-sans">Quantity</span>
              <div className="flex items-center gap-2 bg-ink-800 border border-white/[0.08] rounded-xl p-1">
                <button onClick={() => qty > 1 && setQty(q => q - 1)} className="w-7 h-7 rounded-lg hover:bg-white/[0.06] transition-colors text-cream-200/60 flex items-center justify-center">−</button>
                <span className="w-6 text-center text-sm font-sans">{qty}</span>
                <button onClick={() => qty < (book.stockQuantity ?? 99) && setQty(q => q + 1)} className="w-7 h-7 rounded-lg hover:bg-white/[0.06] transition-colors text-cream-200/60 flex items-center justify-center">+</button>
              </div>
            </div>
          )}
        </div>

        {/* Details */}
        <div>
          <span className="badge badge-blue mb-3">{book.category?.name}</span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-cream-100 mb-2 leading-tight">{book.title}</h1>
          <p className="text-cream-200/50 font-body text-lg mb-4">by {book.author}</p>

          <div className="flex items-center gap-4 mb-5">
            <StarRating rating={avgRating} size={16} />
            <span className="text-sm font-sans text-cream-200/50">{Number(avgRating).toFixed(1)} ({reviews.length} reviews)</span>
          </div>

          <Price amount={book.price} className="text-3xl text-amber-book mb-6" />

          {book.description && (
            <div className="mb-6">
              <h3 className="text-sm font-sans font-semibold text-cream-200/40 uppercase tracking-wider mb-2">About this book</h3>
              <p className="text-cream-200/70 font-body leading-relaxed">{book.description}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'ISBN',  value: book.isbn ?? 'N/A' },
              { label: 'In Stock', value: `${book.stockQuantity ?? 0} copies` },
            ].map(({ label, value }) => (
              <div key={label} className="card p-3">
                <p className="text-xs text-cream-200/30 font-sans uppercase tracking-wider mb-0.5">{label}</p>
                <p className="text-sm font-sans text-cream-100">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Divider />

      {/* Reviews */}
      <section>
        <h2 className="font-display text-2xl text-cream-100 mb-6">
          Reviews <span className="text-cream-200/30 text-lg font-sans font-normal">({reviews.length})</span>
        </h2>

        {/* Write review */}
        {isAuthenticated && (
          <div className="card p-5 mb-8">
            <h3 className="text-sm font-sans font-semibold text-cream-200/60 uppercase tracking-wider mb-4">
              {editId ? 'Edit Review' : 'Write a Review'}
            </h3>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs text-cream-200/40 font-sans">Your rating:</span>
              <div className="flex gap-1">
                {[1,2,3,4,5].map(s => (
                  <button key={s} onClick={() => setRating(s)}>
                    <Star size={20} className={`transition-colors ${s <= rating ? 'fill-amber-warm text-amber-warm' : 'text-white/20 hover:text-amber-warm/50'}`} />
                  </button>
                ))}
              </div>
            </div>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Share your thoughts about this book…"
              rows={3}
              className="input resize-none mb-3"
            />
            <div className="flex items-center gap-2">
              <button onClick={submitReview} className="btn-primary text-sm px-5 py-2">
                <Check size={14} /> {editId ? 'Update' : 'Submit Review'}
              </button>
              {editId && (
                <button onClick={() => { setEditId(null); setComment(''); setRating(5) }} className="btn-secondary text-sm px-5 py-2">
                  Cancel
                </button>
              )}
            </div>
          </div>
        )}

        {/* Review list */}
        {reviews.length === 0 ? (
          <EmptyState icon={Star} title="No reviews yet" subtitle="Be the first to share your thoughts" />
        ) : (
          <div className="space-y-4">
            {reviews.map(review => (
              <div key={review.reviewId} className="card p-5">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-amber-book/15 border border-amber-book/20 flex items-center justify-center">
                      <span className="text-xs font-sans font-semibold text-amber-book">U{review.userId}</span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <StarRating rating={review.rating} size={12} />
                        {review.verified && <span className="badge badge-green text-[9px]">Verified</span>}
                      </div>
                      <p className="text-[10px] text-cream-200/30 font-sans mt-0.5">
                        {review.reviewDate ? new Date(review.reviewDate).toLocaleDateString('en-IN') : 'Recent'}
                      </p>
                    </div>
                  </div>
                  {isAuthenticated && (
                    <div className="flex items-center gap-1">
                      <button onClick={() => { setEditId(review.reviewId); setRating(review.rating); setComment(review.comment ?? '') }} className="btn-ghost p-1.5 rounded-lg">
                        <Edit2 size={12} />
                      </button>
                      <button onClick={() => deleteReview(review.reviewId)} className="btn-ghost p-1.5 rounded-lg text-rose-book/60 hover:text-rose-book">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  )}
                </div>
                {review.comment && <p className="text-sm text-cream-200/70 font-body leading-relaxed">{review.comment}</p>}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
