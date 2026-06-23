const express = require('express')
const router = express.Router()
const {
    generateCertificate,
    verifyCertificate,
    getUserCertificates,
} = require('../lib/certificate-generator')

// ============================================
// GENERATE CERTIFICATE (auto-called on course completion)
// ============================================
router.post('/generate', async (req, res) => {
    try {
        const {
            user_id,
            course_id,
            user_name,
            course_title,
            instructor_name,
            completion_date,
        } = req.body

        if (!user_id || !course_id) {
            return res.status(400).json({
                error: 'user_id and course_id are required',
            })
        }

        const result = await generateCertificate({
            user_id,
            course_id,
            user_name,
            course_title,
            instructor_name,
            completion_date,
        })

        res.json(result)
    } catch (error) {
        console.error('Error generating certificate:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET USER'S CERTIFICATES
// ============================================
router.get('/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params

        const certificates = await getUserCertificates(userId)

        res.json({ certificates, count: certificates.length })
    } catch (error) {
        console.error('Error fetching certificates:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// VERIFY CERTIFICATE
// ============================================
router.get('/verify/:verificationCode', async (req, res) => {
    try {
        const { verificationCode } = req.params

        const result = await verifyCertificate(verificationCode)

        res.json(result)
    } catch (error) {
        console.error('Error verifying certificate:', error)
        res.status(500).json({ error: error.message })
    }
})

module.exports = router
