const { ActivityType } = require('discord.js');
const logger = require('../utils/logger');

module.exports = {
  name: 'clientReady',
  once: true,

  async execute(client) {
    logger.info(`✅ Bot conectado como: ${client.user.tag}`);
    logger.info(`📊 Servidores: ${client.guilds.cache.size} | Usuarios: ${client.users.cache.size}`);

    // Actividades rotativas
    const activities = [
      { name: `${client.guilds.cache.size} servidores`, type: ActivityType.Watching },
      { name: '/help para ayuda', type: ActivityType.Playing },
      { name: `${client.users.cache.size} usuarios`, type: ActivityType.Watching },
      { name: 'música 🎵', type: ActivityType.Listening },
    ];

    let index = 0;

    // Establecer actividad inicial
    setActivity(client, activities[0]);

    // Rotar actividades cada 30 segundos
    setInterval(() => {
      index = (index + 1) % activities.length;
      setActivity(client, activities[index]);
    }, 30_000);
  },
};

function setActivity(client, activity) {
  client.user.setPresence({
    activities: [activity],
    status: 'online',
  });
}
