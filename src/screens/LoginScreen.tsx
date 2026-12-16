import React, { useMemo, useState } from 'react';
import {
  View, Text, TextInput, Pressable, Image, ImageBackground, ActivityIndicator,
  StyleSheet, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, Palette } from '../theme';
import { useAuth } from '../auth';

const makeStyles = (t: Palette) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: t.bg },
  scrim: { flex: 1, backgroundColor: 'rgba(248,246,241,0.18)' },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingTop: 34, paddingBottom: 28 },
  hero: { alignItems: 'center', marginBottom: 26 },
  logoWrap: {
    width: 112, height: 112, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.82)',
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.88)', elevation: 8,
    shadowColor: '#536D69', shadowOpacity: 0.16, shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },
  logo: { width: 88, height: 88 },
  eyebrow: { color: t.teal, fontSize: 11, letterSpacing: 2, fontFamily: 'IRANYekanX-Bold', marginBottom: 8 },
  title: { color: t.text, fontSize: 22, textAlign: 'center', fontFamily: 'IRANYekanX-Bold' },
  subtitle: { color: t.muted, fontSize: 12, textAlign: 'center', marginTop: 8, lineHeight: 21 },
  panel: {
    backgroundColor: 'rgba(255,255,255,0.76)', borderRadius: 26, padding: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.88)', elevation: 8,
    shadowColor: '#526B67', shadowOpacity: 0.14, shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },
  panelTitle: { color: t.text, fontSize: 15, textAlign: 'right', fontFamily: 'IRANYekanX-Bold', marginBottom: 18 },
  label: { color: t.muted, fontSize: 11, textAlign: 'right', marginBottom: 7, fontFamily: 'IRANYekanX-Bold' },
  field: {
    minHeight: 52, borderRadius: 14, borderWidth: 1, borderColor: t.border,
    backgroundColor: t.bg, color: t.text, paddingHorizontal: 14,
    textAlign: 'right', fontSize: 13, marginBottom: 15,
  },
  button: {
    minHeight: 54, borderRadius: 16, backgroundColor: t.teal,
    alignItems: 'center', justifyContent: 'center', marginTop: 5,
    flexDirection: 'row', gap: 9, elevation: 3,
    shadowColor: t.teal, shadowOpacity: 0.22, shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
  },
  buttonText: { color: '#FFFFFF', fontSize: 15, fontFamily: 'IRANYekanX-Bold' },
  error: { color: '#A83D35', textAlign: 'center', fontSize: 11, lineHeight: 20, marginBottom: 12, padding: 10, borderRadius: 13, overflow: 'hidden', backgroundColor: 'rgba(255,244,241,0.78)', borderWidth: 1, borderColor: 'rgba(198,83,74,0.22)' },
  hint: { color: t.muted, fontSize: 10, textAlign: 'center', lineHeight: 19, marginTop: 18 },
  footer: { color: t.muted, fontSize: 10, textAlign: 'center', marginTop: 24 },
  divider: { height: 1, backgroundColor: t.border, marginVertical: 16 },
});

function loginErrorMessage(message: string) {
  if (message === 'no_access') return 'این حساب دسترسی مدیر کل یا مدیر فروشگاه ندارد.';
  if (message.includes('HTTP 401')) return 'نام کاربری یا رمز برنامه وردپرس صحیح نیست.';
  if (message.includes('HTTP 403')) return 'وردپرس دسترسی این حساب به REST API را رد کرد.';
  if (message.includes('HTTP 404')) return 'مسیر REST API پیدا نشد؛ آدرس سایت را بررسی کنید.';
  if (message.includes('Network request failed')) return 'ارتباط با سایت برقرار نشد. اینترنت را بررسی کنید.';
  return 'ورود انجام نشد. اطلاعات ورود و دسترسی سایت را بررسی کنید.';
}

export default function LoginScreen() {
  const t = useTheme();
  const s = useMemo(() => makeStyles(t), [t]);
  const { signIn, connectionIssue } = useAuth();
  const [site, setSite] = useState('https://shahanee.com');
  const [username, setUsername] = useState('');
  const [appPassword, setAppPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await signIn({ siteUrl: site.trim(), username: username.trim(), appPassword: appPassword.trim() });
    } catch (e: any) {
      setError(loginErrorMessage(String(e?.message ?? '')));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ImageBackground source={require('../../assets/shahanee-login-splash-final.jpg')} style={s.screen} resizeMode="cover">
    <View style={s.scrim}>
    <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.hero}>
          <View style={s.logoWrap}>
            <Image source={require('../../assets/logo.png')} style={s.logo} resizeMode="contain" />
          </View>
          <Text style={s.eyebrow}>پنل شاهانه</Text>
          <Text style={s.title}>به شاهانه خوش آمدید</Text>
          <Text style={s.subtitle}>مدیریت فروشگاه، سفارش‌ها و محصولات{ '\n' }در یک فضای آرام و یکپارچه</Text>
        </View>

        <View style={s.panel}>
          <Text style={s.panelTitle}>ورود مدیر فروشگاه</Text>
          <Text style={s.label}>آدرس سایت</Text>
          <TextInput style={s.field} value={site} onChangeText={setSite} autoCapitalize="none" keyboardType="url" placeholder="https://shahanee.com" placeholderTextColor={t.muted} />
          <Text style={s.label}>نام کاربری وردپرس</Text>
          <TextInput style={s.field} value={username} onChangeText={setUsername} autoCapitalize="none" placeholder="نام کاربری" placeholderTextColor={t.muted} />
          <Text style={s.label}>رمز برنامه</Text>
          <TextInput style={s.field} value={appPassword} onChangeText={setAppPassword} secureTextEntry autoCapitalize="none" placeholder="Application Password" placeholderTextColor={t.muted} />
          {connectionIssue && <Text style={s.error}>اتصال ذخیره‌شده به وردپرس برقرار نشد. اطلاعات ورود را دوباره بررسی کنید.</Text>}
          {!!error && <Text style={s.error}>{error}</Text>}
          <Pressable style={[s.button, busy && { opacity: 0.7 }]} onPress={submit} disabled={busy}>
            {busy ? <ActivityIndicator color="#FFFFFF" /> : <><Ionicons name="lock-open-outline" size={18} color="#FFFFFF" /><Text style={s.buttonText}>ورود امن به پنل</Text></>}
          </Pressable>
          <View style={s.divider} />
          <Text style={s.hint}>برای ساخت رمز برنامه: وردپرس ← کاربران ← شناسنامه ← رمزهای برنامه</Text>
        </View>
        <Text style={s.footer}>SHĀHANEE  ·  مدیریت هوشمند فروشگاه</Text>
      </ScrollView>
    </KeyboardAvoidingView>
    </View>
    </ImageBackground>
  );
}
