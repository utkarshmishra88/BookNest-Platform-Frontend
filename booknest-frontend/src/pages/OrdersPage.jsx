import React, { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Package, ChevronDown, ChevronUp, MapPin, Clock } from 'lucide-react'
import { orderAPI } from '../services/api'
import { useAuthStore } from '../context/store'
import { EmptyState, PageWrapper, Price, StatusBadge, Spinner, BookCover, Divider } from '../components/ui'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'

function OrderCard({ order, isAdmin, onStatusUpdate }) {
  const [expanded, setExpanded] = useState(false)
  const [updating, setUpdating] = useState(false)

  const statusFlow = ['PLACED', 'CONFIRMED', 'DISPATCHED', 'DELIVERED', 'CANCELLED']

  const handleUpdate = async (status) => {
    setUpdating(true)
    try {
      await onStatusUpdate(order.id, status)
      toast.success(`Order marked as ${status}`)
    } catch (_) {
      toast.error('Failed to update status')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center justify-between p-5 cursor-pointer hover:bg-white/[0.02] transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-amber-book/10 border border-amber-book/20 flex items-center justify-center flex-shrink-0">
            <Package size={16} className="text-amber-book" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-sm font-sans font-semibold text-cream-100">Order #{order.id}</span>
              <StatusBadge status={order.orderStatus} />
            </div>
            <div className="flex items-center gap-3 text-xs text-cream-200/40 font-sans">
              <span className="flex items-center gap-1">
                <Clock size={10} />
                {order.orderDate ? new Date(order.orderDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Recent'}
              </span>
              <span>•</span>
              <span>{order.items?.length ?? 0} item{(order.items?.length ?? 0) !== 1 ? 's' : ''}</span>
              <span>•</span>
              <Price amount={order.totalAmount ?? 0} className="text-amber-book/80 text-xs" />
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {expanded ? <ChevronUp size={16} className="text-cream-200/40" /> : <ChevronDown size={16} className="text-cream-200/40" />}
        </div>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="border-t border-white/[0.06] p-5 space-y-4 animate-fade-in">
          {/* Items */}
          <div className="space-y-3">
            <h4 className="text-xs font-sans font-semibold text-cream-200/40 uppercase tracking-wider">Items</h4>
            {(order.items ?? []).map(item => (
              <div key={item.id} className="flex items-center gap-3">
                <BookCover
                  title={item.book?.title}
                  author={item.book?.author}
                  className="w-10 h-14 flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link to={`/books/${item.book?.id}`} className="text-sm font-display font-semibold text-cream-100 hover:text-amber-book transition-colors line-clamp-1">
                    {item.book?.title ?? 'Unknown Book'}
                  </Link>
                  <p className="text-xs text-cream-200/40 font-sans">{item.book?.author}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-cream-200/40 font-sans">Qty: {item.quantity}</span>
                    <span className="text-xs text-cream-200/25">•</span>
                    <Price amount={item.priceAtPurchase ?? 0} className="text-amber-book/80 text-xs" />
                  </div>
                </div>
                <Price amount={(item.priceAtPurchase ?? 0) * (item.quantity ?? 1)} className="text-sm flex-shrink-0" />
              </div>
            ))}
          </div>

          <Divider />

          {/* Shipping address */}
          {order.shippingAddress && (
            <div>
              <h4 className="text-xs font-sans font-semibold text-cream-200/40 uppercase tracking-wider mb-2">Shipping Address</h4>
              <div className="flex items-start gap-2 text-sm text-cream-200/60 font-sans">
                <MapPin size={13} className="text-amber-book/60 mt-0.5 flex-shrink-0" />
                <span>
                  {order.shippingAddress.street}, {order.shippingAddress.city},{' '}
                  {order.shippingAddress.state} — {order.shippingAddress.zipCode}
                </span>
              </div>
            </div>
          )}

          {/* Total */}
          <div className="flex items-center justify-between pt-2 border-t border-white/[0.04]">
            <span className="text-sm font-sans text-cream-200/50">Order Total</span>
            <Price amount={order.totalAmount ?? 0} className="text-amber-book font-semibold" />
          </div>

          {/* Admin: status updater */}
          {isAdmin && (
            <div>
              <h4 className="text-xs font-sans font-semibold text-cream-200/40 uppercase tracking-wider mb-3">Update Status</h4>
              <div className="flex flex-wrap gap-2">
                {statusFlow.map(s => (
                  <button
                    key={s}
                    onClick={() => handleUpdate(s)}
                    disabled={updating || order.orderStatus === s}
                    className={`text-xs px-3 py-1.5 rounded-lg font-sans border transition-all disabled:opacity-40 ${
                      order.orderStatus === s
                        ? 'bg-amber-book/20 border-amber-book/40 text-amber-book'
                        : 'border-white/10 text-cream-200/50 hover:border-amber-book/30 hover:text-amber-book'
                    }`}
                  >
                    {updating && order.orderStatus !== s ? <Spinner size={10} /> : s}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function OrdersPage() {
  const { user } = useAuthStore()
  const qc = useQueryClient()
  const isAdmin = user?.role === 'ADMIN'
  const [tab, setTab] = useState('mine')

  const { data: myOrders = [], isLoading: loadingMine } = useQuery({
    queryKey: ['orders'],
    queryFn: async () => (await orderAPI.history()).data,
  })

  const { data: allOrders = [], isLoading: loadingAll } = useQuery({
    queryKey: ['all-orders'],
    queryFn: async () => (await orderAPI.allOrders()).data,
    enabled: isAdmin && tab === 'admin',
  })

  const handleStatusUpdate = async (id, status) => {
    await orderAPI.updateStatus(id, status)
    qc.invalidateQueries(['all-orders'])
    qc.invalidateQueries(['orders'])
  }

  const orders = tab === 'admin' ? allOrders : myOrders
  const loading = tab === 'admin' ? loadingAll : loadingMine

  return (
    <PageWrapper>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <p className="section-tag mb-2">Track</p>
          <h1 className="font-display text-3xl text-cream-100 mb-1">Orders</h1>
          <p className="text-cream-200/40 font-sans text-sm">
            {isAdmin ? 'Manage customer orders and update delivery status' : 'Track your purchases and deliveries'}
          </p>
        </div>

        {/* Tabs */}
        {isAdmin && (
          <div className="flex gap-1 p-1 bg-ink-800 border border-white/[0.06] rounded-xl mb-6 w-fit">
            {[{ id: 'mine', label: 'My Orders' }, { id: 'admin', label: 'All Orders' }].map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 rounded-lg text-sm font-sans transition-all ${
                  tab === t.id
                    ? 'bg-amber-book text-ink-950 font-semibold'
                    : 'text-cream-200/50 hover:text-cream-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        )}

        {/* Order list */}
        {loading ? (
          <div className="space-y-3">
            {Array(3).fill(0).map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState
            icon={Package}
            title={tab === 'admin' ? 'No orders yet' : 'No orders placed yet'}
            subtitle={tab === 'admin' ? 'Orders will appear here once customers start buying' : 'Start shopping to see your orders here'}
            action={tab !== 'admin' && <Link to="/shop" className="btn-primary text-sm">Browse Books</Link>}
          />
        ) : (
          <div className="space-y-3">
            {orders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                isAdmin={tab === 'admin'}
                onStatusUpdate={handleStatusUpdate}
              />
            ))}
          </div>
        )}
      </div>
    </PageWrapper>
  )
}
