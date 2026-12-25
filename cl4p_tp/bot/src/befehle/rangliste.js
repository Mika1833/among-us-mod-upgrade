const { SlashCommandBuilder, EmbedBuilder, escapeMarkdown } = require('discord.js');
const { KATEGORIEN } = require('../lib/datenbank.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('rangliste')
        .setDescription('Zeigt die Top 10.')
        .addStringOption(o => o.setName('kategorie').setDescription('Was soll verglichen werden? (Standard: Rauswürfe)')
            .addChoices(...Object.entries(KATEGORIEN).map(([value, name]) => ({ name, value })))),
    async run(interaction, { db }) {
        const kategorie = interaction.options.getString('kategorie') ?? 'rauswuerfe';
        const zeilen = db.rangliste(kategorie)
            .map((s, i) => `**${i + 1}.** <@${s.userId}> (${escapeMarkdown(s.name)}): **${s[kategorie]}**`);
        await interaction.reply({
            embeds: [new EmbedBuilder()
                .setColor(0xEB8000)
                .setTitle(`Rangliste: ${KATEGORIEN[kategorie]}`)
                .setDescription(zeilen.join('\n') || 'Noch keine Einträge.')],
        });
    },
};
