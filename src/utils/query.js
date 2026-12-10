export function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function buildMeta(total, page, limit) {
  const safeTotal = Math.max(0, Number(total) || 0);
  const safeLimit = Math.max(1, Number(limit) || 10);
  const totalPages = Math.max(1, Math.ceil(safeTotal / safeLimit));
  return {
    total: safeTotal,
    page: Number(page) || 1,
    limit: safeLimit,
    totalPages,
  };
}