const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('Muestra el avatar de un usuario')
    .addUserOption(opt =>
      opt.setName('usuario')
        .setDescription('Usuario del que quieres ver el avatar')
        .setRequired(false)
    ),

  category: 'info',
  cooldown: 5,

  async execute(interaction, client) {
    const user = interaction.options.getUser('usuario') || interaction.user;

    const formats = ['webp', 'png', 'jpg'];
    const sizes = [128, 256, 512, 1024, 2048, 4096];

    const avatarURL = user.displayAvatarURL({ dynamic: true, size: 4096 });
    const isAnimated = user.avatar?.startsWith('a_');

    const embed = new EmbedBuilder()
      .setColor(`#${process.env.BOT_COLOR || '5865F2'}`)
      .setTitle(`🖼️ Avatar de ${user.username}`)
      .setImage(avatarURL)
      .setTimestamp();

    // Botones con diferentes formatos
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel('PNG')
        .setStyle(ButtonStyle.Link)
        .setURL(user.displayAvatarURL({ format: 'png', size: 4096 }))
        .setEmoji('🖼️'),
      new ButtonBuilder()
        .setLabel('JPG')
        .setStyle(ButtonStyle.Link)
        .setURL(user.displayAvatarURL({ format: 'jpg', size: 4096 }))
        .setEmoji('📸'),
      new ButtonBuilder()
        .setLabel('WEBP')
        .setStyle(ButtonStyle.Link)
        .setURL(user.displayAvatarURL({ format: 'webp', size: 4096 }))
        .setEmoji('🌐'),
    );

    if (isAnimated) {
      row.addComponents(
        new ButtonBuilder()
          .setLabel('GIF')
          .setStyle(ButtonStyle.Link)
          .setURL(user.displayAvatarURL({ format: 'gif', size: 4096 }))
          .setEmoji('✨')
      );
    }

    await interaction.reply({ embeds: [embed], components: [row] });
  },
};
