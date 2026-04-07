import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ShoppingCart, Trash2, ArrowRight, MapPin, CreditCard, Banknote } from 'lucide-react'
import { cartAPI, orderAPI, paymentAPI, authDirectAPI } from '../services/api'
import { EmptyState, PageWrapper, Price, Spinner, Divider, StatusBadge, BookCover } from '../components/ui'
import toast from 'react-hot-toast'

export default function CartPage() {
  const qc = useQueryClient()
  const navigate = useNavigate()
  const [step, setStep]           = useState(1) // 1=cart, 2=address, 3=payment
  const [selectedAddr, setSelectedAddr] = useState(null)
  const [payMethod, setPayMethod] = useState('COD')
  const [placing, setPlacing]     = useState(false)

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => (await cartAPI.getCart()).data,
  })

  const { data: addresses = [] } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => (await authDirectAPI.getAddresses()).data,
    enabled: step >= 2,
  })

  const removeItem = async (itemId) => {
    try {
      await cartAPI.removeItem(itemId)
      qc.invalidateQueries(['cart'])
      toast.success('Item removed')
    } catch (_) { toast.error('Failed to remove') }
  }

  const placeOrder = async () => {
    if (!selectedAddr) { toast.error('Please select a delivery address'); return }
    setPlacing(true)
    try {
      const orderRes = await orderAPI.checkout(selectedAddr)
      const order = orderRes.data
      const total = order.totalAmount ?? cart?.totalPrice ?? 0

      const payRes = await paymentAPI.checkout(order.id, total, payMethod)

      if (payMethod === 'COD') {
        qc.invalidateQueries(['cart'])
        toast.success('🎉 Order placed successfully! Cash on delivery.')
        navigate('/orders')
        return
      }

      // Razorpay
      const razorpayOrderId = payRes.data.razorpayOrderId
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY ?? 'rzp_test_placeholder',
        amount: total * 100,
        currency: 'INR',
        name: 'BookNest',
        description: `Order #${order.id}`,
        order_id: razorpayOrderId,
        handler: async (response) => {
          try {
            await paymentAPI.verify(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature
            )
            qc.invalidateQueries(['cart'])
            toast.success('🎉 Payment successful! Order placed.')
            navigate('/orders')
          } catch (_) { toast.error('Payment verification failed') }
        },
        theme: { color: '#c8a45a' },
        modal: { ondismiss: () => toast('Payment cancelled') }
      }
      const rzp = new window.Razorpay(options)
      rzp.open()
    } catch (err) {
      toast.error(err.response?.data || 'Failed to place order')
    } finally {
      setPlacing(false)
    }
  }

  const items = cart?.items ?? []
  const total = cart?.totalPrice ?? 0

  return (
    <PageWrapper>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {/* Progress steps */}
        <div className="flex items-center gap-2 mb-8">
          {[
            { n: 1, label: 'Cart' },
            { n: 2, label: 'Address' },
            { n: 3, label: 'Payment' },
          ].map((s, i) => (
            <React.Fragment key={s.n}>
              <button
                onClick={() => s.n < step && setStep(s.n)}
                className={`flex items-center gap-2 text-sm font-sans ${step >= s.n ? 'text-amber-book' : 'text-cream-200/30'} ${s.n < step ? 'cursor-pointer hover:text-amber-warm' : 'cursor-default'}`}
              >
                <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold border ${step > s.n ? 'bg-amber-book border-amber-book text-ink-950' : step === s.n ? 'border-amber-book text-amber-book' : 'border-white/20 text-cream-200/30'}`}>
                  {step > s.n ? '✓' : s.n}
                </span>
                {s.label}
              </button>
              {i < 2 && <div className={`flex-1 h-px ${step > s.n ? 'bg-amber-book/40' : 'bg-white/[0.06]'}`} />}
            </React.Fragment>
          ))}
        </div>

        <div className="grid lg:grid-cols-[1fr,320px] gap-6">
          {/* Main content */}
          <div>
            {/* Step 1: Cart items */}
            {step === 1 && (
              <>
                <h2 className="font-display text-2xl text-cream-100 mb-5">
                  Shopping Cart <span className="text-cream-200/30 text-base font-sans">({items.length} items)</span>
                </h2>
                {isLoading ? (
                  <div className="space-y-3">{Array(3).fill(0).map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)}</div>
                ) : items.length === 0 ? (
                  <EmptyState
                    icon={ShoppingCart}
                    title="Your cart is empty"
                    subtitle="Browse our catalogue and add some books"
                    action={<Link to="/shop" className="btn-primary text-sm">Browse Books</Link>}
                  />
                ) : (
                  <div className="space-y-3">
                    {items.map(item => (
                      <div key={item.id} className="card p-4 flex items-center gap-4">
                        <BookCover title={item.book?.title} author={item.book?.author} className="w-14 h-20 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-display text-sm font-semibold text-cream-100 line-clamp-1">{item.book?.title}</h3>
                          <p className="text-xs text-cream-200/40 font-sans">{item.book?.author}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <Price amount={item.book?.price} className="text-amber-book text-sm" />
                            <span className="text-xs text-cream-200/30 font-sans">× {item.quantity}</span>
                            <Price amount={item.subTotal} className="text-cream-100 text-sm" />
                          </div>
                        </div>
                        <button onClick={() => removeItem(item.id)} className="btn-ghost p-2 rounded-xl text-rose-book/50 hover:text-rose-book flex-shrink-0">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Step 2: Address */}
            {step === 2 && (
              <>
                <h2 className="font-display text-2xl text-cream-100 mb-5">Select Delivery Address</h2>
                {addresses.length === 0 ? (
                  <div className="card p-6 text-center">
                    <MapPin size={32} className="text-cream-200/20 mx-auto mb-3" />
                    <p className="text-cream-200/50 font-sans mb-4">No saved addresses yet</p>
                    <Link to="/profile" className="btn-secondary text-sm">Add Address in Profile</Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {addresses.map(addr => (
                      <button
                        key={addr.id}
                        onClick={() => setSelectedAddr(addr.id)}
                        className={`card p-4 w-full text-left transition-all ${selectedAddr === addr.id ? 'border-amber-book/50 bg-amber-book/[0.03]' : 'hover:border-white/15'}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-4 h-4 rounded-full border-2 mt-0.5 flex-shrink-0 transition-colors ${selectedAddr === addr.id ? 'border-amber-book bg-amber-book' : 'border-white/20'}`} />
                          <div>
                            <p className="text-sm font-sans text-cream-100">{addr.street}</p>
                            <p className="text-xs text-cream-200/50 font-sans">{addr.city}, {addr.state} — {addr.zipCode}</p>
                            {addr.country && <p className="text-xs text-cream-200/30 font-sans">{addr.country}</p>}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* Step 3: Payment */}
            {step === 3 && (
              <>
                <h2 className="font-display text-2xl text-cream-100 mb-5">Payment Method</h2>
                <div className="space-y-3">
                  {[
                    { id: 'COD',    icon: Banknote,    label: 'Cash on Delivery', desc: 'Pay when your books arrive at your door' },
                    { id: 'ONLINE', icon: CreditCard,  label: 'Online Payment',   desc: 'Secure payment via Razorpay — cards, UPI, netbanking' },
                  ].map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setPayMethod(opt.id)}
                      className={`card p-5 w-full text-left transition-all ${payMethod === opt.id ? 'border-amber-book/50 bg-amber-book/[0.03]' : 'hover:border-white/15'}`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${payMethod === opt.id ? 'bg-amber-book/20 text-amber-book' : 'bg-ink-800 text-cream-200/40'}`}>
                          <opt.icon size={18} />
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-sans font-medium text-cream-100">{opt.label}</p>
                          <p className="text-xs text-cream-200/40 font-sans">{opt.desc}</p>
                        </div>
                        <div className={`w-4 h-4 rounded-full border-2 transition-colors ${payMethod === opt.id ? 'border-amber-book bg-amber-book' : 'border-white/20'}`} />
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Order summary */}
          <div className="lg:sticky lg:top-24 space-y-4">
            <div className="card p-5">
              <h3 className="font-sans font-semibold text-cream-100 mb-4">Order Summary</h3>
              <div className="space-y-2 text-sm font-sans mb-4">
                <div className="flex justify-between text-cream-200/60">
                  <span>Subtotal ({items.length} items)</span>
                  <Price amount={total} />
                </div>
                <div className="flex justify-between text-cream-200/60">
                  <span>Delivery</span>
                  <span className="text-sage-500">Free</span>
                </div>
              </div>
              <Divider />
              <div className="flex justify-between font-semibold text-cream-100">
                <span className="font-sans">Total</span>
                <Price amount={total} className="text-amber-book text-base" />
              </div>
            </div>

            {/* Action buttons */}
            {step === 1 && items.length > 0 && (
              <button onClick={() => setStep(2)} className="btn-primary w-full justify-center gap-2 py-3">
                Continue to Address <ArrowRight size={16} />
              </button>
            )}
            {step === 2 && (
              <button onClick={() => selectedAddr && setStep(3)} disabled={!selectedAddr} className="btn-primary w-full justify-center gap-2 py-3 disabled:opacity-40">
                Continue to Payment <ArrowRight size={16} />
              </button>
            )}
            {step === 3 && (
              <button onClick={placeOrder} disabled={placing} className="btn-primary w-full justify-center gap-2 py-3">
                {placing ? <Spinner size={16} /> : <>Place Order <ArrowRight size={16} /></>}
              </button>
            )}
          </div>
        </div>
      </div>
    </PageWrapper>
  )
}
