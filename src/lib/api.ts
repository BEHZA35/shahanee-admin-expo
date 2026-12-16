import { encode, decode } from 'base-64';
import * as FileSystem from 'expo-file-system';

export type Credentials = { siteUrl: string; username: string; appPassword: string };

export type WpUser = {
  id: number;
  name: string;
  roles: string[];
  avatar_urls?: Record<string, string>;
};

export type WcOrder = {
  id: number;
  status: string;
  total: string;
  date_created: string;
  currency?: string;
};

export type DashboardData = {
  totalOrders: number;
  revenue: number;
  monthlyRevenue: number;
  currency: string;
  averageOrderValue: number;
  revenueDelta: number | null;
  ordersDelta: number | null;
  newCustomers: number;
  totalCustomers: number;
  activeProducts: number;
  pendingOrders: number;
  weekly: { labels: string[]; values: number[] };
  lowStockProducts: { id: number; name: string; stock_quantity: number }[];
  outOfStockProducts: { id: number; name: string }[];
  qualityIssues: { id: number; name: string; issues: string[] }[];
  topProducts: { id: number; name: string; quantity: number }[];
  categorySales: { id: number; name: string; amount: number }[];
  recentOrders: { id: number; status: string; total: number; date: string }[];
  recentCustomers: { id: number; name: string; email: string; orders: number; spent: number }[];
};

const PAID = ['completed', 'processing'];
const WEEKDAYS = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه'];
const DAY = 24 * 60 * 60 * 1000;

let creds: Credentials | null = null;

// درخواست‌های REST روی هاست اشتراکی نباید برای همیشه معطل بمانند.
const REQUEST_TIMEOUT_MS = 45_000;

