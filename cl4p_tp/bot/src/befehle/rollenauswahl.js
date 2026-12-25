const {
    SlashCommandBuilder, PermissionFlagsBits, MessageFlags, EmbedBuilder,
    ActionRowBuilder, ButtonBuilder, ButtonStyle,
} = require('discord.js');
const { rollenProblem } = require('../lib/rollen.js');

const MAX_ROLLEN = 10;

const data = new SlashCommandBuilder()
    .setName('rollenauswahl')
    .setDescription('Erstellt eine Nachricht, auf der man sich Rollen per Knopf holt.')
    .addStringOption(o => o.setName('titel').setDescription('Überschrift').setMaxLength(200).setRequired(true))
    .addRoleOption(o => o.setName('rolle1').setDescription('Rolle 1').setRequired(true));
for (let i = 2; i <= MAX_ROLLEN; i++)
    data.addRoleOption(o => o.setName(`rolle${i}`).setDescription(`Rolle ${i}`));
data.addBooleanOption(o => o.setName('mehrere').setDescription('Darf man mehrere Rollen haben? (Standard: nein)'));

module.exports = {
    rechte: PermissionFlagsBits.ManageRoles,
    data,

    async run(interaction) {
        const { guild, member, options } = interaction;
        const rollen = new Map();
        for (let i = 1; i <= MAX_ROLLEN; i++) {
            const rolle = options.getRole(`rolle${i}`);
            if (rolle) rollen.set(rolle.id, rolle);
        }

        const istBesitzer = guild.ownerId === member.id;
        for (const rolle of rollen.values()) {
            const problem = rollenProblem(rolle, guild)
                ?? (!istBesitzer && rolle.position >= member.roles.highest.position ? 'steht nicht unter deiner eigenen Rolle' : null);
            if (problem)
                return interaction.reply({ content: `Die Rolle **${rolle.name}** ${problem}.`, flags: MessageFlags.Ephemeral });
        }

        const modus = options.getBoolean('mehrere') ? 'mehrere' : 'eine';
        const knoepfe = [...rollen.values()].map(rolle => new ButtonBuilder()
            .setCustomId(`rolle:${modus}:${rolle.id}`)
            .setLabel(rolle.name.slice(0, 80))
            .setStyle(ButtonStyle.Primary));
        const zeilen = [];
        for (let i = 0; i < knoepfe.length; i += 5)
            zeilen.push(new ActionRowBuilder().addComponents(knoepfe.slice(i, i + 5)));

        await interaction.channel.send({
            embeds: [new EmbedBuilder()
                .setColor(0xEB8000)
                .setTitle(options.getString('titel'))
                .setDescription(modus === 'eine'
                    ? 'Klick auf deine Rolle. Ein weiterer Klick entfernt sie wieder. Es geht nur eine gleichzeitig.'
                    : 'Klick auf deine Rollen. Ein weiterer Klick entfernt sie wieder.')],
            components: zeilen,
        });
        await interaction.reply({ content: 'Fertisch!', flags: MessageFlags.Ephemeral });
    },

    // Alle nötigen Angaben stecken im Knopf, deshalb funktioniert er auch nach einem Neustart.
    async knopf(interaction) {
        const [, modus, rollenId] = interaction.customId.split(':');
        const { guild, member } = interaction;
        const rolle = guild.roles.cache.get(rollenId);
        const problem = rolle ? rollenProblem(rolle, guild) : 'gibt es nicht mehr';
        if (problem)
            return interaction.reply({ content: `Diese Rolle ${problem}. Sag bitte einem Admin Bescheid.`, flags: MessageFlags.Ephemeral });

        await interaction.deferReply({ flags: MessageFlags.Ephemeral });
        if (member.roles.cache.has(rollenId)) {
            await member.roles.remove(rollenId);
            return interaction.editReply(`Rolle **${rolle.name}** entfernt.`);
        }

        if (modus === 'eine') {
            const andere = interaction.message.components
                .flatMap(zeile => zeile.components)
                .map(k => k.customId?.split(':')[2])
                .filter(id => id && id !== rollenId && member.roles.cache.has(id));
            if (andere.length) await member.roles.remove(andere);
        }
        await member.roles.add(rollenId);
        await interaction.editReply(`Du hast jetzt die Rolle **${rolle.name}**. Viel Spaß!`);
    },
};
