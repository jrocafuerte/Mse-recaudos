import { loadEnv } from './env.js';

describe('loadEnv', () => {
  it('en desarrollo permite localhost y el emulador Android por defecto', () => {
    const env = loadEnv({ NODE_ENV: 'development' });
    expect(env.ALLOWED_ORIGINS.split(',')).toEqual(['http://localhost:3002', 'http://10.0.2.2:3002']);
    // Valor vacío (p. ej. copiado de .env.example) = valores por defecto de desarrollo
    expect(loadEnv({ NODE_ENV: 'development', ALLOWED_ORIGINS: '' }).ALLOWED_ORIGINS).toContain('10.0.2.2');
  });

  it('en producción exige ALLOWED_ORIGINS explícito', () => {
    expect(() => loadEnv({ NODE_ENV: 'production', INTERNAL_CLIENT_SECRET: 'x'.repeat(32) })).toThrow(
      'ALLOWED_ORIGINS',
    );
    const env = loadEnv({
      NODE_ENV: 'production',
      INTERNAL_CLIENT_SECRET: 'x'.repeat(32),
      ALLOWED_ORIGINS: 'https://recaudos.banco.example',
    });
    expect(env.ALLOWED_ORIGINS).toBe('https://recaudos.banco.example');
  });
});
