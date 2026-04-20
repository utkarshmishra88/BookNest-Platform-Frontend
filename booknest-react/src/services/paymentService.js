import apiClient from '@/lib/axios';

/**
 * Payment Service — wraps payment-service REST endpoints.
 * Handles Razorpay orders for CARD, UPI, NETBANKING payments.
 * Base path: /api/payments
 */
const paymentService = {
  /**
   * POST /api/payments/create-order
   * Creates a Razorpay order for payment processing.
   * @param {{ orderId, userId, amount, paymentMode }} body
   */
  createPaymentOrder: (body) =>
    apiClient.post('/api/payments/create-order', body).then((r) => r.data),

  /**
   * POST /api/payments/verify
   * Verifies Razorpay payment signature and marks payment as successful.
   * @param {{ paymentId, razorpayOrderId, razorpayPaymentId, razorpaySignature }} body
   */
  verifyPayment: (body) =>
    apiClient.post('/api/payments/verify', body).then((r) => r.data),

  /**
   * GET /api/payments/:paymentId
   * Fetch payment details by ID.
   */
  getPaymentById: (paymentId) =>
    apiClient.get(`/api/payments/${paymentId}`).then((r) => r.data),
};

export default paymentService;
