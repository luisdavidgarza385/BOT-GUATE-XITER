require('dotenv').config();
const { REST, Routes } = require('discord.js');
const fs = require('fs');
const path = require('path');

const commands = [];
const commandsPath = path.join(__dirname, 'commands');

// Recopilar todos los comandos
function loadCommandsFromDir(dir) {
  const items = fs.readdirSync(dir);
  for (const item of items) {
    const itemPath = path.join(dir, item);
    if (fs.statSync(itemPath).isDirectory()) {
      loadCommandsFromDir(itemPath);
    } else if (item.endsWith('.js')) {
      const command = require(itemPath);
      if (command.data) {
        commands.push(command.data.toJSON());
        console.log(`✅ Cargado: /${command.data.name}`);
      }
    }
  }
}

loadCommandsFromDir(commandsPath);

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

async function deploy() {
  try {
    console.log(`\n🚀 Desplegando ${commands.length} comandos slash...\n`);

    let data;

    if (process.env.GUILD_ID) {
      // Deploy en servidor específico (instantáneo)
      data = await rest.put(
        Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
        { body: commands }
      );
      console.log(`✅ ${data.length} comandos desplegados en el servidor (instantáneo)`);
    } else {
      // Deploy global (tarda hasta 1 hora en propagarse)
      data = await rest.put(
        Routes.applicationCommands(process.env.CLIENT_ID),
        { body: commands }
      );
      console.log(`✅ ${data.length} comandos desplegados globalmente (puede tardar hasta 1 hora)`);
    }

    console.log('\n📋 Comandos desplegados:');
    data.forEach(cmd => console.log(`  • /${cmd.name}`));

  } catch (error) {
    console.error('❌ Error al desplegar comandos:', error);
    process.exit(1);
  }
}

deploy();
