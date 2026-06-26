import dotenv from 'dotenv';
dotenv.config();

const requiredEnvVars = ['JWT_SECRET', 'DB_NAME', 'DB_USER', 'DB_PASSWORD', 'DB_HOST', 'DB_PORT'];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Variável de ambiente obrigatória não encontrada: ${envVar}`);
  }
}

export const env = {
  jwtSecret: process.env.JWT_SECRET as string,
  jwtExpiresIn: 60 * 60 * 24 * 7, 
  port: process.env.PORT || '3001',
  nodeEnv: process.env.NODE_ENV || 'development',
};