const { SlashCommandBuilder, PermissionFlagsBits, MessageFlags } = require('discord.js');

module.exports = {
    rechte: PermissionFlagsBits.ManageMessages,
    data: new SlashCommandBuilder()
        .setName('clear')
        .setDescription('Löscht Nachrichten in diesem Kanal (höchstens 14 Tage alt).')
        .addSubcommand(s => s.setName('anzahl').setDescription('Löscht die letzten Nachrichten.')
            .addIntegerOption(o => o.setName('zahl').setDescription('Wie viele?').setMinValue(1).setMaxValue(100).setRequired(true)))
        .addSubcommand(s => s.setName('alles').setDescription('Leert den ganzen Kanal.')
            .addBooleanOption(o => o.setName('sicher').setDescription('Wirklich alles löschen?').setRequired(true))),
    async run(interaction) {
        const alles = interaction.options.getSubcommand() === 'alles';
        if (alles && !interaction.options.getBoolean('sicher'))
            return interaction.reply({ content: 'Puh, nichts gelöscht.', flags: MessageFlags.Ephemeral });

        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        let geloescht = 0;
        if (alles) {
            // Die Obergrenze verhindert, dass der Befehl endlos läuft.
            for (let i = 0; i < 50; i++) {
                const { size } = await interaction.channel.bulkDelete(100, true);
                geloescht += size;
                if (size < 100) break;
            }
        } else {
            geloescht = (await interaction.channel.bulkDelete(interaction.options.getInteger('zahl'), true)).size;
        }
        await interaction.editReply(`${geloescht} Nachricht(en) gelöscht.`);
    },
};
