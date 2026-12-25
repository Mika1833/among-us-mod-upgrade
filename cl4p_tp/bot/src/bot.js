const { Client, Events, GatewayIntentBits } = require('discord.js');
const { ladeKonfiguration } = require('./lib/konfiguration.js');
const { Datenbank } = require('./lib/datenbank.js');
const { erstelleSchnittstelle } = require('./lib/schnittstelle.js');
const { ladeBefehle, erstelleVerteiler } = require('./lib/verteiler.js');

async function start() {
    const konfiguration = ladeKonfiguration();
    const db = new Datenbank(konfiguration.datenbank);
    const befehle = ladeBefehle();

    // "Guilds" genügt: Der Bot liest keine Nachrichten mit und braucht keine besonderen Freigaben.
    const client = new Client({
        intents: [GatewayIntentBits.Guilds],
        allowedMentions: { parse: [] },
    });
    client.on(Events.InteractionCreate, erstelleVerteiler({ befehle, konfiguration, db }));
    client.on(Events.Error, err => console.error('Discord-Fehler:', err));
    client.once(Events.ClientReady, async bereit => {
        try {
            await bereit.application.commands.set([...befehle.values()].map(b => b.data.toJSON()), konfiguration.guildId);
            console.log(`Hi, my name is ${bereit.user.username}. Your command is my desire!`);
        } catch (err) {
            console.error('Befehle konnten nicht angemeldet werden. Stimmt GUILD_ID und ist der Bot auf dem Server?', err.message);
        }
    });

    const schnittstelle = erstelleSchnittstelle({ db, geheimnis: konfiguration.geheimnis });
    schnittstelle.listen(konfiguration.port, () => console.log(`Schnittstelle für die Host-Mod läuft auf Port ${konfiguration.port}`));

    for (const signal of ['SIGINT', 'SIGTERM'])
        process.once(signal, async () => {
            schnittstelle.close();
            schnittstelle.closeAllConnections();
            await client.destroy();
            db.schliesse();
            process.exit(0);
        });

    await client.login(konfiguration.token);
}

start().catch(err => {
    console.error('Start fehlgeschlagen:', err.message);
    process.exit(1);
});
