const { SlashCommandBuilder, MessageFlags } = require('discord.js');

module.exports = {
    abklingzeit: 10,
    data: new SlashCommandBuilder().setName('verknuepfen').setDescription('Verbindet dich mit deinem Among-Us-Namen, damit ich mitzählen kann.'),
    async run(interaction, { db }) {
        const code = db.erzeugeCode(interaction.user.id);
        await interaction.reply({
            flags: MessageFlags.Ephemeral,
            content: `Schreib in den nächsten 10 Minuten in den Lobby-Chat, wenn der Host die Statistik-Mod hat:\n\`\`\`\n!link ${code}\n\`\`\``
                + 'Danach zähle ich deine Spiele, Kills, Tode und Rauswürfe unter diesem Spielnamen. '
                + 'Alle auf diesem Discord können die Zahlen sehen. Mit `/daten-loeschen` entfernst du alles wieder.\n'
                + 'Neuer Spielname? Einfach noch einmal verknüpfen, deine Statistik bleibt erhalten.',
        });
    },
};
