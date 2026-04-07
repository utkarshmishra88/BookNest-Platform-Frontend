import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const raw = localStorage.getItem('booknest-auth')
  if (raw) {
    try {
      const { state } = JSON.parse(raw)
      if (state?.token) config.headers.Authorization = `Bearer ${state.token}`
    } catch (_) {}
  }
  return config
})

// Handle 401 globally
api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('booknest-auth')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ─────────────────────────────────────────────────────────
export const authAPI = {
  register: (data)        => api.post('/auth/register', data),    // wait — register is /auth not /api
  login:    (data)        => api.post('/auth/login', data),
  profile:  ()            => api.get('/auth/profile'),
  updateProfile: (data)   => api.put('/auth/profile', data),
  changePassword: (data)  => api.put('/auth/password', data),
  logout:   ()            => api.post('/auth/logout'),
  getAddresses: ()        => api.get('/auth/addresses'),
  addAddress:   (data)    => api.post('/auth/addresses', data),
}

// ── Catalog ──────────────────────────────────────────────────────
export const catalogAPI = {
  getCategories:  ()              => api.get('/categories'),
  getBooks:       (params)        => api.get('/books/public', { params }),
  searchBooks:    (params)        => api.get('/books/public/search', { params }),
  getBook:        (id)            => api.get(`/books/public/${id}`),
  addBook:        (catId, data)   => api.post(`/books/category/${catId}`, data),
  deleteBook:     (id)            => api.delete(`/books/${id}`),
  addCategory:    (data)          => api.post('/categories', data),
  updateCategory: (id, data)      => api.put(`/categories/${id}`, data),
  deleteCategory: (id)            => api.delete(`/categories/${id}`),
}

// ── Cart ─────────────────────────────────────────────────────────
export const cartAPI = {
  getCart:    ()           => api.get('/cart'),
  addItem:    (bookId, qty)=> api.post(`/cart/add/${bookId}`, null, { params: { quantity: qty } }),
  removeItem: (itemId)     => api.delete(`/cart/remove/${itemId}`),
}

// ── Orders ───────────────────────────────────────────────────────
export const orderAPI = {
  checkout:    (addressId) => api.post(`/orders/checkout/${addressId}`),
  history:     ()          => api.get('/orders/history'),
  allOrders:   ()          => api.get('/orders/admin/all'),
  updateStatus:(id, status)=> api.put(`/orders/admin/${id}/status`, null, { params: { newStatus: status } }),
}

// ── Wallet ───────────────────────────────────────────────────────
export const walletAPI = {
  getWallet:    ()         => api.get('/wallet'),
  deposit:      (amount)   => api.post('/wallet/deposit', null, { params: { amount } }),
  getStatements:()         => api.get('/wallet/statements'),
}

// ── Payment ──────────────────────────────────────────────────────
export const paymentAPI = {
  checkout: (orderId, amount, method) =>
    api.post('/payment/checkout', null, { params: { orderId, amount, paymentMethod: method } }),
  verify: (orderId, paymentId, signature) =>
    api.post('/payment/verify', null, { params: { razorpayOrderId: orderId, razorpayPaymentId: paymentId, razorpaySignature: signature } }),
}

// ── Reviews ──────────────────────────────────────────────────────
export const reviewAPI = {
  getByBook:   (bookId)   => api.get(`/reviews/book/${bookId}`),
  getAvgRating:(bookId)   => api.get(`/reviews/book/${bookId}/average`),
  addReview:   (data)     => api.post('/reviews', data),
  updateReview:(id, data) => api.put(`/reviews/${id}`, data),
  deleteReview:(id)       => api.delete(`/reviews/${id}`),
}

// ── Wishlist ─────────────────────────────────────────────────────
export const wishlistAPI = {
  getWishlist:  ()                       => api.get('/wishlist'),
  addBook:      (bookId, title, price)   => api.post(`/wishlist/add/${bookId}`, null, { params: { bookTitle: title, bookPrice: price } }),
  removeBook:   (itemId)                 => api.delete(`/wishlist/remove/${itemId}`),
  moveToCart:   (itemId)                 => api.post(`/wishlist/move-to-cart/${itemId}`),
  clearWishlist:()                       => api.delete('/wishlist/clear'),
}

// ── Notifications ─────────────────────────────────────────────────
export const notificationAPI = {
  getAll:       ()   => api.get('/notifications'),
  getUnread:    ()   => api.get('/notifications/unread-count'),
  markRead:     (id) => api.put(`/notifications/${id}/read`),
  markAllRead:  ()   => api.put('/notifications/mark-all-read'),
  deleteOne:    (id) => api.delete(`/notifications/${id}`),
}

// Auth calls need different base
const authAxios = axios.create({ baseURL: '/' })
authAxios.interceptors.request.use((config) => {
  const raw = localStorage.getItem('booknest-auth')
  if (raw) {
    try {
      const { state } = JSON.parse(raw)
      if (state?.token) config.headers.Authorization = `Bearer ${state.token}`
    } catch (_) {}
  }
  return config
})
authAxios.interceptors.response.use(r => r, err => {
  if (err.response?.status === 401) {
    localStorage.removeItem('booknest-auth')
    window.location.href = '/login'
  }
  return Promise.reject(err)
})

export const authDirectAPI = {
  register:       (data) => authAxios.post('/auth/register', data),
  login:          (data) => authAxios.post('/auth/login', data),
  profile:        ()     => authAxios.get('/auth/profile'),
  updateProfile:  (data) => authAxios.put('/auth/profile', data),
  changePassword: (data) => authAxios.put('/auth/password', data),
  logout:         ()     => authAxios.post('/auth/logout'),
  getAddresses:   ()     => authAxios.get('/auth/addresses'),
  addAddress:     (data) => authAxios.post('/auth/addresses', data),
  deleteAddress:  (id)   => authAxios.delete(`/auth/addresses/${id}`),
}

export default api
