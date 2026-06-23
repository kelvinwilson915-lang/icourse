const express = require('express')
const router = express.Router()
const { createClient } = require('@supabase/supabase-js')
const { verifyPayment: verifyFlutterwavePayment } = require('../lib/flutterwave')
const { syncOrderToAirtable } = require('../lib/airtable')
const { webhookLimiter } = require('../middleware/rateLimiter')

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
)

// ============================================
// FLUTTERWAVE WEBHOOK
// ============================================
router.post('/flutterwave', webhookLimiter, async (req, res) => {
  try {
    const signature = req.headers['verif-hash']

    // Verify webhook signature - CRITICAL FOR SECURITY
    if (!signature) {
      console.warn('Webhook received without signature')
      return res.status(401).json({ error: 'No signature provided' })
    }

    if (signature !== process.env.FLUTTERWAVE_WEBHOOK_SECRET) {
      console.error('Invalid webhook signature')
      return res.status(401).json({ error: 'Invalid signature' })
    }

    const payload = req.body

    console.log('Flutterwave webhook received:', payload)

    if (payload.event === 'charge.completed' && payload.data.status === 'successful') {
      const { id: transactionId, tx_ref, amount, customer, currency } = payload.data

      // Find pending order by transaction reference
      const { data: order } = await supabase
        .from('orders')
        .select('*, user:users(*)')
        .eq('provider_txn_id', tx_ref)
        .single()

      if (!order) {
        console.error('Order not found for transaction:', tx_ref)
        return res.status(404).send('Order not found')
      }

      if (order.status === 'completed') {
        console.log('Order already processed:', order.id)
        return res.status(200).send('Already processed')
      }

      // Verify transaction with Flutterwave
      const verification = await verifyFlutterwavePayment(transactionId)

      if (!verification.verified) {
        console.error('Payment verification failed:', transactionId)
        return res.status(400).send('Verification failed')
      }

      // Update order status
      const { error: updateError } = await supabase
        .from('orders')
        .update({
          status: 'completed',
          payment_method: payload.data.payment_type,
          updated_at: new Date().toISOString(),
        })
        .eq('id', order.id)

      if (updateError) throw updateError

      // Enroll user in courses
      for (const courseId of order.course_ids) {
        await supabase.from('course_enrollments').upsert({
          user_id: order.user_id,
          course_id: courseId,
          order_id: order.id,
          enrolled_at: new Date().toISOString(),
        })
      }

      // Get course details for Airtable
      const { data: courses } = await supabase
        .from('courses')
        .select('title')
        .in('id', order.course_ids)

      // Sync to Airtable
      await syncOrderToAirtable({
        order_number: order.order_number,
        user_email: order.user.email,
        user_name: `${order.user.first_name || ''} ${order.user.last_name || ''}`.trim(),
        course_titles: courses?.map((c) => c.title) || [],
        amount_paid: order.amount_paid,
        currency: order.currency,
        payment_provider: 'flutterwave',
        provider_txn_id: transactionId,
        status: 'completed',
        created_at: order.created_at,
        payment_method: payload.data.payment_type,
      })

      // TODO: Send confirmation email

      console.log('Flutterwave payment processed successfully:', order.id)
      res.status(200).send('Success')
    } else {
      console.log('Unhandled Flutterwave event:', payload.event)
      res.status(200).send('Event received')
    }
  } catch (error) {
    console.error('Flutterwave webhook error:', error)

    // Log error to database
    await supabase.from('error_logs').insert({
      error_type: 'flutterwave_webhook_failed',
      error_message: error.message,
      stack_trace: error.stack,
      request_data: req.body,
      severity: 'error',
    })

    res.status(500).send('Internal server error')
  }
})

// ============================================
// PAYSTACK WEBHOOK (existing - keep as is)
// ============================================
router.post('/paystack', webhookLimiter, async (req, res) => {
  try {
  \n    // Verify webhook signature - CRITICAL FOR SECURITY
    const hash = require('crypto')
      .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
      .update(JSON.stringify(req.body))
      .digest('hex')

    if (hash !== req.headers['x-paystack-signature']) {
      console.error('Invalid Paystack webhook signature')
      return res.status(401).json({ error: 'Invalid signature' })
    }

    const event = req.body

    if (event.event === 'charge.success') {
      const { reference, amount, customer } = event.data

      const { data: order } = await supabase
        .from('orders')
        .select('*, user:users(*)')
        .eq('provider_txn_id', reference)
        .single()

      if (!order || order.status === 'completed') {
        return res.status(200).send('Already processed')
      }

      await supabase
        .from('orders')
        .update({
          status: 'completed',
          payment_method: event.data.channel,
          updated_at: new Date().toISOString(),
        })
        .eq('id', order.id)

      for (const courseId of order.course_ids) {
        await supabase.from('course_enrollments').upsert({
          user_id: order.user_id,
          course_id: courseId,
          order_id: order.id,
          enrolled_at: new Date().toISOString(),
        })
      }

      const { data: courses } = await supabase
        .from('courses')
        .select('title')
        .in('id', order.course_ids)

      await syncOrderToAirtable({
        order_number: order.order_number,
        user_email: order.user.email,
        user_name: `${order.user.first_name || ''} ${order.user.last_name || ''}`.trim(),
        course_titles: courses?.map((c) => c.title) || [],
        amount_paid: order.amount_paid,
        currency: order.currency || 'NGN',
        payment_provider: 'paystack',
        provider_txn_id: reference,
        status: 'completed',
        created_at: order.created_at,
        payment_method: event.data.channel,
      })

      console.log('Paystack payment processed:', order.id)
      res.status(200).send('Success')
    } else {
      res.status(200).send('Event received')
    }
  } catch (error) {
    console.error('Paystack webhook error:', error)

    await supabase.from('error_logs').insert({
      error_type: 'paystack_webhook_failed',
      error_message: error.message,
      stack_trace: error.stack,
      request_data: req.body,
      severity: 'error',
    })

    res.status(500).send('Internal server error')
  }
})

module.exports = router
