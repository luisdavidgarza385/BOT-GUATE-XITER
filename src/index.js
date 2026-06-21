require('dotenv').config();
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const { loadCommands, loadEvents } = require('./handlers/loader');
const logger = require('./utils/logger');
const database = require('./utils/database');

// ================================================
//  CLIENTE PRINCIPAL DEL BOT
// ================================================
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageReactions,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.GuildBans,
    GatewayIntentBits.GuildModeration,
  ],
  partials: [
    Partials.Channel,
    Partials.Message,
    Partials.Reaction,
    Partials.GuildMember,
    Partials.User,
  ],
});

// Colecciones para comandos y cooldowns
client.commands = new Collection();
client.cooldowns = new Collection();

// ================================================
//  INICIALIZACIÓN
// ================================================
async function init() {
  logger.info('🚀 Iniciando bot...');

  // Cargar comandos y eventos
  await loadCommands(client);
  await loadEvents(client);

  // Conectar a la base de datos (si está configurada)
  if (process.env.MONGODB_URI) {
    await database.connect();
  }

  // Iniciar sesión en Discord
  await client.login(process.env.DISCORD_TOKEN);
}

init().catch((error) => {
  logger.error('Error fatal al iniciar el bot:', error);
  process.exit(1);
});

// Manejo de errores no capturados
process.on('unhandledRejection', (error) => {
  logger.error('Unhandled Promise Rejection:', error);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});
