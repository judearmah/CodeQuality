import { Router } from 'express'
import {
  getAllDepartments,
  getDepartmentPeople,
  createDepartment,
} from '../controllers/departmentsController.js'
import { requireAuth } from '../middleware/requireAuth.js'
import { requireAdmin } from '../middleware/requireAdmin.js'

const router = Router()

router.get('/', requireAuth, getAllDepartments)
router.post('/', requireAuth, requireAdmin, createDepartment)
router.get('/:id/people', requireAuth, getDepartmentPeople)

export default router
