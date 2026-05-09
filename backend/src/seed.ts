import { Pool } from 'pg'
import dotenv from 'dotenv'
dotenv.config()

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false })

const colleges = [
  { name: 'IIT Bombay', location: 'Mumbai', fees_min: 100000, fees_max: 200000, rating: 4.9, category: 'IIT', placement_percent: 98, avg_package: '₹21 LPA', highest_package: '₹1.2 Cr', established_year: 1958, description: 'One of India\'s premier engineering institutes, IIT Bombay is globally recognized for cutting-edge research and world-class faculty.' },
  { name: 'IIT Delhi', location: 'Delhi', fees_min: 100000, fees_max: 200000, rating: 4.8, category: 'IIT', placement_percent: 97, avg_package: '₹20 LPA', highest_package: '₹1.1 Cr', established_year: 1961, description: 'Located in the heart of the capital, IIT Delhi excels in research and consistently ranks among the top institutions globally.' },
  { name: 'IIT Madras', location: 'Chennai', fees_min: 100000, fees_max: 200000, rating: 4.8, category: 'IIT', placement_percent: 96, avg_package: '₹18 LPA', highest_package: '₹1.0 Cr', established_year: 1959 },
  { name: 'IIT Kanpur', location: 'Kanpur', fees_min: 100000, fees_max: 200000, rating: 4.7, category: 'IIT', placement_percent: 95, avg_package: '₹17 LPA', highest_package: '₹95 LPA', established_year: 1959 },
  { name: 'IIT Kharagpur', location: 'Kharagpur', fees_min: 80000, fees_max: 180000, rating: 4.7, category: 'IIT', placement_percent: 94, avg_package: '₹16 LPA', highest_package: '₹80 LPA', established_year: 1951 },
  { name: 'BITS Pilani', location: 'Pilani', fees_min: 400000, fees_max: 600000, rating: 4.6, category: 'Deemed', placement_percent: 92, avg_package: '₹14 LPA', highest_package: '₹60 LPA', established_year: 1964 },
  { name: 'NIT Trichy', location: 'Trichy', fees_min: 80000, fees_max: 150000, rating: 4.5, category: 'NIT', placement_percent: 90, avg_package: '₹12 LPA', highest_package: '₹45 LPA', established_year: 1964 },
  { name: 'NIT Warangal', location: 'Warangal', fees_min: 80000, fees_max: 150000, rating: 4.4, category: 'NIT', placement_percent: 88, avg_package: '₹11 LPA', highest_package: '₹40 LPA', established_year: 1959 },
  { name: 'VIT Vellore', location: 'Vellore', fees_min: 180000, fees_max: 250000, rating: 4.2, category: 'Private', placement_percent: 85, avg_package: '₹8 LPA', highest_package: '₹25 LPA', established_year: 1984 },
  { name: 'SRM Institute of Science', location: 'Chennai', fees_min: 200000, fees_max: 300000, rating: 4.0, category: 'Private', placement_percent: 82, avg_package: '₹7 LPA', highest_package: '₹20 LPA', established_year: 1985 },
  { name: 'IIM Ahmedabad', location: 'Ahmedabad', fees_min: 2000000, fees_max: 2500000, rating: 4.9, category: 'IIM', placement_percent: 100, avg_package: '₹32 LPA', highest_package: '₹1.5 Cr', established_year: 1961 },
  { name: 'IIM Bangalore', location: 'Bangalore', fees_min: 1800000, fees_max: 2200000, rating: 4.9, category: 'IIM', placement_percent: 100, avg_package: '₹30 LPA', highest_package: '₹1.2 Cr', established_year: 1973 },
  { name: 'Delhi University', location: 'Delhi', fees_min: 20000, fees_max: 50000, rating: 4.3, category: 'Government', placement_percent: 75, avg_package: '₹6 LPA', highest_package: '₹18 LPA', established_year: 1922 },
  { name: 'Jadavpur University', location: 'Kolkata', fees_min: 15000, fees_max: 40000, rating: 4.3, category: 'Government', placement_percent: 80, avg_package: '₹8 LPA', highest_package: '₹22 LPA', established_year: 1955 },
  { name: 'Manipal Institute of Technology', location: 'Manipal', fees_min: 300000, fees_max: 450000, rating: 4.1, category: 'Private', placement_percent: 83, avg_package: '₹8 LPA', highest_package: '₹28 LPA', established_year: 1957 },
  { name: 'IIT Roorkee', location: 'Roorkee', fees_min: 100000, fees_max: 200000, rating: 4.7, category: 'IIT', placement_percent: 94, avg_package: '₹16 LPA', highest_package: '₹75 LPA', established_year: 1847 },
  { name: 'NIT Surathkal', location: 'Surathkal', fees_min: 80000, fees_max: 150000, rating: 4.3, category: 'NIT', placement_percent: 87, avg_package: '₹10 LPA', highest_package: '₹38 LPA', established_year: 1960 },
  { name: 'Amity University', location: 'Noida', fees_min: 200000, fees_max: 400000, rating: 3.9, category: 'Private', placement_percent: 78, avg_package: '₹6 LPA', highest_package: '₹18 LPA', established_year: 2005 },
  { name: 'Pune University', location: 'Pune', fees_min: 30000, fees_max: 80000, rating: 4.1, category: 'Government', placement_percent: 76, avg_package: '₹7 LPA', highest_package: '₹20 LPA', established_year: 1948 },
  { name: 'IIIT Hyderabad', location: 'Hyderabad', fees_min: 200000, fees_max: 300000, rating: 4.5, category: 'Deemed', placement_percent: 93, avg_package: '₹15 LPA', highest_package: '₹70 LPA', established_year: 1998 },
]

