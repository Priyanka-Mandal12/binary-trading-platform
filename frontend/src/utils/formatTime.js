export function formatTime(value, options = {}) {
  if (value === null || value === undefined || value === '') {
    return '--';
  }

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '--';
  }

  const { includeDate = false, includeSeconds = true, locale = 'en-US' } = options;

  const timeOptions = {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  };

  if (includeSeconds) {
    timeOptions.second = '2-digit';
  }

  if (includeDate) {
    timeOptions.year = 'numeric';
    timeOptions.month = 'short';
    timeOptions.day = '2-digit';
  }

  return new Intl.DateTimeFormat(locale, timeOptions).format(date);
}

export default formatTime;
