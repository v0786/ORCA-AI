export function getOpsActorId() {
  const actorId = import.meta.env.VITE_DEV_OPS_ACTOR_ID;
  if (!actorId || actorId.trim() === '') {
    throw new Error('Missing VITE_DEV_OPS_ACTOR_ID for development inspection actions.');
  }

  return actorId.trim();
}
