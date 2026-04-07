import React, { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Wallet, TrendingUp, TrendingDown, Plus, ArrowUpRight, ArrowDownLeft } from 'lucide-react'
import { walletAPI } from '../services/api'
import { EmptyState, PageWrapper, Price, Spinner, Divider } from '../components/ui'
import toast from 'react-hot-toast'

function StatementRow({ stmt }) {
  const isCredit = stmt.transactionType === 'DEPOSIT'
  return (
    <div className="flex items-center gap-4 p-4 hover:bg-white/[0.02] transition-colors rounded-xl">
      <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
        isCredit ? 'bg-sage-500/15 text-sage-500' : 'bg-rose-book/15 text-rose-book'
      }`}>
        {isCredit ? <ArrowDownLeft size={15} /> : <ArrowUpRight size={15} />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-sans text-cream-100 truncate">{stmt.transactionRemarks ?? stmt.transactionType}</p>
        <p className="text-xs text-cream-200/35 font-sans">
          {stmt.dateTime ? new Date(stmt.dateTime).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'}
          {stmt.orderId ? ` · Order #${stmt.orderId}` : ''}
        </p>
      </div>
      <div className="flex-shrink-0 text-right">
        <p className={`text-sm font-sans font-semibold ${isCredit ? 'text-sage-500' : 'text-rose-book'}`}>
          {isCredit ? '+' : '−'}₹{Number(stmt.amount).toLocaleString('en-IN')}
        </p>
        <span className={`badge text-[10px] ${isCredit ? 'badge-green' : 'badge-red'}`}>
          {stmt.transactionType}
        </span>
      </div>
    </div>
  )
}

export default function WalletPage() {
  const qc = useQueryClient()
  const [depositAmt, setDepositAmt] = useState('')
  const [depositing, setDepositing] = useState(false)

  const { data: wallet, isLoading } = useQuery({
    queryKey: ['wallet'],
    queryFn: async () => (await walletAPI.getWallet()).data,
  })

  const { data: statements = [], isLoading: stmtLoading } = useQuery({
    queryKey: ['statements'],
    queryFn: async () => (await walletAPI.getStatements()).data,
  })

  const handleDeposit = async () => {
    const amount = parseFloat(depositAmt)
    if (!amount || amount <= 0) { toast.error('Enter a valid amount'); return }
    if (amount > 50000) { toast.error('Maximum deposit is ₹50,000'); return }
    setDepositing(true)
    try {
      await walletAPI.deposit(amount)
      qc.invalidateQueries(['wallet'])
      qc.invalidateQueries(['statements'])
      toast.success(`₹${amount.toLocaleString('en-IN')} added to wallet!`)
      setDepositAmt('')
    } catch (err) {
      toast.error(err.response?.data || 'Deposit failed')
    } finally {
      setDepositing(false)
    }
  }

  const credits = statements.filter(s => s.transactionType === 'DEPOSIT').reduce((a, s) => a + (s.amount ?? 0), 0)
  const debits  = statements.filter(s => s.transactionType !== 'DEPOSIT').reduce((a, s) => a + (s.amount ?? 0), 0)

  const quickAmounts = [500, 1000, 2000, 5000]

  return (
    <PageWrapper>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <p className="section-tag mb-2">Finance</p>
          <h1 className="font-display text-3xl text-cream-100 mb-1">My Wallet</h1>
          <p className="text-cream-200/40 font-sans text-sm">Manage your BookNest balance and view transaction history</p>
        </div>

        <div className="grid lg:grid-cols-[1fr,360px] gap-6">
          {/* Left: Balance + Statements */}
          <div className="space-y-6">
            {/* Balance card */}
            <div className="relative card overflow-hidden p-6">
              <div className="absolute inset-0 opacity-10"
                style={{ background: 'radial-gradient(ellipse at 80% 20%, #c8a45a 0%, transparent 60%)' }} />
              <div className="relative">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-9 h-9 rounded-xl bg-amber-book/15 border border-amber-book/25 flex items-center justify-center">
                    <Wallet size={16} className="text-amber-book" />
                  </div>
                  <span className="text-sm font-sans text-cream-200/50">BookNest Wallet</span>
                </div>
                {isLoading ? (
                  <div className="skeleton h-10 w-40 rounded-xl mb-4" />
                ) : (
                  <p className="font-display text-4xl font-bold text-cream-100 mb-1">
                    ₹{Number(wallet?.currentBalance ?? 0).toLocaleString('en-IN')}
                  </p>
                )}
                <p className="text-xs text-cream-200/35 font-sans">Available balance</p>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
              <div className="card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingDown size={14} className="text-sage-500" />
                  <span className="text-xs text-cream-200/40 font-sans uppercase tracking-wider">Total Added</span>
                </div>
                <Price amount={credits} className="text-sage-500 text-lg" />
              </div>
              <div className="card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp size={14} className="text-rose-book" />
                  <span className="text-xs text-cream-200/40 font-sans uppercase tracking-wider">Total Spent</span>
                </div>
                <Price amount={debits} className="text-rose-book text-lg" />
              </div>
            </div>

            {/* Statement history */}
            <div>
              <h2 className="font-display text-lg text-cream-100 mb-4">Transaction History</h2>
              {stmtLoading ? (
                <div className="space-y-2">{Array(4).fill(0).map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
              ) : statements.length === 0 ? (
                <EmptyState icon={Wallet} title="No transactions yet" subtitle="Top up your wallet to get started" />
              ) : (
                <div className="card divide-y divide-white/[0.04]">
                  {statements.map(stmt => (
                    <StatementRow key={stmt.id} stmt={stmt} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Top-up form */}
          <div className="lg:sticky lg:top-24">
            <div className="card p-6">
              <h3 className="font-display text-lg text-cream-100 mb-5">Add Money</h3>

              {/* Quick amounts */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                {quickAmounts.map(amt => (
                  <button
                    key={amt}
                    onClick={() => setDepositAmt(String(amt))}
                    className={`py-2.5 rounded-xl text-sm font-sans border transition-all ${
                      depositAmt === String(amt)
                        ? 'bg-amber-book/15 border-amber-book/40 text-amber-book'
                        : 'border-white/[0.08] text-cream-200/50 hover:border-amber-book/25 hover:text-amber-book'
                    }`}
                  >
                    ₹{amt.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>

              <Divider />

              {/* Custom amount */}
              <div className="mb-5">
                <label className="label">Or enter custom amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-cream-200/40 font-sans text-sm">₹</span>
                  <input
                    type="number"
                    value={depositAmt}
                    onChange={e => setDepositAmt(e.target.value)}
                    placeholder="0"
                    min="1"
                    max="50000"
                    className="input pl-7"
                  />
                </div>
                <p className="text-xs text-cream-200/25 font-sans mt-1.5">Min: ₹1 · Max: ₹50,000</p>
              </div>

              <button
                onClick={handleDeposit}
                disabled={depositing || !depositAmt}
                className="btn-primary w-full justify-center gap-2 py-3 disabled:opacity-40"
              >
                {depositing ? <Spinner size={16} /> : <><Plus size={16} /> Add ₹{depositAmt ? Number(depositAmt).toLocaleString('en-IN') : '0'}</>}
              </button>

              <p className="text-xs text-cream-200/25 text-center font-sans mt-3">
                Funds are added instantly to your wallet
              </p>
            </div>
          </div>
        </div>
      </div>
    </PageWrapper>
  )
}
