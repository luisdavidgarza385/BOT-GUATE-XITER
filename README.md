# 🤖 Bot de Discord Profesional

Bot completo con sistema de comandos slash, moderación, bienvenidas, logs y más.

---

## 📋 Requisitos

- **Node.js** v18 o superior → [Descargar](https://nodejs.org/)
- **Cuenta de Discord** con acceso al Developer Portal
- **MongoDB** (opcional) → [Atlas gratis](https://www.mongodb.com/atlas)

---

## ⚙️ Configuración Inicial

### 1. Crear el bot en Discord

1. Ve a [Discord Developer Portal](https://discord.com/developers/applications)
2. Clic en **New Application** → dale un nombre
3. Ve a la sección **Bot** → clic en **Add Bot**
4. Copia el **Token** (lo necesitarás en el .env)
5. En **Bot**, activa estos **Privileged Gateway Intents**:
   - ✅ PRESENCE INTENT
   - ✅ SERVER MEMBERS INTENT
   - ✅ MESSAGE CONTENT INTENT
6. Ve a **OAuth2 → URL Generator**:
   - Scopes: `bot` + `applications.commands`
   - Permisos: `Administrator` (o permisos específicos)
7. Copia el link generado y úsalo para invitar el bot a tu servidor

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

```bash
# Copia el archivo de ejemplo
copy .env.example .env
```

Edita el archivo `.env` con tus datos:

```env
DISCORD_TOKEN=tu_token_aqui
CLIENT_ID=id_de_tu_aplicacion
GUILD_ID=id_de_tu_servidor    # Para deploy instantáneo
MONGODB_URI=tu_uri_mongodb    # Opcional
LOG_CHANNEL_ID=id_canal_logs
WELCOME_CHANNEL_ID=id_canal_bienvenida
```

### 4. Desplegar los comandos slash

```bash
npm run deploy
```

### 5. Iniciar el bot

```bash
# Producción
npm start

# Desarrollo (recarga automática)
npm run dev
```

---

## 📂 Estructura del Proyecto

```
src/
├── index.js              # Punto de entrada
├── deploy-commands.js    # Script para desplegar slash commands
├── commands/
│   ├── fun/              # Comandos de diversión
│   │   ├── 8ball.js
│   │   ├── coinflip.js
│   │   └── poll.js
│   ├── info/             # Comandos informativos
│   │   ├── avatar.js
│   │   ├── serverinfo.js
│   │   └── userinfo.js
│   ├── moderation/       # Comandos de moderación
│   │   ├── ban.js
│   │   ├── kick.js
│   │   ├── purge.js
│   │   ├── timeout.js
│   │   └── warn.js
│   └── utility/          # Comandos utilitarios
│       ├── botinfo.js
│       ├── embed.js
│       ├── help.js
│       └── ping.js
├── events/               # Eventos de Discord
│   ├── guildMemberAdd.js
│   ├── guildMemberRemove.js
│   ├── interactionCreate.js
│   └── ready.js
├── handlers/
│   └── loader.js         # Cargador dinámico de comandos/eventos
├── models/               # Modelos de MongoDB
│   ├── GuildConfig.js
│   └── Warning.js
└── utils/
    ├── database.js       # Conexión a MongoDB
    ├── embeds.js         # Helpers de embeds
    ├── logger.js         # Sistema de logging
    └── permissions.js    # Verificación de permisos
```

---

## 🎮 Comandos Disponibles

### 🛠️ Utilidad
| Comando | Descripción |
|---------|-------------|
| `/ping` | Latencia del bot y la API |
| `/help` | Menú de ayuda interactivo |
| `/botinfo` | Información técnica del bot |
| `/embed` | Crear un embed personalizado |

### ℹ️ Información
| Comando | Descripción |
|---------|-------------|
| `/userinfo [usuario]` | Info detallada de un usuario |
| `/serverinfo` | Info del servidor |
| `/avatar [usuario]` | Avatar con links de descarga |

### 🔨 Moderación
| Comando | Descripción |
|---------|-------------|
| `/ban <usuario> [razón] [días]` | Banear usuario |
| `/kick <usuario> [razón]` | Expulsar usuario |
| `/timeout <usuario> <duración> [razón]` | Timeout temporal |
| `/warn agregar/ver/limpiar` | Sistema de advertencias |
| `/purge <cantidad> [usuario]` | Eliminar mensajes en masa |

### 🎮 Diversión
| Comando | Descripción |
|---------|-------------|
| `/coinflip` | Lanza una moneda |
| `/8ball <pregunta>` | La bola mágica |
| `/poll <pregunta> [opciones]` | Crear encuesta |

---

## ➕ Agregar Nuevos Comandos

Crea un archivo en la carpeta de categoría correspondiente:

```js
// src/commands/utility/micomando.js
const { SlashCommandBuilder } = require('discord.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('micomando')
    .setDescription('Descripción del comando'),

  category: 'utility', // fun | info | moderation | utility
  cooldown: 5,         // segundos

  async execute(interaction, client) {
    await interaction.reply('¡Hola!');
  },
};
```

Luego ejecuta `npm run deploy` para registrar el comando nuevo.

---

## 📝 Logs

Los logs se guardan en la carpeta `logs/`:
- `logs/combined.log` — Todos los logs
- `logs/error.log` — Solo errores

---

## 🔧 Variables de Entorno

| Variable | Descripción | Requerido |
|----------|-------------|-----------|
| `DISCORD_TOKEN` | Token del bot | ✅ |
| `CLIENT_ID` | ID de la aplicación | ✅ |
| `GUILD_ID` | ID del servidor (deploy rápido) | ❌ |
| `MONGODB_URI` | URI de MongoDB | ❌ |
| `BOT_COLOR` | Color principal (hex sin #) | ❌ |
| `LOG_CHANNEL_ID` | ID canal de logs | ❌ |
| `WELCOME_CHANNEL_ID` | ID canal de bienvenidas | ❌ |
| `MOD_ROLE_ID` | ID rol de moderador | ❌ |

---

## 📄 Licencia

MIT — Úsalo libremente.
