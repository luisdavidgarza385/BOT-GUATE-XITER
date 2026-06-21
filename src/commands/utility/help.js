const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');

const categories = {
  utility: { emoji: '🛠️', name: 'Utilidad', description: 'Comandos de información y herramientas' },
  moderation: { emoji: '🔨', name: 'Moderación', description: 'Comandos de moderación del servidor' },
  fun: { emoji: '🎮', name: 'Diversión', description: 'Comandos de entretenimiento' },
  info: { emoji: 'ℹ️', name: 'Información', description: 'Información del servidor y usuarios' },
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Muestra el menú de ayuda del bot')
    .addStringOption(opt =>
      opt.setName('comando')
        .setDescription('Obtén ayuda específica sobre un comando')
        .setRequired(false)
    ),

  cooldown: 5,

  async execute(interaction, client) {
    const commandName = interaction.options.getString('comando');

    // Ayuda específica de un comando
    if (commandName) {
      const command = client.commands.get(commandName);

      if (!command) {
        return interaction.reply({
          content: `❌ No encontré el comando \`${commandName}\`.`,
          ephemeral: true,
        });
      }

      const embed = new EmbedBuilder()
        .setColor(`#${process.env.BOT_COLOR || '5865F2'}`)
        .setTitle(`📖 Comando: /${command.data.name}`)
        .setDescription(command.data.description || 'Sin descripción')
        .addFields(
          { name: '⏱️ Cooldown', value: `${command.cooldown || 3} segundos`, inline: true },
          { name: '📂 Categoría', value: command.category || 'General', inline: true }
        )
        .setTimestamp();

      return interaction.reply({ embeds: [embed], ephemeral: true });
    }

    // Menú principal de ayuda
    const commandsByCategory = {};

    for (const command of client.commands.values()) {
      const cat = command.category || 'utility';
      if (!commandsByCategory[cat]) commandsByCategory[cat] = [];
      commandsByCategory[cat].push(command);
    }

    const embed = new EmbedBuilder()
      .setColor(`#${process.env.BOT_COLOR || '5865F2'}`)
      .setTitle(`📚 Menú de Ayuda`)
      .setDescription(
        `Hola **${interaction.user.username}**! Soy un bot profesional de Discord.\n\n` +
        `Usa el menú desplegable para explorar las categorías, o usa \`/help comando:<nombre>\` para info específica.\n\n` +
        `**Total de comandos:** \`${client.commands.size}\``
      )
      .setThumbnail(client.user.displayAvatarURL({ dynamic: true }))
      .setTimestamp()
      .setFooter({ text: `${interaction.guild.name}`, iconURL: interaction.guild.iconURL({ dynamic: true }) });

    // Agregar campos de categorías
    for (const [key, info] of Object.entries(categories)) {
      const cmds = commandsByCategory[key];
      if (!cmds || !cmds.length) continue;

      embed.addFields({
        name: `${info.emoji} ${info.name}`,
        value: cmds.map(c => `\`/${c.data.name}\``).join(', '),
      });
    }

    // Select menu para navegar categorías
    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('help_category')
      .setPlaceholder('📂 Selecciona una categoría...')
      .addOptions(
        Object.entries(categories)
          .filter(([key]) => commandsByCategory[key]?.length)
          .map(([value, info]) => ({
            label: info.name,
            description: info.description,
            value,
            emoji: info.emoji,
          }))
      );

    const row = new ActionRowBuilder().addComponents(selectMenu);

    await interaction.reply({ embeds: [embed], components: [row], ephemeral: false });
  },

  selectMenus: {
    async help_category(interaction, client) {
      const category = interaction.values[0];
      const info = categories[category];

      const commands = [...client.commands.values()].filter(
        c => (c.category || 'utility') === category
      );

      const embed = new EmbedBuilder()
        .setColor(`#${process.env.BOT_COLOR || '5865F2'}`)
        .setTitle(`${info.emoji} ${info.name}`)
        .setDescription(info.description)
        .addFields(
          commands.map(c => ({
            name: `/${c.data.name}`,
            value: c.data.description || 'Sin descripción',
            inline: true,
          }))
        )
        .setTimestamp();

      await interaction.update({ embeds: [embed] });
    },
  },
};
