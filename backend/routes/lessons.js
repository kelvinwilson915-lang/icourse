const express = require('express')
const router = express.Router()
const { createClient } = require('@supabase/supabase-js')
const { authMiddleware, optionalAuthMiddleware } = require('../middleware/auth')
const { requireInstructor } = require('../middleware/roleAuth')

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
)

// Helper: Check enrollment
const checkEnrollment = async (userId, courseId) => {
    if (!userId) return false;

    // Check if user is the instructor/admin (optimization: this checks role from token usually, but here we just check DB if needed or trust called context if passed, but better to query enrollment)
    // Actually simpler: just check enrollments table. 
    // Instructors/Admins might not have enrollment record but should access. 
    // The caller should handle admin/instructor bypass. This helper just checks STUDENT enrollment.

    const { data } = await supabase
        .from('course_enrollments')
        .select('id')
        .eq('user_id', userId)
        .eq('course_id', courseId)
        //.in('status', ['active', 'completed']) // course_enrollments might not have status or it might be different. progress.js doesn't check status for access. It assumes existence = access. 
        // Let's check schema/usage in progress.js.
        // progress.js uses upsert with enrolled_at.
        // It does check is_completed, but that's for certificate.
        // So existence in course_enrollments == access.
        .single();

    return !!data;
};

// Helper: Sanitize lesson for non-enrolled users
const sanitizeLesson = (lesson) => {
    const { video_url, article_content, attachments, ...safeLesson } = lesson;
    return safeLesson;
};

