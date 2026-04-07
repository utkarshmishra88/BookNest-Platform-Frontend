import React, { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { User, MapPin, Lock, Plus, Trash2, Check } from 'lucide-react'
import { authDirectAPI } from '../services/api'
import { useAuthStore } from '../context/store'
import { Field, Spinner, PageWrapper, Divider, EmptyState } from '../components/ui'
import toast from 'react-hot-toast'

function ProfileSection() {
  const { user, updateUser } = useAuthStore()
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { fullName: user?.fullName ?? '', mobile: user?.mobile ?? '' }
  })

  const onSubmit = async (data) => {
    try {
      const res = await authDirectAPI.updateProfile({ fullName: data.fullName, mobile: data.mobile ? Number(data.mobile) : undefined })
      updateUser(res.data)
      toast.success('Profile updated!')
    } catch (_) { toast.error('Update failed') }
  }

  return (
    <div className="card p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-book/15 border border-amber-book/25 flex items-center justify-center">
          <span className="font-display text-2xl font-bold text-amber-book">
            {user?.fullName?.[0]?.toUpperCase() ?? 'U'}
          </span>
        </div>
        <div>
          <h3 className="font-display text-lg text-cream-100">{user?.fullName}</h3>
          <p className="text-sm text-cream-200/40 font-sans">{user?.email}</p>
          <span className="badge badge-amber text-[10px] mt-1">{user?.role}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Field label="Full Name" error={errors.fullName?.message}>
          <input {...register('fullName', { required: 'Name required' })} className="input" />
        </Field>
        <Field label="Email">
          <input value={user?.email ?? ''} disabled className="input opacity-50 cursor-not-allowed" />
        </Field>
        <Field label="Mobile Number" error={errors.mobile?.message}>
          <input {...register('mobile')} type="tel" className="input" placeholder="9876543210" />
        </Field>
        <button type="submit" disabled={isSubmitting} className="btn-primary gap-2">
          {isSubmitting ? <Spinner size={14} /> : <><Check size={14} /> Save Changes</>}
        </button>
      </form>
    </div>
  )
}

function PasswordSection() {
  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm()
  const newPwd = watch('newPassword')

  const onSubmit = async (data) => {
    try {
      await authDirectAPI.changePassword({ oldPassword: data.oldPassword, newPassword: data.newPassword })
      toast.success('Password changed successfully!')
      reset()
    } catch (err) {
      toast.error(err.response?.data || 'Failed — check your current password')
    }
  }

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 rounded-lg bg-amber-book/10 border border-amber-book/20 flex items-center justify-center">
          <Lock size={14} className="text-amber-book" />
        </div>
        <h3 className="font-sans font-semibold text-cream-100">Change Password</h3>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Field label="Current Password" error={errors.oldPassword?.message}>
          <input {...register('oldPassword', { required: 'Required' })} type="password" className="input" placeholder="Your current password" />
        </Field>
        <Field label="New Password" error={errors.newPassword?.message}>
          <input {...register('newPassword', { required: 'Required', minLength: { value: 6, message: 'Min 6 characters' } })} type="password" className="input" placeholder="New password" />
        </Field>
        <Field label="Confirm New Password" error={errors.confirmPassword?.message}>
          <input {...register('confirmPassword', { validate: v => v === newPwd || 'Passwords do not match' })} type="password" className="input" placeholder="Repeat new password" />
        </Field>
        <button type="submit" disabled={isSubmitting} className="btn-primary gap-2">
          {isSubmitting ? <Spinner size={14} /> : <><Lock size={14} /> Update Password</>}
        </button>
      </form>
    </div>
  )
}

function AddressSection() {
  const qc = useQueryClient()
  const [adding, setAdding] = useState(false)
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm()

  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: async () => (await authDirectAPI.getAddresses()).data,
  })

  const onSubmit = async (data) => {
    try {
      await authDirectAPI.addAddress(data)
      qc.invalidateQueries(['addresses'])
      toast.success('Address added!')
      reset()
      setAdding(false)
    } catch (_) { toast.error('Failed to add address') }
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-book/10 border border-amber-book/20 flex items-center justify-center">
            <MapPin size={14} className="text-amber-book" />
          </div>
          <h3 className="font-sans font-semibold text-cream-100">Delivery Addresses</h3>
        </div>
        <button onClick={() => setAdding(!adding)} className="btn-secondary text-xs py-1.5 px-3 gap-1">
          <Plus size={12} /> Add New
        </button>
      </div>

      {adding && (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 mb-5 p-4 bg-ink-800/50 rounded-xl border border-white/[0.06]">
          <div className="grid sm:grid-cols-2 gap-3">
            <Field label="Street" error={errors.street?.message}>
              <input {...register('street', { required: 'Required' })} className="input" placeholder="123 Main Street" />
            </Field>
            <Field label="City" error={errors.city?.message}>
              <input {...register('city', { required: 'Required' })} className="input" placeholder="Mumbai" />
            </Field>
            <Field label="State" error={errors.state?.message}>
              <input {...register('state', { required: 'Required' })} className="input" placeholder="Maharashtra" />
            </Field>
            <Field label="ZIP Code" error={errors.zipCode?.message}>
              <input {...register('zipCode', { required: 'Required' })} className="input" placeholder="400001" />
            </Field>
          </div>
          <Field label="Country">
            <input {...register('country')} className="input" placeholder="India" defaultValue="India" />
          </Field>
          <div className="flex gap-2">
            <button type="submit" disabled={isSubmitting} className="btn-primary text-sm py-2 gap-1.5">
              {isSubmitting ? <Spinner size={12} /> : <><Check size={12} /> Save Address</>}
            </button>
            <button type="button" onClick={() => { setAdding(false); reset() }} className="btn-secondary text-sm py-2">Cancel</button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="space-y-2">{Array(2).fill(0).map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}</div>
      ) : addresses.length === 0 ? (
        <EmptyState icon={MapPin} title="No addresses yet" subtitle="Add a delivery address to place orders" />
      ) : (
        <div className="space-y-2">
          {addresses.map(addr => (
            <div key={addr.id} className="flex items-start gap-3 p-3 rounded-xl bg-ink-800/50 border border-white/[0.04]">
              <MapPin size={13} className="text-amber-book/50 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-cream-100 font-sans">{addr.street}</p>
                <p className="text-xs text-cream-200/40 font-sans">{addr.city}, {addr.state} — {addr.zipCode}</p>
                {addr.country && <p className="text-xs text-cream-200/25 font-sans">{addr.country}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ProfilePage() {
  return (
    <PageWrapper>
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <div className="mb-8">
          <p className="section-tag mb-2">Settings</p>
          <h1 className="font-display text-3xl text-cream-100 mb-1">My Profile</h1>
          <p className="text-cream-200/40 font-sans text-sm">Manage your account information and preferences</p>
        </div>

        <div className="space-y-6">
          <ProfileSection />
          <AddressSection />
          <PasswordSection />
        </div>
      </div>
    </PageWrapper>
  )
}
