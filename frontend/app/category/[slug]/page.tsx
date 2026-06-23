import CourseCard from '@/components/CourseCard'
import Link from 'next/link'

async function getCoursesByCategory(category: string) {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/courses?category=${category}`, {
            next: { revalidate: 60 }
        })
        if (!res.ok) {
            throw new Error('Failed to fetch courses')
        }
        return res.json()
    } catch (error) {
        console.error("Error loading courses:", error)
        return []
    }
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
    // Convert slug to title (e.g., 'shoe-making' -> 'Shoe Making')
    const categoryTitle = params.slug
        .split('-')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')

    const courses = await getCoursesByCategory(params.slug)

    return (
        <div className="min-h-screen bg-white">
            {/* Header Section */}
            <section className="bg-gradient-to-r from-primary-green to-primary-green-hover py-20">
                <div className="container mx-auto px-4">
                    <nav className="text-sm mb-6">
                        <Link href="/" className="text-white/80 hover:text-white">
                            Home
                        </Link>
                        <span className="text-white/60 mx-2">/</span>
                        <span className="text-white font-medium">{categoryTitle}</span>
                    </nav>
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                        {categoryTitle} Courses
                    </h1>
                    <p className="text-lg text-white/90 max-w-2xl">
                        Master {categoryTitle.toLowerCase()} with expert-led courses designed for all skill levels.
                    </p>
                </div>
            </section>

            {/* Courses Section */}
            <section className="py-16">
                <div className="container mx-auto px-4">
                    <div className="flex justify-between items-center mb-8">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">
                                Available Courses
                            </h2>
                            <p className="text-gray-600 mt-1">
                                {courses.length} course{courses.length !== 1 ? 's' : ''} found
                            </p>
                        </div>
                        <Link
                            href="/"
                            className="text-primary-green font-medium hover:underline flex items-center gap-2"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Back to All Categories
                        </Link>
                    </div>

                    {courses.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                            {courses.map((course: any) => (
                                <CourseCard key={course.id} course={course} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                                <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">No courses available yet</h3>
                            <p className="text-gray-600 mb-6">
                                We&apos;re working on adding {categoryTitle.toLowerCase()} courses. Check back soon!
                            </p>
                            <Link
                                href="/"
                                className="inline-flex items-center gap-2 bg-primary-green text-white px-6 py-3 rounded-lg font-medium hover:bg-primary-green-hover transition-colors"
                            >
                                Browse All Courses
                            </Link>
                        </div>
                    )}
                </div>
            </section>
        </div>
    )
}
