export function validatePerson(req, res, next) {
  const { name, role } = req.body ?? {}

  if (
    typeof name !== 'string' ||
    name.trim() === '' ||
    typeof role !== 'string' ||
    role.trim() === ''
  ) {
    return res.status(400).json({ error: 'Both name and role are required.' })
  }

  next()
}
