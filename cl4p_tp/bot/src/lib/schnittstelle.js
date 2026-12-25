// Kleine HTTP-Schnittstelle, über die die Host-Mod Ereignisse meldet.
// Von außen ist sie nur über Caddy (HTTPS) erreichbar, geschützt durch PLUGIN_SECRET.
const http = require('node:http');
const { createHash, timingSafeEqual } = require('node:crypto');

const MAX_BYTES = 16 * 1024;
const text = (w, max = 64) => typeof w === 'string' && w.trim().length > 0 && w.length <= max;

function istGueltig(e) {
    if (!e || typeof e !== 'object' || !text(e.id) || !text(e.gameId)) return false;
    switch (e.type) {
        case 'start':
            return Array.isArray(e.players) && e.players.length <= 100
                && e.players.every(s => s && text(s.name) && typeof s.impostor === 'boolean');
        case 'kill': return [e.killer, e.victim].every(n => n === null || text(n)); // null: Name war nicht eindeutig
        case 'exile': return text(e.player);
        default: return false;
    }
}

async function leseJson(req) {
    const teile = [];
    let groesse = 0;
    for await (const teil of req) {
        groesse += teil.length;
        if (groesse > MAX_BYTES) throw Object.assign(new Error('zu groß'), { status: 413 });
        teile.push(teil);
    }
    try {
        return JSON.parse(Buffer.concat(teile).toString('utf8'));
    } catch {
        throw Object.assign(new Error('kein gültiges JSON'), { status: 400 });
    }
}

function erstelleSchnittstelle({ db, geheimnis }) {
    const hash = wert => createHash('sha256').update(wert).digest();
    const erwartet = hash(`Bearer ${geheimnis}`);

    return http.createServer(async (req, res) => {
        const antworte = (status, inhalt) => {
            res.writeHead(status, { 'content-type': 'application/json' });
            res.end(JSON.stringify(inhalt));
        };
        try {
            if (req.method === 'GET' && req.url === '/health') return antworte(200, { ok: true });
            if (!timingSafeEqual(hash(req.headers.authorization ?? ''), erwartet)) return antworte(401, { ok: false });
            if (req.method !== 'POST') return antworte(404, { ok: false });

            const daten = await leseJson(req);
            if (req.url === '/events') {
                if (!istGueltig(daten)) return antworte(400, { ok: false });
                db.speichereEreignis(daten);
                return antworte(200, { ok: true });
            }
            if (req.url === '/link') {
                if (!text(daten?.code, 16) || !text(daten?.name)) return antworte(400, { ok: false });
                return antworte(200, db.loeseCodeEin(daten.code, daten.name));
            }
            return antworte(404, { ok: false });
        } catch (err) {
            if (!err.status) console.error('Fehler in der Schnittstelle:', err);
            if (!res.headersSent) antworte(err.status ?? 500, { ok: false });
        }
    });
}

module.exports = { erstelleSchnittstelle };
