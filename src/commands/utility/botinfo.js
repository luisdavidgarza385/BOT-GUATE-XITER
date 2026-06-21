const { SlashCommandBuilder, EmbedBuilder, version: djsVersion } = require('discord.js');
const os = require('os');
const process = require('process');

function formatUptime(ms) {
  const seconds = Math.floor(ms / 1000) % 60;
  const minutes = Math.floor(ms / 60_000) % 60;
  const hours = Math.floor(ms / 3_600_000) % 24;
  const days = Math.floor(ms / 86_400_000);

  return `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

function formatBytes(bytes) {
  const units = ['B', 'KB', 'MB', 'GB'];
  let i = 0;
  while (bytes >= 1024 && i < units.length - 1) {
    bytes /= 1024;
    i++;
  }
  return `${bytes.toFixed(2)} ${units[i]}`;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('botinfo')
    .setDescription('Muestra información técnica del bot'),

  category: 'utility',
  cooldown: 10,

  async execute(interaction, client) {
    await interaction.deferReply();

    const memUsage = process.memoryUsage();
    const totalGuilds = client.guilds.cache.size;
    const totalUsers = client.guilds.cache.reduce((acc, g) => acc + g.memberCount, 0);
    const totalChannels = client.channels.cache.size;

    const embed = new EmbedBuilder()
      .setColor(`#${process.env.BOT_COLOR || '5865F2'}`)
      .setTitle(`🤖 ${client.user.username} — Información del Bot`)
      .setThumbnail(client.user.displayAvatarURL({ dynamic: true, size: 256 }))
      .addFields(
        // Bot info
        { name: '🏷️ Tag', value: client.user.tag, inline: true },
        { name: '🆔 ID', value: client.user.id, inline: true },
        { name: '📅 Creado', value: `<t:${Math.floor(client.user.createdTimestamp / 1000)}:R>`, inline: true },

        // Estadísticas
        { name: '🌐 Servidores', value: totalGuilds.toLocaleString(), inline: true },
        { name: '👥 Usuarios', value: totalUsers.toLocaleString(), inline: true },
        { name: '📺 Canales', value: totalChannels.toLocaleString(), inline: true },

        // Comandos
        { name: '⌨️ Comandos', value: client.commands.size.toString(), inline: true },
        { name: '📶 Latencia', value: `${client.ws.ping}ms`, inline: true },
        { name: '⏱️ Uptime', value: formatUptime(client.uptime), inline: true },

        // Sistema
        { name: '🖥️ Sistema', value: `${os.type()} ${os.arch()}`, inline: true },
        { name: '📦 Node.js', value: process.version, inline: true },
        { name: '🔷 Discord.js', value: `v${djsVersion}`, inline: true },

        // Memoria
        { name: '💾 RAM (Heap)', value: `${formatBytes(memUsage.heapUsed)} / ${formatBytes(memUsage.heapTotal)}`, inline: true },
        { name: '💿 RAM (RSS)', value: formatBytes(memUsage.rss), inline: true },
        { name: '🔧 CPU', value: `${os.cpus()[0]?.model?.split(' ')[0] || 'N/A'}`, inline: true },
      )
      .setFooter({ text: `Bot ID: ${client.user.id}` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};
