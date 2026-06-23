const express = require('express');
const router = express.Router();
const supabase = require('../lib/supabase');
const axios = require('axios');
const { addSheetsSyncJob } = require('../lib/queue');
const { checkoutLimiter } = require('../middleware/rateLimiter');
const { validateCheckout } = require('../middleware/validateInput');
const { optionalAuthMiddleware } = require('../middleware/auth');

// Mock Paystack API
const initializePayment = async (email, amount) => {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey || secretKey === 'sk_test_xxxxx') {
    console.warn('Paystack secret key not set. Using mock payment initialization.');
    return {
      authorization_url: 'https://paystack.com/pay/mock-authorization-url',
      access_code: 'mock-access-code',
      reference: `mock-reference-${Date.now()}`
    };
  }

  const response = await axios.post('https://api.paystack.co/transaction/initialize', {
    email,
    amount: amount * 100, // Paystack expects amount in kobo
  }, {
    headers: {
      Authorization: `Bearer ${secretKey}`
    }
  });
  return response.data.data;
};

// POST /api/checkout
router.post('/', checkoutLimiter, optionalAuthMiddleware, validateCheckout, async (req, res) => {
  const { courseId, firstName, email, phone } = req.body;

  try {
    // 1. Validate course
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('*')
      .eq('id', courseId)
      .single();

    if (courseError || !course || !course.active) {
      return res.status(404).json({ error: 'Course not found or is not active' });
    }

    let user;

    // 2. Determine User
    // If authenticated, use that user
    if (req.user) {
      user = { id: req.user.id, email: req.user.email };
      // Ideally fetch full user profile if needed, but ID is what matters for order.
    } else {
      // Find or create user by email
      let { data: existingUser } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (!existingUser) {
        const { data: newUser, error: createUserError } = await supabase
          .from('users')
          .insert({ email, first_name: firstName, phone })
          .select()
          .single();

        if (createUserError) throw createUserError;
        user = newUser;
      } else {
        user = existingUser;
      }
    }

    // 3. Check for existing pending order (duplicate prevention)
    const { data: existingOrders } = await supabase
      .from('orders')
      .select('id')
      .eq('user_id', user.id)
      .contains('course_ids', [course.id])
      .eq('status', 'pending');

    if (existingOrders && existingOrders.length > 0) {
      return res.status(409).json({
        error: 'Duplicate order',
        message: 'You already have a pending order for this course'
      });
    }

    // 4. Create order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id: user.id,
        course_ids: [course.id],
        amount_paid: course.price,
        status: 'pending',
      })
      .select()
      .single();

    if (orderError) throw orderError;

    // 4. Initialize Paystack payment
    const paymentData = await initializePayment(email, parseFloat(course.price));

    // Update order with payment provider transaction ID
    const { error: updateError } = await supabase
      .from('orders')
      .update({ provider_txn_id: paymentData.reference })
      .eq('id', order.id);

    if (updateError) throw updateError;

    // 5. Queue Google Sheets sync (non-blocking)
    addSheetsSyncJob({ orderId: order.id });

    // 6. Return response
    res.json({
      orderId: order.id,
      authorizationUrl: paymentData.authorization_url,
      accessCode: paymentData.access_code,
    });

  } catch (error) {
    console.error('Checkout error:', error);
    res.status(500).json({ error: 'An internal error occurred during checkout.' });
  }
});

module.exports = router;
