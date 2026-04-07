import React, { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { BarChart3, BookOpen, Tag, Users, Plus, Edit2, Trash2, Package, Check, X } from 'lucide-react'
import { catalogAPI, orderAPI } from '../services/api'
import { Field, Spinner, PageWrapper, StatusBadge, Price, EmptyState, BookCover } from '../components/ui'
import toast from 'react-hot-toast'

// ── Stat card ────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color = 'amber' }) {
  const colors = {
    amber: 'bg-amber-book/10 border-amber-book/20 text-amber-book',
    green: 'bg-sage-500/10 border-sage-500/20 text-sage-500',
    blue:  'bg-ink-600/40 border-ink-500/40 text-cream-200/60',
    rose:  'bg-rose-book/10 border-rose-book/20 text-rose-book',
  }
  return (
    <div className="card-hover p-5">
      <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 ${colors[color]}`}>
        <Icon size={18} />
      </div>
      <p className="font-display text-2xl font-bold text-cream-100 mb-0.5">{value}</p>
      <p className="text-sm font-sans text-cream-200/50">{label}</p>
      {sub && <p className="text-xs text-cream-200/25 font-sans mt-1">{sub}</p>}
    </div>
  )
}

// ── Add Book Modal ────────────────────────────────────────────────
function AddBookModal({ open, onClose, categories }) {
  const qc = useQueryClient()
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm()

  const onSubmit = async (data) => {
    try {
      await catalogAPI.addBook(data.categoryId, {
        title: data.title,
        author: data.author,
        isbn: data.isbn,
        description: data.description,
        price: Number(data.price),
        stockQuantity: Number(data.stockQuantity),
      })
      qc.invalidateQueries(['admin-books'])
      toast.success('Book added to catalogue!')
      reset(); onClose()
    } catch (err) {
      toast.error(err.response?.data || 'Failed to add book')
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add New Book" maxWidth="max-w-2xl">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Book Title" error={errors.title?.message}>
            <input {...register('title', { required: 'Required' })} className="input" placeholder="e.g. Clean Code" />
          </Field>
          <Field label="Author" error={errors.author?.message}>
            <input {...register('author', { required: 'Required' })} className="input" placeholder="e.g. Robert C. Martin" />
          </Field>
          <Field label="ISBN" error={errors.isbn?.message}>
            <input {...register('isbn', { required: 'Required' })} className="input" placeholder="978-XXXXXXXXXX" />
          </Field>
          <Field label="Category" error={errors.categoryId?.message}>
            <select {...register('categoryId', { required: 'Required' })} className="input cursor-pointer">
              <option value="">Select category</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Price (₹)" error={errors.price?.message}>
            <input {...register('price', { required: 'Required', min: { value: 1, message: 'Must be > 0' } })} type="number" className="input" placeholder="499" />
          </Field>
          <Field label="Stock Quantity" error={errors.stockQuantity?.message}>
            <input {...register('stockQuantity', { required: 'Required', min: { value: 0, message: 'Cannot be negative' } })} type="number" className="input" placeholder="50" />
          </Field>
        </div>
        <Field label="Description">
          <textarea {...register('description')} rows={3} className="input resize-none" placeholder="Brief description of the book…" />
        </Field>
        <div className="flex gap-2 pt-2">
          <button type="submit" disabled={isSubmitting} className="btn-primary gap-2">
            {isSubmitting ? <Spinner size={14} /> : <><Check size={14} /> Add Book</>}
          </button>
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </Modal>
  )
}

// ── Add Category Modal ────────────────────────────────────────────
function AddCategoryModal({ open, onClose }) {
  const qc = useQueryClient()
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm()

  const onSubmit = async (data) => {
    try {
      await catalogAPI.addCategory(data)
      qc.invalidateQueries(['categories'])
      toast.success('Category created!')
      reset(); onClose()
    } catch (err) {
      toast.error(err.response?.data || 'Category already exists')
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Add Category">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Field label="Category Name" error={errors.name?.message}>
          <input {...register('name', { required: 'Required' })} className="input" placeholder="e.g. Science Fiction" />
        </Field>
        <Field label="Description">
          <textarea {...register('description')} rows={2} className="input resize-none" placeholder="Short description…" />
        </Field>
        <div className="flex gap-2">
          <button type="submit" disabled={isSubmitting} className="btn-primary gap-2">
            {isSubmitting ? <Spinner size={14} /> : <><Check size={14} /> Create</>}
          </button>
          <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </Modal>
  )
}

export default function AdminPage() {
  const qc = useQueryClient()
  const [tab, setTab]             = useState('overview')
  const [addBookOpen, setAddBook]  = useState(false)
  const [addCatOpen, setAddCat]    = useState(false)

  const { data: booksData } = useQuery({
    queryKey: ['admin-books'],
    queryFn: async () => (await catalogAPI.getBooks({ page: 0, size: 100, sortBy: 'title', direction: 'asc' })).data,
  })

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await catalogAPI.getCategories()).data,
  })

  const { data: allOrders = [] } = useQuery({
    queryKey: ['all-orders'],
    queryFn: async () => (await orderAPI.allOrders()).data,
  })

  const books      = booksData?.content ?? []
  const totalRevenue = allOrders
    .filter(o => o.orderStatus !== 'CANCELLED')
    .reduce((a, o) => a + (o.totalAmount ?? 0), 0)

  const handleDeleteBook = async (id) => {
    if (!confirm('Delete this book? This cannot be undone.')) return
    try {
      await catalogAPI.deleteBook(id)
      qc.invalidateQueries(['admin-books'])
      toast.success('Book deleted')
    } catch (_) { toast.error('Failed') }
  }

  const handleDeleteCategory = async (id) => {
    if (!confirm('Delete this category?')) return
    try {
      await catalogAPI.deleteCategory(id)
      qc.invalidateQueries(['categories'])
      toast.success('Category deleted')
    } catch (err) { toast.error(err.response?.data || 'Cannot delete — books may be assigned to it') }
  }

  const tabs = [
    { id: 'overview',    label: 'Overview',    icon: BarChart3 },
    { id: 'books',       label: 'Books',       icon: BookOpen },
    { id: 'categories',  label: 'Categories',  icon: Tag },
    { id: 'orders',      label: 'Orders',      icon: Package },
  ]

  return (
    <PageWrapper>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <p className="section-tag mb-2">Admin Panel</p>
          <h1 className="font-display text-3xl text-cream-100 mb-1">Dashboard</h1>
          <p className="text-cream-200/40 font-sans text-sm">Manage your BookNest platform</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-ink-800 border border-white/[0.06] rounded-xl mb-8 w-fit overflow-x-auto no-scrollbar">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-sans whitespace-nowrap transition-all ${
                tab === t.id ? 'bg-amber-book text-ink-950 font-semibold' : 'text-cream-200/50 hover:text-cream-100'
              }`}
            >
              <t.icon size={14} />
              {t.label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard icon={BookOpen} label="Total Books"      value={books.length}       color="amber" />
              <StatCard icon={Tag}      label="Categories"       value={categories.length}  color="blue" />
              <StatCard icon={Package}  label="Total Orders"     value={allOrders.length}   color="green" />
              <StatCard icon={BarChart3} label="Revenue"         value={`₹${(totalRevenue/1000).toFixed(1)}K`} color="rose" sub="From completed orders" />
            </div>

            {/* Recent orders */}
            <div>
              <h2 className="font-display text-xl text-cream-100 mb-4">Recent Orders</h2>
              <div className="card overflow-hidden">
                {allOrders.slice(0, 8).map((order, i) => (
                  <div key={order.id} className={`flex items-center gap-4 px-5 py-3.5 ${i !== 0 ? 'border-t border-white/[0.04]' : ''}`}>
                    <span className="text-xs text-cream-200/30 font-mono w-12">#{order.id}</span>
                    <div className="flex-1">
                      <p className="text-xs text-cream-200/60 font-sans">{order.items?.length ?? 0} item{(order.items?.length ?? 0) !== 1 ? 's' : ''}</p>
                    </div>
                    <StatusBadge status={order.orderStatus} />
                    <Price amount={order.totalAmount ?? 0} className="text-amber-book text-xs w-20 text-right" />
                  </div>
                ))}
                {allOrders.length === 0 && (
                  <p className="text-center text-cream-200/30 text-sm py-10 font-sans">No orders yet</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Books */}
        {tab === 'books' && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <p className="text-cream-200/50 font-sans text-sm">{books.length} books in catalogue</p>
              <button onClick={() => setAddBook(true)} className="btn-primary text-sm gap-2 py-2.5">
                <Plus size={14} /> Add Book
              </button>
            </div>
            {books.length === 0 ? (
              <EmptyState icon={BookOpen} title="No books yet" subtitle="Add your first book to the catalogue" />
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {books.map(book => (
                  <div key={book.id} className="card group overflow-hidden">
                    <div className="p-3 pb-0">
                      <BookCover title={book.title} author={book.author} className="w-full aspect-[3/4]" />
                    </div>
                    <div className="p-3">
                      <p className="text-xs text-cream-200/40 font-sans truncate">{book.category?.name}</p>
                      <h3 className="font-display text-sm font-semibold text-cream-100 line-clamp-2 leading-snug my-1">{book.title}</h3>
                      <p className="text-xs text-cream-200/35 font-sans truncate mb-2">{book.author}</p>
                      <div className="flex items-center justify-between">
                        <Price amount={book.price} className="text-amber-book text-sm" />
                        <span className="text-xs text-cream-200/30 font-sans">{book.stockQuantity} left</span>
                      </div>
                      <div className="flex gap-1.5 mt-3 pt-3 border-t border-white/[0.04]">
                        <button
                          onClick={() => handleDeleteBook(book.id)}
                          className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-xs text-rose-book/60 hover:text-rose-book hover:bg-rose-book/10 border border-rose-book/15 transition-all font-sans"
                        >
                          <Trash2 size={11} /> Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <AddBookModal open={addBookOpen} onClose={() => setAddBook(false)} categories={categories} />
          </div>
        )}

        {/* Categories */}
        {tab === 'categories' && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <p className="text-cream-200/50 font-sans text-sm">{categories.length} categories</p>
              <button onClick={() => setAddCat(true)} className="btn-primary text-sm gap-2 py-2.5">
                <Plus size={14} /> Add Category
              </button>
            </div>
            {categories.length === 0 ? (
              <EmptyState icon={Tag} title="No categories yet" subtitle="Create a category before adding books" />
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map(cat => (
                  <div key={cat.id} className="card-hover p-5 flex items-start justify-between gap-3">
                    <div>
                      <div className="w-9 h-9 rounded-xl bg-amber-book/10 border border-amber-book/20 flex items-center justify-center mb-3">
                        <Tag size={15} className="text-amber-book" />
                      </div>
                      <h3 className="font-sans font-semibold text-cream-100 mb-1">{cat.name}</h3>
                      <p className="text-xs text-cream-200/40 font-sans line-clamp-2">{cat.description || 'No description'}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteCategory(cat.id)}
                      className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-rose-book/40 hover:text-rose-book hover:bg-rose-book/10 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <AddCategoryModal open={addCatOpen} onClose={() => setAddCat(false)} />
          </div>
        )}

        {/* Orders */}
        {tab === 'orders' && (
          <div>
            <p className="text-cream-200/50 font-sans text-sm mb-5">{allOrders.length} total orders</p>
            {allOrders.length === 0 ? (
              <EmptyState icon={Package} title="No orders yet" />
            ) : (
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm font-sans">
                    <thead>
                      <tr className="border-b border-white/[0.06]">
                        {['Order ID', 'Items', 'Total', 'Status', 'Date', 'Actions'].map(h => (
                          <th key={h} className="px-5 py-3 text-left text-xs text-cream-200/30 uppercase tracking-wider font-medium">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {allOrders.map((order, i) => (
                        <tr key={order.id} className={`${i !== 0 ? 'border-t border-white/[0.04]' : ''} hover:bg-white/[0.01] transition-colors`}>
                          <td className="px-5 py-3.5">
                            <span className="text-cream-200/60 font-mono text-xs">#{order.id}</span>
                          </td>
                          <td className="px-5 py-3.5 text-cream-200/60 text-xs">{order.items?.length ?? 0}</td>
                          <td className="px-5 py-3.5">
                            <Price amount={order.totalAmount ?? 0} className="text-amber-book text-xs" />
                          </td>
                          <td className="px-5 py-3.5"><StatusBadge status={order.orderStatus} /></td>
                          <td className="px-5 py-3.5 text-cream-200/35 text-xs">
                            {order.orderDate ? new Date(order.orderDate).toLocaleDateString('en-IN') : '—'}
                          </td>
                          <td className="px-5 py-3.5">
                            <select
                              defaultValue={order.orderStatus}
                              onChange={async (e) => {
                                try {
                                  await orderAPI.updateStatus(order.id, e.target.value)
                                  qc.invalidateQueries(['all-orders'])
                                  toast.success('Status updated')
                                } catch (_) { toast.error('Failed') }
                              }}
                              className="text-xs bg-ink-800 border border-white/[0.08] text-cream-200/60 rounded-lg px-2 py-1 cursor-pointer"
                            >
                              {['PLACED','CONFIRMED','DISPATCHED','DELIVERED','CANCELLED'].map(s => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </PageWrapper>
  )
}
