
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  ImageBackground,
  Pressable,
  StyleSheet,
  RefreshControl,
  Dimensions,
  ActivityIndicator,
  AppState,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import * as Notifications from 'expo-notifications';
import AvatarIllustration from '../components/AvatarIllustration';
import Svg, { Path, Defs, LinearGradient as SvgGradient, Stop, Line, Circle, Rect, Ellipse } from 'react-native-svg';
import { useTheme, Palette, useThemeMode } from '../theme';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../auth';
import { fetchDashboard, fetchOrders, DashboardData } from '../lib/api';
import { faNum, faGroup, faToman, pctText, faDate, currencyLabel } from '../lib/format';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
type Stat = { label: string; value: string; delta: number | null; icon: IconName; color: string };

const SCREEN_W = Dimensions.get('window').width;
const CONTENT_W = SCREEN_W - 32;

const makeStyles = (t: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: t.bg },
    content: { padding: 16, paddingBottom: 110 },
    header: { height: 76, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, position: 'relative' },
    logo: { width: 164, height: 68, position: 'absolute', left: '50%', marginLeft: -82 },
    bell: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    badge: {
      position: 'absolute',
      top: 4,
      right: 2,
      minWidth: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: '#E53935',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    badgeText: { color: '#fff', fontSize: 10, fontFamily: 'IRANYekanX-Bold' },
    avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: t.border },

    // بنر: تصویر پس‌زمینه + متن روی آن
    banner: { width: '100%', height: 174, borderRadius: 24, overflow: 'hidden', marginBottom: 20, backgroundColor: t.banner2, borderWidth: 1, borderColor: t.border, elevation: 5, shadowColor: '#123D46', shadowOpacity: 0.12, shadowRadius: 14, shadowOffset: { width: 0, height: 7 } },
    bannerImg: { width: '100%', height: '100%' },
    bannerText: { position: 'absolute', right: 14, top: 18, bottom: 18, width: '53%', justifyContent: 'center', alignItems: 'flex-end', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 17, backgroundColor: 'rgba(255,250,243,0.92)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)' },
    bannerEyebrow: { fontSize: 9, color: t.orange, fontFamily: 'IRANYekanX-Bold', marginBottom: 5, letterSpacing: 0.5 },
    bannerTitle: { fontSize: 17, color: '#263638', fontFamily: 'IRANYekanX-Bold', textAlign: 'right', marginBottom: 5 },
    bannerSub: { fontSize: 10, color: '#607477', fontFamily: 'IRANYekanX', textAlign: 'right', lineHeight: 17 },

    grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', direction: 'rtl' },
    stat: {
      width: '48%',
      backgroundColor: t.card,
      borderRadius: 22,
      padding: 15,
      marginBottom: 12,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: t.border,
      elevation: 4,
      shadowColor: '#8A735E',
      shadowOpacity: 0.09,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
    },
    statValue: { fontSize: 18, color: t.text, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false, fontFamily: 'IRANYekanX-Bold' },
    statLabel: { fontSize: 11, color: t.muted, marginTop: 2, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false },
    deltaPill: { marginTop: 6, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
    deltaText: { fontSize: 11, fontFamily: 'IRANYekanX-Bold' },
    iconBox: {
      width: 48,
      height: 48,
      borderRadius: 17,
      alignItems: 'center',
      justifyContent: 'center',
      marginStart: 10,
    },
    card: {
      backgroundColor: t.card,
      borderRadius: 24,
      padding: 17,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: t.border,
      elevation: 2,
      shadowColor: '#163B40',
      shadowOpacity: 0.05,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 3 },
    },
    cardHeader: { flexDirection: 'row-reverse', alignItems: 'center', marginBottom: 10, justifyContent: 'flex-start' },
    cardTitle: { fontSize: 15, color: t.text, marginEnd: 8, fontFamily: 'IRANYekanX-Bold' },
    calIcon: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: t.teal + '22',
      alignItems: 'center',
      justifyContent: 'center',
    },
    tip: {
      position: 'absolute',
      width: 120,
      alignItems: 'center',
      paddingVertical: 4,
      borderRadius: 10,
      backgroundColor: t.card,
      borderWidth: 1,
      borderColor: t.border,
    },
    tipText: { fontSize: 11, color: t.text },
    axis: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
    axisText: { fontSize: 10, color: t.muted },
    sectionHeader: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'flex-start', marginBottom: 10, alignSelf: 'stretch' },
    sectionTitle: { fontSize: 15, color: t.text, marginStart: 6, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false, fontFamily: 'IRANYekanX-Bold' },
    quickRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', direction: 'rtl' },
    tile: { width: '48.5%', minHeight: 82, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 13, marginBottom: 11, flexDirection: 'row', alignItems: 'center', direction: 'rtl', borderWidth: 1, borderColor: t.border },
    tileIcon: {
      width: 44,
      height: 44,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginStart: 10,
    },
    tileLabel: { flex: 1, fontSize: 12, color: t.text, textAlign: 'right', writingDirection: 'rtl', includeFontPadding: false, lineHeight: 19, fontFamily: 'IRANYekanX-Bold' },
    error: { color: '#E53935', textAlign: 'center', marginBottom: 12 },
  });

