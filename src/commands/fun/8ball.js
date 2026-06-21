const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const responses = [
  // Positivas
  { text: '🟢 Sí, definitivamente.', color: '#57F287' },
  { text: '🟢 Por supuesto que sí.', color: '#57F287' },
  { text: '🟢 Sin duda alguna.', color: '#57F287' },
  { text: '🟢 Las señales apuntan a que sí.', color: '#57F287' },
  { text: '🟢 Puedes contar con ello.', color: '#57F287' },
  // Neutrales
  { text: '🟡 Pregunta de nuevo más tarde.', color: '#FEE75C' },
  { text: '🟡 No puedo predecir esto ahora.', color: '#FEE75C' },
  { text: '🟡 Mejor no decirte.', color: '#FEE75C' },
  { text: '🟡 Concéntrate y pregunta de nuevo.', color: '#FEE75C' },
  // Negativas
  { text: '🔴 No cuentes con ello.', color: '#ED4245' },
  { text: '🔴 Mi respuesta es no.', color: '#ED4245' },
  { text: '🔴 Mis fuentes dicen que no.', color: '#ED4245' },
  { text: '🔴 Las perspectivas no son buenas.', color: '#ED4245' },
  { text: '🔴 Muy dudoso.', color: '#ED4245' },
];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('8ball')
    .setDescription('Consulta la bola mágica 🎱')
    .addStringOption(opt =>
      opt.setName('pregunta').setDescription('Tu pregunta para la bola mágica').setRequired(true)
    ),

  category: 'fun',
  cooldown: 3,

  async execute(interaction) {
    const question = interaction.options.getString('pregunta');
    const response = responses[Math.floor(Math.random() * responses.length)];

    const embed = new EmbedBuilder()
      .setColor(response.color)
      .setTitle('🎱 La Bola Mágica')
      .addFields(
        { name: '❓ Pregunta', value: question },
        { name: '🔮 Respuesta', value: response.text }
      )
      .setFooter({ text: `Preguntado por ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};
