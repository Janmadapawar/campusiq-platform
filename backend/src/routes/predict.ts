import { Router } from 'express'
import { pool } from '../index'

const router = Router()

router.post('/', async (req, res) => {
  const { exam, rank } = req.body
  if (!exam || !rank) return res.status(400).json({ error: 'exam and rank required' })

  const rankNum = parseInt(rank)

  try {
    // Rule-based logic: filter colleges by cutoff_rank for the exam
    const result = await pool.query(
      `SELECT c.*, ep.cutoff_rank, ep.exam_name
       FROM colleges c
       JOIN exam_predictions ep ON ep.college_id = c.id
       WHERE ep.exam_name ILIKE $1
         AND ep.cutoff_rank >= $2
       ORDER BY ep.cutoff_rank ASC
       LIMIT 20`,
      [`%${exam}%`, rankNum * 0.8]  // 80% buffer for realistic predictions
    )

    // Fallback: if no exam-specific data, return top colleges
    if (result.rows.length === 0) {
      const fallback = await pool.query(
        `SELECT *, 50000 as cutoff_rank FROM colleges ORDER BY rating DESC LIMIT 15`
      )
      return res.json({ colleges: fallback.rows, note: 'General top colleges (no exam-specific data)' })
    }

    res.json({ colleges: result.rows })
  } catch (e: any) {
    // Graceful fallback if exam_predictions table doesn't exist yet
    try {
      const fallback = await pool.query(`SELECT * FROM colleges ORDER BY rating DESC LIMIT 12`)
      res.json({ colleges: fallback.rows.map(c => ({ ...c, cutoff_rank: 50000 })) })
    } catch (e2: any) {
      res.status(500).json({ error: e2.message })
    }
  }
})

export default router