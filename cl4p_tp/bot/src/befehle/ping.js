const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder().setName('ping').setDescription('Mit CL4P-TP herumalbern.'),
    async run(interaction) {
        await interaction.reply(`Pong! Wub, Wub! (${Math.max(0, Math.round(interaction.client.ws.ping))} ms)`);
    },
};