// ============================================
// CREATE LESSON
// ============================================
router.post('/', authMiddleware, requireInstructor, async (req, res) => {
    try {
        const {
            module_id,
            title,
            description,
            video_url,
            video_duration,
            video_thumbnail_url,
            content_type,
            article_content,
            attachments,
            order_index,
            is_preview,
            is_published,
        } = req.body

        // Validate required fields
        if (!module_id || !title || order_index === undefined) {
            return res.status(400).json({
                error: 'module_id, title, and order_index are required',
            })
        }

        // Check if module exists
        const { data: module } = await supabase
            .from('modules')
            .select('id, course_id')
            .eq('id', module_id)
            .single()

        if (!module) {
            return res.status(404).json({ error: 'Module not found' })
        }

        // Create lesson
        const { data: lesson, error } = await supabase
            .from('lessons')
            .insert({
                module_id,
                title,
                description,
                video_url,
                video_duration,
                video_thumbnail_url,
                content_type: content_type || 'video',
                article_content,
                attachments,
                order_index,
                is_preview: is_preview || false,
                is_published: is_published !== undefined ? is_published : true,
            })
            .select()
            .single()

        if (error) throw error

        res.status(201).json(lesson)
    } catch (error) {
        console.error('Error creating lesson:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET ALL LESSONS FOR A MODULE
// ============================================
router.get('/module/:moduleId', optionalAuthMiddleware, async (req, res) => {
    try {
        const { moduleId } = req.params
        const userId = req.user?.id;
        const userRole = req.user?.role;

        // Fetch lessons and parent course_id in one go if possible, or fetch module first.
        // Let's fetch module first to get course_id
        const { data: moduleData } = await supabase
            .from('modules')
            .select('course_id')
            .eq('id', moduleId)
            .single();

        if (!moduleData) {
            return res.status(404).json({ error: 'Module not found' });
        }

        const courseId = moduleData.course_id;

        const { data: lessons, error } = await supabase
            .from('lessons')
            .select('*')
            .eq('module_id', moduleId)
            .order('order_index', { ascending: true })

        if (error) throw error

        // Determine access
        let hasAccess = false;

        if (userId) {
            if (userRole === 'admin' || userRole === 'instructor') {
                hasAccess = true;
            } else {
                hasAccess = await checkEnrollment(userId, courseId);
            }
        }

        // Process lessons
        const processedLessons = lessons.map(lesson => {
            if (lesson.is_preview || hasAccess) {
                return lesson;
            } else {
                return sanitizeLesson(lesson);
            }
        });

        res.json(processedLessons)
    } catch (error) {
        console.error('Error fetching lessons:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET SINGLE LESSON
// ============================================
router.get('/:id', optionalAuthMiddleware, async (req, res) => {
    try {
        const { id } = req.params
        const userId = req.user?.id;
        const userRole = req.user?.role;

        const { data: lesson, error } = await supabase
            .from('lessons')
            .select(
                `
        *,
        module:modules(
          id,
          title,
          course_id,
          course:courses(id, title, slug)
        )
      `
            )
            .eq('id', id)
            .single()

        if (error) throw error

        if (!lesson) {
            return res.status(404).json({ error: 'Lesson not found' })
        }

        // Check access
        let hasAccess = false;
        if (lesson.is_preview) {
            hasAccess = true;
        } else if (userId) {
            if (userRole === 'admin' || userRole === 'instructor') {
                hasAccess = true;
            } else {
                // Check enrollment
                hasAccess = await checkEnrollment(userId, lesson.module.course_id);
            }
        }

        if (hasAccess) {
            res.json(lesson);
        } else {
            // Return sanitized version
            res.json(sanitizeLesson(lesson));
        }
    } catch (error) {
        console.error('Error fetching lesson:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// UPDATE LESSON
// ============================================
router.put('/:id', authMiddleware, requireInstructor, async (req, res) => {
    try {
        const { id } = req.params
        const {
            title,
            description,
            video_url,
            video_duration,
            video_thumbnail_url,
            content_type,
            article_content,
            attachments,
            order_index,
            is_preview,
            is_published,
        } = req.body

        const updateData = {}
        if (title) updateData.title = title
        if (description !== undefined) updateData.description = description
        if (video_url) updateData.video_url = video_url
        if (video_duration) updateData.video_duration = video_duration
        if (video_thumbnail_url) updateData.video_thumbnail_url = video_thumbnail_url
        if (content_type) updateData.content_type = content_type
        if (article_content !== undefined)
            updateData.article_content = article_content
        if (attachments) updateData.attachments = attachments
        if (order_index !== undefined) updateData.order_index = order_index
        if (is_preview !== undefined) updateData.is_preview = is_preview
        if (is_published !== undefined) updateData.is_published = is_published

        const { data: lesson, error } = await supabase
            .from('lessons')
            .update(updateData)
            .eq('id', id)
            .select()
            .single()

        if (error) throw error

        if (!lesson) {
            return res.status(404).json({ error: 'Lesson not found' })
        }

        res.json(lesson)
    } catch (error) {
        console.error('Error updating lesson:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// DELETE LESSON
// ============================================
router.delete('/:id', authMiddleware, requireInstructor, async (req, res) => {
    try {
        const { id } = req.params

        const { error } = await supabase.from('lessons').delete().eq('id', id)

        if (error) throw error

        res.json({ message: 'Lesson deleted successfully' })
    } catch (error) {
        console.error('Error deleting lesson:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// REORDER LESSONS
// ============================================
router.post('/reorder', authMiddleware, requireInstructor, async (req, res) => {
    try {
        const { lessons } = req.body // Array of {id, order_index}

        if (!Array.isArray(lessons)) {
            return res.status(400).json({ error: 'lessons must be an array' })
        }

        // Update each lesson's order
        const promises = lessons.map(({ id, order_index }) =>
            supabase.from('lessons').update({ order_index }).eq('id', id)
        )

        await Promise.all(promises)

        res.json({ message: 'Lessons reordered successfully' })
    } catch (error) {
        console.error('Error reordering lessons:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET NEXT/PREVIOUS LESSON
// ============================================
router.get('/:id/navigate/:direction', optionalAuthMiddleware, async (req, res) => {
    try {
        const { id, direction } = req.params
        const userId = req.user?.id;
        const userRole = req.user?.role;

        // Get current lesson
        const { data: currentLesson } = await supabase
            .from('lessons')
            .select(`
                module_id, 
                order_index,
                module:modules(course_id)
            `)
            .eq('id', id)
            .single()

        if (!currentLesson) {
            return res.status(404).json({ error: 'Lesson not found' })
        }

        const courseId = currentLesson.module.course_id;

        let query = supabase
            .from('lessons')
            .select('*')
            .eq('module_id', currentLesson.module_id)
            .eq('is_published', true)

        if (direction === 'next') {
            query = query.gt('order_index', currentLesson.order_index).order('order_index', { ascending: true }).limit(1)
        } else if (direction === 'prev') {
            query = query.lt('order_index', currentLesson.order_index).order('order_index', { ascending: false }).limit(1)
        } else {
            return res.status(400).json({ error: 'Invalid direction. Use "next" or "prev"' })
        }

        const { data: lesson, error } = await query.single()

        if (error && error.code !== 'PGRST116') throw error

        if (!lesson) {
            return res.json({ message: 'No more lessons in this direction', lesson: null })
        }

        // Determine Access
        let hasAccess = false;
        if (lesson.is_preview) {
            hasAccess = true;
        } else if (userId) {
            if (userRole === 'admin' || userRole === 'instructor') {
                hasAccess = true;
            } else {
                hasAccess = await checkEnrollment(userId, courseId);
            }
        }

        if (hasAccess) {
            res.json(lesson)
        } else {
            res.json(sanitizeLesson(lesson))
        }

    } catch (error) {
        console.error('Error navigating lesson:', error)
        res.status(500).json({ error: error.message })
    }
})

module.exports = router
