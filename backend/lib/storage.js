const { createClient } = require('@supabase/supabase-js')
const crypto = require('crypto')

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_KEY
)

// Storage buckets
const BUCKETS = {
    VIDEOS: 'course-videos',
    THUMBNAILS: 'course-thumbnails',
    ATTACHMENTS: 'course-attachments',
    CERTIFICATES: 'certificates',
}

// ============================================
// Initialize Storage Buckets (run once)
// ============================================
async function initializeStorageBuckets() {
    try {
        for (const [key, bucketName] of Object.entries(BUCKETS)) {
            const { data, error } = await supabase.storage.createBucket(bucketName, {
                public: false, // Videos are private, accessed via signed URLs
                allowedMimeTypes: getBucketMimeTypes(bucketName),
                fileSizeLimit: getBucketSizeLimit(bucketName),
            })

            if (error && error.message !== 'Bucket already exists') {
                console.error(`Error creating bucket ${bucketName}:`, error)
            } else {
                console.log(`✓ Bucket ${bucketName} ready`)
            }
        }
    } catch (error) {
        console.error('Error initializing storage:', error)
    }
}

function getBucketMimeTypes(bucketName) {
    switch (bucketName) {
        case BUCKETS.VIDEOS:
            return ['video/mp4', 'video/webm', 'video/ogg']
        case BUCKETS.THUMBNAILS:
            return ['image/jpeg', 'image/png', 'image/webp']
        case BUCKETS.ATTACHMENTS:
            return ['application/pdf', 'application/zip', 'text/plain']
        case BUCKETS.CERTIFICATES:
            return ['application/pdf']
        default:
            return null
    }
}

function getBucketSizeLimit(bucketName) {
    switch (bucketName) {
        case BUCKETS.VIDEOS:
            return 500 * 1024 * 1024 // 500MB
        case BUCKETS.THUMBNAILS:
            return 5 * 1024 * 1024 // 5MB
        case BUCKETS.ATTACHMENTS:
            return 50 * 1024 * 1024 // 50MB
        case BUCKETS.CERTIFICATES:
            return 2 * 1024 * 1024 // 2MB
        default:
            return 100 * 1024 * 1024 // 100MB default
    }
}

// ============================================
// Upload Video
// ============================================
async function uploadVideo(file, metadata = {}) {
    try {
        const fileName = generateFileName('video', file.name)
        const filePath = `${metadata.course_id || 'general'}/${fileName}`

        const { data, error } = await supabase.storage
            .from(BUCKETS.VIDEOS)
            .upload(filePath, file, {
                contentType: file.mimetype || 'video/mp4',
                upsert: false,
            })

        if (error) throw error

        return {
            path: data.path,
            url: await getSignedUrl(BUCKETS.VIDEOS, data.path, 3600), // 1 hour
            publicUrl: getPublicUrl(BUCKETS.VIDEOS, data.path),
        }
    } catch (error) {
        console.error('Error uploading video:', error)
        throw error
    }
}

// ============================================
// Upload Thumbnail
// ============================================
async function uploadThumbnail(file, metadata = {}) {
    try {
        const fileName = generateFileName('thumbnail', file.name)
        const filePath = `${metadata.course_id || 'general'}/${fileName}`

        const { data, error } = await supabase.storage
            .from(BUCKETS.THUMBNAILS)
            .upload(filePath, file, {
                contentType: file.mimetype || 'image/jpeg',
                upsert: false,
            })

        if (error) throw error

        return {
            path: data.path,
            url: getPublicUrl(BUCKETS.THUMBNAILS, data.path),
        }
    } catch (error) {
        console.error('Error uploading thumbnail:', error)
        throw error
    }
}

// ============================================
// Upload Attachment
// ============================================
async function uploadAttachment(file, metadata = {}) {
    try {
        const fileName = generateFileName('attachment', file.name)
        const filePath = `${metadata.course_id || 'general'}/${fileName}`

        const { data, error } = await supabase.storage
            .from(BUCKETS.ATTACHMENTS)
            .upload(filePath, file, {
                contentType: file.mimetype,
                upsert: false,
            })

        if (error) throw error

        return {
            path: data.path,
            name: file.name,
            size: file.size,
            url: await getSignedUrl(BUCKETS.ATTACHMENTS, data.path, 86400), // 24 hours
        }
    } catch (error) {
        console.error('Error uploading attachment:', error)
        throw error
    }
}

// ============================================
// Get Signed URL (for private files)
// ============================================
async function getSignedUrl(bucket, path, expiresIn = 3600) {
    try {
        const { data, error } = await supabase.storage
            .from(bucket)
            .createSignedUrl(path, expiresIn)

        if (error) throw error

        return data.signedUrl
    } catch (error) {
        console.error('Error getting signed URL:', error)
        throw error
    }
}

// ============================================
// Get Public URL (for public files like thumbnails)
// ============================================
function getPublicUrl(bucket, path) {
    const { data } = supabase.storage.from(bucket).getPublicUrl(path)
    return data.publicUrl
}

// ============================================
// Delete File
// ============================================
async function deleteFile(bucket, path) {
    try {
        const { error } = await supabase.storage.from(bucket).remove([path])

        if (error) throw error

        return { success: true }
    } catch (error) {
        console.error('Error deleting file:', error)
        throw error
    }
}

// ============================================
// List Files in Bucket
// ============================================
async function listFiles(bucket, folder = '') {
    try {
        const { data, error } = await supabase.storage.from(bucket).list(folder)

        if (error) throw error

        return data
    } catch (error) {
        console.error('Error listing files:', error)
        throw error
    }
}

// ============================================
// Generate Unique Filename
// ============================================
function generateFileName(prefix, originalName) {
    const timestamp = Date.now()
    const random = crypto.randomBytes(8).toString('hex')
    const extension = originalName.split('.').pop()
    return `${prefix}_${timestamp}_${random}.${extension}`
}

// ============================================
// Get Video Stream URL with Token
// ============================================
async function getVideoStreamUrl(videoPath, userId, courseId) {
    try {
        // Verify user has access to this course
        const { data: enrollment } = await supabase
            .from('course_enrollments')
            .select('id')
            .eq('user_id', userId)
            .eq('course_id', courseId)
            .single()

        if (!enrollment) {
            throw new Error('User not enrolled in this course')
        }

        // Generate signed URL (expires in 6 hours for long videos)
        const signedUrl = await getSignedUrl(BUCKETS.VIDEOS, videoPath, 21600)

        return signedUrl
    } catch (error) {
        console.error('Error getting video stream URL:', error)
        throw error
    }
}

// ============================================
// Refresh Video URL (for expiring signed URLs)
// ============================================
async function refreshVideoUrl(videoPath) {
    try {
        return await getSignedUrl(BUCKETS.VIDEOS, videoPath, 21600)
    } catch (error) {
        console.error('Error refreshing video URL:', error)
        throw error
    }
}

module.exports = {
    BUCKETS,
    initializeStorageBuckets,
    uploadVideo,
    uploadThumbnail,
    uploadAttachment,
    getSignedUrl,
    getPublicUrl,
    deleteFile,
    listFiles,
    getVideoStreamUrl,
    refreshVideoUrl,
}
