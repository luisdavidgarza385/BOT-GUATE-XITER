const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Muestra información detallada del servidor'),

  category: 'info',
  cooldown: 10,

  async execute(interaction, client) {
    await interaction.deferReply();

    const { guild } = interaction;
    await guild.fetch();

    // Contadores de canales
    const channels = guild.channels.cache;
    const textChannels = channels.filter(c => c.type === ChannelType.GuildText).size;
    const voiceChannels = channels.filter(c => c.type === ChannelType.GuildVoice).size;
    const categories = channels.filter(c => c.type === ChannelType.GuildCategory).size;
    const forumChannels = channels.filter(c => c.type === ChannelType.GuildForum).size;

    // Contadores de miembros
    const members = guild.members.cache;
    const humans = members.filter(m => !m.user.bot).size;
    const bots = members.filter(m => m.user.bot).size;
    const online = members.filter(m => m.presence?.status === 'online').size;

    // Nivel de verificación
    const verificationLevels = {
      0: '🔓 Ninguno',
      1: '📧 Bajo (Email verificado)',
      2: '⏱️ Medio (5 min en Discord)',
      3: '🕐 Alto (10 min en servidor)',
      4: '📱 Máximo (Teléfono verificado)',
    };

    // Nivel de boost
    const boostTiers = {
      0: 'Sin Nivel',
      1: '🥉 Nivel 1',
      2: '🥈 Nivel 2',
      3: '🥇 Nivel 3',
    };

    const embed = new EmbedBuilder()
      .setColor(`#${process.env.BOT_COLOR || '5865F2'}`)
      .setTitle(`🏰 ${guild.name}`)
      .setDescription(guild.description || 'Sin descripción')
      .setThumbnail(guild.iconURL({ dynamic: true, size: 512 }))
      .addFields(
        { name: '👑 Dueño', value: `<@${guild.ownerId}>`, inline: true },
        { name: '🆔 ID del Servidor', value: guild.id, inline: true },
        { name: '📅 Creado', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },

        {
          name: '👥 Miembros',
          value: `Total: **${guild.memberCount.toLocaleString()}**\nHumanos: **${humans.toLocaleString()}** | Bots: **${bots.toLocaleString()}**`,
          inline: true
        },
        {
          name: '📺 Canales',
          value: `Texto: **${textChannels}** | Voz: **${voiceChannels}**\nCategorías: **${categories}** | Foros: **${forumChannels}**`,
          inline: true
        },
        {
          name: '🎭 Roles',
          value: `**${guild.roles.cache.size}** roles`,
          inline: true
        },

        {
          name: '🚀 Boosts',
          value: `${boostTiers[guild.premiumTier]}\n**${guild.premiumSubscriptionCount || 0}** boosts`,
          inline: true
        },
        {
          name: '🔐 Verificación',
          value: verificationLevels[guild.verificationLevel] || 'Desconocido',
          inline: true
        },
        {
          name: '😀 Emojis',
          value: `**${guild.emojis.cache.size}** emojis`,
          inline: true
        },
      )
      .setImage(guild.bannerURL({ size: 1024 }) || null)
      .setFooter({ text: `Servidor ID: ${guild.id}` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
