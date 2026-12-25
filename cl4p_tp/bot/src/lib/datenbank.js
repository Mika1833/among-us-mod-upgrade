const { DatabaseSync } = require('node:sqlite');
const { randomInt } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const CODE_GUELTIG_MS = 10 * 60 * 1000;
const CODE_ZEICHEN = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // ohne I, O, 0, 1

// Spielnamen werden ohne Rücksicht auf Groß-/Kleinschreibung verglichen.
const schluessel = name => name.normalize('NFKC').trim().toLowerCase();

const KATEGORIEN = {
    rauswuerfe: 'Rauswürfe',
    tode: 'Tode',
    kills: 'Kills',
    spiele: 'Spiele',
};

const STATISTIK_SQL = `
    SELECT v.user_id AS userId, v.name AS name,
        (SELECT COUNT(*) FROM teilnahmen t WHERE t.user_id = v.user_id) AS spiele,
        (SELECT COUNT(*) FROM teilnahmen t WHERE t.user_id = v.user_id AND t.impostor = 1) AS impostor,
        (SELECT COUNT(*) FROM ereignisse e WHERE e.user_id = v.user_id AND e.art = 'kill') AS kills,
        (SELECT COUNT(*) FROM ereignisse e WHERE e.user_id = v.user_id AND e.art = 'tod') AS tode,
        (SELECT COUNT(*) FROM ereignisse e WHERE e.user_id = v.user_id AND e.art = 'rauswurf') AS rauswuerfe
    FROM verknuepfungen v`;

class Datenbank {
    constructor(datei) {
        if (datei !== ':memory:') fs.mkdirSync(path.dirname(datei), { recursive: true });
        this.db = new DatabaseSync(datei);
        this.db.exec(`
            PRAGMA journal_mode = WAL;
            PRAGMA secure_delete = ON;
            CREATE TABLE IF NOT EXISTS verknuepfungen (
                user_id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                name_key TEXT NOT NULL UNIQUE
            );
            CREATE TABLE IF NOT EXISTS codes (
                user_id TEXT PRIMARY KEY,
                code TEXT NOT NULL UNIQUE,
                gueltig_bis INTEGER NOT NULL
            );
            CREATE TABLE IF NOT EXISTS teilnahmen (
                spiel_id TEXT NOT NULL,
                user_id TEXT NOT NULL,
                impostor INTEGER NOT NULL,
                zeit INTEGER NOT NULL,
                PRIMARY KEY (spiel_id, user_id)
            );
            CREATE TABLE IF NOT EXISTS ereignisse (
                ereignis_id TEXT NOT NULL,
                art TEXT NOT NULL,
                user_id TEXT NOT NULL,
                spiel_id TEXT NOT NULL,
                zeit INTEGER NOT NULL,
                PRIMARY KEY (ereignis_id, art)
            );
            CREATE INDEX IF NOT EXISTS ereignisse_user ON ereignisse (user_id, art);
            CREATE INDEX IF NOT EXISTS teilnahmen_user ON teilnahmen (user_id);
        `);
    }

    transaktion(fn) {
        this.db.exec('BEGIN IMMEDIATE');
        try {
            const ergebnis = fn();
            this.db.exec('COMMIT');
            return ergebnis;
        } catch (err) {
            this.db.exec('ROLLBACK');
            throw err;
        }
    }

    erzeugeCode(userId, jetzt = Date.now()) {
        this.db.prepare('DELETE FROM codes WHERE gueltig_bis < ?').run(jetzt);
        const code = Array.from({ length: 6 }, () => CODE_ZEICHEN[randomInt(CODE_ZEICHEN.length)]).join('');
        this.db.prepare('INSERT OR REPLACE INTO codes (user_id, code, gueltig_bis) VALUES (?, ?, ?)')
            .run(userId, code, jetzt + CODE_GUELTIG_MS);
        return code;
    }

    // Wird aufgerufen, wenn jemand im Spiel "!link CODE" schreibt.
    loeseCodeEin(code, name, jetzt = Date.now()) {
        return this.transaktion(() => {
            const zeile = this.db.prepare('SELECT user_id FROM codes WHERE code = ? AND gueltig_bis >= ?')
                .get(code.trim().toUpperCase(), jetzt);
            if (!zeile) return { ok: false, grund: 'code' };

            const besitzer = this.db.prepare('SELECT user_id FROM verknuepfungen WHERE name_key = ?').get(schluessel(name));
            if (besitzer && besitzer.user_id !== zeile.user_id) return { ok: false, grund: 'vergeben' };

            this.db.prepare(`INSERT INTO verknuepfungen (user_id, name, name_key) VALUES (?, ?, ?)
                ON CONFLICT (user_id) DO UPDATE SET name = excluded.name, name_key = excluded.name_key`)
                .run(zeile.user_id, name.trim(), schluessel(name));
            this.db.prepare('DELETE FROM codes WHERE user_id = ?').run(zeile.user_id);
            return { ok: true };
        });
    }

    // Entfernt alles, was über eine Person gespeichert ist.
    loescheNutzer(userId) {
        return this.transaktion(() => {
            let anzahl = 0;
            for (const tabelle of ['verknuepfungen', 'codes', 'teilnahmen', 'ereignisse'])
                anzahl += Number(this.db.prepare(`DELETE FROM ${tabelle} WHERE user_id = ?`).run(userId).changes);
            return anzahl > 0;
        });
    }

    // Nicht verknüpfte Spieler werden bewusst nicht gespeichert.
    speichereEreignis(e, jetzt = Date.now()) {
        const nutzer = name => this.db.prepare('SELECT user_id FROM verknuepfungen WHERE name_key = ?').get(schluessel(name))?.user_id;
        const merke = (art, name) => {
            const userId = name && nutzer(name);
            if (userId)
                this.db.prepare('INSERT OR IGNORE INTO ereignisse (ereignis_id, art, user_id, spiel_id, zeit) VALUES (?, ?, ?, ?, ?)')
                    .run(e.id, art, userId, e.gameId, jetzt);
        };

        this.transaktion(() => {
            if (e.type === 'start') {
                for (const spieler of e.players) {
                    const userId = nutzer(spieler.name);
                    if (userId)
                        this.db.prepare('INSERT OR IGNORE INTO teilnahmen (spiel_id, user_id, impostor, zeit) VALUES (?, ?, ?, ?)')
                            .run(e.gameId, userId, spieler.impostor ? 1 : 0, jetzt);
                }
            } else if (e.type === 'kill') {
                merke('kill', e.killer);
                merke('tod', e.victim);
            } else if (e.type === 'exile') {
                merke('rauswurf', e.player);
            }
        });
    }

    statistik(userId) {
        return this.db.prepare(`${STATISTIK_SQL} WHERE v.user_id = ?`).get(userId);
    }

    rangliste(kategorie, limit = 10) {
        if (!Object.hasOwn(KATEGORIEN, kategorie)) throw new Error(`Unbekannte Kategorie: ${kategorie}`);
        return this.db.prepare(`SELECT * FROM (${STATISTIK_SQL}) WHERE ${kategorie} > 0 ORDER BY ${kategorie} DESC, spiele ASC LIMIT ?`).all(limit);
    }

    schliesse() {
        this.db.close();
    }
}

module.exports = { Datenbank, KATEGORIEN };
