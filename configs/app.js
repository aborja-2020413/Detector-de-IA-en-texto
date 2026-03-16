'use strict'
import express from 'express'
import morgan from 'morgan'
import helmet from 'helmet'
import cors from 'cors'
import http from 'http'
import { Server as SocketServer } from 'socket.io'
import path from 'path'
import { fileURLToPath } from 'url'

import detecciónModel from '../src/detección.routes.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const configs = (app) => {
  app.use(express.json())
  app.use(express.urlencoded({ extended: false }))
  app.use(cors())
  app.use(helmet())
  app.use(morgan('dev'))
  app.use('/uploads', express.static(path.join(__dirname, 'uploads')))
}

const routes = (app) => {

  app.use('/v1/chat', detecciónModel)

}


export const initServer = async () => {
  const app = express()
  const server = http.createServer(app)
  const io = new SocketServer(server, {
    cors: {
      origin: 'http://localhost:1945',
      methods: ['GET', 'POST']
    }
  })  

    try {
    configs(app)
    routes(app)

    const port = process.env.PORT || 1933
    server.listen(port, () => {
      console.log(`✅ Server running on http://localhost:${port}`)
    })
  } catch (err) {
    console.error('❌ Server init failed', err)
  }
}