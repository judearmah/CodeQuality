import { Router } from 'express'
import {
  getAllPeople,
  getPersonById,
  createPerson,
  updatePerson,
  deletePerson,
} from '../controllers/peopleController.js'
import { validatePerson } from '../middleware/validatePerson.js'
import { findPerson } from '../middleware/findPerson.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { requireAdmin } from '../middleware/requireAdmin.js'

const router = Router()

router.get('/', requireAuth, getAllPeople)
router.get('/:id', requireAuth, findPerson, getPersonById)
router.post('/', requireAuth, requireAdmin, validatePerson, createPerson)
router.patch('/:id', requireAuth, requireAdmin, findPerson, updatePerson)
router.delete('/:id', requireAuth, requireAdmin, findPerson, deletePerson)

export default router
