export function formatPrice(value, decimals = 5) {
  if (value === null || value === undefined || value === '') {
    return '--';
  }

  const price = Number(value);

  if (!Number.isFinite(price)) {
    return '--';
  }

  return price.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export default formatPrice;
