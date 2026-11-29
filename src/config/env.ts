import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3001),
  /** Audiencia esperada en los tokens emitidos por mse-banca-movil. */
  AUDIENCE: z.string().default('mse-recaudos'),
  /** Emisor de confianza (iss) y su JWKS. */
  TRUSTED_ISSUER: z.string().url().default('https://api.banco.example/mse-banca-movil'),
  TRUSTED_JWKS_URL: z.string().url().default('http://localhost:3000/.well-known/jwks.json'),
  SESSION_TTL_SECONDS: z.coerce.number().int().min(60).max(1800).default(600),
  /**
   * Orígenes del micro frontend autorizados (anti-CSRF). Obligatorio en producción.
   * En desarrollo: localhost y el emulador Android (10.0.2.2) para la demo local.
   */
  ALLOWED_ORIGINS: z.string().optional(),
  /** Secreto compartido BFF ↔ servidor Next (canje de handoff servidor a servidor). */
  INTERNAL_CLIENT_SECRET: z.string().min(32).optional(),
});

/** Orígenes por defecto SOLO en desarrollo: navegador local y emulador Android (demo local). */
const DEV_ALLOWED_ORIGINS = 'http://localhost:3002,http://10.0.2.2:3002';

export type Env = Omit<z.infer<typeof EnvSchema>, 'ALLOWED_ORIGINS'> & { ALLOWED_ORIGINS: string };

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = EnvSchema.safeParse(source);
  if (!parsed.success) {
    throw new Error(`Configuración inválida: ${parsed.error.issues.map((i) => i.path.join('.')).join(', ')}`);
  }
  if (parsed.data.NODE_ENV === 'production' && !parsed.data.INTERNAL_CLIENT_SECRET) {
    throw new Error('Configuración inválida: INTERNAL_CLIENT_SECRET');
  }
  if (parsed.data.NODE_ENV === 'production' && !parsed.data.ALLOWED_ORIGINS) {
    throw new Error('Configuración inválida: ALLOWED_ORIGINS');
  }
  return { ...parsed.data, ALLOWED_ORIGINS: parsed.data.ALLOWED_ORIGINS || DEV_ALLOWED_ORIGINS };
}

export const ENV = Symbol('ENV');
