const Airtable = require('airtable')

// Initialize Airtable
const base = new Airtable({ apiKey: process.env.AIRTABLE_API_KEY }).base(
    process.env.AIRTABLE_BASE_ID
)

// Table names
const TABLES = {
    ORDERS: 'Orders',
    PAYOUT_LOGS: 'Payout Logs',
    ISSUE_TRACKER: 'Issue Tracker',
    SYSTEM_ERRORS: 'System Errors',
    LEADS: 'Leads',
}

// ============================================
// SYNC ORDER TO AIRTABLE
// ============================================
async function syncOrderToAirtable(orderData) {
    try {
        const record = await base(TABLES.ORDERS).create([
            {
                fields: {
                    'Order Number': orderData.order_number,
                    'User Email': orderData.user_email,
                    'User Name': orderData.user_name || 'N/A',
                    'Course Titles': orderData.course_titles.join(', '),
                    'Amount Paid': parseFloat(orderData.amount_paid),
                    Currency: orderData.currency || 'NGN',
                    'Payment Provider': orderData.payment_provider,
                    'Transaction ID': orderData.provider_txn_id,
                    Status: orderData.status,
                    'Order Date': orderData.created_at,
                    'Payment Method': orderData.payment_method || 'Card',
                },
            },
        ])

        console.log('✓ Order synced to Airtable:', record[0].id)
        return record[0]
    } catch (error) {
        console.error('Error syncing order to Airtable:', error)
        // Don't throw - we don't want to break the main flow if Airtable fails
        return null
    }
}

// ============================================
// SYNC PAYOUT LOG TO AIRTABLE
// ============================================
async function syncPayoutToAirtable(payoutData) {
    try {
        const record = await base(TABLES.PAYOUT_LOGS).create([
            {
                fields: {
                    'Instructor Name': payoutData.instructor_name,
                    'Instructor Email': payoutData.instructor_email,
                    Amount: parseFloat(payoutData.amount),
                    Currency: payoutData.currency || 'NGN',
                    'Period Start': payoutData.period_start,
                    'Period End': payoutData.period_end,
                    Status: payoutData.status,
                    'Bank Name': payoutData.bank_name || 'N/A',
                    'Account Number': payoutData.bank_account_number || 'N/A',
                    'Request Date': payoutData.requested_at,
                    'Approved Date': payoutData.approved_at || null,
                    'Paid Date': payoutData.paid_at || null,
                    Notes: payoutData.notes || '',
                },
            },
        ])

        console.log('✓ Payout synced to Airtable:', record[0].id)
        return record[0]
    } catch (error) {
        console.error('Error syncing payout to Airtable:', error)
        return null
    }
}

// ============================================
// LOG ERROR TO AIRTABLE
// ============================================
async function logErrorToAirtable(errorData) {
    try {
        const record = await base(TABLES.SYSTEM_ERRORS).create([
            {
                fields: {
                    'Error Type': errorData.error_type,
                    'Error Message': errorData.error_message,
                    Severity: errorData.severity || 'error',
                    'Stack Trace': errorData.stack_trace || '',
                    'Request Data': errorData.request_data
                        ? JSON.stringify(errorData.request_data)
                        : '',
                    'User ID': errorData.user_id || 'N/A',
                    'Timestamp': errorData.created_at || new Date().toISOString(),
                    'Is Resolved': errorData.is_resolved || false,
                },
            },
        ])

        console.log('✓ Error logged to Airtable:', record[0].id)
        return record[0]
    } catch (error) {
        console.error('Error logging to Airtable:', error)
        return null
    }
}

// ============================================
// CREATE SUPPORT TICKET IN AIRTABLE
// ============================================
async function createSupportTicket(ticketData) {
    try {
        const record = await base(TABLES.ISSUE_TRACKER).create([
            {
                fields: {
                    'User Email': ticketData.user_email,
                    'User Name': ticketData.user_name || 'N/A',
                    Subject: ticketData.subject,
                    Description: ticketData.description,
                    Category: ticketData.category || 'General',
                    Priority: ticketData.priority || 'Medium',
                    Status: 'Open',
                    'Created At': new Date().toISOString(),
                    'Order Number': ticketData.order_number || '',
                    'Course Title': ticketData.course_title || '',
                },
            },
        ])

        console.log('✓ Support ticket created in Airtable:', record[0].id)
        return record[0]
    } catch (error) {
        console.error('Error creating support ticket:', error)
        return null
    }
}

// ============================================
// ADD LEAD TO AIRTABLE
// ============================================
async function addLeadToAirtable(leadData) {
    try {
        const record = await base(TABLES.LEADS).create([
            {
                fields: {
                    Email: leadData.email,
                    Name: leadData.name || '',
                    Phone: leadData.phone || '',
                    Source: leadData.source || 'Website',
                    'Interested In': leadData.interested_in || '',
                    'Sign Up Date': new Date().toISOString(),
                    Status: 'New',
                    Notes: leadData.notes || '',
                },
            },
        ])

        console.log('✓ Lead added to Airtable:', record[0].id)
        return record[0]
    } catch (error) {
        console.error('Error adding lead to Airtable:', error)
        return null
    }
}

// ============================================
// UPDATE SUPPORT TICKET STATUS
// ============================================
async function updateTicketStatus(recordId, status, resolution = null) {
    try {
        const updateFields = { Status: status }

        if (resolution) {
            updateFields['Resolution'] = resolution
            updateFields['Resolved At'] = new Date().toISOString()
        }

        const record = await base(TABLES.ISSUE_TRACKER).update([
            {
                id: recordId,
                fields: updateFields,
            },
        ])

        console.log('✓ Ticket status updated in Airtable:', record[0].id)
        return record[0]
    } catch (error) {
        console.error('Error updating ticket:', error)
        return null
    }
}

// ============================================
// GET ALL PENDING ISSUES
// ============================================
async function getPendingIssues() {
    try {
        const records = await base(TABLES.ISSUE_TRACKER)
            .select({
                filterByFormula: "{Status} != 'Closed'",
                sort: [{ field: 'Created At', direction: 'desc' }],
            })
            .all()

        return records.map((record) => ({
            id: record.id,
            ...record.fields,
        }))
    } catch (error) {
        console.error('Error fetching pending issues:', error)
        return []
    }
}

//============================================
// BATCH SYNC ORDERS
// ============================================
async function batchSyncOrders(orders) {
    try {
        const records = orders.map((order) => ({
            fields: {
                'Order Number': order.order_number,
                'User Email': order.user_email,
                'User Name': order.user_name || 'N/A',
                'Course Titles': order.course_titles.join(', '),
                'Amount Paid': parseFloat(order.amount_paid),
                Currency: order.currency || 'NGN',
                'Payment Provider': order.payment_provider,
                'Transaction ID': order.provider_txn_id,
                Status: order.status,
                'Order Date': order.created_at,
            },
        }))

        // Airtable limits to 10 records per request
        const chunks = []
        for (let i = 0; i < records.length; i += 10) {
            chunks.push(records.slice(i, i + 10))
        }

        for (const chunk of chunks) {
            await base(TABLES.ORDERS).create(chunk)
        }

        console.log(`✓ Batch synced ${orders.length} orders to Airtable`)
        return true
    } catch (error) {
        console.error('Error batch syncing orders:', error)
        return false
    }
}

module.exports = {
    TABLES,
    syncOrderToAirtable,
    syncPayoutToAirtable,
    logErrorToAirtable,
    createSupportTicket,
    addLeadToAirtable,
    updateTicketStatus,
    getPendingIssues,
    batchSyncOrders,
}
