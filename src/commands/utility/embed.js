const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('embed')
    .setDescription('Crea un embed personalizado')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  category: 'utility',
  cooldown: 10,

  async execute(interaction, client) {
    // Modal para ingresar el contenido del embed
    const modal = new ModalBuilder()
      .setCustomId('embed_modal')
      .setTitle('Crear Embed Personalizado');

    const titleInput = new TextInputBuilder()
      .setCustomId('embed_title')
      .setLabel('Título')
      .setStyle(TextInputStyle.Short)
      .setMaxLength(256)
      .setRequired(false);

    const descInput = new TextInputBuilder()
      .setCustomId('embed_description')
      .setLabel('Descripción')
      .setStyle(TextInputStyle.Paragraph)
      .setMaxLength(4000)
      .setRequired(true);

    const colorInput = new TextInputBuilder()
      .setCustomId('embed_color')
      .setLabel('Color (hex, ej: FF5733)')
      .setStyle(TextInputStyle.Short)
      .setMaxLength(7)
      .setValue(process.env.BOT_COLOR || '5865F2')
      .setRequired(false);

    const footerInput = new TextInputBuilder()
      .setCustomId('embed_footer')
      .setLabel('Footer (texto de pie de página)')
      .setStyle(TextInputStyle.Short)
      .setMaxLength(2048)
      .setRequired(false);

    modal.addComponents(
      new ActionRowBuilder().addComponents(titleInput),
      new ActionRowBuilder().addComponents(descInput),
      new ActionRowBuilder().addComponents(colorInput),
      new ActionRowBuilder().addComponents(footerInput),
    );

    await interaction.showModal(modal);

    // Esperar respuesta del modal
    try {
      const submitted = await interaction.awaitModalSubmit({ time: 300_000, filter: i => i.user.id === interaction.user.id });

      const title = submitted.fields.getTextInputValue('embed_title');
      const description = submitted.fields.getTextInputValue('embed_description');
      const colorRaw = submitted.fields.getTextInputValue('embed_color').replace('#', '');
      const footer = submitted.fields.getTextInputValue('embed_footer');

      const color = /^[0-9A-Fa-f]{6}$/.test(colorRaw) ? `#${colorRaw}` : `#${process.env.BOT_COLOR || '5865F2'}`;

      const embed = new EmbedBuilder()
        .setColor(color)
        .setDescription(description)
        .setTimestamp();

      if (title) embed.setTitle(title);
      if (footer) embed.setFooter({ text: footer });

      await submitted.reply({
        content: '✅ Embed creado y enviado.',
        ephemeral: true,
      });

      await interaction.channel.send({ embeds: [embed] });

    } catch {
      // Modal timeout - no hacer nada
    }
  },
};
