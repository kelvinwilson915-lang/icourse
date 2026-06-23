'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function CreateCoursePage() {
    const router = useRouter()
    const [step, setStep] = useState(1)
    const [loading, setLoading] = useState(false)

    // Course basic info
    const [title, setTitle] = useState('')
    const [subtitle, setSubtitle] = useState('')
    const [description, setDescription] = useState('')
    const [category, setCategory] = useState('')
    const [level, setLevel] = useState('beginner')
    const [price, setPrice] = useState('')

    // Course details
    const [learningOutcomes, setLearningOutcomes] = useState([''])
    const [requirements, setRequirements] = useState([''])
    const [targetAudience, setTargetAudience] = useState([''])

    async function handleSubmit() {
        try {
            setLoading(true)
            const userId = localStorage.getItem('user_id')

            // Get instructor ID
            const instructorRes = await fetch(
                `http://localhost:5000/api/instructors/user/${userId}`
            )
            const instructor = await instructorRes.json()

            if (!instructor) {
                alert('You must be an approved instructor to create courses')
                return
            }

            // Create course
            const courseData = {
                title,
                subtitle,
                description,
                category,
                level,
                price: parseFloat(price),
                instructor_id: instructor.id,
                learning_outcomes: learningOutcomes.filter((l) => l.trim() !== ''),
                requirements: requirements.filter((r) => r.trim() !== ''),
                target_audience: targetAudience.filter((t) => t.trim() !== ''),
                is_published: false,
            }

            const res = await fetch('http://localhost:5000/api/courses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(courseData),
            })

            const course = await res.json()

            alert('Course created successfully! Now add modules and lessons.')
            router.push(`/instructor/courses/${course.id}/edit`)
        } catch (error) {
            console.error('Error creating course:', error)
            alert('Error creating course')
        } finally {
            setLoading(false)
        }
    }

    const addListItem = (setter: any, items: string[]) => {
        setter([...items, ''])
    }

    const updateListItem = (setter: any, items: string[], index: number, value: string) => {
        const updated = [...items]
        updated[index] = value
        setter(updated)
    }

    const removeListItem = (setter: any, items: string[], index: number) => {
        const updated = items.filter((_, i) => i !== index)
        setter(updated)
    }

    return (
        <div className="min-h-screen bg-dark-bg">
            {/* Header */}
            <div className="bg-dark-card border-b border-gray-700">
                <div className="container mx-auto px-6 py-6">
                    <h1 className="text-3xl font-bold text-white">Create New Course</h1>
                    <p className="text-gray-400 mt-1">Share your knowledge with students</p>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8 max-w-4xl">
                {/* Progress Steps */}
                <div className="flex items-center justify-center mb-8">
                    <div className="flex items-center">
                        <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-primary-green text-white' : 'bg-gray-700 text-gray-400'
                                }`}
                        >
                            1
                        </div>
                        <div
                            className={`w-24 h-1 ${step >= 2 ? 'bg-primary-green' : 'bg-gray-700'}`}
                        />
                        <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-primary-green text-white' : 'bg-gray-700 text-gray-400'
                                }`}
                        >
                            2
                        </div>
                    </div>
                </div>

                {/* Step 1: Basic Info */}
                {step === 1 && (
                    <div className="bg-dark-card rounded-lg p-8">
                        <h2 className="text-2xl font-bold text-white mb-6">Basic Information</h2>

                        <div className="space-y-6">
                            <div>
                                <label className="block text-gray-300 mb-2">Course Title *</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g., Complete Web Development Bootcamp"
                                    className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-primary-green focus:outline-none"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-gray-300 mb-2">Subtitle</label>
                                <input
                                    type="text"
                                    value={subtitle}
                                    onChange={(e) => setSubtitle(e.target.value)}
                                    placeholder="A brief subtitle for your course"
                                    className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-primary-green focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-gray-300 mb-2">Description *</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Describe what students will learn in this course..."
                                    rows={6}
                                    className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-primary-green focus:outline-none resize-none"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-gray-300 mb-2">Category *</label>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-primary-green focus:outline-none"
                                        required
                                    >
                                        <option value="">Select category</option>
                                        <option value="business">Business</option>
                                        <option value="tech">Technology</option>
                                        <option value="creative">Creative</option>
                                        <option value="finance">Finance</option>
                                        <option value="personal-development">Personal Development</option>
                                        <option value="marketing">Marketing</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-gray-300 mb-2">Level *</label>
                                    <select
                                        value={level}
                                        onChange={(e) => setLevel(e.target.value)}
                                        className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-primary-green focus:outline-none"
                                    >
                                        <option value="beginner">Beginner</option>
                                        <option value="intermediate">Intermediate</option>
                                        <option value="advanced">Advanced</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-gray-300 mb-2">Price (₦) *</label>
                                <input
                                    type="number"
                                    value={price}
                                    onChange={(e) => setPrice(e.target.value)}
                                    placeholder="5000"
                                    className="w-full bg-gray-800 text-white rounded-lg px-4 py-3 border border-gray-700 focus:border-primary-green focus:outline-none"
                                    required
                                />
                            </div>

                            <button
                                onClick={() => setStep(2)}
                                disabled={!title || !description || !category || !price}
                                className="w-full px-6 py-3 bg-primary-green text-white rounded-lg hover:bg-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Next Step
                            </button>
                        </div>
                    </div>
                )}

                {/* Step 2: Course Details */}
                {step === 2 && (
                    <div className="bg-dark-card rounded-lg p-8">
                        <h2 className="text-2xl font-bold text-white mb-6">Course Details</h2>

                        <div className="space-y-8">
                            {/* Learning Outcomes */}
                            <div>
                                <label className="block text-gray-300 mb-3">
                                    What will students learn? *
                                </label>
                                {learningOutcomes.map((outcome, index) => (
                                    <div key={index} className="flex gap-2 mb-2">
                                        <input
                                            type="text"
                                            value={outcome}
                                            onChange={(e) =>
                                                updateListItem(setLearningOutcomes, learningOutcomes, index, e.target.value)
                                            }
                                            placeholder="e.g., Build modern web applications with React"
                                            className="flex-1 bg-gray-800 text-white rounded-lg px-4 py-2 border border-gray-700 focus:border-primary-green focus:outline-none"
                                        />
                                        {learningOutcomes.length > 1 && (
                                            <button
                                                onClick={() => removeListItem(setLearningOutcomes, learningOutcomes, index)}
                                                className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                                            >
                                                ✕
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button
                                    onClick={() => addListItem(setLearningOutcomes, learningOutcomes)}
                                    className="text-primary-green text-sm hover:underline"
                                >
                                    + Add learning outcome
                                </button>
                            </div>

                            {/* Requirements */}
                            <div>
                                <label className="block text-gray-300 mb-3">
                                    What are the prerequisites?
                                </label>
                                {requirements.map((req, index) => (
                                    <div key={index} className="flex gap-2 mb-2">
                                        <input
                                            type="text"
                                            value={req}
                                            onChange={(e) =>
                                                updateListItem(setRequirements, requirements, index, e.target.value)
                                            }
                                            placeholder="e.g., Basic HTML and CSS knowledge"
                                            className="flex-1 bg-gray-800 text-white rounded-lg px-4 py-2 border border-gray-700 focus:border-primary-green focus:outline-none"
                                        />
                                        {requirements.length > 1 && (
                                            <button
                                                onClick={() => removeListItem(setRequirements, requirements, index)}
                                                className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                                            >
                                                ✕
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button
                                    onClick={() => addListItem(setRequirements, requirements)}
                                    className="text-primary-green text-sm hover:underline"
                                >
                                    + Add requirement
                                </button>
                            </div>

                            {/* Target Audience */}
                            <div>
                                <label className="block text-gray-300 mb-3">
                                    Who is this course for?
                                </label>
                                {targetAudience.map((audience, index) => (
                                    <div key={index} className="flex gap-2 mb-2">
                                        <input
                                            type="text"
                                            value={audience}
                                            onChange={(e) =>
                                                updateListItem(setTargetAudience, targetAudience, index, e.target.value)
                                            }
                                            placeholder="e.g., Aspiring web developers"
                                            className="flex-1 bg-gray-800 text-white rounded-lg px-4 py-2 border border-gray-700 focus:border-primary-green focus:outline-none"
                                        />
                                        {targetAudience.length > 1 && (
                                            <button
                                                onClick={() => removeListItem(setTargetAudience, targetAudience, index)}
                                                className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                                            >
                                                ✕
                                            </button>
                                        )}
                                    </div>
                                ))}
                                <button
                                    onClick={() => addListItem(setTargetAudience, targetAudience)}
                                    className="text-primary-green text-sm hover:underline"
                                >
                                    + Add target audience
                                </button>
                            </div>

                            <div className="flex gap-4">
                                <button
                                    onClick={() => setStep(1)}
                                    className="flex-1 px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition"
                                >
                                    Back
                                </button>
                                <button
                                    onClick={handleSubmit}
                                    disabled={loading}
                                    className="flex-1 px-6 py-3 bg-primary-green text-white rounded-lg hover:bg-green-600 transition disabled:opacity-50"
                                >
                                    {loading ? 'Creating...' : 'Create Course'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
