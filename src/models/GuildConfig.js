const mongoose = require('mongoose');

const guildConfigSchema = new mongoose.Schema({
  guildId: { type: String, required: true, unique: true },
  prefix: { type: String, default: '!' },
  welcomeChannelId: { type: String, default: null },
  logChannelId: { type: String, default: null },
  modRoleId: { type: String, default: null },
  muteRoleId: { type: String, default: null },
  autoRole: { type: String, default: null },
  language: { type: String, default: 'es' },
  antiSpam: { type: Boolean, default: false },
  antiLinks: { type: Boolean, default: false },
}, {
  timestamps: true,
});

// Método estático para obtener o crear configuración
guildConfigSchema.statics.getOrCreate = async function(guildId) {
  let config = await this.findOne({ guildId });
  if (!config) {
    config = await this.create({ guildId });
  }
  return config;
};

module.exports = mongoose.model('GuildConfig', guildConfigSchema);
