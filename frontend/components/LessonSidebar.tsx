'use client'

interface Module {
    id: string
    title: string
    order_index: number
    lessons: Lesson[]
}

interface Lesson {
    id: string
    title: string
    video_duration: number
    is_completed?: boolean
    order_index: number
    description?: string
    video_url?: string
    content_type?: string
    attachments?: any[]
    video_thumbnail_url?: string
}

interface LessonSidebarProps {
    modules: Module[]
    currentLesson: Lesson | null
    progress: any[]
    onLessonSelect: (lesson: Lesson, module: Module) => void
}

export default function LessonSidebar({
    modules,
    currentLesson,
    progress,
    onLessonSelect,
}: LessonSidebarProps) {
    const isLessonCompleted = (lessonId: string): boolean => {
        return progress.some((p) => p.lesson_id === lessonId && p.is_completed)
    }

    const formatDuration = (seconds: number): string => {
        const minutes = Math.floor(seconds / 60)
        return `${minutes} min`
    }

    return (
        <div className="w-96 bg-dark-card border-l border-gray-700 overflow-y-auto max-h-screen">
            <div className="p-6">
                <h2 className="text-xl font-bold text-white mb-4">Course Content</h2>

                <div className="space-y-4">
                    {modules.map((module) => (
                        <div key={module.id} className="bg-gray-800 rounded-lg overflow-hidden">
                            {/* Module Header */}
                            <div className="p-4 bg-gray-750">
                                <h3 className="font-semibold text-white">{module.title}</h3>
                                <p className="text-sm text-gray-400 mt-1">
                                    {module.lessons.length} lessons
                                </p>
                            </div>

                            {/* Lessons List */}
                            <div className="divide-y divide-gray-700">
                                {module.lessons.map((lesson) => {
                                    const isActive = currentLesson?.id === lesson.id
                                    const isCompleted = isLessonCompleted(lesson.id)

                                    return (
                                        <button
                                            key={lesson.id}
                                            onClick={() => onLessonSelect(lesson, module)}
                                            className={`w-full text-left p-4 transition hover:bg-gray-700 ${isActive ? 'bg-gray-700 border-l-4 border-primary-green' : ''
                                                }`}
                                        >
                                            <div className="flex items-start gap-3">
                                                {/* Checkbox/Play Icon */}
                                                <div className="mt-1">
                                                    {isCompleted ? (
                                                        <svg
                                                            className="w-5 h-5 text-primary-green"
                                                            fill="currentColor"
                                                            viewBox="0 0 20 20"
                                                        >
                                                            <path
                                                                fillRule="evenodd"
                                                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                                                clipRule="evenodd"
                                                            />
                                                        </svg>
                                                    ) : isActive ? (
                                                        <svg
                                                            className="w-5 h-5 text-primary-green"
                                                            fill="currentColor"
                                                            viewBox="0 0 20 20"
                                                        >
                                                            <path
                                                                fillRule="evenodd"
                                                                d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                                                                clipRule="evenodd"
                                                            />
                                                        </svg>
                                                    ) : (
                                                        <div className="w-5 h-5 border-2 border-gray-500 rounded-full" />
                                                    )}
                                                </div>

                                                {/* Lesson Info */}
                                                <div className="flex-1 min-w-0">
                                                    <h4
                                                        className={`text-sm font-medium ${isActive ? 'text-primary-green' : 'text-white'
                                                            }`}
                                                    >
                                                        {lesson.title}
                                                    </h4>
                                                    {lesson.video_duration && (
                                                        <p className="text-xs text-gray-400 mt-1">
                                                            {formatDuration(lesson.video_duration)}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
