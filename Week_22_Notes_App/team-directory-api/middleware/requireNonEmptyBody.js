export function requireNonEmptyBody(req, res, next) {
  if (req.method === 'POST' || req.method === 'PATCH') {
    if (
      !req.body ||
      typeof req.body !== 'object' ||
      Object.keys(req.body).length === 0
    ) {
      return res
        .status(400)
        .json({
          error: 'Request body cannot be empty for POST or PATCH requests.',
        })
    }
  }
  next()
}
