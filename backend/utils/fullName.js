/** Display name; falls back to the email for accounts without a name. */
module.exports = (user) =>
  [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.email || '';
