export const formatFee = (isPaid, fee = 0) => {
  if (!isPaid || Number(fee) <= 0) return 'Free';
  return `$${Number(fee)}`;
};

export const calculateFillPercentage = (confirmed = 0, capacity = 0) => {
  if (!capacity || capacity <= 0) return 0;
  return Math.min(100, Math.round((confirmed / capacity) * 100));
};

export const formatCapacityLabel = (confirmed = 0, capacity = 0) => {
  const remaining = Math.max(0, (capacity || 0) - (confirmed || 0));
  return `${confirmed || 0} / ${capacity || 0} seats (${remaining} left)`;
};