function BrandBanner({ userName }: { userName: string }) {
  const { resolved } = useThemeMode();
  const t = useTheme();
  const s = useMemo(() => makeStyles(t), [t]);
  const bannerSource = resolved === 'dark'
    ? require('../../assets/banner-dark.png')
    : require('../../assets/banner-light.png');

  return (
    <View style={s.banner}>
      <ImageBackground
        source={bannerSource}
        style={s.bannerImg}
        resizeMode="cover"
        imageStyle={{ borderRadius: 23 }}
      >
        <View style={s.bannerText}>
          <Text style={s.bannerEyebrow}>SHAHANEE  •  ADMIN</Text>
          <Text style={s.bannerTitle}>{`سلام، ${userName || 'مدیر'}`}</Text>
          <Text style={s.bannerSub}>مدیریت هوشمند فروشگاه شاهانه</Text>
        </View>
      </ImageBackground>
    </View>
  );
}

function StatCard({ label, value, delta, icon, color }: Stat) {
  const t = useTheme();
  const s = useMemo(() => makeStyles(t), [t]);
  const up = (delta ?? 0) >= 0;
  const c = up ? t.up : '#E53935';

  return (
    <View style={s.stat}>
      <View style={{ flex: 1 }}>
        <Text style={s.statValue}>{value}</Text>
        <Text style={s.statLabel}>{label}</Text>
        {delta != null && (
          <View style={[s.deltaPill, { backgroundColor: c + '22', alignSelf: 'flex-start' }]}>
            <Text style={[s.deltaText, { color: c }]}>{`${up ? '▲' : '▼'} ${pctText(Math.abs(delta))}`}</Text>
          </View>
        )}
      </View>
      <View style={[s.iconBox, { backgroundColor: color }]}>
        <Ionicons name={icon} size={24} color="#fff" />
      </View>
    </View>
  );
}

function SalesChart({ labels, values, currency }: { labels: string[]; values: number[]; currency: string }) {
  const t = useTheme();
  const s = useMemo(() => makeStyles(t), [t]);

  if (!values.length || values.every((v) => !Number.isFinite(v) || v <= 0)) return <View style={{ height: 180, alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: t.muted, fontFamily: 'IRANYekanX' }}>در این بازه فروش ثبت‌شده‌ای وجود ندارد.</Text></View>;

  const W = SCREEN_W - 60;
  const H = 180;
  const P = 16;
  const max = Math.max(...values, 1) * 1.15;
  const pts = values.map((v, i) => ({
    x: values.length === 1 ? W / 2 : P + (i * (W - 2 * P)) / (values.length - 1),
    y: H - P - (v / max) * (H - 2 * P),
  }));

  // خط نرم با منحنی بزیه
  let line = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const mx = (a.x + b.x) / 2;
    line += ` C ${mx} ${a.y} ${mx} ${b.y} ${b.x} ${b.y}`;
  }
  const area = `${line} L ${pts[pts.length - 1].x} ${H - P} L ${pts[0].x} ${H - P} Z`;

  const peak = values.indexOf(Math.max(...values));
  const tipX = Math.min(Math.max(pts[peak].x - 60, 0), W - 120);
  const tipY = Math.max(pts[peak].y - 44, 0);

  return (
    <View>
      <View style={{ height: H }}>
        <Svg width={W} height={H}>
          <Defs>
            <SvgGradient id="area" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={t.teal} stopOpacity="0.35" />
              <Stop offset="1" stopColor={t.teal} stopOpacity="0" />
            </SvgGradient>
          </Defs>
          {[0, 1, 2, 3].map((i) => (
            <Line
              key={i}
              x1={P}
              x2={W - P}
              y1={P + (i * (H - 2 * P)) / 3}
              y2={P + (i * (H - 2 * P)) / 3}
              stroke={t.border}
              strokeWidth={1}
            />
          ))}
          <Path d={area} fill="url(#area)" />
          <Path d={line} stroke={t.teal} strokeWidth={3} fill="none" />
          {pts.map((p, i) => (
            <Circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={i === peak ? 7 : 4}
              fill={i === peak ? t.orange : t.card}
              stroke={t.teal}
              strokeWidth={2}
            />
          ))}
        </Svg>
        <View style={[s.tip, { left: tipX, top: tipY }]}>
          <Text style={s.tipText}>{faToman(values[peak])} {currencyLabel(currency)}</Text>
        </View>
      </View>
      <View style={s.axis}>
        {labels.map((l, i) => (
          <Text key={i} style={s.axisText}>
            {l}
          </Text>
        ))}
      </View>
    </View>
  );
}

