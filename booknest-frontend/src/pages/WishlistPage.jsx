import React from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Heart, ShoppingCart, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { wishlistAPI, cartAPI } from '../services/api'
import { EmptyState, PageWrapper, Price, Spinner, BookCover } from '../components/ui'
import toast from 'react-hot-toast'

export default function WishlistPage() {
  const qc = useQueryClient()

  const { data: wishlist, isLoading } = useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => (await wishlistAPI.getWishlist()).data,
  })

  const items = wishlist?.books ?? []

  const handleRemove = async (itemId) => {
    try {
      await wishlistAPI.removeBook(itemId)
      qc.invalidateQueries(['wishlist'])
      toast.success('Removed from wishlist')
    } catch (_) { toast.error('Failed to remove') }
  }

  const handleMoveToCart = async (item) => {
    try {
      // Add to cart first
      await cartAPI.addItem(item.bookId, 1)
      // Then remove from wishlist
      await wishlistAPI.moveToCart(item.itemId)
      qc.invalidateQueries(['wishlist'])
      qc.invalidateQueries(['cart'])
      toast.success('Moved to cart!')
    } catch (err) {
      toast.error(err.response?.data || 'Failed')
    }
  }

  const handleClearAll = async () => {
    try {
      await wishlistAPI.clearWishlist()
      qc.invalidateQueries(['wishlist'])
      toast.success('Wishlist cleared')
    } catch (_) { toast.error('Failed to clear') }
  }

  return (
    <PageWrapper>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <p className="section-tag mb-2">Saved</p>
            <h1 className="font-display text-3xl text-cream-100 mb-1">My Wishlist</h1>
            <p className="text-cream-200/40 font-sans text-sm">
              {items.length > 0 ? `${items.length} book${items.length !== 1 ? 's' : ''} saved` : 'Books you want to read later'}
            </p>
          </div>
          {items.length > 0 && (
            <button onClick={handleClearAll} className="btn-danger text-sm mt-1">
              <X size={13} /> Clear All
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {Array(4).fill(0).map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            subtitle="Save books you love for later — they'll be waiting right here"
            action={<Link to="/shop" className="btn-primary text-sm">Discover Books</Link>}
          />
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {items.map((item, i) => (
              <div
                key={item.itemId}
                className="card-hover p-4 flex items-center gap-4 animate-fade-up"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <Link to={`/books/${item.bookId}`} className="flex-shrink-0">
                  <BookCover
                    title={item.bookTitle}
                    author=""
                    className="w-14 h-20"
                  />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/books/${item.bookId}`}>
                    <h3 className="font-display text-sm font-semibold text-cream-100 hover:text-amber-book transition-colors line-clamp-2 leading-snug mb-1">
                      {item.bookTitle}
                    </h3>
                  </Link>
                  {item.bookPrice && (
                    <Price amount={item.bookPrice} className="text-amber-book text-sm mb-3" />
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleMoveToCart(item)}
                      className="flex items-center gap-1.5 text-xs font-sans px-3 py-1.5 rounded-lg bg-amber-book/10 text-amber-book border border-amber-book/20 hover:bg-amber-book/20 transition-colors"
                    >
                      <ShoppingCart size={11} /> Add to Cart
                    </button>
                    <button
                      onClick={() => handleRemove(item.itemId)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-rose-book/50 hover:text-rose-book hover:bg-rose-book/10 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageWrapper>
  )
}
