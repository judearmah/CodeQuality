import mongoose from 'mongoose'
import Person from '../models/Person.js'

export async function findPerson(req, res, next) {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ error: 'Person not found' })
    }

    const person = await Person.findById(id)
    if (!person) {
      return res.status(404).json({ error: 'Person not found' })
    }

    req.person = person
    next()
  } catch (err) {
    next(err)
  }
}
