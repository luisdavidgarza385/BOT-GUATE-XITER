const { EmbedBuilder } = require('discord.js');

const BOT_COLOR = `#${process.env.BOT_COLOR || '5865F2'}`;

/**
 * Crea un embed de éxito
 */
function successEmbed(title, description, fields = []) {
  const embed = new EmbedBuilder()
    .setColor('#57F287')
    .setTitle(`✅ ${title}`)
    .setTimestamp();

  if (description) embed.setDescription(description);
  if (fields.length) embed.addFields(fields);

  return embed;
}

/**
 * Crea un embed de error
 */
function errorEmbed(title, description) {
  return new EmbedBuilder()
    .setColor('#ED4245')
    .setTitle(`❌ ${title}`)
    .setDescription(description || 'Ocurrió un error inesperado.')
    .setTimestamp();
}

/**
 * Crea un embed de advertencia
 */
function warnEmbed(title, description) {
  return new EmbedBuilder()
    .setColor('#FEE75C')
    .setTitle(`⚠️ ${title}`)
    .setDescription(description)
    .setTimestamp();
}

/**
 * Crea un embed informativo con el color del bot
 */
function infoEmbed(title, description, fields = []) {
  const embed = new EmbedBuilder()
    .setColor(BOT_COLOR)
    .setTitle(title)
    .setTimestamp();

  if (description) embed.setDescription(description);
  if (fields.length) embed.addFields(fields);

  return embed;
}

/**
 * Crea un embed de moderación
 */
function modEmbed(action, target, moderator, reason, extra = {}) {
  const colors = {
    BAN: '#ED4245',
    KICK: '#FEE75C',
    MUTE: '#EB459E',
    WARN: '#FEE75C',
    UNBAN: '#57F287',
    UNMUTE: '#57F287',
    TIMEOUT: '#EB459E',
  };

  const embed = new EmbedBuilder()
    .setColor(colors[action] || BOT_COLOR)
    .setTitle(`🔨 Acción de Moderación: ${action}`)
    .addFields(
      { name: '👤 Usuario', value: `${target.tag || target} (${target.id || 'N/A'})`, inline: true },
      { name: '🛡️ Moderador', value: `${moderator.tag} (${moderator.id})`, inline: true },
      { name: '📋 Razón', value: reason || 'Sin razón especificada' }
    )
    .setThumbnail(target.displayAvatarURL?.({ dynamic: true }) || null)
    .setTimestamp();

  // Campos adicionales opcionales
  if (extra.duration) embed.addFields({ name: '⏱️ Duración', value: extra.duration, inline: true });
  if (extra.expires) embed.addFields({ name: '📅 Expira', value: `<t:${Math.floor(extra.expires / 1000)}:R>`, inline: true });

  return embed;
}

module.exports = { successEmbed, errorEmbed, warnEmbed, infoEmbed, modEmbed };
