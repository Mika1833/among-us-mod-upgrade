const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('daten-loeschen')
        .setDescription('Löscht deine Verknüpfung und deine gesamte Statistik.')
        .addBooleanOption(o => o.setName('sicher').setDescription('Wirklich löschen? Das geht nicht rückgängig.').setRequired(true))
        .addUserOption(o => o.setName('person').setDescription('Nur für Admins: Daten einer anderen Person löschen')),
    async run(interaction, { db }) {
        const antworte = content => interaction.reply({ content, flags: MessageFlags.Ephemeral });
        const person = interaction.options.getUser('person') ?? interaction.user;
        if (person.id !== interaction.user.id && !interaction.memberPermissions.has(PermissionFlagsBits.ManageGuild))
            return antworte('Das steht ganz weit oben auf meiner Not-To-Do-Liste! Nur für VIPs!');
        if (!interaction.options.getBoolean('sicher')) return antworte('Nichts gelöscht.');
        return antworte(db.loescheNutzer(person.id) ? 'Alle Daten sind gelöscht.' : 'Es waren keine Daten gespeichert.');
    },
};
