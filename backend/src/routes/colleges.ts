import { Router } from 'express'
import { pool } from '../index'

const router = Router()

// GET /api/colleges
router.get('/', async (req, res) => {
  const { search, location, course, maxFees, page = '1', limit = '9' } = req.query as Record<string, string>
  const offset = (parseInt(page) - 1) * parseInt(limit)
  
  const conditions: string[] = []
  const values: any[] = []
  let idx = 1

  if (search) {
    conditions.push(`(c.name ILIKE $${idx} OR c.location ILIKE $${idx})`)
    values.push(`%${search}%`); idx++
  }
  if (location) {
    conditions.push(`c.location ILIKE $${idx}`)
    values.push(`%${location}%`); idx++
  }
  if (maxFees) {
    conditions.push(`c.fees_min <= $${idx}`)
    values.push(parseInt(maxFees)); idx++
  }
  if (course) {
    conditions.push(`EXISTS (SELECT 1 FROM courses co WHERE co.college_id = c.id AND co.name ILIKE $${idx})`)
    values.push(`%${course}%`); idx++
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : ''

  try {
    const countResult = await pool.query(
      `SELECT COUNT(DISTINCT c.id) FROM colleges c ${where}`, values
    )
    const total = parseInt(countResult.rows[0].count)

    values.push(parseInt(limit), offset)
    const result = await pool.query(
      `SELECT c.*, 
        (SELECT COUNT(*) FROM courses co WHERE co.college_id = c.id) as courses_count
       FROM colleges c 
       ${where} 
       GROUP BY c.id
       ORDER BY c.rating DESC 
       LIMIT $${idx} OFFSET $${idx + 1}`,
      values
    )
    res.json({ colleges: result.rows, total, page: parseInt(page), limit: parseInt(limit) })
  } catch (e: any) {
    res.status(500).json({ error: e.message })
  }
})

// GET /api/colleges/:id
router.get('/:id', async (req, res) => {
  const { id } = req.params
  try {
    const result = await pool.query(
      `SELECT c.*, array_agg(DISTINCT co.name) FILTER (WHERE co.name IS NOT NULL) as courses
       FROM colleges c 
       LEFT JOIN courses co ON co.college_id = c.id
       WHERE c.id = $1 
       GROUP BY c.id`,
      [id]
    )
    if (!result.rows.length) return res.status(404).json({ error: 'Not found' })
    res.json(result.rows[0])
  } catch (e: any) {
    res.status(500).json({ error: e.message })
  }
})

export default router