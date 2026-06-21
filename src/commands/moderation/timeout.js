const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { checkPermissions, checkBotPermissions, checkHierarchy } = require('../../utils/permissions');
const { errorEmbed, modEmbed } = require('../../utils/embeds');
const logger = require('../../utils/logger');
const ms = require('ms');

// Duraciones predefinidas en ms
const DURATIONS = {
  '60s': 60_000,
  '5m': 300_000,
  '10m': 600_000,
  '30m': 1_800_000,
  '1h': 3_600_000,
  '6h': 21_600_000,
  '12h': 43_200_000,
  '1d': 86_400_000,
  '1w': 604_800_000,
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Silencia temporalmente a un usuario')
    .addUserOption(opt =>
      opt.setName('usuario').setDescription('Usuario a silenciar').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('duracion')
        .setDescription('Duración del timeout')
        .setRequired(true)
        .addChoices(
          { name: '60 segundos', value: '60s' },
          { name: '5 minutos', value: '5m' },
          { name: '10 minutos', value: '10m' },
          { name: '30 minutos', value: '30m' },
          { name: '1 hora', value: '1h' },
          { name: '6 horas', value: '6h' },
          { name: '12 horas', value: '12h' },
          { name: '1 día', value: '1d' },
          { name: '1 semana', value: '1w' },
        )
    )
    .addStringOption(opt =>
      opt.setName('razon').setDescription('Razón del timeout').setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

  category: 'moderation',
  cooldown: 5,

  async execute(interaction, client) {
    if (!checkPermissions(interaction, PermissionFlagsBits.ModerateMembers)) return;
    if (!checkBotPermissions(interaction, PermissionFlagsBits.ModerateMembers)) return;

    const targetMember = interaction.options.getMember('usuario');
    const durationKey = interaction.options.getString('duracion');
    const reason = interaction.options.getString('razon') || 'Sin razón especificada';
    const durationMs = DURATIONS[durationKey];

    if (!targetMember) {
      return interaction.reply({
        embeds: [errorEmbed('Error', 'No encontré ese usuario en el servidor.')],
        ephemeral: true,
      });
    }

    if (targetMember.id === interaction.user.id) {
      return interaction.reply({
        embeds: [errorEmbed('Error', 'No puedes silenciarte a ti mismo.')],
        ephemeral: true,
      });
    }

    if (!checkHierarchy(interaction, targetMember)) return;
    if (!targetMember.moderatable) {
      return interaction.reply({
        embeds: [errorEmbed('Error', 'No puedo aplicar timeout a este usuario.')],
        ephemeral: true,
      });
    }

    await interaction.deferReply();

    try {
      const expiresAt = Date.now() + durationMs;

      await targetMember.timeout(durationMs, `${interaction.user.tag}: ${reason}`);

      const logChannel = interaction.guild.channels.cache.get(process.env.LOG_CHANNEL_ID);
      if (logChannel) {
        await logChannel.send({
          embeds: [modEmbed('TIMEOUT', targetMember.user, interaction.user, reason, {
            duration: durationKey,
            expires: expiresAt,
          })],
        });
      }

      logger.info(`⏱️ ${interaction.user.tag} aplicó timeout a ${targetMember.user.tag} por ${durationKey}`);

      await interaction.editReply({
        embeds: [modEmbed('TIMEOUT', targetMember.user, interaction.user, reason, {
          duration: durationKey,
          expires: expiresAt,
        })],
      });

    } catch (error) {
      logger.error('Error en timeout:', error);
      await interaction.editReply({
        embeds: [errorEmbed('Error', 'No pude aplicar el timeout.')],
      });
    }
  },
};
