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
  backdrop: { flex: 1 },
  shade: { ...StyleSheet.absoluteFillObject, backgroundColor: t.bg === '#172326' ? 'rgba(12,25,28,0.90)' : 'rgba(18,45,47,0.78)' },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 22, paddingVertical: 28 },
  topLine: { alignItems: 'center', marginBottom: 22 },
  logoWrap: { width: 104, height: 104, borderRadius: 30, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: 'rgba(255,255,255,0.8)', alignItems: 'center', justifyContent: 'center', marginBottom: 14, elevation: 12, shadowColor: '#071E20', shadowOpacity: 0.24, shadowRadius: 20, shadowOffset: { width: 0, height: 9 } },
  logo: { width: 88, height: 88 },
  eyebrow: { color: '#B9E8E4', fontSize: 10, letterSpacing: 2, fontFamily: 'IRANYekanX-Bold', marginBottom: 7 },
  title: { color: '#FFFFFF', fontSize: 23, textAlign: 'center', fontFamily: 'IRANYekanX-Bold' },
  subtitle: { color: 'rgba(255,255,255,0.78)', fontSize: 11, textAlign: 'center', marginTop: 8, lineHeight: 21 },
  panel: { backgroundColor: t.bg === '#172326' ? 'rgba(31,49,52,0.96)' : 'rgba(255,255,255,0.96)', borderRadius: 27, padding: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.46)', elevation: 15, shadowColor: '#061B1D', shadowOpacity: 0.2, shadowRadius: 24, shadowOffset: { width: 0, height: 10 } },
  panelHead: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  panelTitle: { color: t.text, fontSize: 15, textAlign: 'right', fontFamily: 'IRANYekanX-Bold' },
  secureMark: { width: 36, height: 36, borderRadius: 12, backgroundColor: t.teal + '18', alignItems: 'center', justifyContent: 'center' },
  label: { color: t.muted, fontSize: 11, textAlign: 'right', marginBottom: 7, fontFamily: 'IRANYekanX-Bold' },
  field: { minHeight: 52, borderRadius: 15, borderWidth: 1, borderColor: t.border, backgroundColor: t.bg, color: t.text, paddingHorizontal: 14, textAlign: 'right', textAlignVertical: 'center', includeFontPadding: false, fontSize: 13, marginBottom: 15, fontFamily: 'IRANYekanX' },
  button: { minHeight: 54, borderRadius: 16, backgroundColor: t.teal, alignItems: 'center', justifyContent: 'center', marginTop: 4, flexDirection: 'row', gap: 9, elevation: 4, shadowColor: t.teal, shadowOpacity: 0.22, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  buttonText: { color: '#FFFFFF', fontSize: 14, fontFamily: 'IRANYekanX-Bold' },
  error: { color: '#C6534A', textAlign: 'center', fontSize: 11, lineHeight: 20, marginBottom: 12, backgroundColor: '#C6534A12', padding: 10, borderRadius: 12 },
  hint: { color: t.muted, fontSize: 10, textAlign: 'center', lineHeight: 19, marginTop: 14 },
  footer: { color: 'rgba(255,255,255,0.68)', fontSize: 9, textAlign: 'center', marginTop: 22, letterSpacing: 1 },
  divider: { height: 1, backgroundColor: t.border, marginTop: 17, marginBottom: 3 },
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
  const loginBanner = t.bg === '#172326' ? require('../../assets/banner-dark.png') : require('../../assets/banner-light.png');
  const s = useMemo(() => makeStyles(t), [t]);
  const { signIn, connectionIssue } = useAuth();
  const [site, setSite] = useState('https://shahanee.com');
  const [username, setUsername] = useState('');
  const [appPassword, setAppPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!site.trim() || !username.trim() || !appPassword.trim()) {
      setError('آدرس سایت، نام کاربری و رمز برنامه را کامل وارد کنید.');
      return;
    }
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
    <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ImageBackground source={loginBanner} resizeMode="cover" style={s.backdrop} blurRadius={7}>
        <View pointerEvents="none" style={s.shade} />
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
          <View style={s.topLine}>
            <View style={s.logoWrap}>
              <Image source={require('../../assets/app-icon.png')} style={s.logo} resizeMode="contain" />
            </View>
            <Text style={s.eyebrow}>SHAHANEE  •  ADMIN</Text>
            <Text style={s.title}>به پنل شاهانه خوش آمدید</Text>
            <Text style={s.subtitle}>مدیریت هوشمند فروشگاه، سفارش‌ها و محصولات{ '\n' }در یک فضای امن و یکپارچه</Text>
          </View>
          <View style={s.panel}>
            <View style={s.panelHead}>
              <Text style={s.panelTitle}>ورود مدیر فروشگاه</Text>
              <View style={s.secureMark}><Ionicons name="shield-checkmark-outline" size={19} color={t.teal} /></View>
            </View>
            <Text style={s.label}>آدرس سایت</Text>
            <TextInput style={s.field} value={site} onChangeText={setSite} autoCapitalize="none" keyboardType="url" placeholder="https://shahanee.com" placeholderTextColor={t.muted} />
            <Text style={s.label}>نام کاربری وردپرس</Text>
            <TextInput style={s.field} value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} placeholder="نام کاربری" placeholderTextColor={t.muted} returnKeyType="next" />
            <Text style={s.label}>رمز برنامه</Text>
            <TextInput style={s.field} value={appPassword} onChangeText={setAppPassword} secureTextEntry autoCapitalize="none" autoCorrect={false} placeholder="Application Password" placeholderTextColor={t.muted} onSubmitEditing={submit} returnKeyType="go" />
            {connectionIssue && <Text style={s.error}>اتصال ذخیره‌شده به وردپرس برقرار نشد. اطلاعات ورود را دوباره بررسی کنید.</Text>}
            {!!error && <Text style={s.error}>{error}</Text>}
            <Pressable style={[s.button, busy && { opacity: 0.7 }]} onPress={submit} disabled={busy}>
              {busy ? <ActivityIndicator color="#FFFFFF" /> : <><Ionicons name="lock-open-outline" size={18} color="#FFFFFF" /><Text style={s.buttonText}>ورود امن به پنل</Text></>}
            </Pressable>
            <View style={s.divider} />
            <Text style={s.hint}>برای ساخت رمز برنامه: وردپرس ← کاربران ← شناسنامه ← رمزهای برنامه</Text>
          </View>
          <Text style={s.footer}>SHĀHANEE  ·  استایل شیک برای کودکان خاص</Text>
        </ScrollView>
      </ImageBackground>
    </KeyboardAvoidingView>
  );
}
