const express = require('express')
const router = express.Router()
const { createClient } = require('@supabase/supabase-js')
const {
    syncOrderToAirtable,
    syncPayoutToAirtable,
    logErrorToAirtable,
    createSupportTicket,
    getPendingIssues,
    updateTicketStatus,
    batchSyncOrders,
} = require('../lib/airtable')
const { authMiddleware } = require('../middleware/auth')
const { requireAdmin } = require('../middleware/roleAuth')
const { adminLimiter } = require('../middleware/rateLimiter')

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
)

// Apply admin authentication and rate limiting to all routes
router.use(authMiddleware)
router.use(requireAdmin)
router.use(adminLimiter)

// ============================================
// SYNC SINGLE ORDER
// ============================================
router.post('/sync-order/:orderId', async (req, res) => {
    try {
        const { orderId } = req.params

        // Get order details
        const { data: order } = await supabase
            .from('orders')
            .select(
                `
        *,
        user:users(email, first_name, last_name)
      `
            )
            .eq('id', orderId)
            .single()

        if (!order) {
            return res.status(404).json({ error: 'Order not found' })
        }

        // Get course titles
        const { data: courses } = await supabase
            .from('courses')
            .select('title')
            .in('id', order.course_ids)

        const orderData = {
            order_number: order.order_number,
            user_email: order.user.email,
            user_name: `${order.user.first_name || ''} ${order.user.last_name || ''}`.trim(),
            course_titles: courses?.map((c) => c.title) || [],
            amount_paid: order.amount_paid,
            currency: order.currency,
            payment_provider: order.payment_provider,
            provider_txn_id: order.provider_txn_id,
            status: order.status,
            created_at: order.created_at,
            payment_method: order.payment_method,
        }

        const result = await syncOrderToAirtable(orderData)

        if (result) {
            // Update synced flag
            await supabase
                .from('orders')
                .update({ synced_to_airtable: true })
                .eq('id', orderId)
        }

        res.json({ message: 'Order synced successfully', airtableId: result?.id })
    } catch (error) {
        console.error('Error syncing order:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// SYNC ALL UNSYNCED ORDERS (CRON JOB)
// ============================================
router.post('/sync-all-orders', async (req, res) => {
    try {
        // Get all unsynced orders
        const { data: orders } = await supabase
            .from('orders')
            .select(
                `
        *,
        user:users(email, first_name, last_name)
      `
            )
            .eq('synced_to_airtable', false)
            .eq('status', 'completed')
            .limit(100)

        if (!orders || orders.length === 0) {
            return res.json({ message: 'No orders to sync' })
        }

        // Get all course details
        const courseIds = [...new Set(orders.flatMap((o) => o.course_ids))]
        const { data: courses } = await supabase
            .from('courses')
            .select('id, title')
            .in('id', courseIds)

        const courseMap = Object.fromEntries(
            courses?.map((c) => [c.id, c.title]) || []
        )

        // Prepare order data
        const ordersData = orders.map((order) => ({
            order_number: order.order_number,
            user_email: order.user.email,
            user_name: `${order.user.first_name || ''} ${order.user.last_name || ''}`.trim(),
            course_titles: order.course_ids.map((id) => courseMap[id] || 'Unknown'),
            amount_paid: order.amount_paid,
            currency: order.currency,
            payment_provider: order.payment_provider,
            provider_txn_id: order.provider_txn_id,
            status: order.status,
            created_at: order.created_at,
        }))

        // Batch sync
        const success = await batchSyncOrders(ordersData)

        if (success) {
            // Mark all as synced
            const orderIds = orders.map((o) => o.id)
            await supabase
                .from('orders')
                .update({ synced_to_airtable: true })
                .in('id', orderIds)
        }

        res.json({
            message: `Synced ${orders.length} orders successfully`,
            count: orders.length,
        })
    } catch (error) {
        console.error('Error batch syncing orders:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// CREATE SUPPORT TICKET
// ============================================
router.post('/support-ticket', async (req, res) => {
    try {
        const {
            user_email,
            user_name,
            subject,
            description,
            category,
            priority,
            order_number,
            course_title,
        } = req.body

        if (!user_email || !subject || !description) {
            return res.status(400).json({
                error: 'user_email, subject, and description are required',
            })
        }

        const ticketData = {
            user_email,
            user_name,
            subject,
            description,
            category,
            priority,
            order_number,
            course_title,
        }

        const result = await createSupportTicket(ticketData)

        res.json({
            message: 'Support ticket created successfully',
            ticketId: result?.id,
        })
    } catch (error) {
        console.error('Error creating support ticket:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET PENDING ISSUES (ADMIN)
// ============================================
router.get('/pending-issues', async (req, res) => {
    try {
        const issues = await getPendingIssues()

        res.json({ issues, count: issues.length })
    } catch (error) {
        console.error('Error fetching pending issues:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// UPDATE TICKET STATUS (ADMIN)
// ============================================
router.put('/ticket/:recordId', async (req, res) => {
    try {
        const { recordId } = req.params
        const { status, resolution } = req.body

        if (!status) {
            return res.status(400).json({ error: 'status is required' })
        }

        const result = await updateTicketStatus(recordId, status, resolution)

        res.json({ message: 'Ticket updated successfully', record: result })
    } catch (error) {
        console.error('Error updating ticket:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// LOG ERROR (INTERNAL)
// ============================================
router.post('/log-error', async (req, res) => {
    try {
        const { error_type, error_message, stack_trace, request_data, user_id, severity } = req.body

        if (!error_type || !error_message) {
            return res.status(400).json({
                error: 'error_type and error_message are required',
            })
        }

        const errorData = {
            error_type,
            error_message,
            stack_trace,
            request_data,
            user_id,
            severity: severity || 'error',
            created_at: new Date().toISOString(),
            is_resolved: false,
        }

        // Log to Supabase
        await supabase.from('error_logs').insert(errorData)

        // Log to Airtable
        await logErrorToAirtable(errorData)

        res.json({ message: 'Error logged successfully' })
    } catch (error) {
        console.error('Error logging error:', error)
        res.status(500).json({ error: error.message })
    }
})

module.exports = router
