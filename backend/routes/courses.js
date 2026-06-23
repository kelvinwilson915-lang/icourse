const express = require('express');
const router = express.Router();
const supabase = require('../lib/supabase');

// GET /courses
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;

    let query = supabase.from('courses').select('*');

    // Filter by category if provided
    if (category) {
      query = query.ilike('category', `%${category}%`);
    }

    const { data: courses, error } = await query;

    if (error) {
      console.error('Supabase error:', error);
      return res.status(500).json({ error: 'Failed to fetch courses' });
    }

    res.json(courses);
  } catch (error) {
    console.error('Error fetching courses:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/courses/:slug - Get single course
router.get('/:slug', async (req, res) => {
  try {
    const { data: course, error } = await supabase
      .from('courses')
      .select('*')
      .eq('slug', req.params.slug)
      .single();

    if (error) throw error;

    if (course && course.active) {
      res.json(course);
    } else {
      res.status(404).json({ error: 'Course not found' });
    }
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({ error: 'Failed to fetch course' });
  }
});

// POST /api/courses - Create course (admin only)
// Placeholder for admin-only route
router.post('/', (req, res) => {
  res.status(403).json({ error: 'Admin access only' });
});

module.exports = router;
