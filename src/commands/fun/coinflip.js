const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('coinflip')
    .setDescription('Lanza una moneda'),

  category: 'fun',
  cooldown: 3,

  async execute(interaction) {
    const result = Math.random() < 0.5 ? 'Cara' : 'Cruz';
    const emoji = result === 'Cara' ? '🌕' : '🌑';

    const embed = new EmbedBuilder()
      .setColor(`#${process.env.BOT_COLOR || '5865F2'}`)
      .setTitle('🪙 Lanzamiento de Moneda')
      .setDescription(`**${interaction.user.username}** lanzó la moneda y salió...\n\n# ${emoji} ${result}!`)
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
