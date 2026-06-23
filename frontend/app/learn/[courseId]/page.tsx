'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import VideoPlayer from '@/components/VideoPlayer'
import LessonSidebar from '@/components/LessonSidebar'
import LessonNotes from '@/components/LessonNotes'
import { supabase } from '@/lib/supabase-client'
import {
    getCourseById,
    getCourseModules,
    getUserProgress,
    getVideoUrl,
    updateLastAccessed,
    markLessonComplete,
    updateLessonWatchTime
} from '@/lib/api'

interface Module {
    id: string
    title: string
    order_index: number
    lessons: Lesson[]
}

interface Lesson {
    id: string
    title: string
    description?: string
    video_url?: string
    video_duration: number
    content_type?: string
    attachments?: any[]
    is_completed?: boolean
    order_index: number
    video_thumbnail_url?: string
}

interface CourseData {
    id: string
    title: string
    instructor_name: string
    modules: Module[]
}

export default function CoursePlayerPage() {
    const params = useParams()
    const router = useRouter()
    const courseId = params.courseId as string

    const [courseData, setCourseData] = useState<CourseData | null>(null)
    const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null)
    const [currentModule, setCurrentModule] = useState<Module | null>(null)
    const [loading, setLoading] = useState(true)
    const [videoUrl, setVideoUrl] = useState<string>('')
    const [showNotes, setShowNotes] = useState(false)
    const [progress, setProgress] = useState<any>({})
    const [user, setUser] = useState<any>(null)
    const [token, setToken] = useState<string | null>(null)

    const loadVideoUrl = useCallback(async (videoPath: string, userId: string, accessToken: string) => {
        if (!videoPath) return
        try {
            const data = await getVideoUrl(videoPath, courseId, accessToken)
            setVideoUrl(data.url)
        } catch (error) {
            console.error('Error loading video URL:', error)
        }
    }, [courseId])

    const loadCourseData = useCallback(async (userId: string, accessToken: string) => {
        try {
            // Fetch course with modules and lessons
            const course = await getCourseById(courseId)

            // Fetch modules with lessons
            const modules = await getCourseModules(courseId)

            // Fetch user progress
            const progressData = await getUserProgress(courseId, userId, accessToken)

            setCourseData({
                id: course.id,
                title: course.title,
                instructor_name: course.instructor?.display_name || 'Instructor',
                modules,
            })

            setProgress(progressData)

            // Set first lesson as current if no lesson selected
            if (modules.length > 0 && modules[0].lessons.length > 0) {
                const firstLesson = modules[0].lessons[0]
                setCurrentLesson(firstLesson)
                setCurrentModule(modules[0])
                loadVideoUrl(firstLesson.video_url, userId, accessToken)
            }

            setLoading(false)
        } catch (error) {
            console.error('Error loading course:', error)
            setLoading(false)
        }
    }, [courseId, loadVideoUrl])

    useEffect(() => {
        const checkUser = async () => {
            const { data: { session } } = await supabase.auth.getSession()

            if (!session) {
                router.push('/login')
                return
            }

            setUser(session.user)
            setToken(session.access_token)
            loadCourseData(session.user.id, session.access_token)
        }
        checkUser()
    }, [courseId, router, loadCourseData])



    async function handleLessonSelect(lesson: Lesson, module: Module) {
        if (!user || !token) return
        setCurrentLesson(lesson)
        setCurrentModule(module)

        if (lesson.video_url) {
            loadVideoUrl(lesson.video_url, user.id, token)
        }

        // Update last accessed
        await updateLastAccessed(courseId, user.id, token)
    }

    async function handleLessonComplete() {
        if (!user || !token || !currentLesson) return

        try {
            await markLessonComplete(currentLesson.id, user.id, token)

            // Refresh progress // potentially optimize to not reload everything
            const progressData = await getUserProgress(courseId, user.id, token)
            setProgress(progressData)
        } catch (error) {
            console.error('Error marking lesson complete:', error)
        }
    }

    async function handleProgress(watchTime: number) {
        if (!user || !token || !currentLesson) return

        try {
            await updateLessonWatchTime(currentLesson.id, user.id, watchTime, token)
        } catch (error) {
            console.error('Error updating progress:', error)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-dark-bg flex items-center justify-center">
                <div className="text-white text-xl">Loading course...</div>
            </div>
        )
    }

    if (!courseData || !currentLesson) {
        return (
            <div className="min-h-screen bg-dark-bg flex items-center justify-center">
                <div className="text-white text-xl">Course not found</div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-dark-bg">
            {/* Header */}
            <div className="bg-dark-card border-b border-gray-700 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-white">{courseData.title}</h1>
                        <p className="text-gray-400 text-sm mt-1">
                            by {courseData.instructor_name}
                        </p>
                    </div>
                    <button
                        onClick={() => router.push('/my-courses')}
                        className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition"
                    >
                        ← Back to My Courses
                    </button>
                </div>
            </div>

            <div className="flex">
                {/* Main Content */}
                <div className="flex-1 p-6">
                    {/* Video Player */}
                    <VideoPlayer
                        videoUrl={videoUrl}
                        poster={currentLesson.video_thumbnail_url}
                        onProgress={handleProgress}
                        onComplete={handleLessonComplete}
                    />

                    {/* Lesson Info */}
                    <div className="mt-6 bg-dark-card p-6 rounded-lg">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-2xl font-bold text-white">
                                {currentLesson.title}
                            </h2>
                            <button
                                onClick={() => setShowNotes(!showNotes)}
                                className="px-4 py-2 bg-primary-green text-white rounded-lg hover:bg-green-600 transition"
                            >
                                {showNotes ? 'Hide Notes' : 'Take Notes'}
                            </button>
                        </div>

                        {currentModule && (
                            <p className="text-gray-400 text-sm mb-4">
                                Module: {currentModule.title}
                            </p>
                        )}

                        {currentLesson.description && (
                            <p className="text-gray-300 mb-6">{currentLesson.description}</p>
                        )}

                        {/* Attachments */}
                        {currentLesson.attachments && currentLesson.attachments.length > 0 && (
                            <div className="mt-6">
                                <h3 className="text-lg font-semibold text-white mb-3">
                                    Resources
                                </h3>
                                <div className="space-y-2">
                                    {currentLesson.attachments.map((attachment: any, idx: number) => (
                                        <a
                                            key={idx}
                                            href={attachment.url}
                                            download
                                            className="flex items-center gap-3 p-3 bg-gray-700 rounded-lg hover:bg-gray-600 transition"
                                        >
                                            <svg
                                                className="w-5 h-5 text-primary-green"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                                />
                                            </svg>
                                            <span className="text-white">{attachment.name}</span>
                                            <span className="text-gray-400 text-sm ml-auto">
                                                {formatBytes(attachment.size)}
                                            </span>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Notes Section */}
                    {showNotes && currentLesson && (
                        <LessonNotes lessonId={currentLesson.id} />
                    )}
                </div>

                {/* Sidebar */}
                <LessonSidebar
                    modules={courseData.modules}
                    currentLesson={currentLesson}
                    progress={progress.progress || []}
                    onLessonSelect={handleLessonSelect}
                />
            </div>
        </div>
    )
}

function formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}
