const test = require('node:test');
const assert = require('node:assert/strict');
const { Datenbank } = require('../src/lib/datenbank.js');
const { erstelleSchnittstelle } = require('../src/lib/schnittstelle.js');

test('Schnittstelle prüft Schlüssel und Inhalt', async t => {
    const db = new Datenbank(':memory:');
    const server = erstelleSchnittstelle({ db, geheimnis: 'geheim' });
    await new Promise(r => server.listen(0, '127.0.0.1', r));
    t.after(() => { server.closeAllConnections(); server.close(); });
    const sende = async (pfad, inhalt, schluessel = 'geheim') => {
        const r = await fetch(`http://127.0.0.1:${server.address().port}${pfad}`, {
            method: 'POST', headers: { authorization: `Bearer ${schluessel}` },
            body: typeof inhalt === 'string' ? inhalt : JSON.stringify(inhalt),
        });
        return { status: r.status, ...(await r.json()) };
    };

    const code = db.erzeugeCode('1');
    assert.equal((await sende('/link', { code, name: 'Mika' }, 'falsch')).status, 401);
    assert.deepEqual(await sende('/link', { code, name: 'Mika' }), { status: 200, ok: true });
    assert.equal((await sende('/events', { type: 'exile', id: 'a', gameId: 'g', player: 'Mika' })).status, 200);
    assert.equal(db.statistik('1').rauswuerfe, 1);
    assert.equal((await sende('/events', { type: 'exile', id: 'b', gameId: 'g' })).status, 400);
    assert.equal((await sende('/events', 'null')).status, 400);
    assert.equal((await sende('/events', '{kaputt')).status, 400);
    assert.equal((await sende('/events', 'x'.repeat(20000))).status, 413);
    assert.equal((await sende('/anderes', {})).status, 404);
});
