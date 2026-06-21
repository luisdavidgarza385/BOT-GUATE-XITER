const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { checkPermissions, checkHierarchy } = require('../../utils/permissions');
const { errorEmbed, successEmbed, warnEmbed } = require('../../utils/embeds');
const logger = require('../../utils/logger');

// Almacenamiento en memoria (reemplaza con DB para persistencia)
const warnings = new Map(); // Map<guildId, Map<userId, warns[]>>

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Sistema de advertencias')
    .addSubcommand(sub =>
      sub.setName('agregar')
        .setDescription('Advierte a un usuario')
        .addUserOption(opt => opt.setName('usuario').setDescription('Usuario').setRequired(true))
        .addStringOption(opt => opt.setName('razon').setDescription('Razón').setRequired(true))
    )
    .addSubcommand(sub =>
      sub.setName('ver')
        .setDescription('Ver advertencias de un usuario')
        .addUserOption(opt => opt.setName('usuario').setDescription('Usuario').setRequired(true))
    )
    .addSubcommand(sub =>
      sub.setName('limpiar')
        .setDescription('Limpiar advertencias de un usuario')
        .addUserOption(opt => opt.setName('usuario').setDescription('Usuario').setRequired(true))
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  category: 'moderation',
  cooldown: 3,

  async execute(interaction, client) {
    if (!checkPermissions(interaction, PermissionFlagsBits.ModerateMembers)) return;

    const sub = interaction.options.getSubcommand();
    const targetUser = interaction.options.getUser('usuario');
    const targetMember = interaction.options.getMember('usuario');

    switch (sub) {
      case 'agregar': {
        const reason = interaction.options.getString('razon');
        if (targetMember && !checkHierarchy(interaction, targetMember)) return;

        // Guardar advertencia
        if (!warnings.has(interaction.guild.id)) warnings.set(interaction.guild.id, new Map());
        const guildWarns = warnings.get(interaction.guild.id);
        if (!guildWarns.has(targetUser.id)) guildWarns.set(targetUser.id, []);

        const userWarns = guildWarns.get(targetUser.id);
        const warn = {
          id: userWarns.length + 1,
          reason,
          moderator: interaction.user.id,
          timestamp: Date.now(),
        };
        userWarns.push(warn);

        // DM al usuario
        try {
          await targetUser.send({
            embeds: [warnEmbed(
              `Has recibido una advertencia en ${interaction.guild.name}`,
              `**Razón:** ${reason}\n**Moderador:** ${interaction.user.tag}\n**Advertencias totales:** ${userWarns.length}`
            )],
          });
        } catch { /* DMs desactivados */ }

        // Log
        const logChannel = interaction.guild.channels.cache.get(process.env.LOG_CHANNEL_ID);
        if (logChannel) {
          await logChannel.send({
            embeds: [new EmbedBuilder()
              .setColor('#FEE75C')
              .setTitle('⚠️ Advertencia Registrada')
              .addFields(
                { name: '👤 Usuario', value: `${targetUser.tag} (${targetUser.id})`, inline: true },
                { name: '🛡️ Moderador', value: interaction.user.tag, inline: true },
                { name: '📋 Razón', value: reason },
                { name: '#️⃣ Advertencia N°', value: `${userWarns.length}`, inline: true },
              )
              .setTimestamp()],
          });
        }

        logger.info(`⚠️ ${targetUser.tag} recibió advertencia en ${interaction.guild.name}`);

        await interaction.reply({
          embeds: [successEmbed(
            'Advertencia registrada',
            `**${targetUser.tag}** ahora tiene **${userWarns.length}** advertencia(s).\n**Razón:** ${reason}`
          )],
        });
        break;
      }

      case 'ver': {
        const guildWarns = warnings.get(interaction.guild.id)?.get(targetUser.id) || [];

        if (!guildWarns.length) {
          return interaction.reply({
            embeds: [successEmbed('Sin Advertencias', `**${targetUser.tag}** no tiene advertencias.`)],
          });
        }

        const embed = new EmbedBuilder()
          .setColor('#FEE75C')
          .setTitle(`⚠️ Advertencias de ${targetUser.tag}`)
          .setThumbnail(targetUser.displayAvatarURL({ dynamic: true }))
          .setDescription(`Total: **${guildWarns.length}** advertencia(s)`)
          .addFields(
            guildWarns.slice(-10).map(w => ({
              name: `#${w.id} — <t:${Math.floor(w.timestamp / 1000)}:d>`,
              value: `**Razón:** ${w.reason}\n**Moderador:** <@${w.moderator}>`,
            }))
          )
          .setTimestamp();

        await interaction.reply({ embeds: [embed] });
        break;
      }

      case 'limpiar': {
        if (!checkPermissions(interaction, PermissionFlagsBits.Administrator)) return;

        const guildWarns = warnings.get(interaction.guild.id);
        if (guildWarns) guildWarns.delete(targetUser.id);

        logger.info(`🧹 Advertencias de ${targetUser.tag} limpiadas en ${interaction.guild.name}`);

        await interaction.reply({
          embeds: [successEmbed('Advertencias Limpiadas', `Se eliminaron todas las advertencias de **${targetUser.tag}**.`)],
        });
        break;
      }
    }
  },
};
