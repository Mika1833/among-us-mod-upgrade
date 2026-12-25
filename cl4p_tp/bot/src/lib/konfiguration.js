// Liest alle Einstellungen aus Umgebungsvariablen und bricht früh mit klarer Meldung ab.
function pflicht(env, name) {
    const wert = (env[name] ?? '').trim();
    if (!wert) throw new Error(`Die Einstellung ${name} fehlt. Trage sie in der Datei .env ein.`);
    return wert;
}

function ladeKonfiguration(env = process.env) {
    const geheimnis = pflicht(env, 'PLUGIN_SECRET');
    if (geheimnis.length < 32)
        throw new Error('PLUGIN_SECRET muss mindestens 32 Zeichen haben. Erzeuge es mit: openssl rand -hex 32');

    return {
        token: pflicht(env, 'BOT_TOKEN'),
        guildId: pflicht(env, 'GUILD_ID'),
        geheimnis,
        port: Number(env.PORT || 3000),
        datenbank: env.DB_PFAD || './daten/cl4p_tp.db',
    };
}

module.exports = { ladeKonfiguration };
