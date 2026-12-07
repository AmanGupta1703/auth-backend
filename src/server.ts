import { createServer } from 'node:http'

import { app } from './app.js'
import { env } from './config/env.js'
import { connectDatabase } from './database/connect.js'

async function startServer() {
  try {
    await connectDatabase()
    const server = createServer(app)
    server.listen(env.PORT, () => {
      console.info(`[SERVER] Listening on port ${env.PORT}`)
    })
  } catch (error) {
    console.error('[SERVER] Startup failed:', error)
    process.exit(1)
  }
}

export { startServer }
