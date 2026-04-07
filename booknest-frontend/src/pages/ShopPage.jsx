import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Filter, Grid, List, Search, SlidersHorizontal, X } from 'lucide-react'
import { catalogAPI } from '../services/api'
import BookCard from '../components/catalog/BookCard'
import { SkeletonCard, EmptyState, PageWrapper, Spinner } from '../components/ui'

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [view, setView]         = useState('grid')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [localSearch, setLocalSearch] = useState(searchParams.get('keyword') ?? '')

  const keyword    = searchParams.get('keyword') ?? ''
  const categoryId = searchParams.get('categoryId') ?? ''
  const page       = Number(searchParams.get('page') ?? 0)
  const sortBy     = searchParams.get('sortBy') ?? 'title'
  const direction  = searchParams.get('direction') ?? 'asc'

  const setParam = (key, val) => setSearchParams(p => { const n = new URLSearchParams(p); val ? n.set(key, val) : n.delete(key); n.set('page','0'); return n })

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await catalogAPI.getCategories()).data,
  })

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['books', keyword, categoryId, page, sortBy, direction],
    queryFn: async () => {
      const params = { page, size: 12, sortBy, direction }
      if (keyword || categoryId) {
        return (await catalogAPI.searchBooks({ ...params, ...(keyword && { keyword }), ...(categoryId && { categoryId }) })).data
      }
      return (await catalogAPI.getBooks(params)).data
    },
    keepPreviousData: true,
  })

  const books       = data?.content ?? []
  const totalPages  = data?.totalPages ?? 0
  const totalItems  = data?.totalElements ?? 0

  const handleSearch = (e) => {
    e.preventDefault()
    setParam('keyword', localSearch.trim())
  }

  const sortOptions = [
    { label: 'Title A–Z',    sortBy: 'title', direction: 'asc' },
    { label: 'Title Z–A',    sortBy: 'title', direction: 'desc' },
    { label: 'Price Low–High', sortBy: 'price', direction: 'asc' },
    { label: 'Price High–Low', sortBy: 'price', direction: 'desc' },
  ]

  return (
    <PageWrapper className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <p className="section-tag mb-2">Browse</p>
        <h1 className="font-display text-3xl md:text-4xl text-cream-100 mb-1">Book Catalogue</h1>
        <p className="text-cream-200/40 font-sans text-sm">
          {totalItems > 0 ? `${totalItems.toLocaleString()} books available` : 'Discover your next great read'}
        </p>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        {/* Search */}
        <form onSubmit={handleSearch} className="flex items-center gap-2 flex-1 min-w-[200px] max-w-sm">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-200/30 pointer-events-none" />
            <input
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              placeholder="Search books or authors…"
              className="input pl-9 py-2 text-sm"
            />
            {localSearch && (
              <button type="button" onClick={() => { setLocalSearch(''); setParam('keyword', '') }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-cream-200/30 hover:text-cream-200 transition-colors">
                <X size={14} />
              </button>
            )}
          </div>
        </form>

        {/* Sort */}
        <select
          value={`${sortBy}-${direction}`}
          onChange={e => {
            const [s, d] = e.target.value.split('-')
            setSearchParams(p => { const n = new URLSearchParams(p); n.set('sortBy', s); n.set('direction', d); return n })
          }}
          className="input py-2 text-sm w-auto pr-8 cursor-pointer"
        >
          {sortOptions.map(o => (
            <option key={o.label} value={`${o.sortBy}-${o.direction}`}>{o.label}</option>
          ))}
        </select>

        {/* Filter toggle (mobile) */}
        <button onClick={() => setFiltersOpen(!filtersOpen)} className="btn-secondary py-2 text-sm gap-1.5">
          <SlidersHorizontal size={14} /> Filters
        </button>

        {/* View toggle */}
        <div className="flex items-center gap-1 ml-auto bg-ink-800 border border-white/[0.06] rounded-xl p-1">
          <button onClick={() => setView('grid')} className={`p-1.5 rounded-lg transition-colors ${view === 'grid' ? 'bg-amber-book/20 text-amber-book' : 'text-cream-200/40 hover:text-cream-100'}`}>
            <Grid size={14} />
          </button>
          <button onClick={() => setView('list')} className={`p-1.5 rounded-lg transition-colors ${view === 'list' ? 'bg-amber-book/20 text-amber-book' : 'text-cream-200/40 hover:text-cream-100'}`}>
            <List size={14} />
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        {(filtersOpen || window.innerWidth >= 768) && (
          <aside className={`${filtersOpen ? 'block' : 'hidden'} md:block w-full md:w-56 flex-shrink-0`}>
            <div className="card p-5 sticky top-24 space-y-5">
              <div>
                <h3 className="text-xs font-sans font-semibold text-cream-200/40 uppercase tracking-wider mb-3">Category</h3>
                <div className="space-y-1">
                  <button
                    onClick={() => setParam('categoryId', '')}
                    className={`nav-item w-full text-left ${!categoryId ? 'active' : ''}`}
                  >All Categories</button>
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => setParam('categoryId', cat.id)}
                      className={`nav-item w-full text-left ${categoryId === String(cat.id) ? 'active' : ''}`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* Books Grid */}
        <div className="flex-1 min-w-0">
          {/* Active filters */}
          {(keyword || categoryId) && (
            <div className="flex flex-wrap gap-2 mb-4">
              {keyword && (
                <span className="badge badge-amber gap-1.5">
                  "{keyword}"
                  <button onClick={() => { setLocalSearch(''); setParam('keyword', '') }}><X size={10} /></button>
                </span>
              )}
              {categoryId && (
                <span className="badge badge-blue gap-1.5">
                  {categories.find(c => String(c.id) === categoryId)?.name ?? 'Category'}
                  <button onClick={() => setParam('categoryId', '')}><X size={10} /></button>
                </span>
              )}
            </div>
          )}

          {isLoading ? (
            <div className={`grid ${view === 'grid' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1'} gap-4`}>
              {Array(12).fill(0).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : books.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No books found"
              subtitle="Try adjusting your search or filters"
              action={<button onClick={() => { setLocalSearch(''); setSearchParams({}) }} className="btn-secondary">Clear filters</button>}
            />
          ) : (
            <>
              <div className={`grid ${view === 'grid' ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4' : 'grid-cols-1 sm:grid-cols-2'} gap-4`}>
                {books.map((book, i) => (
                  <div key={book.id} className="animate-fade-up" style={{ animationDelay: `${i * 40}ms` }}>
                    <BookCard book={book} />
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-10">
                  <button
                    onClick={() => setSearchParams(p => { const n = new URLSearchParams(p); n.set('page', page - 1); return n })}
                    disabled={page === 0}
                    className="btn-secondary py-2 px-4 text-sm disabled:opacity-30"
                  >← Prev</button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                      const pageNum = totalPages <= 7 ? i : i
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setSearchParams(p => { const n = new URLSearchParams(p); n.set('page', pageNum); return n })}
                          className={`w-9 h-9 rounded-xl text-sm font-sans transition-colors ${page === pageNum ? 'bg-amber-book text-ink-950 font-semibold' : 'text-cream-200/50 hover:text-cream-100 hover:bg-white/[0.05]'}`}
                        >{pageNum + 1}</button>
                      )
                    })}
                  </div>
                  <button
                    onClick={() => setSearchParams(p => { const n = new URLSearchParams(p); n.set('page', page + 1); return n })}
                    disabled={page >= totalPages - 1}
                    className="btn-secondary py-2 px-4 text-sm disabled:opacity-30"
                  >Next →</button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </PageWrapper>
  )
}
