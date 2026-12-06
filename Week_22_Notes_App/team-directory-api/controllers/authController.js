import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const SALT_ROUNDS = 10
const ALLOWED_ROLES = new Set(['admin', 'member'])

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : ''
}

export async function register(req, res, next) {
  try {
    const { email, password, role = 'member' } = req.body ?? {}
    const normalizedEmail = normalizeEmail(email)

    if (!normalizedEmail || !normalizedEmail.includes('@')) {
      return res.status(400).json({ error: 'A valid email is required.' })
    }
    if (typeof password !== 'string' || password.length < 6) {
      return res
        .status(400)
        .json({ error: 'Password must be at least 6 characters.' })
    }

    const normalizedRole =
      typeof role === 'string' ? role.trim().toLowerCase() : ''
    if (!ALLOWED_ROLES.has(normalizedRole)) {
      return res
        .status(400)
        .json({ error: "Role must be either 'admin' or 'member'." })
    }

    const existing = await User.findOne({ email: normalizedEmail })
    if (existing) {
      return res
        .status(409)
        .json({ error: 'An account with this email already exists.' })
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)
    const user = await User.create({
      email: normalizedEmail,
      role: normalizedRole,
      passwordHash,
    })

    res.status(201).json({ id: user._id, email: user.email, role: user.role })
  } catch (err) {
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ error: 'An account with this email already exists.' })
    }
    next(err)
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {}
    const normalizedEmail = normalizeEmail(email)

    if (!normalizedEmail || typeof password !== 'string' || !password) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    const user = await User.findOne({ email: normalizedEmail })
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash)
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    )

    res.json({ token })
  } catch (err) {
    next(err)
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select('_id email role')
    if (!user) {
      return res.status(401).json({ error: 'User no longer exists.' })
    }
    res.json({ id: user._id, email: user.email, role: user.role })
  } catch (err) {
    next(err)
  }
}
