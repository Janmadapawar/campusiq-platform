import { Router } from 'express'
import { pool } from '../index'

const router = Router()

router.get('/', async (_, res) => {
  try {
    const [locs, courses] = await Promise.all([
      pool.query(`SELECT DISTINCT location FROM colleges ORDER BY location`),
      pool.query(`SELECT DISTINCT name FROM courses ORDER BY name LIMIT 20`)
    ])
    res.json({
      locations: locs.rows.map(r => r.location),
      courses: courses.rows.map(r => r.name)
    })
  } catch (e: any) {
    res.status(500).json({ error: e.message })
  }
})

export default router