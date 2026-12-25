const { SlashCommandBuilder, MessageFlags, EmbedBuilder, escapeMarkdown } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('stats')
        .setDescription('Zeigt, wie oft jemand getötet und herausgeworfen wurde.')
        .addUserOption(o => o.setName('person').setDescription('Wessen Statistik? (Standard: deine)')),
    async run(interaction, { db }) {
        const person = interaction.options.getUser('person') ?? interaction.user;
        const s = db.statistik(person.id);
        if (!s)
            return interaction.reply({
                flags: MessageFlags.Ephemeral,
                content: person.id === interaction.user.id
                    ? 'Dich kenne ich noch nicht. Starte mit `/verknuepfen`.'
                    : 'Diese Person hat sich noch nicht verknüpft.',
            });

        const schnitt = wert => (s.spiele ? ` (${(wert / s.spiele).toFixed(2).replace('.', ',')} pro Spiel)` : '');
        await interaction.reply({
            embeds: [new EmbedBuilder()
                .setColor(0xEB8000)
                .setTitle(`Statistik von ${escapeMarkdown(s.name)}`)
                .setThumbnail(person.displayAvatarURL())
                .addFields(
                    { name: '🗳️ Herausgeworfen', value: `${s.rauswuerfe}${schnitt(s.rauswuerfe)}` },
                    { name: '💀 Getötet worden', value: `${s.tode}${schnitt(s.tode)}` },
                    { name: '🔪 Kills', value: `${s.kills}` },
                    { name: '🎮 Spiele', value: `${s.spiele}, davon ${s.impostor} als Impostor` },
                )],
        });
    },
};