const coursesByCategory: Record<string, string[]> = {
  IIT: ['B.Tech Computer Science', 'B.Tech Electrical', 'B.Tech Mechanical', 'B.Tech Civil', 'M.Tech', 'Ph.D', 'B.S Research', 'MBA'],
  NIT: ['B.Tech Computer Science', 'B.Tech Electronics', 'B.Tech Mechanical', 'B.Tech Civil', 'M.Tech', 'MCA'],
  IIM: ['MBA', 'Executive MBA', 'Ph.D Management', 'PGP Finance'],
  Private: ['B.Tech Computer Science', 'B.Tech Electronics', 'BCA', 'MBA', 'B.Sc', 'M.Sc'],
  Government: ['B.A', 'B.Sc', 'B.Com', 'M.A', 'M.Sc', 'Ph.D', 'Law', 'Engineering'],
  Deemed: ['B.Tech Computer Science', 'B.Tech Electronics', 'M.Tech', 'MBA', 'Ph.D'],
}

const examCutoffs: Record<string, Array<{ name: string, minRank: number, maxRank: number }>> = {
  'JEE Advanced': [
    { name: 'IIT Bombay', minRank: 1, maxRank: 500 },
    { name: 'IIT Delhi', minRank: 1, maxRank: 600 },
    { name: 'IIT Madras', minRank: 1, maxRank: 800 },
    { name: 'IIT Kanpur', minRank: 1, maxRank: 900 },
    { name: 'IIT Kharagpur', minRank: 1, maxRank: 1200 },
    { name: 'IIT Roorkee', minRank: 1, maxRank: 1500 },
    { name: 'IIIT Hyderabad', minRank: 500, maxRank: 3000 },
  ],
  'JEE Main': [
    { name: 'NIT Trichy', minRank: 1, maxRank: 5000 },
    { name: 'NIT Warangal', minRank: 1, maxRank: 6000 },
    { name: 'NIT Surathkal', minRank: 1, maxRank: 8000 },
    { name: 'BITS Pilani', minRank: 100, maxRank: 10000 },
    { name: 'VIT Vellore', minRank: 1000, maxRank: 50000 },
    { name: 'Manipal Institute of Technology', minRank: 5000, maxRank: 100000 },
    { name: 'SRM Institute of Science', minRank: 10000, maxRank: 200000 },
    { name: 'Amity University', minRank: 20000, maxRank: 500000 },
  ],
  'CAT': [
    { name: 'IIM Ahmedabad', minRank: 1, maxRank: 200 },
    { name: 'IIM Bangalore', minRank: 1, maxRank: 250 },
    { name: 'Pune University', minRank: 1000, maxRank: 20000 },
    { name: 'Amity University', minRank: 5000, maxRank: 50000 },
  ],
}

async function seed() {
  console.log('🌱 Starting database seed...')
  
  await pool.query(`
    CREATE TABLE IF NOT EXISTS colleges (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      location VARCHAR(255),
      fees_min INTEGER,
      fees_max INTEGER,
      rating DECIMAL(3,1),
      category VARCHAR(100),
      placement_percent INTEGER,
      avg_package VARCHAR(50),
      highest_package VARCHAR(50),
      established_year INTEGER,
      description TEXT,
      total_students VARCHAR(50) DEFAULT '5K+',
      image_url VARCHAR(500)
    )
  `)

  await pool.query(`
    CREATE TABLE IF NOT EXISTS courses (
      id SERIAL PRIMARY KEY,
      college_id INTEGER REFERENCES colleges(id) ON DELETE CASCADE,
      name VARCHAR(255) NOT NULL
    )
  `)

  await pool.query(`
    CREATE TABLE IF NOT EXISTS exam_predictions (
      id SERIAL PRIMARY KEY,
      college_id INTEGER REFERENCES colleges(id) ON DELETE CASCADE,
      exam_name VARCHAR(100),
      cutoff_rank INTEGER
    )
  `)

  await pool.query(`
    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY,
      college_id INTEGER REFERENCES colleges(id),
      reviewer_name VARCHAR(100),
      rating DECIMAL(3,1),
      content TEXT,
      batch_year INTEGER,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `)

  // Clear existing data
  await pool.query('DELETE FROM exam_predictions')
  await pool.query('DELETE FROM courses')
  await pool.query('DELETE FROM colleges')

  console.log('📚 Seeding colleges...')
  for (const c of colleges) {
    const result = await pool.query(
      `INSERT INTO colleges (name, location, fees_min, fees_max, rating, category, placement_percent, avg_package, highest_package, established_year, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING id`,
      [c.name, c.location, c.fees_min, c.fees_max, c.rating, c.category, c.placement_percent, c.avg_package, c.highest_package, c.established_year, c.description || null]
    )
    const collegeId = result.rows[0].id
    const coursesForCategory = coursesByCategory[c.category] || coursesByCategory.Private
    for (const course of coursesForCategory) {
      await pool.query(`INSERT INTO courses (college_id, name) VALUES ($1, $2)`, [collegeId, course])
    }
  }

  console.log('🎯 Seeding exam predictions...')
  for (const [exam, cutoffs] of Object.entries(examCutoffs)) {
    for (const cutoff of cutoffs) {
      const col = await pool.query(`SELECT id FROM colleges WHERE name ILIKE $1`, [`%${cutoff.name}%`])
      if (col.rows.length > 0) {
        await pool.query(
          `INSERT INTO exam_predictions (college_id, exam_name, cutoff_rank) VALUES ($1, $2, $3)`,
          [col.rows[0].id, exam, cutoff.maxRank]
        )
      }
    }
  }

  console.log('✅ Seed complete! Inserted', colleges.length, 'colleges.')
  await pool.end()
}

seed().catch(e => { console.error('❌ Seed failed:', e); process.exit(1) })