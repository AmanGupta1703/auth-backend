import 'dotenv/config'
import { z } from 'zod'

const nodeEnvSchema = z.enum(['development', 'production', 'test'])
const portSchema = z.coerce.number().min(1).max(65535).int()
const mongoUriSchema = z
  .string()
  .min(1)
  .refine(
    (value) =>
      value.startsWith('mongodb://') || value.startsWith('mongodb+srv://'),
    {
      message: 'MONGODB_URI must use mongodb:// or mongodb+srv://',
    },
  )
const corsOriginSchema = z
  .string()
  .url()
  .refine((value) => /^https?:\/\//i.test(value), {
    message: 'CORS_ORIGIN must use http:// or https://',
  })

const envSchema = z.object({
  NODE_ENV: nodeEnvSchema,
  PORT: portSchema,
  MONGODB_URI: mongoUriSchema,
  CORS_ORIGIN: corsOriginSchema,
})
export type Env = z.infer<typeof envSchema>

const result = envSchema.safeParse(process.env)

if (!result.success) {
  console.error('Invalid environment configuration:')
  console.error(result.error.issues)
  process.exit(1)
}

const env: Env = result.data

export { env }
