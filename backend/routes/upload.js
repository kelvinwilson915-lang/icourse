const express = require('express')
const router = express.Router()
const multer = require('multer')
const { authMiddleware } = require('../middleware/auth')
const { requireInstructor } = require('../middleware/roleAuth')
const {
    uploadVideo,
    uploadThumbnail,
    uploadAttachment,
    getVideoStreamUrl,
    refreshVideoUrl,
    deleteFile,
    BUCKETS,
} = require('../lib/storage')

// Configure multer for memory storage
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 500 * 1024 * 1024, // 500MB max
    },
})

// ============================================
// UPLOAD VIDEO
// ============================================
router.post('/video', authMiddleware, requireInstructor, upload.single('video'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No video file provided' })
        }

        const { course_id, lesson_id } = req.body

        const result = await uploadVideo(req.file, { course_id, lesson_id })

        res.json({
            message: 'Video uploaded successfully',
            ...result,
        })
    } catch (error) {
        console.error('Error uploading video:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// UPLOAD THUMBNAIL
// ============================================
router.post('/thumbnail', authMiddleware, requireInstructor, upload.single('thumbnail'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No thumbnail file provided' })
        }

        const { course_id } = req.body

        const result = await uploadThumbnail(req.file, { course_id })

        res.json({
            message: 'Thumbnail uploaded successfully',
            ...result,
        })
    } catch (error) {
        console.error('Error uploading thumbnail:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// UPLOAD ATTACHMENT
// ============================================
router.post('/attachment', authMiddleware, requireInstructor, upload.single('attachment'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No attachment file provided' })
        }

        const { course_id, lesson_id } = req.body

        const result = await uploadAttachment(req.file, { course_id, lesson_id })

        res.json({
            message: 'Attachment uploaded successfully',
            ...result,
        })
    } catch (error) {
        console.error('Error uploading attachment:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// GET VIDEO STREAM URL
// ============================================
router.post('/video-url', authMiddleware, async (req, res) => {
    try {
        const { video_path, course_id } = req.body
        const user_id = req.user.id

        if (!video_path || !course_id) {
            return res.status(400).json({
                error: 'video_path and course_id are required',
            })
        }

        const url = await getVideoStreamUrl(video_path, user_id, course_id)

        res.json({ url })
    } catch (error) {
        console.error('Error getting video URL:', error)
        res.status(403).json({ error: error.message })
    }
})

// ============================================
// REFRESH VIDEO URL
// ============================================
router.post('/refresh-video-url', authMiddleware, async (req, res) => {
    try {
        const { video_path } = req.body

        if (!video_path) {
            return res.status(400).json({ error: 'video_path is required' })
        }

        const url = await refreshVideoUrl(video_path)

        res.json({ url })
    } catch (error) {
        console.error('Error refreshing video URL:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// DELETE FILE
// ============================================
router.delete('/:bucket/:path(*)', authMiddleware, requireInstructor, async (req, res) => {
    try {
        const { bucket, path } = req.params

        if (!BUCKETS[bucket.toUpperCase()]) {
            return res.status(400).json({ error: 'Invalid bucket' })
        }

        await deleteFile(BUCKETS[bucket.toUpperCase()], path)

        res.json({ message: 'File deleted successfully' })
    } catch (error) {
        console.error('Error deleting file:', error)
        res.status(500).json({ error: error.message })
    }
})

// ============================================
// UPLOAD MULTIPLE FILES
// ============================================
router.post(
    '/bulk',
    authMiddleware,
    requireInstructor,
    upload.fields([
        { name: 'videos', maxCount: 10 },
        { name: 'thumbnails', maxCount: 10 },
        { name: 'attachments', maxCount: 20 },
    ]),
    async (req, res) => {
        try {
            const { course_id } = req.body
            const results = {
                videos: [],
                thumbnails: [],
                attachments: [],
            }

            // Upload videos
            if (req.files.videos) {
                for (const file of req.files.videos) {
                    const result = await uploadVideo(file, { course_id })
                    results.videos.push(result)
                }
            }

            // Upload thumbnails
            if (req.files.thumbnails) {
                for (const file of req.files.thumbnails) {
                    const result = await uploadThumbnail(file, { course_id })
                    results.thumbnails.push(result)
                }
            }

            // Upload attachments
            if (req.files.attachments) {
                for (const file of req.files.attachments) {
                    const result = await uploadAttachment(file, { course_id })
                    results.attachments.push(result)
                }
            }

            res.json({
                message: 'Files uploaded successfully',
                results,
            })
        } catch (error) {
            console.error('Error uploading files:', error)
            res.status(500).json({ error: error.message })
        }
    }
)

module.exports = router
