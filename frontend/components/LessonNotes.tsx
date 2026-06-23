'use client'

import { useState, useEffect, useCallback } from 'react'

interface LessonNotesProps {
    lessonId: string
}

export default function LessonNotes({ lessonId }: LessonNotesProps) {
    const [notes, setNotes] = useState('')
    const [saving, setSaving] = useState(false)
    const [lastSaved, setLastSaved] = useState<Date | null>(null)

    const loadNotes = useCallback(async () => {
        try {
            const userId = localStorage.getItem('user_id')
            if (!userId) return

            const res = await fetch(
                `http://localhost:5000/api/progress/lesson/${lessonId}/user/${userId}`
            )
            const data = await res.json()

            if (data && data.notes) {
                setNotes(data.notes)
            } else {
                setNotes('')
            }
        } catch (error) {
            console.error('Error loading notes:', error)
        }
    }, [lessonId])

    useEffect(() => {
        loadNotes()
    }, [lessonId, loadNotes])

    const saveNotes = useCallback(async () => {
        try {
            setSaving(true)
            const userId = localStorage.getItem('user_id')
            if (!userId) return

            await fetch(`http://localhost:5000/api/progress/lesson/${lessonId}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: userId,
                    notes,
                }),
            })

            setLastSaved(new Date())
            setSaving(false)
        } catch (error) {
            console.error('Error saving notes:', error)
            setSaving(false)
        }
    }, [lessonId, notes])

    // Auto-save after 2 seconds of no typing
    useEffect(() => {
        const timer = setTimeout(() => {
            if (notes) {
                saveNotes()
            }
        }, 2000)

        return () => clearTimeout(timer)
    }, [notes, saveNotes])

    return (
        <div className="mt-6 bg-dark-card p-6 rounded-lg">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">My Notes</h3>
                <div className="text-sm text-gray-400">
                    {saving ? (
                        <span className="text-accent-yellow">Saving...</span>
                    ) : lastSaved ? (
                        <span className="text-primary-green">
                            Saved {lastSaved.toLocaleTimeString()}
                        </span>
                    ) : null}
                </div>
            </div>

            <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Take notes about this lesson..."
                className="w-full h-48 bg-gray-800 text-white rounded-lg p-4 border border-gray-700 focus:border-primary-green focus:outline-none resize-none"
            />

            <p className="text-xs text-gray-500 mt-2">
                Notes are auto-saved and private to you
            </p>
        </div>
    )
}
