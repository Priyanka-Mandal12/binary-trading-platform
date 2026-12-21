export function formatCurrency(value, currency = 'USD', locale = 'en-US') {
  if (value === null || value === undefined || value === '') {
    return '--';
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return '--';
  }

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export default formatCurrency;