async function fetchWithTimeout(url: string, init: RequestInit = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('ارتباط با سرور بیش از ۴۵ ثانیه طول کشید. اتصال اینترنت و وضعیت هاست را بررسی کنید و دوباره تلاش کنید.');
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

async function request<T>(path: string, query: Record<string, string | number | boolean> = {}) {
  if (!creds) throw new Error('not_logged_in');

  const qs = Object.entries(query)
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join('&');
  const url = `${creds.siteUrl.replace(/\/+$/, '')}/wp-json${path}${qs ? `?${qs}` : ''}`;

  const res = await fetchWithTimeout(url, {
    headers: {
      Authorization: 'Basic ' + encode(`${creds.username}:${creds.appPassword}`),
      Accept: 'application/json',
    },
  });
  if (!res.ok) {
    let code = '';
    try {
      const body = await res.json();
      code = body?.code ? ` (${body.code})` : '';
      if (body?.message) code += `: ${String(body.message)}`;
    } catch {}
    throw new Error(`HTTP ${res.status}${code}`);
  }

  return {
    data: (await res.json()) as T,
    total: Number(res.headers.get('X-WP-Total') ?? 0),
    totalPages: Number(res.headers.get('X-WP-TotalPages') ?? 1),
  };
}

export type WpStaff = { id: number; name: string; email: string; roles: string[]; username?: string };

export async function fetchStaff() {
  const r = await request<WpStaff[]>('/wp/v2/users', { per_page: 100, context: 'edit' });
  return r.data.filter(u => u.roles?.includes('administrator') || u.roles?.includes('shop_manager'));
}

export async function createShopManager(input: { username: string; name: string; email: string; password: string }) {
  return writeRequest<WpStaff>('/wp/v2/users', 'POST', { ...input, roles: ['shop_manager'] });
}

export async function updateCurrentProfile(input: { name?: string; email?: string; password?: string }) {
  return writeRequest<WpUser>('/wp/v2/users/me', 'PUT', input);
}

export async function updateShopManager(id: number, input: { name: string; email: string }) {
  return writeRequest<WpStaff>(`/wp/v2/users/${id}`, 'PUT', input);
}

export async function deleteShopManager(id: number, reassignTo: number) {
  return writeRequest<{ deleted: boolean }>(`/wp/v2/users/${id}?force=true&reassign=${reassignTo}`, 'DELETE');
}

export async function login(c: Credentials): Promise<WpUser> {
  // وردپرس رمز برنامه را با فاصله‌های نمایشی گروه‌بندی می‌کند؛ فاصله‌ها حذف می‌شوند.
  creds = {
    siteUrl: c.siteUrl.trim().replace(/\/+$/, ''),
    username: c.username.trim(),
    appPassword: c.appPassword.replace(/\s+/g, ''),
  };
  try {
    const { data } = await request<WpUser>('/wp/v2/users/me', { context: 'edit' });
    return data;
  } catch (e) {
    creds = null;
    throw e;
  }
}

export function logout() {
  creds = null;
}

async function fetchOrdersSince(since: number): Promise<WcOrder[]> {
  const out: WcOrder[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const r = await request<WcOrder[]>('/wc/v3/orders', {
      per_page: 100,
      page,
      status: 'any',
      after: new Date(since).toISOString(),
    });
    out.push(...r.data);
    totalPages = r.totalPages;
    page++;
  } while (page <= totalPages && page <= 10);
  return out;
}

const pct = (cur: number, prev: number) => (prev ? Math.round(((cur - prev) / prev) * 100) : null);

export async function fetchDashboard(): Promise<DashboardData> {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const last7From = today - 6 * DAY;
  const prev7From = today - 13 * DAY;
  const last30From = today - 29 * DAY;

  const [all, recent, sales, monthSales, products, customers, newCustomers, recentCustomers, pending, processing, onHold, stockItems, topSellers, categories, generalSettings] = await Promise.all([
    request<WcOrder[]>('/wc/v3/orders', { per_page: 1 }),
    fetchOrdersSince(last30From),
    request<{ total_sales: string }>('/wc/v3/reports/sales', { period: 'year' }),
    request<{ total_sales: string }>('/wc/v3/reports/sales', { period: 'month' }),
    request<WcProduct[]>('/wc/v3/products', { per_page: 1, status: 'publish' }),
    request<unknown[]>('/wc/v3/customers', { per_page: 1 }),
    request<unknown[]>('/wc/v3/customers', { per_page: 1, after: new Date(last30From).toISOString() }),
    request<{ id:number; first_name:string; last_name:string; email:string; orders_count:number; total_spent:string }[]>('/wc/v3/customers', { per_page: 5, orderby: 'registered_date', order: 'desc' }),
    request<WcOrder[]>('/wc/v3/orders', { per_page: 1, status: 'pending' }),
    request<WcOrder[]>('/wc/v3/orders', { per_page: 1, status: 'processing' }),
    request<WcOrder[]>('/wc/v3/orders', { per_page: 1, status: 'on-hold' }),
    request<WcProduct[]>('/wc/v3/products', { per_page: 100, status: 'publish' }),
    request<{ product_id: number; title: string; quantity: number }[]>('/wc/v3/reports/top_sellers', { date_min: new Date(last30From).toISOString().slice(0,10), date_max: now.toISOString().slice(0,10) }).catch(() => ({ data: [], total: 0, totalPages: 1 })),
    request<{ category_id: number; category_name: string; total_sales: string }[]>('/wc/v3/reports/products/categories', { date_min: new Date(last30From).toISOString().slice(0,10), date_max: now.toISOString().slice(0,10) }).catch(() => ({ data: [], total: 0, totalPages: 1 })),
    request<{ id: string; value: string }[]>('/wc/v3/settings/general').catch(() => ({ data: [], total: 0, totalPages: 1 })),
  ]);

  const paid = recent.filter((o) => PAID.includes(o.status));
  const inRange = (from: number, to: number) =>
    paid.filter((o) => {
      const t = Date.parse(o.date_created);
      return t >= from && t < to;
    });
  const sum = (xs: WcOrder[]) => xs.reduce((s, o) => s + Number(o.total), 0);

  const curOrders = inRange(last7From, Infinity);
  const prevOrders = inRange(prev7From, last7From);

  const labels: string[] = [];
  const values: number[] = [];
  for (let i = 6; i >= 0; i--) {
    const from = today - i * DAY;
    labels.push(WEEKDAYS[(new Date(from).getDay() + 1) % 7]);
    values.push(sum(inRange(from, from + DAY)));
  }

  return {
    totalOrders: all.total,
    revenue: Number(sales.data.total_sales) || 0,
    monthlyRevenue: Number(monthSales.data.total_sales) || 0,
    currency: generalSettings.data.find(x => x.id === 'currency')?.value || recent.find(o => o.currency)?.currency || 'IRT',
    averageOrderValue: curOrders.length ? sum(curOrders) / curOrders.length : 0,
    revenueDelta: pct(sum(curOrders), sum(prevOrders)),
    ordersDelta: pct(curOrders.length, prevOrders.length),
    newCustomers: newCustomers.total,
    totalCustomers: customers.total,
    activeProducts: products.total,
    pendingOrders: pending.total + processing.total + onHold.total,
    weekly: { labels, values },
    lowStockProducts: stockItems.data.filter(p => p.manage_stock && p.stock_quantity !== null && p.stock_quantity > 0 && p.stock_quantity <= 3).map(p => ({ id: p.id, name: p.name, stock_quantity: Number(p.stock_quantity) })),
    outOfStockProducts: stockItems.data.filter(p => p.stock_status === 'outofstock').map(p => ({ id: p.id, name: p.name })),
    qualityIssues: stockItems.data.map(p => ({ id: p.id, name: p.name, issues: [...(!p.sku ? ['شناسه SKU ندارد'] : []), ...(!p.images?.length ? ['تصویر ندارد'] : []), ...(!p.price ? ['قیمت ندارد'] : []), ...(!p.categories?.length ? ['دسته‌بندی ندارد'] : []), ...(!p.short_description ? ['توضیحات کوتاه ندارد'] : []), ...(!p.description ? ['توضیحات کامل ندارد'] : [])] })).filter(p => p.issues.length > 0),
    topProducts: topSellers.data.slice(0, 5).map(p => ({ id: p.product_id, name: p.title, quantity: Number(p.quantity) })),
    categorySales: categories.data.slice(0, 8).map(p => ({ id: p.category_id, name: p.category_name, amount: Number(p.total_sales) })),
    recentOrders: [...recent].sort((a,b) => Date.parse(b.date_created)-Date.parse(a.date_created)).slice(0,5).map(o => ({ id:o.id, status:o.status, total:Number(o.total), date:o.date_created })),
    recentCustomers: recentCustomers.data.map(u => ({ id:u.id, name:[u.first_name,u.last_name].filter(Boolean).join(' ') || u.email, email:u.email, orders:Number(u.orders_count), spent:Number(u.total_spent) })),
  };
}


export type SalesSeriesRange = '7d' | '30d' | '12m';
export async function fetchSalesSeries(range: SalesSeriesRange) {
  const now = new Date();
  const paidOrders = new Set(PAID);
  if (range === '12m') {
    const months = Array.from({length:12},(_,i)=>new Date(now.getFullYear(),now.getMonth()-11+i,1));
    const values = await Promise.all(months.map(async start => {
      const end = new Date(start.getFullYear(),start.getMonth()+1,0);
      const r = await request<{total_sales:string}>('/wc/v3/reports/sales',{date_min:start.toISOString().slice(0,10),date_max:end.toISOString().slice(0,10)}).catch(()=>null);
      return r ? Number(r.data.total_sales)||0 : 0;
    }));
    return { labels: months.map(d=>new Intl.DateTimeFormat('fa-IR-u-ca-persian',{month:'short'}).format(d)), values, total: values.reduce((a,b)=>a+b,0), note: 'مجموع ماهانه از گزارش فروش ووکامرس' };
  }
  const days = range === '7d' ? 7 : 30;
  const from = new Date(now.getFullYear(),now.getMonth(),now.getDate()-(days-1)).getTime();
  const orders = (await fetchOrdersSince(from)).filter(o=>paidOrders.has(o.status));
  const labels:string[]=[];
  const values:number[]=[];
  for(let i=days-1;i>=0;i--){
    const start=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);
    const end=new Date(start.getFullYear(),start.getMonth(),start.getDate()+1);
    labels.push(range==='7d'?WEEKDAYS[(start.getDay()+1)%7]:new Intl.DateTimeFormat('fa-IR-u-ca-persian',{day:'numeric',month:'short'}).format(start));
    values.push(orders.filter(o=>{const time=Date.parse(o.date_created);return time>=start.getTime()&&time<end.getTime();}).reduce((sum,o)=>sum+Number(o.total),0));
  }
  return {labels,values,total:values.reduce((a,b)=>a+b,0),note:'بر اساس سفارش‌های دریافتی در بازه؛ دریافت سفارش‌ها حداکثر تا ۱۰۰۰ رکورد را پیمایش می‌کند.'};
}


