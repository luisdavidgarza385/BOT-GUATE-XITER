const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Muestra información de un usuario')
    .addUserOption(opt =>
      opt.setName('usuario')
        .setDescription('Usuario a consultar (por defecto tú mismo)')
        .setRequired(false)
    ),

  category: 'info',
  cooldown: 5,

  async execute(interaction, client) {
    const target = interaction.options.getMember('usuario') || interaction.member;
    const user = target.user;

    await interaction.deferReply();

    // Obtener roles (sin @everyone)
    const roles = target.roles.cache
      .filter(r => r.id !== interaction.guild.id)
      .sort((a, b) => b.position - a.position);

    const rolesDisplay = roles.size
      ? roles.map(r => r.toString()).slice(0, 10).join(', ') + (roles.size > 10 ? ` y ${roles.size - 10} más...` : '')
      : 'Sin roles';

    // Permisos clave
    const keyPerms = [];
    if (target.permissions.has('Administrator')) keyPerms.push('Administrador');
    if (target.permissions.has('ManageGuild')) keyPerms.push('Gestionar Servidor');
    if (target.permissions.has('ManageMessages')) keyPerms.push('Gestionar Mensajes');
    if (target.permissions.has('BanMembers')) keyPerms.push('Banear');
    if (target.permissions.has('KickMembers')) keyPerms.push('Expulsar');
    if (target.permissions.has('ManageRoles')) keyPerms.push('Gestionar Roles');
    if (target.permissions.has('ModerateMembers')) keyPerms.push('Moderar Miembros');

    const badges = [];
    const flags = user.flags?.toArray() || [];
    if (flags.includes('Staff')) badges.push('👮 Discord Staff');
    if (flags.includes('Partner')) badges.push('🤝 Partner');
    if (flags.includes('HypeSquadOnlineHouse1')) badges.push('<:bravery:> Bravery');
    if (flags.includes('HypeSquadOnlineHouse2')) badges.push('Brilliance');
    if (flags.includes('HypeSquadOnlineHouse3')) badges.push('Balance');
    if (flags.includes('ActiveDeveloper')) badges.push('👨‍💻 Desarrollador Activo');
    if (flags.includes('VerifiedDeveloper')) badges.push('🤖 Dev Verificado');
    if (flags.includes('BugHunterLevel1')) badges.push('🐛 Bug Hunter');
    if (flags.includes('PremiumEarlySupporter')) badges.push('🌟 Early Supporter');
    if (user.bot) badges.push('🤖 Bot');

    const embed = new EmbedBuilder()
      .setColor(target.displayHexColor === '#000000' ? `#${process.env.BOT_COLOR || '5865F2'}` : target.displayHexColor)
      .setTitle(`📋 Información de ${user.username}`)
      .setThumbnail(user.displayAvatarURL({ dynamic: true, size: 512 }))
      .addFields(
        { name: '🏷️ Tag', value: user.tag, inline: true },
        { name: '🆔 ID', value: user.id, inline: true },
        { name: '🎨 Color', value: target.displayHexColor || 'N/A', inline: true },
        { name: '📅 Cuenta Creada', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:F>\n(<t:${Math.floor(user.createdTimestamp / 1000)}:R>)`, inline: true },
        { name: '📥 Se Unió al Servidor', value: target.joinedAt ? `<t:${Math.floor(target.joinedTimestamp / 1000)}:F>\n(<t:${Math.floor(target.joinedTimestamp / 1000)}:R>)` : 'Desconocido', inline: true },
        { name: `🎭 Roles (${roles.size})`, value: rolesDisplay },
        { name: '🔑 Permisos Clave', value: keyPerms.length ? keyPerms.join(', ') : 'Sin permisos especiales' },
      )
      .setTimestamp();

    if (badges.length) {
      embed.addFields({ name: '🏅 Insignias', value: badges.join(' • ') });
    }

    // Avatar y banner
    const bannerUser = await user.fetch();
    if (bannerUser.banner) {
      embed.setImage(bannerUser.bannerURL({ dynamic: true, size: 1024 }));
    }

    await interaction.editReply({ embeds: [embed] });
  },
};
