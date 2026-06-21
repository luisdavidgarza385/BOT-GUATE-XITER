const { EmbedBuilder } = require('discord.js');
const logger = require('../utils/logger');

module.exports = {
  name: 'guildMemberAdd',

  async execute(member, client) {
    try {
      const welcomeChannelId = process.env.WELCOME_CHANNEL_ID;
      if (!welcomeChannelId) return;

      const channel = member.guild.channels.cache.get(welcomeChannelId);
      if (!channel) return;

      const memberCount = member.guild.memberCount;

      const embed = new EmbedBuilder()
        .setColor(`#${process.env.BOT_COLOR || '5865F2'}`)
        .setTitle(`¡Bienvenido/a al servidor! 🎉`)
        .setDescription(
          `> Hola ${member}, bienvenido/a a **${member.guild.name}**!\n` +
          `> Eres el miembro número **${memberCount.toLocaleString()}** 🎊\n\n` +
          `📜 Asegúrate de leer las reglas del servidor.`
        )
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true, size: 512 }))
        .setImage(member.guild.bannerURL({ size: 1024 }) || null)
        .addFields(
          { name: '👤 Usuario', value: `${member.user.tag}`, inline: true },
          { name: '🆔 ID', value: member.id, inline: true },
          { name: '📅 Cuenta creada', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true }
        )
        .setFooter({ text: `${member.guild.name} • ${memberCount.toLocaleString()} miembros` })
        .setTimestamp();

      await channel.send({
        content: `${member}`,
        embeds: [embed],
      });

      logger.info(`👋 ${member.user.tag} se unió a ${member.guild.name}`);
    } catch (error) {
      logger.error('Error en evento guildMemberAdd:', error);
    }
  },
};
