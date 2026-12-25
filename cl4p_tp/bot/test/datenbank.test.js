const test = require('node:test');
const assert = require('node:assert/strict');
const { Datenbank } = require('../src/lib/datenbank.js');

function mitSpielern(...namen) {
    const db = new Datenbank(':memory:');
    for (const name of namen) assert.deepEqual(db.loeseCodeEin(db.erzeugeCode(`id-${name}`), name), { ok: true });
    return db;
}

test('zählt Spiele, Kills, Tode und Rauswürfe', () => {
    const db = mitSpielern('Mika', 'Rot');
    db.speichereEreignis({ type: 'start', id: '1', gameId: 'a', players: [{ name: 'mika', impostor: true }, { name: 'Rot', impostor: false }, { name: 'Fremd', impostor: false }] });
    db.speichereEreignis({ type: 'kill', id: '2', gameId: 'a', killer: 'Mika', victim: 'Rot' });
    db.speichereEreignis({ type: 'kill', id: '3', gameId: 'a', killer: 'Mika', victim: 'Fremd' });
    db.speichereEreignis({ type: 'kill', id: '4', gameId: 'a', killer: null, victim: 'Rot' });
    db.speichereEreignis({ type: 'exile', id: '5', gameId: 'a', player: 'Mika' });
    assert.deepEqual({ ...db.statistik('id-Mika') }, { userId: 'id-Mika', name: 'Mika', spiele: 1, impostor: 1, kills: 2, tode: 0, rauswuerfe: 1 });
    assert.equal(db.statistik('id-Rot').tode, 2);
    assert.deepEqual(db.rangliste('tode').map(s => s.name), ['Rot']);
});

test('doppelt gesendete Ereignisse zählen nur einmal', () => {
    const db = mitSpielern('Mika');
    for (let i = 0; i < 2; i++) db.speichereEreignis({ type: 'exile', id: '1', gameId: 'a', player: 'Mika' });
    assert.equal(db.statistik('id-Mika').rauswuerfe, 1);
});

test('Codes laufen ab, gelten einmal, und Namen kann man nicht stehlen', () => {
    const db = mitSpielern('Mika');
    const alt = db.erzeugeCode('x', 0);
    assert.equal(db.loeseCodeEin(alt, 'Neu', 11 * 60 * 1000).grund, 'code');
    const code = db.erzeugeCode('x');
    assert.equal(db.loeseCodeEin(code, ' MIKA ').grund, 'vergeben');
    assert.equal(db.loeseCodeEin(code.toLowerCase(), 'Neu').ok, true);
    assert.equal(db.loeseCodeEin(code, 'Neu').grund, 'code');
});

test('Umbenennen behält die Statistik, Löschen entfernt alles', () => {
    const db = mitSpielern('Mika');
    db.speichereEreignis({ type: 'exile', id: '1', gameId: 'a', player: 'Mika' });
    db.loeseCodeEin(db.erzeugeCode('id-Mika'), 'Mika2');
    assert.equal(db.statistik('id-Mika').rauswuerfe, 1);
    assert.equal(db.loescheNutzer('id-Mika'), true);
    assert.equal(db.statistik('id-Mika'), undefined);
    assert.equal(db.db.prepare('SELECT COUNT(*) AS n FROM ereignisse').get().n, 0);
    assert.equal(db.loescheNutzer('id-Mika'), false);
});

test('unbekannte Kategorien werden abgelehnt', () => {
    assert.throws(() => new Datenbank(':memory:').rangliste('1; DROP TABLE codes'));
});
