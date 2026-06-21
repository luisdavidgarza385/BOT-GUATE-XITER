const winston = require('winston');
const path = require('path');
const fs = require('fs');

// Crear carpeta de logs si no existe
const logsDir = path.join(process.cwd(), 'logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

const { combine, timestamp, printf, colorize, errors } = winston.format;

// Formato personalizado para consola
const consoleFormat = printf(({ level, message, timestamp, stack }) => {
  const msg = stack || message;
  return `[${timestamp}] ${level}: ${msg}`;
});

// Formato para archivos
const fileFormat = printf(({ level, message, timestamp, stack }) => {
  const msg = stack || message;
  return `[${timestamp}] [${level.toUpperCase()}] ${msg}`;
});

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(
    errors({ stack: true }),
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' })
  ),
  transports: [
    // Consola con colores
    new winston.transports.Console({
      format: combine(
        colorize({ all: true }),
        timestamp({ format: 'HH:mm:ss' }),
        consoleFormat
      ),
    }),
    // Archivo de errores
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      format: combine(timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), fileFormat),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
    // Archivo general
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      format: combine(timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), fileFormat),
      maxsize: 5242880,
      maxFiles: 5,
    }),
  ],
});

module.exports = logger;