export default function DashboardScreen() {
  const t = useTheme();
  const s = useMemo(() => makeStyles(t), [t]);
  const { user, lockApp, localLockConfigured } = useAuth();
  const navigation = useNavigation<any>();
  const { resolved, setMode } = useThemeMode();
  const isDark = resolved === 'dark';

  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [localAvatarUri, setLocalAvatarUri] = useState<string | null>(null);
  const [localAvatarPreset, setLocalAvatarPreset] = useState('woman1');
  useEffect(() => {
    SecureStore.getItemAsync('shahanee_avatar_uri').then(setLocalAvatarUri).catch(() => {});
    SecureStore.getItemAsync('shahanee_avatar_preset').then((value) => { if (value) setLocalAvatarPreset(value); }).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    try {
      setError(null);
      setData(await fetchDashboard());
    } catch {
      setError('اطلاعات دریافت نشد. اتصال اینترنت یا دسترسی سایت را بررسی کنید.');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setInterval> | undefined;
    const setup = async () => {
      try {
        if (Platform.OS === 'android') {
          await Notifications.setNotificationChannelAsync('orders', { name: 'سفارش‌های شاهانه', importance: Notifications.AndroidImportance.HIGH, vibrationPattern: [0, 250, 150, 250] });
        }
        const permission = await Notifications.getPermissionsAsync();
        const granted = permission.granted || (await Notifications.requestPermissionsAsync()).granted;
        if (!granted || !active) return;
        const latest = await fetchOrders(1, '');
        const newestId = latest.data[0]?.id;
        const stored = await SecureStore.getItemAsync('shahanee_last_notified_order');
        if (newestId && !stored) await SecureStore.setItemAsync('shahanee_last_notified_order', String(newestId));
        const check = async () => {
          if (!active || AppState.currentState !== 'active') return;
          try {
            const result = await fetchOrders(1, '');
            const newest = result.data[0];
            const previous = Number(await SecureStore.getItemAsync('shahanee_last_notified_order') || 0);
            if (newest?.id && previous && newest.id > previous) {
              await Notifications.scheduleNotificationAsync({ content: { title: 'سفارش جدید شاهانه', body: `سفارش شماره ${newest.id} ثبت شده است.`, data: { orderId: newest.id }, sound: 'default' }, trigger: null });
            }
            if (newest?.id && newest.id > previous) await SecureStore.setItemAsync('shahanee_last_notified_order', String(newest.id));
          } catch { /* خطای بررسی اعلان نباید داشبورد را مختل کند. */ }
        };
        timer = setInterval(check, 60000);
      } catch { /* اعلان‌ها اختیاری‌اند و خطای آن‌ها مانع استفاده از برنامه نیست. */ }
    };
    setup();
    return () => { active = false; if (timer) clearInterval(timer); };
  }, []);

  const val = (n?: number) => (data && n !== undefined ? faGroup(n) : '—');

  // ترتیب آرایه در RTL: اولین آیتم هر ردیف سمت راست است
  const stats: Stat[] = [
    { label: `فروش سال جاری (${currencyLabel(data?.currency)})`, value: val(data?.revenue), delta: data?.revenueDelta ?? null, icon: 'wallet', color: t.orange },
    { label: 'کل سفارشات', value: val(data?.totalOrders), delta: data?.ordersDelta ?? null, icon: 'cart', color: t.teal },
    { label: 'محصولات فعال', value: val(data?.activeProducts), delta: null, icon: 'cube', color: t.green },
    { label: 'کل مشتریان', value: val(data?.totalCustomers), delta: null, icon: 'people', color: t.purple },
  ];

  // ترتیب آرایه در RTL: از راست به چپ
  const quick: { label: string; icon: IconName; color: string }[] = [
    { label: 'افزودن محصول', icon: 'add-circle', color: t.teal },
    { label: 'سفارش‌ها', icon: 'bag-handle', color: t.orange },
    { label: 'گزارش‌ها', icon: 'stats-chart', color: t.teal },
    { label: 'مشتریان', icon: 'people', color: t.orange },
    { label: 'تنظیمات', icon: 'settings', color: t.orange },
  ];

  // رنگ متن روی بنر، بسته به تصویر روشن یا تاریک

  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={s.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            load();
          }}
        />
      }
    >
      {/* سربرگ با لوگوی واقعاً وسط‌چین */}
      <View style={s.header}>
        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 7 }}>
          {localAvatarUri ? <Image source={{ uri: localAvatarUri }} style={s.avatar} /> : localAvatarPreset ? <AvatarIllustration preset={localAvatarPreset} size={44} /> : user?.avatar_urls?.['96'] ? <Image source={{ uri: user.avatar_urls['96'] }} style={s.avatar} /> : <View style={s.avatar} />}
          {localLockConfigured && <Pressable onPress={lockApp} accessibilityRole="button" accessibilityLabel="قفل برنامه" hitSlop={8} style={{ width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FCE8E6', borderWidth: 1, borderColor: '#F3C5C1' }}><Ionicons name="power" size={21} color="#B3261E" /></Pressable>}
        </View>
        <Image source={require('../../assets/logo.png')} style={s.logo} resizeMode="contain" />
        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 7 }}><Pressable onPress={() => setMode(isDark ? 'light' : 'dark')} style={[s.bell, { backgroundColor: t.card, borderRadius: 15, borderWidth: 1, borderColor: t.border }]}><Ionicons name={isDark ? 'sunny-outline' : 'moon-outline'} size={21} color={t.orange} /></Pressable><Pressable onPress={() => navigation.navigate('orders')} style={[s.bell, { backgroundColor: t.card, borderRadius: 15, borderWidth: 1, borderColor: t.border }]}>
          <Ionicons name="notifications-outline" size={23} color={t.teal} />
          {!!data?.pendingOrders && <View style={s.badge}><Text style={s.badgeText}>{faNum(data.pendingOrders)}</Text></View>}
        </Pressable></View>
      </View>

      <BrandBanner userName={user?.name ?? 'مدیر'} />

      {!!error && <Text style={s.error}>{error}</Text>}

      <View style={s.grid}>
        {stats.map((st) => (
          <StatCard key={st.label} {...st} />
        ))}
      </View>

      {/* RTL: آیکون راست، عنوان چپ‌تر */}
      <View style={s.card}>
        <View style={s.cardHeader}>
          <View style={s.calIcon}>
            <Ionicons name="calendar-outline" size={18} color={t.teal} />
          </View>
          <Text style={s.cardTitle}>فروش ۷ روز گذشته</Text>
        </View>
        <SalesChart labels={data?.weekly.labels ?? []} values={data?.weekly.values ?? []} currency={data?.currency || 'IRT'} />
      </View>

      <View style={s.sectionHeader}>
        <Ionicons name="flash" size={18} color={t.orange} />
        <Text style={s.sectionTitle}>مدیریت سریع</Text>
      </View>
      <View style={s.quickRow}>
        {quick.map((q) => (
          <Pressable
            key={q.label}
            style={[s.tile, { backgroundColor: q.color + '22' }]}
            onPress={() => q.label === 'افزودن محصول' ? navigation.navigate('more', { openAddProduct: true }) : navigation.navigate(q.label === 'سفارش‌ها' ? 'orders' : q.label === 'گزارش‌ها' ? 'reports' : q.label === 'مشتریان' ? 'customers' : 'settings')}
          >
            <View style={[s.tileIcon, { backgroundColor: q.color + '33' }]}>
              <Ionicons name={q.icon} size={24} color={q.color} />
            </View>
            <Text style={s.tileLabel}>{q.label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={[s.card, { marginTop: 6 }]}>
        <View style={s.cardHeader}>
          <View style={[s.calIcon, { backgroundColor: t.orange + '22' }]}>
            <Ionicons name="alert-circle-outline" size={19} color={t.orange} />
          </View>
          <Text style={s.cardTitle}>هشدار موجودی کم</Text>
          <View style={{ marginStart: 'auto', backgroundColor: t.orange + '22', borderRadius: 10, paddingHorizontal: 9, paddingVertical: 3 }}>
            <Text style={{ color: t.orange, fontFamily: 'IRANYekanX-Bold', fontSize: 11 }}>{faNum(data?.lowStockProducts?.length || 0)}</Text>
          </View>
        </View>
        {!data ? <Text style={{ color: t.muted, fontSize: 11, textAlign: 'right', paddingVertical: 8 }}>اطلاعات موجودی دریافت نشد.</Text> : data.lowStockProducts.length ? data.lowStockProducts.slice(0, 5).map(item => (
          <Pressable key={item.id} onPress={() => navigation.navigate('more')} style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: t.border }}>
            <Text numberOfLines={1} style={{ color: t.text, flex: 1, textAlign: 'right', fontSize: 12 }}>{item.name}</Text>
            <Text style={{ color: t.orange, fontFamily: 'IRANYekanX-Bold', fontSize: 11, marginStart: 10 }}>{faNum(item.stock_quantity)} عدد</Text>
          </Pressable>
        )) : <Text style={{ color: t.muted, fontSize: 11, textAlign: 'right', paddingVertical: 8 }}>محصول منتشرشده‌ای با موجودی ۳ عدد یا کمتر پیدا نشد.</Text>}
        <Pressable onPress={() => navigation.navigate('more')} style={{ alignSelf: 'flex-start', paddingTop: 10 }}>
          <Text style={{ color: t.teal, fontSize: 11, fontFamily: 'IRANYekanX-Bold' }}>مشاهده کاتالوگ</Text>
        </Pressable>
      </View>

      <View style={s.card}>
        <View style={s.cardHeader}><View style={[s.calIcon,{backgroundColor:'#E5393522'}]}><Ionicons name="close-circle-outline" size={18} color="#E53935"/></View><Text style={s.cardTitle}>محصولات ناموجود</Text><Text style={{marginStart:'auto',color:'#E53935',fontFamily:'IRANYekanX-Bold'}}>{faNum(data?.outOfStockProducts?.length || 0)}</Text></View>
        {!data ? <Text style={{color:t.muted,textAlign:'right',fontSize:11}}>اطلاعات موجودی دریافت نشد.</Text> : data.outOfStockProducts.length ? data.outOfStockProducts.slice(0,4).map(p=><Text key={p.id} numberOfLines={1} style={{color:t.text,textAlign:'right',fontSize:12,paddingVertical:7,borderBottomWidth:1,borderBottomColor:t.border}}>{p.name}</Text>) : <Text style={{color:t.muted,textAlign:'right',fontSize:11}}>در فهرست بررسی‌شده، محصول ناموجودی ثبت نشده است.</Text>}
      </View>

      <View style={s.card}>
        <View style={s.cardHeader}><View style={s.calIcon}><Ionicons name="trophy-outline" size={18} color={t.teal}/></View><Text style={s.cardTitle}>پرفروش‌ترین محصولات ۳۰ روز اخیر</Text></View>
        {!data ? <Text style={{color:t.muted,textAlign:'right',fontSize:11}}>گزارش فروش دریافت نشد.</Text> : data.topProducts.length ? data.topProducts.map((p,i)=><View key={p.id} style={{flexDirection:'row-reverse',alignItems:'center',paddingVertical:8,borderBottomWidth:1,borderBottomColor:t.border}}><Text style={{color:t.teal,fontFamily:'IRANYekanX-Bold',width:24}}>{faNum(i+1)}</Text><Text numberOfLines={1} style={{color:t.text,flex:1,textAlign:'right',fontSize:11}}>{p.name}</Text><Text style={{color:t.muted,fontSize:10,marginStart:8}}>{faNum(p.quantity)} عدد</Text></View>) : <Text style={{color:t.muted,textAlign:'right',fontSize:11}}>گزارش پرفروش‌ها در دسترس نیست یا فروشی ثبت نشده است.</Text>}
      </View>

      <View style={s.card}>
        <View style={s.cardHeader}><View style={[s.calIcon,{backgroundColor:t.orange+'22'}]}><Ionicons name="construct-outline" size={18} color={t.orange}/></View><Text style={s.cardTitle}>کنترل کیفیت کاتالوگ</Text><Text style={{marginStart:'auto',color:t.orange,fontFamily:'IRANYekanX-Bold'}}>{faNum(data?.qualityIssues?.length || 0)}</Text></View>
        {!data ? <Text style={{color:t.muted,textAlign:'right',fontSize:11}}>اطلاعات کاتالوگ دریافت نشد.</Text> : data.qualityIssues.length ? data.qualityIssues.slice(0,5).map(p=><View key={p.id} style={{paddingVertical:7,borderBottomWidth:1,borderBottomColor:t.border}}><Text numberOfLines={1} style={{color:t.text,textAlign:'right',fontSize:11}}>{p.name}</Text><Text style={{color:t.orange,textAlign:'right',fontSize:10,marginTop:3}}>{p.issues.join(' · ')}</Text></View>) : <Text style={{color:t.muted,textAlign:'right',fontSize:11}}>در ۱۰۰ محصول بررسی‌شده، مورد ناقصی پیدا نشد.</Text>}
        <Text style={{color:t.muted,textAlign:'right',fontSize:9,marginTop:7}}>بررسی بر اساس حداکثر ۱۰۰ محصول منتشرشده اخیر است.</Text>
      </View>

      <View style={s.card}>
        <View style={s.cardHeader}><View style={s.calIcon}><Ionicons name="albums-outline" size={18} color={t.teal}/></View><Text style={s.cardTitle}>فروش بر اساس دسته‌بندی</Text></View>
        {!data ? <Text style={{color:t.muted,textAlign:'right',fontSize:11}}>گزارش دسته‌بندی دریافت نشد.</Text> : data.categorySales.length ? data.categorySales.map(p=><View key={p.id} style={{flexDirection:'row-reverse',alignItems:'center',paddingVertical:8,borderBottomWidth:1,borderBottomColor:t.border}}><Text numberOfLines={1} style={{color:t.text,flex:1,textAlign:'right',fontSize:11}}>{p.name}</Text><Text style={{color:t.teal,fontSize:10,fontFamily:'IRANYekanX-Bold',marginStart:8}}>{faGroup(p.amount)} {currencyLabel(data?.currency)}</Text></View>) : <Text style={{color:t.muted,textAlign:'right',fontSize:11}}>داده فروش دسته‌بندی‌ها در دسترس نیست.</Text>}
      </View>

      <View style={s.card}>
        <View style={s.cardHeader}><View style={s.calIcon}><Ionicons name="time-outline" size={18} color={t.teal}/></View><Text style={s.cardTitle}>آخرین سفارش‌ها</Text><Pressable onPress={()=>navigation.navigate('orders')} style={{marginStart:'auto'}}><Text style={{color:t.teal,fontSize:10}}>همه سفارش‌ها</Text></Pressable></View>
        {!data ? <Text style={{color:t.muted,textAlign:'right',fontSize:11}}>سفارش‌ها دریافت نشدند.</Text> : data.recentOrders.length ? data.recentOrders.map(o=><Pressable key={o.id} onPress={()=>navigation.navigate('orders')} style={{flexDirection:'row-reverse',alignItems:'center',paddingVertical:8,borderBottomWidth:1,borderBottomColor:t.border}}><Text style={{color:t.text,fontFamily:'IRANYekanX-Bold',fontSize:11}}>#{faNum(o.id)}</Text><Text style={{color:t.muted,fontSize:10,marginStart:8,flex:1,textAlign:'right'}}>{faDate(o.date)}</Text><Text style={{color:t.teal,fontSize:10}}>{faGroup(o.total)} {currencyLabel(data?.currency)}</Text></Pressable>) : <Text style={{color:t.muted,textAlign:'right',fontSize:11}}>سفارش تازه‌ای در بازه بررسی‌شده نیست.</Text>}
      </View>
    </ScrollView>
  );
}
