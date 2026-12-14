export const buildPageNumbers = (currentPage, totalPages) => {
  if (!totalPages || totalPages <= 0) return [];
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }
  const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  return [...pages]
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);
};

export const getPageRange = (currentPage, pageSize, totalItems) => {
  if (!totalItems || totalItems <= 0) {
    return { start: 0, end: 0, total: 0 };
  }
  const safePage = Math.max(1, currentPage);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(totalItems, safePage * pageSize);
  return { start, end, total: totalItems };
};
