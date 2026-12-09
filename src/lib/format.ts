
const FA = '۰۱۲۳۴۵۶۷۸۹';

// 0123456789 → ۰۱۲۳۴۵۶۷۸۹
export const faNum = (n: number | string) => String(n).replace(/\d/g, (d) => FA[+d]);

// 1250000 → ۱,۲۵۰,۰۰۰
export const faGroup = (n: number) =>
  faNum(Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','));

export const faToman = (n: number) => faGroup(n);

export const pctText = (p: number) => `${faNum(p)}٪`;
