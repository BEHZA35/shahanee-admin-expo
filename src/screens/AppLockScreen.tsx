import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, Image, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { useAuth } from '../auth';

export default function AppLockScreen() {
  const t = useTheme();
  const { unlockLocal, unlockBiometric, biometricEnabled, connectionIssue } = useAuth();
  const [username,setUsername]=useState('');
  const [password,setPassword]=useState('');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const run=async(fn:()=>Promise<void>)=>{setBusy(true);setError('');try{await fn();}catch(e:any){const m=String(e?.message||'');setError(m==='local_lock_invalid'?'نام کاربری یا رمز اپلیکیشن اشتباه است.':m==='no_access'?'این حساب دیگر مجوز مدیریت فروشگاه شاهانه را ندارد. با حساب مدیر مجاز وارد شوید.':m==='biometric_not_available'?'قفل بیومتریک روی گوشی تنظیم نشده است.':m==='connection_error'?'قفل اپ درست است، اما ارتباط با وردپرس برقرار نشد. اینترنت و دسترسی REST API را بررسی کنید.':'احراز هویت انجام نشد؛ دوباره تلاش کنید.');}finally{setBusy(false);}};
  return <View style={[styles.page,{backgroundColor:t.bg}]}>
    <Image source={require('../../assets/shahanee-login-splash-final.jpg')} style={styles.logo} resizeMode="contain"/>
    <TextInput value={username} onChangeText={setUsername} autoCapitalize="none" placeholder="نام کاربری اپلیکیشن" placeholderTextColor={t.muted} style={[styles.input,{backgroundColor:t.card,borderColor:t.border,color:t.text}]}/>
    <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="رمز عبور اپلیکیشن" placeholderTextColor={t.muted} style={[styles.input,{backgroundColor:t.card,borderColor:t.border,color:t.text}]}/>
    {connectionIssue&&<Text style={styles.error}>قفل اپ درست است؛ اما اتصال وردپرس برقرار نشد. اطلاعات REST API یا دسترسی افزونه امنیتی سایت را بررسی کنید.</Text>}{!!error&&<Text style={styles.error}>{error==='connection_error'?'اتصال وردپرس ناموفق بود. صفحه ورود وردپرس را بررسی کنید.':error}</Text>}
    <Pressable disabled={busy} onPress={()=>run(()=>unlockLocal(username,password))} style={[styles.button,{backgroundColor:t.orange}]}>{busy?<ActivityIndicator color="#fff"/>:<Text style={styles.buttonText}>ورود با رمز شخصی</Text>}</Pressable>
    {biometricEnabled&&<Pressable disabled={busy} onPress={()=>run(unlockBiometric)} style={[styles.button,{backgroundColor:t.teal}]}><Ionicons name="finger-print" size={22} color="#fff"/><Text style={styles.buttonText}>ورود با اثر انگشت</Text></Pressable>}
  </View>;
}
const styles=StyleSheet.create({page:{flex:1,justifyContent:'center',padding:26,alignItems:'stretch'},logo:{width:220,height:190,alignSelf:'center',marginBottom:20},input:{borderWidth:1,borderRadius:13,padding:14,textAlign:'right',marginBottom:12},button:{minHeight:50,borderRadius:13,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:9,marginTop:8},buttonText:{color:'#fff',fontFamily:'IRANYekanX-Bold'},error:{color:'#E53935',textAlign:'center',marginVertical:8}});
