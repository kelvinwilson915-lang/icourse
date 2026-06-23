import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import WhatsAppButton from '@/components/WhatsAppButton'

async function getCourse(slug: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/courses/${slug}`, {
      next: { revalidate: 60 }
    })
    if (!res.ok) return null
    return res.json()
  } catch (error) {
    return null
  }
}

export default async function CoursePage({ params }: { params: { slug: string } }) {
  const course = await getCourse(params.slug)

  if (!course) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">

          {/* Left Column: Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Video Preview */}
            <div className="aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl relative group">
              {course.video_urls && course.video_urls[0] ? (
                <video
                  src={course.video_urls[0]}
                  poster={course.thumbnail_url}
                  controls
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-900 text-white">
                  <p>No preview available</p>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="bg-white rounded-3xl p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">About This Course</h2>
              <div className="prose prose-lg max-w-none text-gray-600">
                <p>{course.description}</p>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">{course.title}</h1>

                <div className="flex items-baseline gap-2 mb-8">
                  <span className="text-4xl font-extrabold text-primary-green">
                    ₦{parseFloat(course.price).toLocaleString()}
                  </span>
                  <span className="text-gray-400 line-through text-lg">
                    ₦{(parseFloat(course.price) * 1.5).toLocaleString()}
                  </span>
                </div>

                <Link
                  href={`/checkout/${course.id}`}
                  className="block w-full py-4 bg-primary-green hover:bg-primary-green-hover text-white text-center font-bold text-lg rounded-xl transition-all transform hover:-translate-y-1 shadow-lg hover:shadow-green-200 mb-4"
                >
                  Buy Now
                </Link>

                <p className="text-center text-sm text-gray-500 flex items-center justify-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  Secure Payment via Paystack
                </p>

                <div className="mt-8 pt-8 border-t border-gray-100 space-y-4">
                  <div className="flex items-center gap-3 text-gray-600">
                    <svg className="w-5 h-5 text-primary-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Instant Access</span>
                  </div>
                  <div className="flex items-center gap-3 text-gray-600">
                    <svg className="w-5 h-5 text-primary-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Lifetime Access</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <WhatsAppButton />
    </div>
  )
}
