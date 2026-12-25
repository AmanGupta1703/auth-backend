import { Schema, model } from 'mongoose'

const refreshTokenSchema = new Schema(
  {
    sessionId: {
      type: Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
    },
    refreshTokenHash: {
      type: String,
      required: true,
      unique: true,
      select: false,
    },
    usedAt: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    purgeAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true },
)

refreshTokenSchema.index({ purgeAt: 1 }, { expireAfterSeconds: 0 })

const RefreshToken = model('RefreshToken', refreshTokenSchema)

export { RefreshToken }
