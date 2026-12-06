export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res
      .status(403)
      .json({ error: 'Forbidden: admin access is required for this action.' })
  }
  next()
}
