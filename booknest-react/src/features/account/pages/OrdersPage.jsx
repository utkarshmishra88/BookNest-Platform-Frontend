import React from 'react';
import { useQuery } from 'react-query';
import { motion } from 'framer-motion';
import { FiPackage, FiCheck, FiClock, FiX } from 'react-icons/fi';
import orderService from '@/services/orderService';
import { useAuthStore } from '@/store/authStore';
import Spinner from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import { format } from 'date-fns';

const STATUS_CONFIG = {
  COMPLETED: { label: 'Completed', icon: FiCheck, cls: 'badge-sky' },
  PENDING:   { label: 'Pending',   icon: FiClock, cls: 'badge-gold' },
  CANCELLED: { label: 'Cancelled', icon: FiX,     cls: 'badge-red' },
};

const OrdersPage = () => {
  const { user } = useAuthStore();

  const { data: orders = [], isLoading } = useQuery(
    ['orders', user?.userId],
    () => orderService.getOrders(user.userId),
    { enabled: !!user?.userId }
  );

  if (isLoading) return <div className="flex justify-center py-32"><Spinner size="lg" /></div>;

  return (
    <div className="page-container max-w-3xl">
      <h1 className="section-title mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <EmptyState
          icon={FiPackage}
          title="No orders yet"
          description="Your completed orders will appear here."
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order, i) => {
            const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.PENDING;
            const StatusIcon = status.icon;
            return (
              <motion.div
                key={order.orderId}
                className="card p-5"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="font-sans text-xs text-ink-400 uppercase tracking-wide mb-1">Order #{order.orderId}</p>
                    <p className="font-sans text-sm text-ink-600">
                      {order.orderDate ? format(new Date(order.orderDate), 'MMM d, yyyy · h:mm a') : ''}
                    </p>
                  </div>
                  <span className={`${status.cls} flex items-center gap-1`}>
                    <StatusIcon className="w-3 h-3" />
                    {status.label}
                  </span>
                </div>

                {/* Order items */}
                <div className="space-y-2 mb-4">
                  {(order.orderItems || []).map((item) => (
                    <div key={item.orderItemId ?? item.bookId} className="flex justify-between font-sans text-sm text-ink-700">
                      <span>{item.title || item.book?.title || `Book #${item.bookId}`} ×{item.quantity}</span>
                      <span>₹{(Number(item.price ?? 0) * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-parchment-100 pt-3 flex items-center justify-between">
                  <span className="font-sans text-xs text-ink-500">
                    Payment: <strong className="text-ink-700">{order.paymentMode}</strong>
                  </span>
                  <span className="font-display text-base text-ink-900">₹{order.totalAmount?.toFixed(2)}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
