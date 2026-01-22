const authService = require('./auth.service')

async function login(req, res) {
  try {
    const { email, senha } = req.body

    if (!email || !senha) {
      return res.status(400).json({ message: 'Email e senha são obrigatórios' })
    }

    const resultado = await authService.login(email, senha)
    return res.json(resultado)

  } catch (error) {
    return res.status(401).json({ message: error.message })
  }
}

async function signup(req, res) {
  try {
    const { nome, email, senha, perfilId } = req.body

    // Validações
    if (!nome || !email || !senha) {
      return res.status(400).json({ message: 'Nome, email e senha são obrigatórios' })
    }

    if (senha.length < 6) {
      return res.status(400).json({ message: 'Senha deve ter no mínimo 6 caracteres' })
    }

    const resultado = await authService.signup(nome, email, senha, perfilId)
    return res.status(201).json(resultado)

  } catch (error) {
    return res.status(400).json({ message: error.message })
  }
}

module.exports = { login, signup }
