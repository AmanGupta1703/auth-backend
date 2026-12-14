import { z } from 'zod'

const emailSchema = z.string().trim().toLowerCase().pipe(z.email())
const passwordSchema = z.string().min(8).max(128)
const fullNameSchema = z.string().trim().min(1)

const registerUserSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  fullName: fullNameSchema.optional(),
})

type RegisterUserInput = z.infer<typeof registerUserSchema>

const loginUserSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
})

type LoginUserInput = z.infer<typeof loginUserSchema>

export { registerUserSchema, loginUserSchema }
export type { RegisterUserInput, LoginUserInput }
