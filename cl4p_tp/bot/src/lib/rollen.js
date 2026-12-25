const { PermissionFlagsBits } = require('discord.js');

// Rollen mit einem dieser Rechte darf sich niemand per Knopf selbst geben.
const HEIKLE_RECHTE = [
    PermissionFlagsBits.Administrator, PermissionFlagsBits.ManageGuild, PermissionFlagsBits.ManageRoles,
    PermissionFlagsBits.ManageChannels, PermissionFlagsBits.ManageMessages, PermissionFlagsBits.ManageWebhooks,
    PermissionFlagsBits.ManageThreads, PermissionFlagsBits.ManageNicknames, PermissionFlagsBits.ManageEvents,
    PermissionFlagsBits.ManageGuildExpressions, PermissionFlagsBits.KickMembers, PermissionFlagsBits.BanMembers,
    PermissionFlagsBits.ModerateMembers, PermissionFlagsBits.MuteMembers, PermissionFlagsBits.DeafenMembers,
    PermissionFlagsBits.MoveMembers, PermissionFlagsBits.MentionEveryone, PermissionFlagsBits.ViewAuditLog,
];

// Gibt den Grund zurück, warum eine Rolle nicht angeboten werden darf, sonst null.
function rollenProblem(rolle, guild) {
    if (rolle.id === guild.id || rolle.managed) return 'kann nicht vergeben werden';
    if (rolle.permissions.any(HEIKLE_RECHTE)) return 'hat Moderationsrechte';
    if (rolle.position >= guild.members.me.roles.highest.position) return 'steht über meiner eigenen Rolle';
    return null;
}

module.exports = { rollenProblem };
