'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'

interface Module {
    id: string
    title: string
    description: string
    order_index: number
    lessons: Lesson[]
}

interface Lesson {
    id: string
    title: string
    description: string
    video_url?: string
    video_duration?: number
    content_type: string
    order_index: number
}

export default function CourseEditorPage() {
    const params = useParams()
    const router = useRouter()
    const courseId = params.courseId as string

    const [course, setCourse] = useState<any>(null)
    const [modules, setModules] = useState<Module[]>([])
    const [loading, setLoading] = useState(true)
    const [showModuleForm, setShowModuleForm] = useState(false)
    const [showLessonForm, setShowLessonForm] = useState(false)
    const [selectedModule, setSelectedModule] = useState<string | null>(null)
    const [uploadingVideo, setUploadingVideo] = useState(false)

    // Form states
    const [moduleTitle, setModuleTitle] = useState('')
    const [moduleDescription, setModuleDescription] = useState('')
    const [lessonTitle, setLessonTitle] = useState('')
    const [lessonDescription, setLessonDescription] = useState('')
    const [lessonType, setLessonType] = useState('video')
    const [videoFile, setVideoFile] = useState<File | null>(null)

    const loadCourseData = useCallback(async () => {
        try {
            const courseRes = await fetch(`http://localhost:5000/api/courses/${courseId}`)
            const courseData = await courseRes.json()
            setCourse(courseData)

            const modulesRes = await fetch(`http://localhost:5000/api/modules/course/${courseId}`)
            const modulesData = await modulesRes.json()
            setModules(modulesData)

            setLoading(false)
        } catch (error) {
            console.error('Error loading course:', error)
            setLoading(false)
        }
    }, [courseId])

    useEffect(() => {
        loadCourseData()
    }, [courseId, loadCourseData])

    async function handleCreateModule() {
        try {
            const res = await fetch('http://localhost:5000/api/modules', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    course_id: courseId,
                    title: moduleTitle,
                    description: moduleDescription,
                    order_index: modules.length,
                }),
            })

            if (res.ok) {
                setModuleTitle('')
                setModuleDescription('')
                setShowModuleForm(false)
                loadCourseData()
            }
        } catch (error) {
            console.error('Error creating module:', error)
            alert('Error creating module')
        }
    }

    async function handleCreateLesson() {
        if (!selectedModule) return

        try {
            setUploadingVideo(true)

            let videoUrl = null
            let videoDuration = null

            // Upload video if provided
            if (videoFile) {
                const formData = new FormData()
                formData.append('video', videoFile)
                formData.append('course_id', courseId)

                const uploadRes = await fetch('http://localhost:5000/api/upload/video', {
                    method: 'POST',
                    body: formData,
                })

                const uploadData = await uploadRes.json()
                videoUrl = uploadData.path

                // Get video duration
                const video = document.createElement('video')
                video.src = URL.createObjectURL(videoFile)
                await new Promise((resolve) => {
                    video.onloadedmetadata = () => {
                        videoDuration = Math.floor(video.duration)
                        resolve(null)
                    }
                })
            }

            const foundModule = modules.find((m) => m.id === selectedModule)
            const lessonCount = foundModule?.lessons.length || 0

            const res = await fetch('http://localhost:5000/api/lessons', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    module_id: selectedModule,
                    title: lessonTitle,
                    description: lessonDescription,
                    content_type: lessonType,
                    video_url: videoUrl,
                    video_duration: videoDuration,
                    order_index: lessonCount,
                }),
            })

            if (res.ok) {
                setLessonTitle('')
                setLessonDescription('')
                setVideoFile(null)
                setShowLessonForm(false)
                setSelectedModule(null)
                loadCourseData()
            }
        } catch (error) {
            console.error('Error creating lesson:', error)
            alert('Error creating lesson')
        } finally {
            setUploadingVideo(false)
        }
    }

    async function handleDragEnd(result: any) {
        if (!result.destination) return

        const { source, destination, type } = result

        if (type === 'module') {
            const reordered = Array.from(modules)
            const [moved] = reordered.splice(source.index, 1)
            reordered.splice(destination.index, 0, moved)

            const updated = reordered.map((mod, index) => ({
                id: mod.id,
                order_index: index,
            }))

            setModules(reordered)

            await fetch('http://localhost:5000/api/modules/reorder', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ modules: updated }),
            })
        } else if (type === 'lesson') {
            const moduleId = result.draggableId.split('-')[0]
            const moduleIndex = modules.findIndex((m) => m.id === moduleId)
            const newModules = [...modules]
            const lessons = Array.from(newModules[moduleIndex].lessons)
            const [moved] = lessons.splice(source.index, 1)
            lessons.splice(destination.index, 0, moved)

            const updated = lessons.map((lesson, index) => ({
                id: lesson.id,
                order_index: index,
            }))

            newModules[moduleIndex].lessons = lessons
            setModules(newModules)

            await fetch('http://localhost:5000/api/lessons/reorder', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ lessons: updated }),
            })
        }
    }

    async function deleteModule(moduleId: string) {
        if (!confirm('Delete this module and all its lessons?')) return

        try {
            await fetch(`http://localhost:5000/api/modules/${moduleId}`, {
                method: 'DELETE',
            })
            loadCourseData()
        } catch (error) {
            console.error('Error deleting module:', error)
        }
    }

    async function deleteLesson(lessonId: string) {
        if (!confirm('Delete this lesson?')) return

        try {
            await fetch(`http://localhost:5000/api/lessons/${lessonId}`, {
                method: 'DELETE',
            })
            loadCourseData()
        } catch (error) {
            console.error('Error deleting lesson:', error)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-dark-bg flex items-center justify-center">
                <div className="text-white text-xl">Loading...</div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-dark-bg">
            {/* Header */}
            <div className="bg-dark-card border-b border-gray-700">
                <div className="container mx-auto px-6 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-white">{course?.title}</h1>
                            <p className="text-gray-400 mt-1">Course Builder</p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => router.push('/instructor/dashboard')}
                                className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition"
                            >
                                Back to Dashboard
                            </button>
                            <button
                                onClick={() => setShowModuleForm(true)}
                                className="px-4 py-2 bg-primary-green text-white rounded-lg hover:bg-green-600 transition"
                            >
                                + Add Module
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8 max-w-6xl">
                {/* Module Form Modal */}
                {showModuleForm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-dark-card p-8 rounded-lg max-w-md w-full">
                            <h2 className="text-2xl font-bold text-white mb-4">Add Module</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-gray-300 mb-2">Title</label>
                                    <input
                                        type="text"
                                        value={moduleTitle}
                                        onChange={(e) => setModuleTitle(e.target.value)}
                                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 border border-gray-700 focus:border-primary-green focus:outline-none"
                                        placeholder="e.g., Introduction to React"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-300 mb-2">Description</label>
                                    <textarea
                                        value={moduleDescription}
                                        onChange={(e) => setModuleDescription(e.target.value)}
                                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 border border-gray-700 focus:border-primary-green focus:outline-none resize-none"
                                        rows={3}
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowModuleForm(false)}
                                        className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleCreateModule}
                                        disabled={!moduleTitle}
                                        className="flex-1 px-4 py-2 bg-primary-green text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
                                    >
                                        Add Module
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Lesson Form Modal */}
                {showLessonForm && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-dark-card p-8 rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
                            <h2 className="text-2xl font-bold text-white mb-4">Add Lesson</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-gray-300 mb-2">Title</label>
                                    <input
                                        type="text"
                                        value={lessonTitle}
                                        onChange={(e) => setLessonTitle(e.target.value)}
                                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 border border-gray-700 focus:border-primary-green focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-300 mb-2">Description</label>
                                    <textarea
                                        value={lessonDescription}
                                        onChange={(e) => setLessonDescription(e.target.value)}
                                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 border border-gray-700 focus:border-primary-green focus:outline-none resize-none"
                                        rows={3}
                                    />
                                </div>
                                <div>
                                    <label className="block text-gray-300 mb-2">Type</label>
                                    <select
                                        value={lessonType}
                                        onChange={(e) => setLessonType(e.target.value)}
                                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 border border-gray-700 focus:border-primary-green focus:outline-none"
                                    >
                                        <option value="video">Video</option>
                                        <option value="article">Article</option>
                                        <option value="quiz">Quiz</option>
                                    </select>
                                </div>
                                {lessonType === 'video' && (
                                    <div>
                                        <label className="block text-gray-300 mb-2">Video File</label>
                                        <input
                                            type="file"
                                            accept="video/*"
                                            onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                                            className="w-full bg-gray-800 text-white rounded-lg px-4 py-2 border border-gray-700"
                                        />
                                        {videoFile && (
                                            <p className="text-sm text-gray-400 mt-2">
                                                {videoFile.name} ({(videoFile.size / 1024 / 1024).toFixed(2)} MB)
                                            </p>
                                        )}
                                    </div>
                                )}
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => {
                                            setShowLessonForm(false)
                                            setSelectedModule(null)
                                            setVideoFile(null)
                                        }}
                                        className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleCreateLesson}
                                        disabled={!lessonTitle || uploadingVideo}
                                        className="flex-1 px-4 py-2 bg-primary-green text-white rounded-lg hover:bg-green-600 disabled:opacity-50"
                                    >
                                        {uploadingVideo ? 'Uploading...' : 'Add Lesson'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Modules List */}
                {modules.length === 0 ? (
                    <div className="bg-dark-card rounded-lg p-12 text-center">
                        <p className="text-gray-400 mb-4">No modules yet. Start building your course!</p>
                        <button
                            onClick={() => setShowModuleForm(true)}
                            className="px-6 py-3 bg-primary-green text-white rounded-lg hover:bg-green-600"
                        >
                            Add Your First Module
                        </button>
                    </div>
                ) : (
                    <DragDropContext onDragEnd={handleDragEnd}>
                        <Droppable droppableId="modules" type="module">
                            {(provided) => (
                                <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-4">
                                    {modules.map((module, index) => (
                                        <Draggable key={module.id} draggableId={module.id} index={index}>
                                            {(provided) => (
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.draggableProps}
                                                    className="bg-dark-card rounded-lg overflow-hidden"
                                                >
                                                    {/* Module Header */}
                                                    <div
                                                        {...provided.dragHandleProps}
                                                        className="p-6 bg-gray-800 flex items-center justify-between cursor-move"
                                                    >
                                                        <div className="flex items-center gap-4">
                                                            <svg className="w-6 h-6 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                                                                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                                                            </svg>
                                                            <div>
                                                                <h3 className="text-white font-semibold text-lg">{module.title}</h3>
                                                                <p className="text-gray-400 text-sm">{module.lessons.length} lessons</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => {
                                                                    setSelectedModule(module.id)
                                                                    setShowLessonForm(true)
                                                                }}
                                                                className="px-3 py-1 bg-primary-green text-white text-sm rounded hover:bg-green-600"
                                                            >
                                                                + Lesson
                                                            </button>
                                                            <button
                                                                onClick={() => deleteModule(module.id)}
                                                                className="px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
                                                            >
                                                                Delete
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {/* Lessons */}
                                                    <Droppable droppableId={module.id} type="lesson">
                                                        {(provided) => (
                                                            <div {...provided.droppableProps} ref={provided.innerRef} className="p-4">
                                                                {module.lessons.length === 0 ? (
                                                                    <p className="text-gray-500 text-center py-4">No lessons yet</p>
                                                                ) : (
                                                                    module.lessons.map((lesson, lessonIndex) => (
                                                                        <Draggable
                                                                            key={lesson.id}
                                                                            draggableId={`${module.id}-${lesson.id}`}
                                                                            index={lessonIndex}
                                                                        >
                                                                            {(provided) => (
                                                                                <div
                                                                                    ref={provided.innerRef}
                                                                                    {...provided.draggableProps}
                                                                                    {...provided.dragHandleProps}
                                                                                    className="bg-gray-700 p-4 rounded-lg mb-2 flex items-center justify-between cursor-move hover:bg-gray-600"
                                                                                >
                                                                                    <div className="flex items-center gap-3">
                                                                                        <svg className="w-5 h-5 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                                                                                            <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                                                                                        </svg>
                                                                                        <div>
                                                                                            <p className="text-white">{lesson.title}</p>
                                                                                            <p className="text-gray-400 text-sm">
                                                                                                {lesson.content_type}
                                                                                                {lesson.video_duration && ` • ${Math.floor(lesson.video_duration / 60)} min`}
                                                                                            </p>
                                                                                        </div>
                                                                                    </div>
                                                                                    <button
                                                                                        onClick={() => deleteLesson(lesson.id)}
                                                                                        className="text-red-500 hover:text-red-400"
                                                                                    >
                                                                                        ✕
                                                                                    </button>
                                                                                </div>
                                                                            )}
                                                                        </Draggable>
                                                                    ))
                                                                )}
                                                                {provided.placeholder}
                                                            </div>
                                                        )}
                                                    </Droppable>
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </DragDropContext>
                )}
            </div>
        </div>
    )
}
