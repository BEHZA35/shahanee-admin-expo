import React, { useMemo, useState } from 'react';
import { View, Text, TextInput, Pressable, Image, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme, Palette } from '../theme';
import { useAuth } from '../auth';

const makeStyles = (t: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: t.bg },
    logo: { width: 200, height: 110, alignSelf: 'center', marginBottom: 12 },
    title: { fontSize: 18, color: t.text, textAlign: 'center', marginBottom: 20, fontFamily: 'IRANYekanX-Bold' },
    input: {
      backgroundColor: t.card,
      borderWidth: 1,
      borderColor: t.border,
      borderRadius: 14,
      padding: 14,
      marginBottom: 12,
      color: t.text,
      textAlign: 'right',
    },
    error: { color: '#E53935', textAlign: 'center', marginBottom: 8 },
    button: { backgroundColor: t.orange, borderRadius: 14, padding: 15, alignItems: 'center', marginTop: 6 },
    buttonText: { color: '#fff', fontSize: 16, fontFamily: 'IRANYekanX-Bold' },
    hint: { color: t.muted, fontSize: 12, textAlign: 'center', marginTop: 18, lineHeight: 20 },
  });

function loginErrorMessage(message: string) {
  if (message === 'no_access') return 'این حساب دسترسی مدیر کل یا مدیر فروشگاه ندارد.';
  if (message.includes('HTTP 401')) return 'وردپرس نام کاربری یا رمز برنامه را نپذیرفت. نام کاربری باید نام ورود وردپرس باشد، نه نام نمایشی.';
  if (message.includes('HTTP 403')) return 'وردپرس دسترسی این حساب به REST API را رد کرد. نقش کاربر یا افزونه امنیتی سایت را بررسی کنید.';
  if (message.includes('HTTP 404')) return 'مسیر REST API پیدا نشد. آدرس سایت یا فعال‌بودن REST API را بررسی کنید.';
  if (message.includes('Network request failed')) return 'ارتباط با سایت برقرار نشد. اینترنت و آدرس سایت را بررسی کنید.';
  return 'ورود انجام نشد. لطفاً اطلاعات ورود و دسترسی REST API سایت را بررسی کنید.';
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
      await signIn({
        siteUrl: site.trim(),
        username: username.trim(),
        appPassword: appPassword.trim(),
      });
    } catch (e: any) {
      setError(loginErrorMessage(String(e?.message ?? '')));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={s.screen}>
      <Image source={require('../../assets/logo.png')} style={s.logo} resizeMode="contain" />
      <Text style={s.title}>ورود به پنل مدیریت</Text>

      <TextInput
        style={s.input}
        value={site}
        onChangeText={setSite}
        autoCapitalize="none"
        keyboardType="url"
        placeholder="آدرس سایت"
        placeholderTextColor={t.muted}
      />
      <TextInput
        style={s.input}
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        placeholder="نام کاربری وردپرس"
        placeholderTextColor={t.muted}
      />
      <TextInput
        style={s.input}
        value={appPassword}
        onChangeText={setAppPassword}
        secureTextEntry
        autoCapitalize="none"
        placeholder="رمز برنامه"
        placeholderTextColor={t.muted}
      />

      {connectionIssue && <Text style={s.error}>قفل شخصی اپ پذیرفته شد، اما اتصال ذخیره‌شده به وردپرس برقرار نشد. نام کاربری وردپرس و Application Password را دوباره بررسی کنید.</Text>}
      {!!error && <Text style={s.error}>{error}</Text>}

      <Pressable style={s.button} onPress={submit} disabled={busy}>
        {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.buttonText}>ورود</Text>}
      </Pressable>

      <Text style={s.hint}>
        رمز برنامه را در وردپرس بسازید: کاربران ← پروفایل ← رمزهای برنامه (Application Passwords)
      </Text>
    </View>
  );
}
