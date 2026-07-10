export function getBusinessActorId() {
  const actorId = import.meta.env.VITE_DEV_BUSINESS_ACTOR_ID;
  if (!actorId || actorId.trim() === '') {
    throw new Error('Missing VITE_DEV_BUSINESS_ACTOR_ID for development writes.');
  }

  return actorId.trim();
}

export function getBusinessId() {
  const businessId = import.meta.env.VITE_DEV_BUSINESS_ID;
  if (!businessId || businessId.trim() === '') {
    throw new Error('Missing VITE_DEV_BUSINESS_ID for development writes.');
  }

  return businessId.trim();
}

export function getBusinessLocationId() {
  const locationId = import.meta.env.VITE_DEV_LOCATION_ID;
  if (!locationId || locationId.trim() === '') {
    throw new Error('Missing VITE_DEV_LOCATION_ID for development writes.');
  }

  return locationId.trim();
}
