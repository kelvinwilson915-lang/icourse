const API_URL = process.env.NEXT_PUBLIC_API_URL

interface FetchOptions extends RequestInit {
  token?: string;
}

async function fetcher(url: string, options: FetchOptions = {}) {
  const headers = new Headers(options.headers);

  if (options.token) {
    headers.set('Authorization', `Bearer ${options.token}`);
  }

  // Ensure Content-Type is set for JSON bodies if not already set
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API_URL}${url}`, {
    ...options,
    headers
  })

  if (!res.ok) {
    const error = new Error('An error occurred while fetching the data.')
    // @ts-ignore
    error.info = await res.json().catch(() => ({}))
    // @ts-ignore
    error.status = res.status
    throw error
  }

  return res.json()
}

export async function getCourses() {
  return fetcher('/api/courses')
}

export async function getCourseBySlug(slug: string) {
  return fetcher(`/api/courses/${slug}`)
}

export async function createCheckoutSession(courseId: string, firstName: string, email: string, phone?: string, token?: string) {
  return fetcher('/api/checkout', {
    method: 'POST',
    body: JSON.stringify({ courseId, firstName, email, phone }),
    token
  })
}

export async function getUserCourses(token: string) {
  return fetcher('/api/user/courses', { token })
}

export async function getAdminStats(token: string) {
  return fetcher('/api/admin/stats', { token })
}

export async function getPendingInstructors(token: string) {
  return fetcher('/api/instructors?status=pending', { token })
}

export async function approveInstructor(instructorId: string, adminId: string, token: string) {
  return fetcher(`/api/instructors/${instructorId}/approve`, {
    method: 'POST',
    token,
    body: JSON.stringify({
      approved_by: adminId,
      commission_rate: 70,
    }),
  })
}


export async function rejectInstructor(instructorId: string, token: string) {
  return fetcher(`/api/instructors/${instructorId}/suspend`, {
    method: 'POST',
    token,
  })
}

export async function getInstructorStats(token: string) {
  return fetcher('/api/instructors/stats', { token })
}

export async function getInstructorCourses(token: string) {
  return fetcher('/api/instructors/courses', { token })
}

export async function getInstructorProfile(token: string) {
  return fetcher('/api/instructors/me', { token })
}

export async function getCourseById(courseId: string) {
  return fetcher(`/api/courses/${courseId}`)
}

export async function getCourseModules(courseId: string) {
  return fetcher(`/api/modules/course/${courseId}`)
}

export async function getUserProgress(courseId: string, userId: string, token: string) {
  return fetcher(`/api/progress/course/${courseId}/user/${userId}`, { token })
}

export async function getVideoUrl(videoPath: string, courseId: string, token: string) {
  return fetcher('/api/upload/video-url', {
    method: 'POST',
    token,
    body: JSON.stringify({ video_path: videoPath, course_id: courseId }),
  })
}

export async function updateLastAccessed(courseId: string, userId: string, token: string) {
  return fetcher(`/api/progress/course/${courseId}/user/${userId}/access`, {
    method: 'POST',
    token,
  })
}

export async function markLessonComplete(lessonId: string, userId: string, token: string) {
  return fetcher(`/api/progress/lesson/${lessonId}`, {
    method: 'POST',
    token,
    body: JSON.stringify({ user_id: userId, is_completed: true }),
  })
}

export async function updateLessonWatchTime(lessonId: string, userId: string, watchTime: number, token: string) {
  return fetcher(`/api/progress/lesson/${lessonId}`, {
    method: 'POST',
    token,
    body: JSON.stringify({ user_id: userId, watch_time_seconds: Math.floor(watchTime) }),
  })
}
