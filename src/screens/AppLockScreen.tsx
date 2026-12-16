import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, Image, ImageBackground, ActivityIndicator, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { useAuth } from '../auth';

export default function AppLockScreen() {
  const t = useTheme();
  const loginBanner = t.bg === '#172326' ? require('../../assets/banner-dark.png') : require('../../assets/banner-light.png');
  const { unlockLocal, unlockBiometric, biometricEnabled, connectionIssue } = useAuth();
  const [username,setUsername]=useState('');
  const [password,setPassword]=useState('');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const run=async(fn:()=>Promise<void>)=>{setBusy(true);setError('');try{await fn();}catch(e:any){const m=String(e?.message||'');setError(m==='local_lock_invalid'?'نام کاربری یا رمز اپلیکیشن اشتباه است.':m==='no_access'?'این حساب دیگر مجوز مدیریت فروشگاه شاهانه را ندارد. با حساب مدیر مجاز وارد شوید.':m==='biometric_not_available'?'قفل بیومتریک روی گوشی تنظیم نشده است.':m==='connection_error'?'قفل اپ درست است، اما ارتباط با وردپرس برقرار نشد. اینترنت و دسترسی REST API را بررسی کنید.':'احراز هویت انجام نشد؛ دوباره تلاش کنید.');}finally{setBusy(false);}};
  return <ImageBackground source={loginBanner} resizeMode="cover" blurRadius={8} style={styles.page}>
    <View pointerEvents="none" style={[StyleSheet.absoluteFillObject,{backgroundColor:t.bg==='#172326'?'rgba(12,25,28,0.91)':'rgba(18,45,47,0.80)'}]}/>
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.logoFrame}><Image source={require('../../assets/app-icon.png')} style={styles.logo} resizeMode="contain"/></View>
      <Text style={styles.brand}>پنل شاهانه</Text>
      <Text style={styles.caption}>خوش آمدید؛ برای ادامه هویت خود را تأیید کنید.</Text>
      <View style={[styles.panel,{backgroundColor:t.card,borderColor:t.border}]}>
        <View style={styles.panelTitle}><Text style={[styles.heading,{color:t.text}]}>قفل امنیتی برنامه</Text><View style={{width:36,height:36,borderRadius:12,backgroundColor:t.teal+'18',alignItems:'center',justifyContent:'center'}}><Ionicons name="shield-checkmark-outline" size={19} color={t.teal}/></View></View>
        <TextInput value={username} onChangeText={setUsername} autoCapitalize="none" placeholder="نام کاربری اپلیکیشن" placeholderTextColor={t.muted} style={[styles.input,{backgroundColor:t.bg,borderColor:t.border,color:t.text}]}/>
        <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="رمز عبور اپلیکیشن" placeholderTextColor={t.muted} style={[styles.input,{backgroundColor:t.bg,borderColor:t.border,color:t.text}]}/>
        {connectionIssue&&<Text style={styles.error}>قفل اپ درست است؛ اما اتصال وردپرس برقرار نشد. اطلاعات REST API یا دسترسی افزونه امنیتی سایت را بررسی کنید.</Text>}{!!error&&<Text style={styles.error}>{error}</Text>}
        <Pressable disabled={busy} onPress={()=>run(()=>unlockLocal(username,password))} style={[styles.button,{backgroundColor:t.orange,opacity: busy ? 0.7 : 1}]}>{busy?<ActivityIndicator color="#fff"/>:<><Ionicons name="lock-open-outline" size={18} color="#fff"/><Text style={styles.buttonText}>ورود با رمز شخصی</Text></>}</Pressable>
        {biometricEnabled&&<Pressable disabled={busy} onPress={()=>run(unlockBiometric)} style={[styles.button,{backgroundColor:t.teal,opacity: busy ? 0.7 : 1}]}>{busy?<ActivityIndicator color="#fff"/>:<><Ionicons name="finger-print" size={21} color="#fff"/><Text style={styles.buttonText}>ورود با اثر انگشت</Text></>}</Pressable>}
      </View>
      <Text style={styles.footer}>SHAHANEE  •  مدیریت هوشمند فروشگاه</Text>
    </ScrollView>
  </ImageBackground>;
}
const styles=StyleSheet.create({
 page:{flex:1,backgroundColor:'#172326'},
 content:{flexGrow:1,justifyContent:'center',padding:24,paddingVertical:36},
 logoFrame:{width:102,height:102,borderRadius:29,backgroundColor:'#fff',alignSelf:'center',alignItems:'center',justifyContent:'center',marginBottom:14,elevation:12,shadowColor:'#071E20',shadowOpacity:.22,shadowRadius:18,shadowOffset:{width:0,height:8}},
 logo:{width:86,height:86},
 brand:{color:'#fff',fontFamily:'IRANYekanX-Bold',fontSize:22,textAlign:'center'},
 caption:{color:'rgba(255,255,255,.76)',fontSize:11,textAlign:'center',marginTop:7,marginBottom:24},
 panel:{borderWidth:1,borderRadius:25,padding:19,elevation:14,shadowColor:'#061B1D',shadowOpacity:.2,shadowRadius:22,shadowOffset:{width:0,height:9}},
 panelTitle:{flexDirection:'row-reverse',alignItems:'center',justifyContent:'space-between',marginBottom:16},
 heading:{fontSize:14,fontFamily:'IRANYekanX-Bold',textAlign:'right'},
 input:{borderWidth:1,borderRadius:14,paddingHorizontal:14,paddingVertical:13,minHeight:50,textAlign:'right',textAlignVertical:'center',includeFontPadding:false,marginBottom:12,fontFamily:'IRANYekanX',fontSize:12},
 button:{minHeight:50,borderRadius:14,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:9,marginTop:8},
 buttonText:{color:'#fff',fontFamily:'IRANYekanX-Bold',fontSize:12},
 error:{color:'#D95F55',textAlign:'center',fontSize:10,lineHeight:19,marginVertical:8},
 footer:{color:'rgba(255,255,255,.65)',fontSize:9,textAlign:'center',marginTop:23,letterSpacing:1}
});
