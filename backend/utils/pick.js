/** Copy only the listed keys, so clients cannot set arbitrary columns. */
module.exports = (source = {}, keys) =>
  Object.fromEntries(keys.filter((key) => source[key] !== undefined).map((key) => [key, source[key]]));
