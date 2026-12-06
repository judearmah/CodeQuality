import mongoose from 'mongoose'
import Department from '../models/Department.js'
import Person from '../models/Person.js'

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export async function getAllDepartments(req, res, next) {
  try {
    const departments = await Department.find().sort({ name: 1 })
    res.json(departments)
  } catch (err) {
    next(err)
  }
}

export async function getDepartmentPeople(req, res, next) {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ error: 'Department not found.' })
    }

    const department = await Department.findById(id)
    if (!department) {
      return res.status(404).json({ error: 'Department not found.' })
    }

    const people = await Person.find({ department: id })
      .populate('department', 'name')
      .sort({ name: 1 })

    res.json(people)
  } catch (err) {
    next(err)
  }
}

export async function createDepartment(req, res, next) {
  try {
    const { name, location } = req.body ?? {}

    if (
      typeof name !== 'string' ||
      name.trim() === '' ||
      typeof location !== 'string' ||
      location.trim() === ''
    ) {
      return res
        .status(400)
        .json({ error: 'Both name and location are required.' })
    }

    const trimmedName = name.trim()
    const existing = await Department.findOne({
      name: new RegExp(`^${escapeRegex(trimmedName)}$`, 'i'),
    })
    if (existing) {
      return res
        .status(409)
        .json({ error: 'A department with this name already exists.' })
    }

    const department = await Department.create({
      name: trimmedName,
      location: location.trim(),
    })

    res.status(201).json(department)
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ error: 'A department with this name already exists.' })
    }
    next(err)
  }
}
