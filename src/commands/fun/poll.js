const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

const EMOJIS = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

module.exports = {
  data: new SlashCommandBuilder()
    .setName('poll')
    .setDescription('Crea una encuesta')
    .addStringOption(opt =>
      opt.setName('pregunta').setDescription('Pregunta de la encuesta').setRequired(true)
    )
    .addStringOption(opt =>
      opt.setName('opciones')
        .setDescription('Opciones separadas por | (ej: Opción1 | Opción2 | Opción3)')
        .setRequired(false)
    ),

  category: 'fun',
  cooldown: 30,

  async execute(interaction) {
    const question = interaction.options.getString('pregunta');
    const optionsRaw = interaction.options.getString('opciones');

    await interaction.deferReply();

    // Si no hay opciones, es encuesta simple Sí/No
    if (!optionsRaw) {
      const embed = new EmbedBuilder()
        .setColor(`#${process.env.BOT_COLOR || '5865F2'}`)
        .setTitle('📊 Encuesta')
        .setDescription(`**${question}**`)
        .setFooter({ text: `Encuesta creada por ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL({ dynamic: true }) })
        .setTimestamp();

      const msg = await interaction.editReply({ embeds: [embed] });
      await msg.react('✅');
      await msg.react('❌');
      return;
    }

    // Encuesta con opciones
    const options = optionsRaw.split('|').map(o => o.trim()).filter(Boolean).slice(0, 10);

    if (options.length < 2) {
      return interaction.editReply({
        content: '❌ Necesitas al menos 2 opciones separadas por `|`.',
      });
    }

    const embed = new EmbedBuilder()
      .setColor(`#${process.env.BOT_COLOR || '5865F2'}`)
      .setTitle('📊 Encuesta')
      .setDescription(
        `**${question}**\n\n` +
        options.map((opt, i) => `${EMOJIS[i]} ${opt}`).join('\n')
      )
      .setFooter({ text: `Encuesta creada por ${interaction.user.tag} • ${options.length} opciones`, iconURL: interaction.user.displayAvatarURL({ dynamic: true }) })
      .setTimestamp();

    const msg = await interaction.editReply({ embeds: [embed] });

    // Añadir reacciones
    for (let i = 0; i < options.length; i++) {
      await msg.react(EMOJIS[i]);
    }
  },
};
