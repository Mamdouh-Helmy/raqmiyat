export const formatNumber = (n) => Number(n).toLocaleString("ar-SA");

export const formatPrice = (n) => `${formatNumber(n)} ر.س`;

export const pad = (i) =>
  (i + 1).toLocaleString("ar-SA", { minimumIntegerDigits: 2, useGrouping: false });