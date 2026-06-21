const { EmbedBuilder } = require('discord.js');
const logger = require('../utils/logger');

module.exports = {
  name: 'guildMemberRemove',

  async execute(member, client) {
    try {
      const welcomeChannelId = process.env.WELCOME_CHANNEL_ID;
      if (!welcomeChannelId) return;

      const channel = member.guild.channels.cache.get(welcomeChannelId);
      if (!channel) return;

      const embed = new EmbedBuilder()
        .setColor('#ED4245')
        .setTitle('Un miembro ha salido 👋')
        .setDescription(`**${member.user.tag}** ha abandonado el servidor.`)
        .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
        .addFields(
          { name: '📅 Se unió', value: member.joinedAt ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : 'Desconocido', inline: true },
          { name: '👥 Miembros ahora', value: `${member.guild.memberCount.toLocaleString()}`, inline: true }
        )
        .setTimestamp();

      await channel.send({ embeds: [embed] });
    } catch (error) {
      logger.error('Error en evento guildMemberRemove:', error);
    }
  },
};
