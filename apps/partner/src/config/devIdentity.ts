export function getPartnerId() {
  const partnerId = import.meta.env.VITE_DEV_PARTNER_ID;
  if (!partnerId || partnerId.trim() === '') {
    throw new Error('Missing VITE_DEV_PARTNER_ID for development actions.');
  }

  return partnerId.trim();
}
