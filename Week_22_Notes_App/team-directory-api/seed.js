import 'dotenv/config'
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import { connectDB } from './config/db.js'
import Department from './models/Department.js'
import Person from './models/Person.js'
import User from './models/User.js'

const DEFAULT_DEPARTMENTS = [
  { name: 'Engineering', location: 'Building A - Floor 3' },
  { name: 'Design', location: 'Building B - Floor 2' },
  { name: 'Marketing', location: 'Building C - Floor 1' },
]

async function seed() {
  await connectDB()

  const seededDepartments = []
  for (const dept of DEFAULT_DEPARTMENTS) {
    const doc = await Department.findOneAndUpdate(
      { name: dept.name },
      { $setOnInsert: dept },
      { upsert: true, new: true }
    )
    seededDepartments.push(doc)
  }

  const byName = Object.fromEntries(
    seededDepartments.map((d) => [d.name, d._id])
  )

  const existingPeopleCount = await Person.countDocuments()
  if (existingPeopleCount === 0) {
    await Person.insertMany([
      {
        name: 'Ada Lovelace',
        role: 'Principal Engineer',
        email: 'ada@team.local',
        available: true,
        department: byName.Engineering,
      },
      {
        name: 'Grace Hopper',
        role: 'Systems Architect',
        email: 'grace@team.local',
        available: true,
        department: byName.Engineering,
      },
      {
        name: 'Dieter Rams',
        role: 'Lead Product Designer',
        email: 'dieter@team.local',
        available: true,
        department: byName.Design,
      },
      {
        name: 'Don Norman',
        role: 'UX Researcher',
        email: 'don@team.local',
        available: false,
        department: byName.Design,
      },
      {
        name: 'Seth Godin',
        role: 'Brand Strategist',
        email: 'seth@team.local',
        available: true,
        department: byName.Marketing,
      },
      {
        name: 'Ann Handley',
        role: 'Content Director',
        email: 'ann@team.local',
        available: true,
        department: byName.Marketing,
      },
    ])
    console.log('Seeded 6 sample people linked to departments.')
  }

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@team.local')
    .trim()
    .toLowerCase()
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'
  const passwordHash = await bcrypt.hash(adminPassword, 10)
  const adminUser = await User.findOneAndUpdate(
    { email: adminEmail },
    { $setOnInsert: { email: adminEmail, role: 'admin', passwordHash } },
    { upsert: true, new: true }
  )

  console.log(
    'Seeded departments:',
    seededDepartments.map((d) => `${d.name} (${d.location})`).join(', ')
  )
  console.log(`Seeded admin user: ${adminUser.email} (${adminUser.role})`)
  await mongoose.disconnect()
}

seed().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
