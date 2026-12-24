const { User, Department } = require('../models');
const PERMISSIONS = require('../constants/permissions');

/**
 * Whether the requester may enrol or notify the given users.
 * Org-wide roles may act on anyone; other roles only on members of
 * departments they manage (and on themselves).
 */
async function canActOnUsers(actor, userIds) {
  const orgWide = [PERMISSIONS.MANAGE_USERS, PERMISSIONS.MANAGE_SYSTEM_SETTINGS]
    .some((permission) => actor.permissions.includes(permission));
  if (orgWide) return true;

  const others = [...new Set(userIds)].filter((id) => id !== actor.id);
  if (others.length === 0) return true;

  const teamCount = await User.count({
    where: { id: others },
    include: [{
      model: Department,
      as: 'department',
      where: { managerId: actor.id },
      required: true,
    }],
  });
  return teamCount === others.length;
}

module.exports = { canActOnUsers };
