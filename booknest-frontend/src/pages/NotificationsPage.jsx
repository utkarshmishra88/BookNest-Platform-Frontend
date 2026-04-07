import React from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, Trash2, CheckCheck } from 'lucide-react'
import { notificationAPI } from '../services/api'
import { EmptyState, PageWrapper, Spinner } from '../components/ui'
import toast from 'react-hot-toast'

const typeColors = {
  REGISTRATION:    'badge-green',
  WALLET_CREDIT:   'badge-green',
  WALLET_DEBIT:    'badge-red',
  ORDER_PLACED:    'badge-amber',
  ORDER_UPDATE:    'badge-blue',
  ORDER_CONFIRMED: 'badge-amber',
  PAYMENT_SUCCESS: 'badge-green',
  SECURITY_ALERT:  'badge-red',
}

export default function NotificationsPage() {
  const qc = useQueryClient()

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications-all'],
    queryFn: async () => (await notificationAPI.getAll()).data,
  })

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['unread-count'],
    queryFn: async () => (await notificationAPI.getUnread()).data,
  })

  const handleMarkRead = async (id) => {
    try {
      await notificationAPI.markRead(id)
      qc.invalidateQueries(['notifications-all'])
      qc.invalidateQueries(['unread-count'])
    } catch (_) {}
  }

  const handleMarkAllRead = async () => {
    try {
      await notificationAPI.markAllRead()
      qc.invalidateQueries(['notifications-all'])
      qc.invalidateQueries(['unread-count'])
      toast.success('All notifications marked as read')
    } catch (_) { toast.error('Failed') }
  }

  const handleDelete = async (id) => {
    try {
      await notificationAPI.deleteOne(id)
      qc.invalidateQueries(['notifications-all'])
      qc.invalidateQueries(['unread-count'])
      toast.success('Notification removed')
    } catch (_) { toast.error('Failed') }
  }

  return (
    <PageWrapper>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <p className="section-tag mb-2">Inbox</p>
            <h1 className="font-display text-3xl text-cream-100 mb-1">Notifications</h1>
            <p className="text-cream-200/40 font-sans text-sm">
              {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}` : 'All caught up!'}
            </p>
          </div>
          {unreadCount > 0 && (
            <button onClick={handleMarkAllRead} className="btn-secondary text-xs py-1.5 px-3 gap-1.5 mt-1">
              <CheckCheck size={12} /> Mark all read
            </button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-2">{Array(5).fill(0).map((_, i) => <div key={i} className="skeleton h-20 rounded-2xl" />)}</div>
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications yet"
            subtitle="You'll receive updates about your orders, payments, and more here"
          />
        ) : (
          <div className="space-y-2">
            {notifications.map((n, i) => (
              <div
                key={n.notificationId}
                className={`card p-4 flex items-start gap-4 transition-all animate-fade-up group ${!n.isRead ? 'border-amber-book/15 bg-amber-book/[0.02]' : ''}`}
                style={{ animationDelay: `${i * 40}ms` }}
              >
                {/* Unread dot */}
                <div className="flex-shrink-0 mt-1">
                  {!n.isRead
                    ? <div className="w-2 h-2 rounded-full bg-amber-book animate-pulse-soft" />
                    : <div className="w-2 h-2 rounded-full bg-transparent" />
                  }
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className={`badge text-[10px] ${typeColors[n.type] ?? 'badge-blue'}`}>
                      {n.type?.replace('_', ' ')}
                    </span>
                    <span className="text-[10px] text-cream-200/25 font-sans">
                      {n.createdAt ? new Date(n.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'}
                    </span>
                  </div>
                  <p className="text-sm text-cream-200/80 font-sans leading-relaxed">{n.message}</p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  {!n.isRead && (
                    <button
                      onClick={() => handleMarkRead(n.notificationId)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-amber-book/50 hover:text-amber-book hover:bg-amber-book/10 transition-colors"
                      title="Mark as read"
                    >
                      <CheckCheck size={13} />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(n.notificationId)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-rose-book/40 hover:text-rose-book hover:bg-rose-book/10 transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageWrapper>
  )
}
