import mongoose from 'mongoose'

import { env } from '../config/env.js'

async function connectDatabase() {
  try {
    await mongoose.connect(env.MONGODB_URI)
    console.info('[DATABASE] Connected successfully')
  } catch (error) {
    console.error('[DATABASE] Connection failed:', error)
    throw error
  }
}

export { connectDatabase }
