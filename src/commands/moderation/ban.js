const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { checkPermissions, checkBotPermissions, checkHierarchy } = require('../../utils/permissions');
const { successEmbed, errorEmbed, modEmbed } = require('../../utils/embeds');
const logger = require('../../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Banea a un usuario del servidor')
    .addUserOption(opt =>
      opt.setName('usuario').setDescription('Usuario a banear').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('razon').setDescription('Razón del ban').setRequired(false)
    )
    .addIntegerOption(opt =>
      opt.setName('dias').setDescription('Días de mensajes a eliminar (0-7)').setMinValue(0).setMaxValue(7).setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

  category: 'moderation',
  cooldown: 5,

  async execute(interaction, client) {
    if (!checkPermissions(interaction, PermissionFlagsBits.BanMembers)) return;
    if (!checkBotPermissions(interaction, PermissionFlagsBits.BanMembers)) return;

    const targetUser = interaction.options.getUser('usuario');
    const targetMember = interaction.options.getMember('usuario');
    const reason = interaction.options.getString('razon') || 'Sin razón especificada';
    const days = interaction.options.getInteger('dias') ?? 0;

    // No puedes banearte a ti mismo
    if (targetUser.id === interaction.user.id) {
      return interaction.reply({
        embeds: [errorEmbed('Error', 'No puedes banearte a ti mismo.')],
        ephemeral: true,
      });
    }

    // Verificar jerarquía (si el miembro está en el servidor)
    if (targetMember && !checkHierarchy(interaction, targetMember)) return;

    await interaction.deferReply();

    try {
      // Intentar enviar DM antes del ban
      try {
        await targetUser.send({
          embeds: [
            modEmbed('BAN', targetUser, interaction.user, reason)
              .setTitle(`🔨 Has sido baneado de ${interaction.guild.name}`)
          ],
        });
      } catch { /* El usuario puede tener DMs desactivados */ }

      // Ejecutar ban
      await interaction.guild.members.ban(targetUser, {
        reason: `${interaction.user.tag}: ${reason}`,
        deleteMessageSeconds: days * 86400,
      });

      // Log en canal de moderación
      await sendModLog(interaction, 'BAN', targetUser, reason);

      logger.info(`🔨 ${interaction.user.tag} baneó a ${targetUser.tag} en ${interaction.guild.name}`);

      await interaction.editReply({
        embeds: [modEmbed('BAN', targetUser, interaction.user, reason)],
      });

    } catch (error) {
      logger.error('Error al banear:', error);
      await interaction.editReply({
        embeds: [errorEmbed('Error', `No pude banear a ${targetUser.tag}. Verifica mis permisos.`)],
      });
    }
  },
};

async function sendModLog(interaction, action, target, reason) {
  const logChannelId = process.env.LOG_CHANNEL_ID;
  if (!logChannelId) return;

  const channel = interaction.guild.channels.cache.get(logChannelId);
  if (!channel) return;

  await channel.send({
    embeds: [modEmbed(action, target, interaction.user, reason)],
  });
}
