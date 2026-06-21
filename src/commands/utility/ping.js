const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Muestra la latencia del bot y la API de Discord'),

  cooldown: 5,

  async execute(interaction, client) {
    const sent = await interaction.reply({
      content: '📡 Calculando ping...',
      fetchReply: true,
    });

    const botLatency = sent.createdTimestamp - interaction.createdTimestamp;
    const apiLatency = Math.round(client.ws.ping);

    const getStatus = (ms) => {
      if (ms < 100) return '🟢 Excelente';
      if (ms < 200) return '🟡 Bueno';
      if (ms < 400) return '🟠 Regular';
      return '🔴 Malo';
    };

    const embed = new EmbedBuilder()
      .setColor(`#${process.env.BOT_COLOR || '5865F2'}`)
      .setTitle('🏓 Pong!')
      .addFields(
        { name: '📡 Latencia del Bot', value: `\`${botLatency}ms\` ${getStatus(botLatency)}`, inline: true },
        { name: '💙 API de Discord', value: `\`${apiLatency}ms\` ${getStatus(apiLatency)}`, inline: true },
        { name: '📶 Estado', value: `\`${client.ws.status === 0 ? 'Conectado' : 'Reconectando'}\``, inline: true }
      )
      .setTimestamp();

    await interaction.editReply({ content: null, embeds: [embed] });
  },
};
