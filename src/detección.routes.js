import { Router } from 'express'
import { analyzeText, getHistory } from './detección.controller.js'
// import { validateJwt } from '../../middlewares/validate-jwt.js' // Si lo usas

const api = Router()

// Rutas privadas o públicas según prefieras
api.post('/analyze', analyzeText)
api.get('/history', getHistory)

export default api