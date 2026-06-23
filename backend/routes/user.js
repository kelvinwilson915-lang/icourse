const express = require('express');
const router = express.Router();
const supabase = require('../lib/supabase');
const { authMiddleware } = require('../middleware/auth');

// GET /api/user/courses (requires authentication)
router.get('/courses', authMiddleware, async (req, res) => {
  const userId = req.user.id;

  try {
    const { data: enrollments, error } = await supabase
      .from('course_enrollments')
      .select('course:courses(*)')
      .eq('user_id', userId);

    if (error) throw error;

    // Extract courses from enrollments
    const courses = enrollments.map(e => e.course).filter(c => c !== null);

    res.json(courses);
  } catch (error) {
    console.error('Error fetching user courses:', error);
    res.status(500).json({ error: 'Failed to fetch user courses' });
  }
});

module.exports = router;
