const { PermissionFlagsBits } = require('discord.js');
const { errorEmbed } = require('./embeds');

/**
 * Verifica si el usuario tiene los permisos necesarios
 */
function checkPermissions(interaction, permissions) {
  if (!Array.isArray(permissions)) permissions = [permissions];

  const missing = permissions.filter(p => !interaction.member.permissions.has(p));

  if (missing.length > 0) {
    const permNames = missing.map(p =>
      Object.keys(PermissionFlagsBits).find(key => PermissionFlagsBits[key] === p) || p
    );

    interaction.reply({
      embeds: [errorEmbed('Sin Permisos', `No tienes los permisos necesarios:\n${permNames.map(p => `\`${p}\``).join(', ')}`)],
      ephemeral: true,
    });
    return false;
  }

  return true;
}

/**
 * Verifica si el bot tiene los permisos necesarios
 */
function checkBotPermissions(interaction, permissions) {
  if (!Array.isArray(permissions)) permissions = [permissions];

  const botMember = interaction.guild.members.me;
  const missing = permissions.filter(p => !botMember.permissions.has(p));

  if (missing.length > 0) {
    const permNames = missing.map(p =>
      Object.keys(PermissionFlagsBits).find(key => PermissionFlagsBits[key] === p) || p
    );

    interaction.reply({
      embeds: [errorEmbed('Bot Sin Permisos', `El bot necesita los siguientes permisos:\n${permNames.map(p => `\`${p}\``).join(', ')}`)],
      ephemeral: true,
    });
    return false;
  }

  return true;
}

/**
 * Verifica si el miembro objetivo es manipulable (jerarquía de roles)
 */
function checkHierarchy(interaction, targetMember) {
  const botMember = interaction.guild.members.me;

  if (targetMember.id === interaction.guild.ownerId) {
    interaction.reply({
      embeds: [errorEmbed('Sin Permisos', 'No puedes realizar esta acción sobre el dueño del servidor.')],
      ephemeral: true,
    });
    return false;
  }

  if (targetMember.roles.highest.position >= interaction.member.roles.highest.position) {
    interaction.reply({
      embeds: [errorEmbed('Sin Permisos', 'No puedes realizar esta acción sobre alguien con un rol igual o superior al tuyo.')],
      ephemeral: true,
    });
    return false;
  }

  if (targetMember.roles.highest.position >= botMember.roles.highest.position) {
    interaction.reply({
      embeds: [errorEmbed('Sin Permisos', 'El bot no puede realizar esta acción sobre este usuario (rol superior al mío).')],
      ephemeral: true,
    });
    return false;
  }

  return true;
}

module.exports = { checkPermissions, checkBotPermissions, checkHierarchy };
