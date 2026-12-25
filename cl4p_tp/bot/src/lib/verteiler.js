const fs = require('node:fs');
const path = require('node:path');
const { MessageFlags } = require('discord.js');

function ladeBefehle(ordner = path.join(__dirname, '..', 'befehle')) {
    const befehle = new Map();
    for (const datei of fs.readdirSync(ordner).filter(d => d.endsWith('.js'))) {
        const befehl = require(path.join(ordner, datei));
        befehle.set(befehl.data.name, befehl);
        // Discord blendet den Befehl für alle ohne dieses Recht aus. Geprüft wird unten trotzdem noch einmal.
        if (befehl.rechte) befehl.data.setDefaultMemberPermissions(befehl.rechte);
    }
    return befehle;
}

function erstelleVerteiler({ befehle, konfiguration, db }) {
    const letzteNutzung = new Map();

    return async interaction => {
        const antworte = content => {
            const nachricht = { content, flags: MessageFlags.Ephemeral };
            return interaction.deferred || interaction.replied ? interaction.followUp(nachricht) : interaction.reply(nachricht);
        };
        try {
            if (!interaction.inCachedGuild() || interaction.guildId !== konfiguration.guildId) return;

            if (interaction.isButton()) {
                if (interaction.customId.startsWith('rolle:')) await befehle.get('rollenauswahl').knopf(interaction);
                return;
            }
            if (!interaction.isChatInputCommand()) return;

            const befehl = befehle.get(interaction.commandName);
            if (!befehl) return;
            if (befehl.rechte && !interaction.memberPermissions.has(befehl.rechte))
                return await antworte('Das steht ganz weit oben auf meiner Not-To-Do-Liste! Nur für VIPs!');

            const id = `${interaction.commandName}:${interaction.user.id}`;
            const wartezeit = (letzteNutzung.get(id) ?? 0) + (befehl.abklingzeit ?? 2) * 1000 - Date.now();
            if (wartezeit > 0) return await antworte(`Nicht so schnell! Noch ${Math.ceil(wartezeit / 1000)} Sekunde(n).`);
            letzteNutzung.set(id, Date.now());

            await befehl.run(interaction, { konfiguration, db });
        } catch (err) {
            // 50001/50013: Dem Bot fehlen in Discord Rechte.
            const rechte = err.code === 50001 || err.code === 50013;
            console.error(`Fehler bei ${interaction.commandName ?? interaction.customId}:`, err);
            await antworte(rechte ? 'Dafür fehlen mir hier die Rechte.' : 'Da ist etwas schiefgegangen. Wub, Wub!')
                .catch(e => console.error('Antwort fehlgeschlagen:', e.message));
        }
    };
}

module.exports = { ladeBefehle, erstelleVerteiler };
