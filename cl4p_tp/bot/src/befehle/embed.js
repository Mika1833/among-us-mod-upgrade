const path = require('node:path');
const {
    SlashCommandBuilder, PermissionFlagsBits, MessageFlags, EmbedBuilder, AttachmentBuilder,
    ActionRowBuilder, ButtonBuilder, ButtonStyle,
} = require('discord.js');
const { rollenProblem } = require('../lib/rollen.js');

const BILD = path.join(__dirname, '..', 'bot_img.jpg');

const amongUs = region => new EmbedBuilder()
    .setColor(0xEB8000)
    .setTitle('So spielst du bei uns mit')
    .setDescription('Wir spielen Among Us am PC mit der Mod **The Other Roles**. Alle brauchen dieselbe Mod-Version.')
    .addFields(
        { name: '1. Region wählen', value: `Wähle im Online-Menü die Region **${region}** und tritt mit dem Lobby-Code bei.` },
        { name: '2. Statistik (freiwillig)', value: 'Gib hier `/verknuepfen` ein und schreib den Code in den Lobby-Chat. Dann zähle ich deine Tode, Kills und Rauswürfe.' },
        { name: 'Nicht vergessen', value: 'Eine zusätzliche Mod braucht dafür nur der Host.' },
    );

const willkommen = () => new EmbedBuilder()
    .setColor(0x005555)
    .setTitle('Herzlich Willkommen!')
    .setDescription('Schön, dass du hier bist. Ich bin Clap-Trap und der Bot dieses Servers.\nIch mache das, worauf keiner Bock hat.')
    .setThumbnail('attachment://bot_img.jpg');

module.exports = {
    rechte: PermissionFlagsBits.ManageGuild,
    data: new SlashCommandBuilder()
        .setName('embed')
        .setDescription('Postet eine vorbereitete Nachricht.')
        .addSubcommand(s => s.setName('amongus').setDescription('Anleitung zum Mitspielen')
            .addStringOption(o => o.setName('region').setDescription('Name der Region im Spiel').setMaxLength(50).setRequired(true)))
        .addSubcommand(s => s.setName('willkommen').setDescription('Begrüßung')
            .addRoleOption(o => o.setName('rolle').setDescription('Rolle, die man per Häkchen bekommt'))),
    async run(interaction) {
        if (interaction.options.getSubcommand() === 'amongus') {
            await interaction.channel.send({ embeds: [amongUs(interaction.options.getString('region'))] });
        } else {
            const rolle = interaction.options.getRole('rolle');
            const problem = rolle && (rollenProblem(rolle, interaction.guild)
                ?? (interaction.guild.ownerId !== interaction.member.id && rolle.position >= interaction.member.roles.highest.position
                    ? 'steht nicht unter deiner eigenen Rolle' : null));
            if (problem)
                return interaction.reply({ content: `Die Rolle **${rolle.name}** ${problem}.`, flags: MessageFlags.Ephemeral });

            const embed = willkommen();
            if (rolle) embed.setFooter({ text: "Klick auf's Häkchen, um auf den Server zu kommen." });
            await interaction.channel.send({
                embeds: [embed],
                files: [new AttachmentBuilder(BILD, { name: 'bot_img.jpg' })],
                components: rolle ? [new ActionRowBuilder().addComponents(new ButtonBuilder()
                    .setCustomId(`rolle:mehrere:${rolle.id}`).setEmoji('✅').setStyle(ButtonStyle.Success))] : [],
            });
        }
        await interaction.reply({ content: 'Fertisch!', flags: MessageFlags.Ephemeral });
    },
};
