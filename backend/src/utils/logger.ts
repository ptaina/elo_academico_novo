import winston from 'winston';

const transports: winston.transport[] = [
  new winston.transports.Console(),
];

// Transportes de arquivo só em ambiente de desenvolvimento e produção
// Em testes, streams de arquivo impedem o Jest de encerrar naturalmente
if (process.env.NODE_ENV !== 'test') {
  transports.push(
    new winston.transports.File({ filename: 'logs/app.log' }),
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
  );
}

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'DD/MM/YYYY HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message }) => {
      return `[${timestamp}] ${level.toUpperCase()}: ${message}`;
    })
  ),
  transports,
});

export default logger;