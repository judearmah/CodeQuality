import mongoose from 'mongoose'

export async function connectDB() {
  const uri = process.env.MONGO_URI
  if (!uri) {
    console.error(
      'Startup failed: MONGO_URI is not set in environment variables. Stopping server.'
    )
    process.exit(1)
  }

  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 })
    console.log(`MongoDB connected: ${conn.connection.host}`)
  } catch (err) {
    console.error(
      `Startup failed: Could not connect to MongoDB (${err.message}). Stopping server.`
    )
    process.exit(1)
  }
}
