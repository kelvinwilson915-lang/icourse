const express = require('express')
const router = express.Router()
const { createClient } = require('@supabase/supabase-js')
const { authMiddleware } = require('../middleware/auth')
const { requireInstructor } = require('../middleware/roleAuth')

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
)

// ============================================
// GET CURRENT INSTRUCTOR (ME)
// ============================================
router.get('/me', authMiddleware, async (req, res) => {
    try {
        const { data: instructor, error } = await supabase
            .from('instructors')
            .select('*')
            .eq('user_id', req.user.id)
            .single()

        if (error && error.code !== 'PGRST116') throw error

        res.json(instructor || null)
    } catch (error) {
        console.error('Error fetching instructor profile:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET INSTRUCTOR STATS (AUTHENTICATED)
// ============================================
router.get('/stats', authMiddleware, requireInstructor, async (req, res) => {
    try {
        // First get the instructor ID from the user ID
        const { data: instructor } = await supabase
            .from('instructors')
            .select('id, total_revenue')
            .eq('user_id', req.user.id)
            .single()

        if (!instructor) {
            return res.status(404).json({ error: 'Instructor profile not found' })
        }

        const id = instructor.id

        // Get courses count
        const { count: coursesCount } = await supabase
            .from('courses')
            .select('*', { count: 'exact', head: true })
            .eq('instructor_id', id)
            .eq('is_published', true)

        // Get total students (unique enrollments across all courses)
        const { data: courses } = await supabase
            .from('courses')
            .select('id')
            .eq('instructor_id', id)

        const courseIds = courses?.map((c) => c.id) || []

        let totalStudents = 0
        if (courseIds.length > 0) {
            const { count } = await supabase
                .from('course_enrollments')
                .select('*', { count: 'exact', head: true })
                .in('course_id', courseIds)

            totalStudents = count || 0
        }

        res.json({
            total_courses: coursesCount || 0,
            total_students: totalStudents,
            total_revenue: instructor.total_revenue || 0,
        })
    } catch (error) {
        console.error('Error fetching instructor stats:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET INSTRUCTOR COURSES (AUTHENTICATED)
// ============================================
router.get('/courses', authMiddleware, requireInstructor, async (req, res) => {
    try {
        // First get the instructor ID
        const { data: instructor } = await supabase
            .from('instructors')
            .select('id')
            .eq('user_id', req.user.id)
            .single()

        if (!instructor) {
            return res.status(404).json({ error: 'Instructor profile not found' })
        }

        const { data: courses, error } = await supabase
            .from('courses')
            .select('*')
            .eq('instructor_id', instructor.id)
            .order('created_at', { ascending: false })

        if (error) throw error

        res.json(courses || [])
    } catch (error) {
        console.error('Error fetching instructor courses:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// APPLY TO BECOME INSTRUCTOR
// ============================================
router.post('/apply', async (req, res) => {
    try {
        const {
            user_id,
            display_name,
            expertise,
            bio,
            website_url,
            social_links,
        } = req.body

        if (!user_id || !display_name || !expertise) {
            return res.status(400).json({
                error: 'user_id, display_name, and expertise are required',
            })
        }

        // Check if user exists
        const { data: user } = await supabase
            .from('users')
            .select('id, role')
            .eq('id', user_id)
            .single()

        if (!user) {
            return res.status(404).json({ error: 'User not found' })
        }

        // Check if already an instructor
        const { data: existingInstructor } = await supabase
            .from('instructors')
            .select('id, status')
            .eq('user_id', user_id)
            .single()

        if (existingInstructor) {
            return res.status(400).json({
                error: 'User has already applied',
                status: existingInstructor.status,
            })
        }

        // Create instructor application
        const { data: instructor, error } = await supabase
            .from('instructors')
            .insert({
                user_id,
                display_name,
                expertise: Array.isArray(expertise) ? expertise : [expertise],
                bio,
                website_url,
                social_links,
                status: 'pending',
            })
            .select()
            .single()

        if (error) throw error

        // Update user role to instructor (pending)
        await supabase
            .from('users')
            .update({ role: 'instructor_pending' })
            .eq('id', user_id)

        res.status(201).json(instructor)
    } catch (error) {
        console.error('Error applying as instructor:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET INSTRUCTOR PROFILE
// ============================================
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params

        const { data: instructor, error } = await supabase
            .from('instructors')
            .select(
                `
        *,
        user:users(id, email, first_name, last_name, profile_image_url)
      `
            )
            .eq('id', id)
            .single()

        if (error) throw error

        if (!instructor) {
            return res.status(404).json({ error: 'Instructor not found' })
        }

        res.json(instructor)
    } catch (error) {
        console.error('Error fetching instructor:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET INSTRUCTOR BY USER ID
// ============================================
router.get('/user/:userId', async (req, res) => {
    try {
        const { userId } = req.params

        const { data: instructor, error } = await supabase
            .from('instructors')
            .select('*')
            .eq('user_id', userId)
            .single()

        if (error && error.code !== 'PGRST116') throw error

        res.json(instructor || null)
    } catch (error) {
        console.error('Error fetching instructor:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// UPDATE INSTRUCTOR PROFILE
// ============================================
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params
        const {
            display_name,
            expertise,
            bio,
            website_url,
            social_links,
            bank_account_name,
            bank_account_number,
            bank_name,
        } = req.body

        const updateData = {}
        if (display_name) updateData.display_name = display_name
        if (expertise) updateData.expertise = Array.isArray(expertise) ? expertise : [expertise]
        if (bio !== undefined) updateData.bio = bio
        if (website_url) updateData.website_url = website_url
        if (social_links) updateData.social_links = social_links
        if (bank_account_name) updateData.bank_account_name = bank_account_name
        if (bank_account_number) updateData.bank_account_number = bank_account_number
        if (bank_name) updateData.bank_name = bank_name

        const { data: instructor, error } = await supabase
            .from('instructors')
            .update(updateData)
            .eq('id', id)
            .select()
            .single()

        if (error) throw error

        res.json(instructor)
    } catch (error) {
        console.error('Error updating instructor:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// APPROVE INSTRUCTOR (ADMIN ONLY)
// ============================================
router.post('/:id/approve', async (req, res) => {
    try {
        const { id } = req.params
        const { approved_by, commission_rate } = req.body

        const updateData = {
            status: 'approved',
            approved_at: new Date().toISOString(),
        }

        if (approved_by) updateData.approved_by = approved_by
        if (commission_rate) updateData.commission_rate = commission_rate

        const { data: instructor, error } = await supabase
            .from('instructors')
            .update(updateData)
            .eq('id', id)
            .select()
            .single()

        if (error) throw error

        // Update user role to instructor
        await supabase
            .from('users')
            .update({ role: 'instructor' })
            .eq('id', instructor.user_id)

        res.json(instructor)
    } catch (error) {
        console.error('Error approving instructor:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// SUSPEND INSTRUCTOR (ADMIN ONLY)
// ============================================
router.post('/:id/suspend', async (req, res) => {
    try {
        const { id } = req.params

        const { data: instructor, error } = await supabase
            .from('instructors')
            .update({ status: 'suspended' })
            .eq('id', id)
            .select()
            .single()

        if (error) throw error

        res.json(instructor)
    } catch (error) {
        console.error('Error suspending instructor:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET ALL INSTRUCTORS (WITH FILTERS)
// ============================================
router.get('/', async (req, res) => {
    try {
        const { status, limit, offset } = req.query

        let query = supabase
            .from('instructors')
            .select('*, user:users(email, first_name, last_name)')
            .order('created_at', { ascending: false })

        if (status) {
            query = query.eq('status', status)
        }

        if (limit) {
            query = query.limit(parseInt(limit))
        }

        if (offset) {
            query = query.range(parseInt(offset), parseInt(offset) + parseInt(limit || 10) - 1)
        }

        const { data: instructors, error } = await query

        if (error) throw error

        res.json(instructors || [])
    } catch (error) {
        console.error('Error fetching instructors:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET INSTRUCTOR STATS
// ============================================
router.get('/:id/stats', async (req, res) => {
    try {
        const { id } = req.params

        // Get courses count
        const { count: coursesCount } = await supabase
            .from('courses')
            .select('*', { count: 'exact', head: true })
            .eq('instructor_id', id)
            .eq('is_published', true)

        // Get total students (unique enrollments across all courses)
        const { data: courses } = await supabase
            .from('courses')
            .select('id')
            .eq('instructor_id', id)

        const courseIds = courses?.map((c) => c.id) || []

        let totalStudents = 0
        if (courseIds.length > 0) {
            const { count } = await supabase
                .from('course_enrollments')
                .select('*', { count: 'exact', head: true })
                .in('course_id', courseIds)

            totalStudents = count || 0
        }

        // Get total revenue (from completed orders)
        const { data: instructor } = await supabase
            .from('instructors')
            .select('total_revenue')
            .eq('id', id)
            .single()

        res.json({
            total_courses: coursesCount || 0,
            total_students: totalStudents,
            total_revenue: instructor?.total_revenue || 0,
        })
    } catch (error) {
        console.error('Error fetching instructor stats:', error)
        res.status(500).json({ error: error.message })
    }
})

module.exports = router
