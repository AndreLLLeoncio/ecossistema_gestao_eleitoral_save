const jwt = require('jsonwebtoken')

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization

  if (!authHeader) {
    return res.status(401).json({ message: 'Token não fornecido' })
  }

  const [, token] = authHeader.split(' ')

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = {
      id: decoded.sub,
      perfil: decoded.perfil
    }
    next()
  } catch {
    return res.status(401).json({ message: 'Token inválido ou expirado' })
  }
}

module.exports = authMiddleware
