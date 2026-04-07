import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingCart, Star, Eye } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { cartAPI, wishlistAPI, reviewAPI } from '../../services/api'
import { useAuthStore } from '../../context/store'
import { BookCover, Price, StarRating } from '../ui'
import toast from 'react-hot-toast'

export default function BookCard({ book }) {
  const { isAuthenticated } = useAuthStore()
  const queryClient = useQueryClient()
  const [adding, setAdding] = useState(false)
  const [wishlisting, setWishlisting] = useState(false)

  const { data: avgRating = 0 } = useQuery({
    queryKey: ['avg-rating', book.id],
    queryFn: async () => {
      const r = await reviewAPI.getAvgRating(book.id)
      return r.data
    },
    staleTime: 1000 * 60 * 10,
  })

  const addToCart = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) { toast.error('Please sign in to add to cart'); return }
    setAdding(true)
    try {
      await cartAPI.addItem(book.id, 1)
      queryClient.invalidateQueries(['cart'])
      toast.success(`"${book.title}" added to cart`)
    } catch (err) {
      toast.error(err.response?.data || 'Failed to add to cart')
    } finally {
      setAdding(false)
    }
  }

  const addToWishlist = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) { toast.error('Please sign in'); return }
    setWishlisting(true)
    try {
      await wishlistAPI.addBook(book.id, book.title, book.price)
      queryClient.invalidateQueries(['wishlist'])
      toast.success('Added to wishlist')
    } catch (err) {
      toast.error(err.response?.data || 'Already in wishlist')
    } finally {
      setWishlisting(false)
    }
  }

  const inStock = (book.stockQuantity ?? 0) > 0

  return (
    <div className="book-card group">
      <div className="book-spine" />
      <Link to={`/books/${book.id}`} className="block">
        {/* Cover */}
        <div className="relative p-4 pb-3">
          <BookCover
            title={book.title}
            author={book.author}
            className="w-full aspect-[3/4]"
          />
          {/* Overlay actions */}
          <div className="absolute inset-4 rounded-lg flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-ink-950/60 backdrop-blur-sm">
            <Link
              to={`/books/${book.id}`}
              className="w-9 h-9 rounded-full bg-cream-100/10 border border-white/20 flex items-center justify-center text-cream-100 hover:bg-amber-book hover:border-amber-book hover:text-ink-950 transition-all"
              onClick={e => e.stopPropagation()}
            >
              <Eye size={14} />
            </Link>
            <button
              onClick={addToCart}
              disabled={adding || !inStock}
              className="w-9 h-9 rounded-full bg-cream-100/10 border border-white/20 flex items-center justify-center text-cream-100 hover:bg-amber-book hover:border-amber-book hover:text-ink-950 transition-all disabled:opacity-40"
            >
              <ShoppingCart size={14} />
            </button>
            <button
              onClick={addToWishlist}
              disabled={wishlisting}
              className="w-9 h-9 rounded-full bg-cream-100/10 border border-white/20 flex items-center justify-center text-cream-100 hover:bg-rose-book hover:border-rose-book hover:text-white transition-all disabled:opacity-40"
            >
              <Heart size={14} />
            </button>
          </div>
          {/* Out of stock badge */}
          {!inStock && (
            <div className="absolute top-6 left-6 badge badge-red text-[10px]">Out of Stock</div>
          )}
        </div>

        {/* Info */}
        <div className="px-4 pb-4">
          <div className="flex items-center justify-between mb-1">
            <span className="badge badge-blue text-[10px]">{book.category?.name ?? 'General'}</span>
            <div className="flex items-center gap-1">
              <Star size={10} className="fill-amber-warm text-amber-warm" />
              <span className="text-[10px] font-sans text-cream-200/50">
                {Number(avgRating).toFixed(1)}
              </span>
            </div>
          </div>
          <h3 className="font-display text-sm font-semibold text-cream-100 line-clamp-2 leading-snug mt-2 mb-0.5 group-hover:text-amber-book transition-colors">
            {book.title}
          </h3>
          <p className="text-xs text-cream-200/40 font-sans truncate">{book.author}</p>
          <div className="flex items-center justify-between mt-3">
            <Price amount={book.price} className="text-amber-book text-sm" />
            <span className="text-[10px] text-cream-200/30 font-sans">{book.stockQuantity} left</span>
          </div>
        </div>
      </Link>
    </div>
  )
}
