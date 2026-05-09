import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { Pool } from 'pg'

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
})

// Test DB connection
pool.query('SELECT NOW()').then(() => console.log('✅ DB Connected')).catch(e => console.error('❌ DB Error:', e.message))

// Routes
import collegesRouter from './routes/colleges'
import predictRouter from './routes/predict'
import filtersRouter from './routes/filters'

app.use('/api/colleges', collegesRouter)
app.use('/api/predict', predictRouter)
app.use('/api/filters', filtersRouter)
app.use('/api/compare', async (req, res) => {
  const ids = (req.query.ids as string || '').split(',').filter(Boolean).map(Number).filter(n => !isNaN(n))
  if (ids.length < 2) return res.status(400).json({ error: 'Need at least 2 IDs' })
  try {
    const result = await pool.query(
      `SELECT c.*, array_agg(DISTINCT co.name) as courses 
       FROM colleges c 
       LEFT JOIN courses co ON co.college_id = c.id
       WHERE c.id = ANY($1) 
       GROUP BY c.id
       ORDER BY array_position($1::int[], c.id)`,
      [ids]
    )
    res.json({ colleges: result.rows })
  } catch (e: any) {
    res.status(500).json({ error: e.message })
  }
})

app.get('/health', (_, res) => res.json({ status: 'ok' }))

const PORT = process.env.PORT || 4000
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`))