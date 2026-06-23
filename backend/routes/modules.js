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
// CREATE MODULE
// ============================================
router.post('/', authMiddleware, requireInstructor, async (req, res) => {
    try {
        const { course_id, title, description, order_index, is_preview } = req.body

        // Validate required fields
        if (!course_id || !title || order_index === undefined) {
            return res.status(400).json({
                error: 'course_id, title, and order_index are required',
            })
        }

        // Check if course exists
        const { data: course } = await supabase
            .from('courses')
            .select('id')
            .eq('id', course_id)
            .single()

        if (!course) {
            return res.status(404).json({ error: 'Course not found' })
        }

        // Create module
        const { data: module, error } = await supabase
            .from('modules')
            .insert({
                course_id,
                title,
                description,
                order_index,
                is_preview: is_preview || false,
            })
            .select()
            .single()

        if (error) throw error

        res.status(201).json(module)
    } catch (error) {
        console.error('Error creating module:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET ALL MODULES FOR A COURSE
// ============================================
router.get('/course/:courseId', async (req, res) => {
    try {
        const { courseId } = req.params

        const { data: modules, error } = await supabase
            .from('modules')
            .select(
                `
        *,
        lessons (
          id,
          title,
          description,
          video_duration,
          content_type,
          order_index,
          is_preview,
          is_published
        )
      `
            )
            .eq('course_id', courseId)
            .order('order_index', { ascending: true })

        if (error) throw error

        // Sort lessons within each module
        const modulesWithSortedLessons = modules.map((module) => ({
            ...module,
            lessons: module.lessons.sort((a, b) => a.order_index - b.order_index),
        }))

        res.json(modulesWithSortedLessons)
    } catch (error) {
        console.error('Error fetching modules:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET SINGLE MODULE
// ============================================
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params

        const { data: module, error } = await supabase
            .from('modules')
            .select(
                `
        *,
        course:courses(id, title, slug),
        lessons (*)
      `
            )
            .eq('id', id)
            .single()

        if (error) throw error

        if (!module) {
            return res.status(404).json({ error: 'Module not found' })
        }

        // Sort lessons
        module.lessons = module.lessons.sort(
            (a, b) => a.order_index - b.order_index
        )

        res.json(module)
    } catch (error) {
        console.error('Error fetching module:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// UPDATE MODULE
// ============================================
router.put('/:id', authMiddleware, requireInstructor, async (req, res) => {
    try {
        const { id } = req.params
        const { title, description, order_index, is_preview } = req.body

        const updateData = {}
        if (title) updateData.title = title
        if (description !== undefined) updateData.description = description
        if (order_index !== undefined) updateData.order_index = order_index
        if (is_preview !== undefined) updateData.is_preview = is_preview

        const { data: module, error } = await supabase
            .from('modules')
            .update(updateData)
            .eq('id', id)
            .select()
            .single()

        if (error) throw error

        if (!module) {
            return res.status(404).json({ error: 'Module not found' })
        }

        res.json(module)
    } catch (error) {
        console.error('Error updating module:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// DELETE MODULE
// ============================================
router.delete('/:id', authMiddleware, requireInstructor, async (req, res) => {
    try {
        const { id } = req.params

        const { error } = await supabase.from('modules').delete().eq('id', id)

        if (error) throw error

        res.json({ message: 'Module deleted successfully' })
    } catch (error) {
        console.error('Error deleting module:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// REORDER MODULES
// ============================================
router.post('/reorder', authMiddleware, requireInstructor, async (req, res) => {
    try {
        const { modules } = req.body // Array of {id, order_index}

        if (!Array.isArray(modules)) {
            return res.status(400).json({ error: 'modules must be an array' })
        }

        // Update each module's order
        const promises = modules.map(({ id, order_index }) =>
            supabase.from('modules').update({ order_index }).eq('id', id)
        )

        await Promise.all(promises)

        res.json({ message: 'Modules reordered successfully' })
    } catch (error) {
        console.error('Error reordering modules:', error)
        res.status(500).json({ error: error.message })
    }
})

module.exports = router
