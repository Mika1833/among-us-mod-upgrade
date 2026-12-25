const test = require('node:test');
const assert = require('node:assert/strict');
const { PermissionsBitField, PermissionFlagsBits: P } = require('discord.js');
const { Datenbank } = require('../src/lib/datenbank.js');
const { ladeBefehle, erstelleVerteiler } = require('../src/lib/verteiler.js');

const befehle = ladeBefehle();
const neuerVerteiler = db => erstelleVerteiler({ befehle, konfiguration: { guildId: 'g' }, db });

function interaktion(commandName, { rechte = [], optionen = {}, ...rest } = {}) {
    const antworten = [];
    const merke = async a => { antworten.push(typeof a === 'string' ? a : a.content ?? a); };
    return {
        antworten, commandName, guildId: 'g', user: { id: 'u', displayAvatarURL: () => 'https://example.com/a.png' },
        memberPermissions: new PermissionsBitField(rechte),
        inCachedGuild: () => true, isButton: () => false, isChatInputCommand: () => true,
        options: Object.fromEntries(['getUser', 'getBoolean', 'getString', 'getInteger', 'getRole', 'getSubcommand']
            .map(f => [f, name => optionen[name ?? 'sub'] ?? null])),
        reply: merke, followUp: merke, editReply: merke,
        async deferReply() { this.deferred = true; },
        ...rest,
    };
}

test('alle Befehle ergeben gültige Discord-Definitionen', () => {
    assert.equal(befehle.size, 8);
    for (const b of befehle.values()) assert.ok(b.data.toJSON().description);
    for (const name of ['clear', 'embed', 'rollenauswahl']) assert.ok(befehle.get(name).data.toJSON().default_member_permissions);
});

test('ohne Rechte wird nichts gelöscht', async () => {
    let geloescht = 0;
    const channel = { bulkDelete: async () => { geloescht++; return { size: 5 }; } };
    const optionen = { sub: 'alles', sicher: true };
    await neuerVerteiler()(interaktion('clear', { channel, optionen }));
    assert.equal(geloescht, 0);
    await neuerVerteiler()(interaktion('clear', { channel, optionen, rechte: [P.ManageMessages] }));
    assert.equal(geloescht, 1);
});

test('Fehler in einem Befehl werden gemeldet statt den Bot zu beenden', async t => {
    t.mock.method(console, 'error', () => {});
    const channel = { bulkDelete: async () => { throw Object.assign(new Error('Missing Permissions'), { code: 50013 }); } };
    const i = interaktion('clear', { channel, optionen: { sub: 'alles', sicher: true }, rechte: [P.ManageMessages] });
    await neuerVerteiler()(i);
    assert.match(i.antworten[0], /fehlen mir hier die Rechte/);
});

test('verknuepfen, stats, rangliste und fremde Daten löschen', async () => {
    const db = new Datenbank(':memory:');
    const verteiler = neuerVerteiler(db);
    const i = interaktion('verknuepfen');
    await verteiler(i);
    const code = i.antworten[0].match(/!link (\w{6})/)[1];
    db.loeseCodeEin(code, 'Mi_ka');
    db.speichereEreignis({ type: 'exile', id: '1', gameId: 'a', player: 'Mi_ka' });
    const s = interaktion('stats');
    await verteiler(s);
    assert.match(s.antworten[0].embeds[0].data.fields[0].value, /^1/);
    const r = interaktion('rangliste');
    await verteiler(r);
    assert.match(r.antworten[0].embeds[0].data.description, /<@u>.*\*\*1\*\*/);
    await neuerVerteiler(db)(interaktion('daten-loeschen', { user: { id: 'fremd' }, optionen: { person: { id: 'u' }, sicher: true } }));
    assert.ok(db.statistik('u'));
});

function rolle(id, position, rechte = []) {
    return { id, name: id, position, managed: false, permissions: new PermissionsBitField(rechte) };
}
function guildMit(...rollen) {
    return { id: 'g', ownerId: 'chef', members: { me: { roles: { highest: rolle('bot', 10) } } }, roles: { cache: new Map(rollen.map(r => [r.id, r])) } };
}

test('rollenauswahl verweigert gefährliche und zu hohe Rollen', async () => {
    const member = { id: 'u', roles: { highest: rolle('mod', 5) } };
    for (const [r, muster] of [
        [rolle('admin', 1, [P.Administrator]), /Moderationsrechte/],
        [rolle('hoch', 11), /über meiner/],
        [rolle('mittel', 5), /unter deiner/],
    ]) {
        const i = interaktion('rollenauswahl', { guild: guildMit(r), member, optionen: { titel: 't', rolle1: r }, rechte: [P.ManageRoles] });
        await neuerVerteiler()(i);
        assert.match(i.antworten[0], muster);
    }
});

test('Rollen-Knopf tauscht die Rolle und prüft die Rechte erneut', async () => {
    const a = rolle('a', 1), b = rolle('b', 2);
    const hat = new Set(['a']);
    const roles = { cache: hat, add: async id => hat.add(id), remove: async ids => [ids].flat().forEach(id => hat.delete(id)) };
    const klick = id => neuerVerteiler()(interaktion(undefined, {
        isButton: () => true, customId: `rolle:eine:${id}`, guild: guildMit(a, b), member: { roles },
        message: { components: [{ components: [{ customId: 'rolle:eine:a' }, { customId: 'rolle:eine:b' }] }] },
    }));
    await klick('b');
    assert.deepEqual([...hat], ['b']);
    await klick('b');
    assert.deepEqual([...hat], []);
    a.permissions = new PermissionsBitField([P.BanMembers]);
    await klick('a');
    assert.deepEqual([...hat], []);
});
