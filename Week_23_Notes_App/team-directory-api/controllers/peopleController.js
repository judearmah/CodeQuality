import mongoose from 'mongoose'
import Person from '../models/Person.js'

const PAGE_LIMIT = 5
const MONGO_DUPLICATE_KEY_CODE = 11000
const DEPARTMENT_POPULATE = ['department', 'name']

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function handlePersonMutationError(err, res, next) {
  if (err.code === MONGO_DUPLICATE_KEY_CODE) {
    return res
      .status(409)
      .json({ error: 'A person with this email already exists.' })
  }
  return next(err)
}

export async function getAllPeople(req, res, next) {
  try {
    const { available, role, search, page: rawPage } = req.query
    const filter = {}

    if (available === 'true') {
      filter.available = true
    } else if (available === 'false') {
      filter.available = false
    }

    if (typeof role === 'string' && role.trim() !== '') {
      filter.role = new RegExp(`^${escapeRegex(role.trim())}$`, 'i')
    }

    if (typeof search === 'string' && search.trim() !== '') {
      filter.name = new RegExp(escapeRegex(search.trim()), 'i')
    }

    const page = Math.max(1, Number.parseInt(rawPage, 10) || 1)
    const skip = (page - 1) * PAGE_LIMIT

    const [people, total] = await Promise.all([
      Person.find(filter)
        .populate('department', 'name')
        .sort({ name: 1 })
        .skip(skip)
        .limit(PAGE_LIMIT),
      Person.countDocuments(filter),
    ])

    res.json({
      people,
      page,
      pages: Math.ceil(total / PAGE_LIMIT),
      total,
    })
  } catch (err) {
    next(err)
  }
}

export async function getPersonById(req, res, next) {
  try {
    await req.person.populate('department', 'name')
    res.json(req.person)
  } catch (err) {
    next(err)
  }
}

export async function createPerson(req, res, next) {
  try {
    const { name, role, email, available = true, department } = req.body ?? {}

    const personData = {
      name: name.trim(),
      role: role.trim(),
      available: Boolean(available),
    }

    if (typeof email === 'string' && email.trim() !== '') {
      personData.email = email.trim().toLowerCase()
    }

    if (
      department !== undefined &&
      department !== null &&
      String(department).trim() !== ''
    ) {
      const deptId = String(department).trim()
      if (!mongoose.isValidObjectId(deptId)) {
        return res.status(400).json({ error: 'Invalid department id.' })
      }
      personData.department = deptId
    }

    const newPerson = await Person.create(personData)
    await newPerson.populate(...DEPARTMENT_POPULATE)
    res.status(201).json(newPerson)
  } catch (err) {
    handlePersonMutationError(err, res, next)
  }
}

function validateNonEmptyField(value, label) {
  if (typeof value !== 'string' || value.trim() === '') {
    return `${label} cannot be empty.`
  }
  return null
}

function applyPersonUpdates(person, updates) {
  const { name, role, email, available, department } = updates
  const stringFields = [
    ['name', name, 'Name', (v) => v.trim()],
    ['role', role, 'Role', (v) => v.trim()],
    ['email', email, 'Email', (v) => v.trim().toLowerCase()],
  ]

  for (const [key, value, label, transform] of stringFields) {
    if (value !== undefined) {
      const error = validateNonEmptyField(value, label)
      if (error) return error
      person[key] = transform(value)
    }
  }

  if (available !== undefined) {
    person.available = Boolean(available)
  }

  if (department !== undefined) {
    if (department === null || String(department).trim() === '') {
      person.department = undefined
    } else {
      const deptId = String(department).trim()
      if (!mongoose.isValidObjectId(deptId)) {
        return 'Invalid department id.'
      }
      person.department = deptId
    }
  }

  return null
}

export async function updatePerson(req, res, next) {
  try {
    const person = req.person
    const validationError = applyPersonUpdates(person, req.body ?? {})
    if (validationError) {
      return res.status(400).json({ error: validationError })
    }

    await person.save()
    await person.populate(...DEPARTMENT_POPULATE)
    res.json(person)
  } catch (err) {
    handlePersonMutationError(err, res, next)
  }
}

export async function deletePerson(req, res, next) {
  try {
    await req.person.deleteOne()
    res.status(204).send()
  } catch (err) {
    next(err)
  }
}
