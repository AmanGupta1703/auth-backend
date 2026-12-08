import { model, Schema } from 'mongoose'

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      select: false, // applies when reading from MongoDB
    },
    fullName: {
      type: String,
    },
  },
  { timestamps: true },
)

const User = model('User', userSchema)

export { User }
