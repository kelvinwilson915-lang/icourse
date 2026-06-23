const express = require('express')
const router = express.Router()
const { createClient } = require('@supabase/supabase-js')
const { authMiddleware } = require('../middleware/auth')
const { requireAdmin } = require('../middleware/roleAuth')

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
)

// ============================================
// TRACK LESSON PROGRESS
// ============================================
router.post('/lesson/:lessonId', authMiddleware, async (req, res) => {
    try {
        const { lessonId } = req.params
        const { watch_time_seconds, is_completed, notes } = req.body
        const user_id = req.user.id

        // Get lesson to find course_id
        const { data: lesson } = await supabase
            .from('lessons')
            .select('module:modules(course_id)')
            .eq('id', lessonId)
            .single()

        if (!lesson) {
            return res.status(404).json({ error: 'Lesson not found' })
        }

        const course_id = lesson.module.course_id

        // Upsert progress
        const { data: progress, error } = await supabase
            .from('lesson_progress')
            .upsert(
                {
                    user_id,
                    lesson_id: lessonId,
                    course_id,
                    watch_time_seconds: watch_time_seconds || 0,
                    is_completed: is_completed || false,
                    notes: notes || null,
                    completed_at: is_completed ? new Date().toISOString() : null,
                    last_watched_at: new Date().toISOString(),
                },
                {
                    onConflict: 'user_id,lesson_id',
                }
            )
            .select()
            .single()

        if (error) throw error

        // Update course enrollment progress percentage
        await updateCourseProgress(user_id, course_id)

        res.json(progress)
    } catch (error) {
        console.error('Error tracking lesson progress:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET USER'S PROGRESS FOR A COURSE
// ============================================
router.get('/course/:courseId/user/:userId', authMiddleware, async (req, res) => {
    try {
        const { courseId, userId } = req.params

        // Ensure user is requesting their own progress or is admin
        if (req.user.id !== userId && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Unauthorized' })
        }

        // Get all lessons for course
        const { data: lessons } = await supabase
            .from('lessons')
            .select(
                `
        id,
        title,
        module:modules!inner(course_id)
      `
            )
            .eq('modules.course_id', courseId)
            .eq('is_published', true)

        if (!lessons || lessons.length === 0) {
            return res.json({ total_lessons: 0, completed_lessons: 0, progress: [] })
        }

        const lessonIds = lessons.map((l) => l.id)

        // Get progress for all lessons
        const { data: progress } = await supabase
            .from('lesson_progress')
            .select('*')
            .eq('user_id', userId)
            .in('lesson_id', lessonIds)

        const completed = progress?.filter((p) => p.is_completed).length || 0

        res.json({
            total_lessons: lessons.length,
            completed_lessons: completed,
            progress_percentage: ((completed / lessons.length) * 100).toFixed(2),
            progress: progress || [],
        })
    } catch (error) {
        console.error('Error fetching course progress:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET USER'S PROGRESS FOR A SINGLE LESSON
// ============================================
router.get('/lesson/:lessonId/user/:userId', authMiddleware, async (req, res) => {
    try {
        const { lessonId, userId } = req.params

        // Ensure user is requesting their own progress or is admin
        if (req.user.id !== userId && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Unauthorized' })
        }

        const { data: progress, error } = await supabase
            .from('lesson_progress')
            .select('*')
            .eq('user_id', userId)
            .eq('lesson_id', lessonId)
            .single()

        if (error && error.code !== 'PGRST116') throw error

        res.json(progress || null)
    } catch (error) {
        console.error('Error fetching lesson progress:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET ALL ENROLLED COURSES FOR USER
// ============================================
router.get('/user/:userId/enrollments', authMiddleware, async (req, res) => {
    try {
        const { userId } = req.params

        if (req.user.id !== userId && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Unauthorized' })
        }

        const { data: enrollments, error } = await supabase
            .from('course_enrollments')
            .select(
                `
        *,
        course:courses(
          id,
          slug,
          title,
          thumbnail_url,
          instructor:instructors(display_name)
        )
      `
            )
            .eq('user_id', userId)
            .order('last_accessed_at', { ascending: false })

        if (error) throw error

        res.json(enrollments || [])
    } catch (error) {
        console.error('Error fetching enrollments:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// ENROLL USER IN COURSE (typically after purchase)
// ============================================
// ENROLL USER IN COURSE (typically after purchase)
// ============================================
router.post('/enroll', authMiddleware, requireAdmin, async (req, res) => {
    try {
        const { user_id, course_id, order_id } = req.body

        if (!user_id || !course_id) {
            return res.status(400).json({ error: 'user_id and course_id are required' })
        }

        const { data: enrollment, error } = await supabase
            .from('course_enrollments')
            .upsert(
                {
                    user_id,
                    course_id,
                    order_id,
                    enrolled_at: new Date().toISOString(),
                    last_accessed_at: new Date().toISOString(),
                },
                {
                    onConflict: 'user_id,course_id',
                }
            )
            .select()
            .single()

        if (error) throw error

        // Update course enrollment count
        await supabase.rpc('increment_course_enrollments', { course_id_param: course_id })

        res.json(enrollment)
    } catch (error) {
        console.error('Error enrolling user:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// UPDATE LAST ACCESSED TIME
// ============================================
router.post('/course/:courseId/user/:userId/access', authMiddleware, async (req, res) => {
    try {
        const { courseId, userId } = req.params

        if (req.user.id !== userId && req.user.role !== 'admin') {
            return res.status(403).json({ error: 'Unauthorized' })
        }

        const { error } = await supabase
            .from('course_enrollments')
            .update({ last_accessed_at: new Date().toISOString() })
            .eq('user_id', userId)
            .eq('course_id', courseId)

        if (error) throw error

        res.json({ message: 'Last accessed updated' })
    } catch (error) {
        console.error('Error updating last accessed:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// HELPER: Update course progress percentage
// ============================================
async function updateCourseProgress(user_id, course_id) {
    try {
        // Get total published lessons
        const { data: lessons } = await supabase
            .from('lessons')
            .select('id, module:modules!inner(course_id)')
            .eq('modules.course_id', course_id)
            .eq('is_published', true)

        if (!lessons || lessons.length === 0) return

        const lessonIds = lessons.map((l) => l.id)

        // Get completed lessons
        const { data: completed } = await supabase
            .from('lesson_progress')
            .select('id')
            .eq('user_id', user_id)
            .in('lesson_id', lessonIds)
            .eq('is_completed', true)

        const progressPercentage = ((completed?.length || 0) / lessons.length) * 100

        // Check if all lessons completed
        const isCompleted = progressPercentage === 100

        // Update enrollment
        await supabase
            .from('course_enrollments')
            .update({
                progress_percentage: progressPercentage.toFixed(2),
                is_completed: isCompleted,
                completed_at: isCompleted ? new Date().toISOString() : null,
            })
            .eq('user_id', user_id)
            .eq('course_id', course_id)

        // If completed, trigger certificate generation
        if (isCompleted) {
            // TODO: Call certificate generation endpoint
            console.log(`Course ${course_id} completed by user ${user_id}`)
        }
    } catch (error) {
        console.error('Error updating course progress:', error)
    }
}

module.exports = router
