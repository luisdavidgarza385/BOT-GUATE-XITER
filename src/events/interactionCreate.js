const { Collection, InteractionType } = require('discord.js');
const { errorEmbed } = require('../utils/embeds');
const logger = require('../utils/logger');
const ms = require('ms');

module.exports = {
  name: 'interactionCreate',

  async execute(interaction, client) {
    // ---- SLASH COMMANDS ----
    if (interaction.isChatInputCommand()) {
      await handleSlashCommand(interaction, client);
    }

    // ---- AUTOCOMPLETE ----
    if (interaction.isAutocomplete()) {
      const command = client.commands.get(interaction.commandName);
      if (command?.autocomplete) {
        try {
          await command.autocomplete(interaction, client);
        } catch (error) {
          logger.error(`Error en autocomplete ${interaction.commandName}:`, error);
        }
      }
    }

    // ---- BUTTONS ----
    if (interaction.isButton()) {
      await handleButton(interaction, client);
    }

    // ---- SELECT MENUS ----
    if (interaction.isStringSelectMenu()) {
      await handleSelectMenu(interaction, client);
    }
  },
};

// ================================================
//  MANEJO DE SLASH COMMANDS
// ================================================
async function handleSlashCommand(interaction, client) {
  const command = client.commands.get(interaction.commandName);

  if (!command) {
    return interaction.reply({
      embeds: [errorEmbed('Comando no encontrado', 'Este comando no existe o fue eliminado.')],
      ephemeral: true,
    });
  }

  // --- COOLDOWN ---
  const { cooldowns } = client;
  if (!cooldowns.has(command.data.name)) {
    cooldowns.set(command.data.name, new Collection());
  }

  const now = Date.now();
  const timestamps = cooldowns.get(command.data.name);
  const cooldownAmount = (command.cooldown || 3) * 1000;

  if (timestamps.has(interaction.user.id)) {
    const expiration = timestamps.get(interaction.user.id) + cooldownAmount;

    if (now < expiration) {
      const remaining = ms(expiration - now);
      return interaction.reply({
        embeds: [errorEmbed('Cooldown Activo', `Espera **${remaining}** antes de usar \`/${command.data.name}\` de nuevo.`)],
        ephemeral: true,
      });
    }
  }

  timestamps.set(interaction.user.id, now);
  setTimeout(() => timestamps.delete(interaction.user.id), cooldownAmount);

  // --- EJECUTAR COMANDO ---
  try {
    await command.execute(interaction, client);
  } catch (error) {
    logger.error(`Error ejecutando /${interaction.commandName}:`, error);

    const errEmbed = errorEmbed(
      'Error Inesperado',
      'Ocurrió un error al ejecutar este comando. El equipo ha sido notificado.'
    );

    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ embeds: [errEmbed], ephemeral: true });
    } else {
      await interaction.reply({ embeds: [errEmbed], ephemeral: true });
    }
  }
}

// ================================================
//  MANEJO DE BOTONES
// ================================================
async function handleButton(interaction, client) {
  // Buscar un handler de botón en los comandos
  for (const command of client.commands.values()) {
    if (command.buttons && command.buttons[interaction.customId]) {
      try {
        await command.buttons[interaction.customId](interaction, client);
        return;
      } catch (error) {
        logger.error(`Error en botón ${interaction.customId}:`, error);
      }
    }
  }
}

// ================================================
//  MANEJO DE SELECT MENUS
// ================================================
async function handleSelectMenu(interaction, client) {
  for (const command of client.commands.values()) {
    if (command.selectMenus && command.selectMenus[interaction.customId]) {
      try {
        await command.selectMenus[interaction.customId](interaction, client);
        return;
      } catch (error) {
        logger.error(`Error en selectMenu ${interaction.customId}:`, error);
      }
    }
  }
}
