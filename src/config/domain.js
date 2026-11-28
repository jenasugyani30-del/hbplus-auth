// src/config/domain.js
// Change ALLOWED_DOMAIN to restrict login to a different domain.
// export const ALLOWED_DOMAIN = '@hbplus.fit';
export const ALLOWED_DOMAIN = '@hbplus.fit';

export const isAllowedDomain = (email = '') =>
  email.toLowerCase().endsWith(ALLOWED_DOMAIN.toLowerCase());
