import mongoose from 'mongoose'
import Person from '../models/Person.js'

const PAGE_LIMIT = 5

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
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
    await newPerson.populate('department', 'name')
    res.status(201).json(newPerson)
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ error: 'A person with this email already exists.' })
    }
    next(err)
  }
}

export async function updatePerson(req, res, next) {
  try {
    const person = req.person
    const { name, role, email, available, department } = req.body ?? {}

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim() === '') {
        return res.status(400).json({ error: 'Name cannot be empty.' })
      }
      person.name = name.trim()
    }

    if (role !== undefined) {
      if (typeof role !== 'string' || role.trim() === '') {
        return res.status(400).json({ error: 'Role cannot be empty.' })
      }
      person.role = role.trim()
    }

    if (email !== undefined) {
      if (typeof email !== 'string' || email.trim() === '') {
        return res.status(400).json({ error: 'Email cannot be empty.' })
      }
      person.email = email.trim().toLowerCase()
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
          return res.status(400).json({ error: 'Invalid department id.' })
        }
        person.department = deptId
      }
    }

    await person.save()
    await person.populate('department', 'name')
    res.json(person)
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ error: 'A person with this email already exists.' })
    }
    next(err)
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
