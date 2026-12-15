const FA = '۰۱۲۳۴۵۶۷۸۹';
export const faNum = (n: number | string) => String(n).replace(/\d/g, (d) => FA[+d]);
export const faGroup = (n: number) =>
  faNum(Math.round(Number.isFinite(n) ? n : 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','));
export const faToman = (n: number) => faGroup(n);
export const pctText = (p: number) => `${faNum(p)}٪`;

// تاریخ سفارش‌ها همیشه با تقویم شمسی و ارقام فارسی نمایش داده می‌شود.
export const faDate = (value?: string) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
    year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(date);
};

export const currencyLabel = (code?: string) => {
  if (code === 'IRR') return 'ریال';
  if (code === 'IRT') return 'تومان';
  return code || '';
};
