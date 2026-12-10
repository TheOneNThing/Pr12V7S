export function isAdmin(user) {
  return user?.role === "admin";
}

export function isSelfOrAdmin(user, targetId) {
  if (!user) return false;
  return user.role === "admin" || String(user.id) === String(targetId);
}