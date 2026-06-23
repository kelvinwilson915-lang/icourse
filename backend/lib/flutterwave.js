const Flutterwave = require('flutterwave-node-v3')

const flw = new Flutterwave(
    process.env.FLUTTERWAVE_PUBLIC_KEY,
    process.env.FLUTTERWAVE_SECRET_KEY
)

// ============================================
// INITIALIZE PAYMENT
// ============================================
async function initializePayment(paymentData) {
    try {
        const payload = {
            tx_ref: paymentData.tx_ref || `FLW-${Date.now()}`,
            amount: paymentData.amount,
            currency: paymentData.currency || 'NGN',
            redirect_url: paymentData.redirect_url,
            customer: {
                email: paymentData.customer_email,
                phonenumber: paymentData.customer_phone || '',
                name: paymentData.customer_name || '',
            },
            customizations: {
                title: paymentData.title || 'iCourse Payment',
                description: paymentData.description || 'Course Purchase',
                logo: paymentData.logo || '',
            },
            meta: paymentData.meta || {},
        }

        const response = await flw.Charge.card(payload)

        return {
            success: true,
            payment_link: response.meta.authorization.redirect,
            tx_ref: payload.tx_ref,
            data: response,
        }
    } catch (error) {
        console.error('Flutterwave initialization error:', error)
        throw error
    }
}

// ============================================
// VERIFY PAYMENT
// ============================================
async function verifyPayment(transactionId) {
    try {
        const response = await flw.Transaction.verify({ id: transactionId })

        if (
            response.data.status === 'successful' &&
            response.data.amount_settled >= response.data.amount
        ) {
            return {
                success: true,
                verified: true,
                data: response.data,
                transaction_id: response.data.id,
                tx_ref: response.data.tx_ref,
                amount: response.data.amount,
                currency: response.data.currency,
                customer: response.data.customer,
                status: response.data.status,
            }
        }

        return {
            success: false,
            verified: false,
            message: 'Payment not successful',
            data: response.data,
        }
    } catch (error) {
        console.error('Flutterwave verification error:', error)
        throw error
    }
}

// ============================================
// GET TRANSACTION STATUS
// ============================================
async function getTransactionStatus(txRef) {
    try {
        const response = await flw.Transaction.verify({ tx_ref: txRef })

        return {
            status: response.data.status,
            amount: response.data.amount,
            currency: response.data.currency,
            data: response.data,
        }
    } catch (error) {
        console.error('Flutterwave status error:', error)
        throw error
    }
}

// ============================================
// INITIATE PAYOUT (for instructor payouts)
// ============================================
async function initiatePayout(payoutData) {
    try {
        const payload = {
            account_bank: payoutData.bank_code,
            account_number: payoutData.account_number,
            amount: payoutData.amount,
            currency: payoutData.currency || 'NGN',
            narration: payoutData.narration || 'Instructor Payout',
            reference: payoutData.reference || `PAYOUT-${Date.now()}`,
            callback_url: payoutData.callback_url || '',
            debit_currency: payoutData.currency || 'NGN',
        }

        const response = await flw.Transfer.initiate(payload)

        if (response.status === 'success') {
            return {
                success: true,
                transfer_id: response.data.id,
                reference: response.data.reference,
                status: response.data.status,
                data: response.data,
            }
        }

        return {
            success: false,
            message: response.message,
            data: response,
        }
    } catch (error) {
        console.error('Flutterwave payout error:', error)
        throw error
    }
}

// ============================================
// GET BANKS LIST
// ============================================
async function getBanks(country = 'NG') {
    try {
        const response = await flw.Bank.country({ country })

        return {
            success: true,
            banks: response,
        }
    } catch (error) {
        console.error('Error fetching banks:', error)
        throw error
    }
}

// ============================================
// VERIFY ACCOUNT NUMBER
// ============================================
async function verifyAccountNumber(accountNumber, bankCode) {
    try {
        const payload = {
            account_number: accountNumber,
            account_bank: bankCode,
        }

        const response = await flw.Misc.verify_Account(payload)

        if (response.status === 'success') {
            return {
                success: true,
                account_name: response.data.account_name,
                account_number: response.data.account_number,
            }
        }

        return {
            success: false,
            message: 'Account verification failed',
        }
    } catch (error) {
        console.error('Error verifying account:', error)
        throw error
    }
}

module.exports = {
    initializePayment,
    verifyPayment,
    getTransactionStatus,
    initiatePayout,
    getBanks,
    verifyAccountNumber,
}
