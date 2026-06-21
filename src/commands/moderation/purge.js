const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { checkPermissions, checkBotPermissions } = require('../../utils/permissions');
const { errorEmbed, successEmbed } = require('../../utils/embeds');
const logger = require('../../utils/logger');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Elimina múltiples mensajes de un canal')
    .addIntegerOption(opt =>
      opt.setName('cantidad').setDescription('Número de mensajes a eliminar (1-100)').setMinValue(1).setMaxValue(100).setRequired(true)
    )
    .addUserOption(opt =>
      opt.setName('usuario').setDescription('Filtrar mensajes de un usuario específico').setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  category: 'moderation',
  cooldown: 5,

  async execute(interaction, client) {
    if (!checkPermissions(interaction, PermissionFlagsBits.ManageMessages)) return;
    if (!checkBotPermissions(interaction, PermissionFlagsBits.ManageMessages)) return;

    const amount = interaction.options.getInteger('cantidad');
    const filterUser = interaction.options.getUser('usuario');

    await interaction.deferReply({ ephemeral: true });

    try {
      // Obtener mensajes (Discord solo permite bulk delete de mensajes < 14 días)
      const messages = await interaction.channel.messages.fetch({ limit: 100 });

      let toDelete = [...messages.values()].filter(msg => {
        // Filtrar mensajes más nuevos de 14 días
        const twoWeeksAgo = Date.now() - 14 * 24 * 60 * 60 * 1000;
        return msg.createdTimestamp > twoWeeksAgo;
      });

      // Filtrar por usuario si se especificó
      if (filterUser) {
        toDelete = toDelete.filter(msg => msg.author.id === filterUser.id);
      }

      // Limitar a la cantidad pedida
      toDelete = toDelete.slice(0, amount);

      if (!toDelete.length) {
        return interaction.editReply({
          embeds: [errorEmbed('Sin mensajes', 'No encontré mensajes elegibles para eliminar (recuerda que no se pueden borrar mensajes de más de 14 días).')],
        });
      }

      const deleted = await interaction.channel.bulkDelete(toDelete, true);

      const logChannel = interaction.guild.channels.cache.get(process.env.LOG_CHANNEL_ID);
      if (logChannel) {
        await logChannel.send({
          embeds: [successEmbed(
            'Mensajes Eliminados',
            `**${deleted.size}** mensajes eliminados en ${interaction.channel}\n**Moderador:** ${interaction.user.tag}${filterUser ? `\n**Filtro de usuario:** ${filterUser.tag}` : ''}`
          )],
        });
      }

      logger.info(`🗑️ ${interaction.user.tag} eliminó ${deleted.size} mensajes en #${interaction.channel.name}`);

      await interaction.editReply({
        embeds: [successEmbed('¡Hecho!', `Se eliminaron **${deleted.size}** mensajes correctamente.`)],
      });

    } catch (error) {
      logger.error('Error en purge:', error);
      await interaction.editReply({
        embeds: [errorEmbed('Error', 'No pude eliminar los mensajes. Verifica que no sean de más de 14 días.')],
      });
    }
  },
};
