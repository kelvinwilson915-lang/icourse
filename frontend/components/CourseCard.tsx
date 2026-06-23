import Link from 'next/link'
import Image from 'next/image'

export default function CourseCard({ course }: { course: any }) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className="group block bg-white rounded-2xl shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden border border-gray-100"
    >
      <div className="relative overflow-hidden h-48">
        <Image
          src={course.thumbnail_url}
          alt={course.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
        />
      </div>
      <div className="p-6">
        <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">{course.title}</h3>
        <div className="flex items-center justify-between mt-4">
          <p className="text-2xl font-bold text-primary-green">₦{course.price?.toLocaleString() || '0'}</p>
          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">
            View Course
          </button>
        </div>
      </div>
    </Link>
  )
}
