/**
 * Escapes special regular expression characters in user-supplied search strings.
 */
export const escapeRegex = (value = '') =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

