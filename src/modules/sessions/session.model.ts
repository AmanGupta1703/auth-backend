import { Schema, model } from 'mongoose'

const sessionSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
    purgeAt: {
      type: Date,
      required: true,
    },
    device: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
)

sessionSchema.index({ purgeAt: 1 }, { expireAfterSeconds: 0 })

const Session = model('Session', sessionSchema)

export { Session }
