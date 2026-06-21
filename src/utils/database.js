const mongoose = require('mongoose');
const logger = require('./logger');

const database = {
  async connect() {
    try {
      mongoose.set('strictQuery', false);

      await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
      });

      logger.info('✅ Conectado a MongoDB');

      mongoose.connection.on('disconnected', () => {
        logger.warn('⚠️  MongoDB desconectado. Intentando reconectar...');
      });

      mongoose.connection.on('reconnected', () => {
        logger.info('✅ MongoDB reconectado');
      });

    } catch (error) {
      logger.error('❌ Error al conectar a MongoDB:', error.message);
      logger.warn('⚠️  El bot continuará sin base de datos (funcionalidad limitada)');
    }
  },

  isConnected() {
    return mongoose.connection.readyState === 1;
  },
};

module.exports = database;
