const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { checkPermissions, checkBotPermissions, checkHierarchy } = require('../../utils/permissions');
const { errorEmbed, modEmbed } = require('../../utils/embeds');
const logger = require('../../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('kick')
    .setDescription('Expulsa a un usuario del servidor')
    .addUserOption(opt =>
      opt.setName('usuario').setDescription('Usuario a expulsar').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('razon').setDescription('Razón de la expulsión').setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

  category: 'moderation',
  cooldown: 5,

  async execute(interaction, client) {
    if (!checkPermissions(interaction, PermissionFlagsBits.KickMembers)) return;
    if (!checkBotPermissions(interaction, PermissionFlagsBits.KickMembers)) return;

    const targetMember = interaction.options.getMember('usuario');
    const reason = interaction.options.getString('razon') || 'Sin razón especificada';

    if (!targetMember) {
      return interaction.reply({
        embeds: [errorEmbed('Error', 'No pude encontrar a ese usuario en el servidor.')],
        ephemeral: true,
      });
    }

    if (targetMember.id === interaction.user.id) {
      return interaction.reply({
        embeds: [errorEmbed('Error', 'No puedes expulsarte a ti mismo.')],
        ephemeral: true,
      });
    }

    if (!checkHierarchy(interaction, targetMember)) return;
    if (!targetMember.kickable) {
      return interaction.reply({
        embeds: [errorEmbed('Error', 'No puedo expulsar a este usuario.')],
        ephemeral: true,
      });
    }

    await interaction.deferReply();

    try {
      try {
        await targetMember.user.send({
          embeds: [modEmbed('KICK', targetMember.user, interaction.user, reason)
            .setTitle(`👢 Has sido expulsado de ${interaction.guild.name}`)],
        });
      } catch { /* DMs desactivados */ }

      await targetMember.kick(`${interaction.user.tag}: ${reason}`);

      // Log
      const logChannel = interaction.guild.channels.cache.get(process.env.LOG_CHANNEL_ID);
      if (logChannel) {
        await logChannel.send({ embeds: [modEmbed('KICK', targetMember.user, interaction.user, reason)] });
      }

      logger.info(`👢 ${interaction.user.tag} expulsó a ${targetMember.user.tag}`);

      await interaction.editReply({
        embeds: [modEmbed('KICK', targetMember.user, interaction.user, reason)],
      });

    } catch (error) {
      logger.error('Error al expulsar:', error);
      await interaction.editReply({
        embeds: [errorEmbed('Error', 'No pude expulsar a ese usuario.')],
      });
    }
  },
};