export type WcProduct = {
  id: number;
  name: string;
  description?: string;
  short_description?: string;
  weight?: string;
  dimensions?: { length: string; width: string; height: string };
  type: 'simple' | 'variable' | 'grouped' | 'external';
  status: 'draft' | 'pending' | 'private' | 'publish';
  sku: string;
  price: string;
  regular_price: string;
  sale_price: string;
  stock_quantity: number | null;
  manage_stock?: boolean;
  stock_status: string;
  categories: { id: number; name: string }[];
  images: { id?: number; src: string }[];
  attributes?: { id?: number; name: string; options: string[]; variation?: boolean; visible?: boolean }[];
  meta_data?: { id?: number; key: string; value: any }[];
};

export type WcCategory = {
  id: number;
  name: string;
  parent: number;
  count: number;
  description: string;
  slug: string;
};

async function writeRequest<T>(path: string, method: 'POST' | 'PUT' | 'DELETE', body?: unknown): Promise<T> {
  if (!creds) throw new Error('not_logged_in');
  const url = `${creds.siteUrl.replace(/\/+$/, '')}/wp-json${path}`;
  const res = await fetchWithTimeout(url, {
    method,
    headers: {
      Authorization: 'Basic ' + encode(`${creds.username}:${creds.appPassword}`),
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`HTTP ${res.status}${payload?.code ? ` (${payload.code})` : ''}`);
  return payload as T;
}

export async function fetchProducts(
  page = 1,
  search = '',
  filters: { status?: 'all' | 'publish' | 'draft'; stockStatus?: 'all' | 'instock' | 'outofstock' } = {},
) {
  const baseQuery = { per_page: 20, page, ...(search ? { search } : {}) };
  const query = {
    ...baseQuery,
    ...(filters.status && filters.status !== 'all' ? { status: filters.status } : {}),
    ...(filters.stockStatus && filters.stockStatus !== 'all' ? { stock_status: filters.stockStatus } : {}),
  };
  try {
    return await request<WcProduct[]>('/wc/v3/products', query);
  } catch (error) {
    // Older WooCommerce/security configurations may reject optional filter parameters.
    if (!(error instanceof Error) || !error.message.startsWith('HTTP 400')) throw error;
    if (filters.status && filters.status !== 'all' || filters.stockStatus && filters.stockStatus !== 'all') throw error;
    return request<WcProduct[]>('/wc/v3/products', baseQuery);
  }
}

export async function fetchCategories(page = 1) {
  try {
    return await request<WcCategory[]>('/wc/v3/products/categories', { per_page: 100, page, hide_empty: false });
  } catch (error) {
    if (!(error instanceof Error) || !error.message.startsWith('HTTP 400')) throw error;
    return request<WcCategory[]>('/wc/v3/products/categories', { per_page: 20, page });
  }
}

export async function saveProduct(input: {
  id?: number; name: string; type: 'simple' | 'variable'; status: 'draft' | 'publish';
  short_description?: string; weight?: string; dimensions?: { length: string; width: string; height: string };
  regular_price?: string; sale_price?: string; sku?: string; description?: string;
  stock_quantity?: number | null; manage_stock?: boolean; categories?: { id: number }[];
  attributes?: { name: string; options: string[]; variation: boolean; visible: boolean }[];
  images?: { id?: number; src?: string }[];
  meta_data?: { key: string; value: any }[];
}) {
  const { id, ...body } = input;
  return writeRequest<WcProduct>(id ? `/wc/v3/products/${id}` : '/wc/v3/products', id ? 'PUT' : 'POST', body);
}

export async function saveCategory(input: { id?: number; name: string; parent?: number; description?: string }) {
  const { id, ...body } = input;
  return writeRequest<WcCategory>(id ? `/wc/v3/products/categories/${id}` : '/wc/v3/products/categories', id ? 'PUT' : 'POST', body);
}

export async function deleteCategory(id: number) {
  return writeRequest<{ deleted: boolean }>(`/wc/v3/products/categories/${id}?force=true`, 'DELETE');
}


export type WcOrderFull = {
  id: number; status: string; total: string; currency: string;
  date_created: string; payment_method_title: string;
  billing: { first_name: string; last_name: string; phone: string; email: string; address_1?: string; address_2?: string; city?: string; state?: string; postcode?: string; country?: string };
  shipping?: { first_name?: string; last_name?: string; address_1?: string; address_2?: string; city?: string; state?: string; postcode?: string; country?: string; phone?: string };
  line_items: { id: number; product_id: number; variation_id: number; name: string; quantity: number; total: string; total_tax?: string }[];
  shipping_lines?: { total: string; method_title?: string }[];
  tax_lines?: { tax_total: string; shipping_tax_total?: string }[];
  refunds?: { total: string }[];
  meta_data?: { id?: number; key: string; value: any }[];
};

export async function fetchProfitSummary(days = 30) {
  const since = new Date(Date.now() - days * DAY).toISOString();
  const firstPage = await request<WcOrderFull[]>('/wc/v3/orders', { per_page: 100, page: 1, after: since, status: 'any', orderby: 'date', order: 'desc' });
  const allOrders = [...firstPage.data];
  // WooCommerce may contain more than 100 orders in a long reporting window.
  // Read subsequent pages up to a defensive cap to avoid silently using only page one.
  for (let page = 2; page <= 10 && firstPage.data.length === 100; page++) {
    const next = await request<WcOrderFull[]>('/wc/v3/orders', { per_page: 100, page, after: since, status: 'any', orderby: 'date', order: 'desc' });
    allOrders.push(...next.data);
    if (next.data.length < 100) break;
  }
  const orders = { data: allOrders };
  const productIds = [...new Set(orders.data.flatMap(o => (o.line_items || []).map(x => x.product_id)).filter(Boolean))];
  const productCosts = new Map<number, number>();
  for (const id of productIds) {
    try {
      const p = await request<WcProduct & { meta_data?: { key:string; value:any }[] }>(`/wc/v3/products/${id}`);
      const raw = p.data.meta_data?.find(m => m.key === '_shahanee_cost_price')?.value;
      if (raw !== undefined && raw !== null && raw !== '') productCosts.set(id, Number(raw) || 0);
    } catch {}
  }
  const paid = orders.data.filter(o => PAID.includes(o.status));
  let sales = 0, cogs = 0, tax = 0, shippingCollected = 0, refunds = 0, missingCostLines = 0;
  for (const o of paid) {
    sales += (o.line_items || []).reduce((n,x)=>n+Number(x.total||0),0);
    tax += (o.tax_lines || []).reduce((n,x)=>n+Number(x.tax_total||0)+Number(x.shipping_tax_total||0),0);
    shippingCollected += (o.shipping_lines || []).reduce((n,x)=>n+Number(x.total||0),0);
    refunds += (o.refunds || []).reduce((n,x)=>n+Math.abs(Number(x.total||0)),0);
    for (const line of o.line_items || []) {
      const cost = productCosts.get(line.product_id);
      if (cost === undefined || line.variation_id) missingCostLines++;
      else cogs += cost * Number(line.quantity || 0);
    }
  }
  return { days, orders: paid.length, sales, cogs, tax, shippingCollected, refunds, contribution: sales - cogs - tax - refunds, missingCostLines, currency: paid[0]?.currency || 'IRT', note: 'این عدد قبل از کسر هزینه واقعی پست/پیک، بسته‌بندی، کارمزد درگاه و سایر هزینه‌های عملیاتی است. بهای تنوع‌ها جداگانه بررسی نشده و خطوط فاقد بهای خرید از محاسبه بهای تمام‌شده کنار گذاشته شده‌اند.' };
}

export type WcCustomerAddress = {
  first_name?: string; last_name?: string; company?: string; address_1?: string;
  address_2?: string; city?: string; state?: string; postcode?: string;
  country?: string; email?: string; phone?: string;
};
export type WcCustomer = {
  id: number; first_name: string; last_name: string; email: string; username: string;
  date_created: string; orders_count: number; total_spent: string;
  billing?: WcCustomerAddress;
  shipping?: WcCustomerAddress;
};
export async function fetchCustomers(page = 1, search = '') {
  const query = { per_page: 20, page, ...(search ? { search } : {}) };
  try {
    return await request<WcCustomer[]>('/wc/v3/customers', { ...query, orderby: 'registered_date', order: 'desc' });
  } catch (error) {
    // Retry without optional sorting for hosts that reject registered_date.
    if (!(error instanceof Error) || !error.message.startsWith('HTTP 400')) throw error;
    return request<WcCustomer[]>('/wc/v3/customers', query);
  }
}
export async function fetchCustomerOrders(customerId: number) {
  return request<WcOrderFull[]>('/wc/v3/orders', {
    per_page: 50, page: 1, customer: customerId,
  });
}

export async function fetchOrders(page = 1, status = '', search = '') {
  return request<WcOrderFull[]>('/wc/v3/orders', {
    per_page: 30, page, orderby: 'date', order: 'desc', ...(status ? { status } : {}), ...(search ? { search } : {}),
  });
}

export type WcRefund = { id: number; amount: string; reason: string; date_created: string };
export type WcOrderNote = { id: number; note: string; customer_note: boolean; date_created: string; added_by?: string };

export async function fetchOrderRefunds(orderId: number) {
  return request<WcRefund[]>(`/wc/v3/orders/${orderId}/refunds`, { per_page: 100 });
}

/** ثبت بازپرداخت دستی در ووکامرس؛ پرداخت خودکار از درگاه عمداً غیرفعال است. */
export async function createOrderRefund(orderId: number, amount: number, reason: string) {
  if (!Number.isFinite(amount) || amount <= 0) throw new Error('مبلغ بازپرداخت باید بیشتر از صفر باشد.');
  const order = await request<WcOrderFull>(`/wc/v3/orders/${orderId}`);
  const refunds = await fetchOrderRefunds(orderId);
  const alreadyRefunded = refunds.data.reduce((sum, item) => sum + Math.abs(Number(item.amount) || 0), 0);
  const remaining = Math.max(0, Number(order.data.total) - alreadyRefunded);
  if (amount > remaining + 0.000001) {
    throw new Error(`مبلغ واردشده بیشتر از مانده قابل بازپرداخت است: ${remaining.toFixed(2)}`);
  }
  return writeRequest<WcRefund>(`/wc/v3/orders/${orderId}/refunds`, 'POST', {
    amount: amount.toFixed(2),
    reason: reason.trim(),
    api_refund: false,
  });
}

export async function fetchOrderNotes(orderId: number) {
  return request<WcOrderNote[]>(`/wc/v3/orders/${orderId}/notes`, { per_page: 100 });
}

/** یادداشت داخلی سفارش؛ برای مشتری قابل مشاهده نیست. */
export async function createOrderNote(orderId: number, note: string) {
  if (!note.trim()) throw new Error('متن یادداشت خالی است.');
  return writeRequest<WcOrderNote>(`/wc/v3/orders/${orderId}/notes`, 'POST', {
    note: note.trim(),
    customer_note: false,
  });
}

export async function updateOrderStatus(id: number, status: string) {
  return writeRequest<WcOrderFull>(`/wc/v3/orders/${id}`, 'PUT', { status });
}

export function normalizePostTrackingCode(value: string) {
  return value
    .replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
    .replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/\s+/g, '');
}

export function getOrderTrackingCode(order: Pick<WcOrderFull, 'meta_data'>) {
  const value = order.meta_data?.find(item => item.key === '_shahanee_tracking_number')?.value;
  return typeof value === 'string' || typeof value === 'number' ? String(value) : '';
}

export async function updateOrderTracking(id: number, trackingCode: string) {
  const normalized = normalizePostTrackingCode(trackingCode);
  if (!/^\d{24}$/.test(normalized)) throw new Error('کد رهگیری پست باید دقیقاً ۲۴ رقم باشد.');
  return writeRequest<WcOrderFull>(`/wc/v3/orders/${id}`, 'PUT', { meta_data: [{ key: '_shahanee_tracking_number', value: normalized }] });
}


export type WcVariation = {
  id: number; sku: string; price: string; regular_price: string; sale_price: string;
  stock_quantity: number | null; stock_status: string;
  attributes: { name: string; option: string }[];
};

export async function fetchProductVariations(productId: number) {
  return request<WcVariation[]>(`/wc/v3/products/${productId}/variations`, { per_page: 100 });
}

export async function saveProductVariations(
  productId: number,
  rows: { attributes: { name: string; option: string }[]; regularPrice: string; salePrice?: string; stockQuantity: number; sku: string }[],
) {
  const existing = await fetchProductVariations(productId);
  for (const row of rows) {
    const match = existing.data.find((v) => row.attributes.length === v.attributes.length && row.attributes.every((a) => v.attributes.some((x) => x.name === a.name && x.option === a.option)));
    const body = {
      attributes: row.attributes,
      regular_price: row.regularPrice,
      sale_price: row.salePrice || '',
      manage_stock: true,
      stock_quantity: row.stockQuantity,
      sku: row.sku || undefined,
    };
    await writeRequest<WcVariation>(
      match ? `/wc/v3/products/${productId}/variations/${match.id}` : `/wc/v3/products/${productId}/variations`,
      match ? 'PUT' : 'POST',
      body,
    );
  }
}

export async function uploadProductImage(uri: string, filename: string, mimeType = 'image/jpeg') {
  if (!creds) throw new Error('not_logged_in');
  const base64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
  const binary = decode(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const url = `${creds.siteUrl.replace(/\/+$/, '')}/wp-json/wp/v2/media`;
  const res = await fetchWithTimeout(url, {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + encode(`${creds.username}:${creds.appPassword}`),
      'Content-Type': mimeType,
      'Content-Disposition': `attachment; filename="${filename.replace(/[^a-zA-Z0-9._-]/g, '-')}"`,
    },
    body: bytes.buffer as ArrayBuffer,
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`بارگذاری تصویر ناموفق بود: HTTP ${res.status} ${payload?.code || ''}`);
  return { id: Number(payload.id), src: String(payload.source_url) };
}
