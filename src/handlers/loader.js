const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger');

// ================================================
//  CARGADOR DE COMANDOS
// ================================================
async function loadCommands(client) {
  const commandsPath = path.join(__dirname, '..', 'commands');
  const categories = fs.readdirSync(commandsPath);

  let loaded = 0;
  let failed = 0;

  for (const category of categories) {
    const categoryPath = path.join(commandsPath, category);
    if (!fs.statSync(categoryPath).isDirectory()) continue;

    const commandFiles = fs.readdirSync(categoryPath).filter(f => f.endsWith('.js'));

    for (const file of commandFiles) {
      try {
        const command = require(path.join(categoryPath, file));

        if (!command.data || !command.execute) {
          logger.warn(`⚠️  Comando inválido: ${file} (falta data o execute)`);
          failed++;
          continue;
        }

        client.commands.set(command.data.name, command);
        loaded++;
      } catch (error) {
        logger.error(`❌ Error al cargar comando ${file}:`, error);
        failed++;
      }
    }
  }

  logger.info(`✅ Comandos cargados: ${loaded} | Fallidos: ${failed}`);
}

// ================================================
//  CARGADOR DE EVENTOS
// ================================================
async function loadEvents(client) {
  const eventsPath = path.join(__dirname, '..', 'events');
  const eventFiles = fs.readdirSync(eventsPath).filter(f => f.endsWith('.js'));

  let loaded = 0;

  for (const file of eventFiles) {
    try {
      const event = require(path.join(eventsPath, file));

      if (event.once) {
        client.once(event.name, (...args) => event.execute(...args, client));
      } else {
        client.on(event.name, (...args) => event.execute(...args, client));
      }

      loaded++;
    } catch (error) {
      logger.error(`❌ Error al cargar evento ${file}:`, error);
    }
  }

  logger.info(`✅ Eventos cargados: ${loaded}`);
}

module.exports = { loadCommands, loadEvents };
