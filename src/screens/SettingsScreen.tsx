import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useThemeMode, ThemeMode } from '../theme';
import { useAuth } from '../auth';
import { fetchDashboard } from '../lib/api';

const s=StyleSheet.create({
 page:{flex:1},content:{padding:18,paddingBottom:110},
 title:{fontSize:22,textAlign:'right',fontFamily:'IRANYekanX-Bold'},
 sub:{fontSize:12,textAlign:'right',marginTop:4,marginBottom:18},
 card:{borderWidth:1,borderRadius:17,padding:15,marginBottom:12},
 row:{flexDirection:'row-reverse',alignItems:'center',gap:12},
 label:{fontSize:13,textAlign:'right',fontFamily:'IRANYekanX-Bold'},
 desc:{fontSize:11,textAlign:'right',marginTop:4,lineHeight:19},
 options:{flexDirection:'row-reverse',gap:7,marginTop:13},
 option:{flex:1,borderRadius:11,paddingVertical:11,alignItems:'center',borderWidth:1},
 button:{borderRadius:13,padding:13,alignItems:'center',justifyContent:'center',flexDirection:'row-reverse',gap:8,marginTop:8},
 logout:{borderRadius:14,padding:14,alignItems:'center',marginTop:12}
});
export default function SettingsScreen(){
 const t=useTheme(); const {mode,setMode}=useThemeMode(); const {user,signOut}=useAuth();
 const [checking,setChecking]=useState(false);
 const doLogout=()=>Alert.alert('خروج از حساب','از حساب مدیریت خارج می‌شوید؟',[{text:'انصراف',style:'cancel'},{text:'خروج',style:'destructive',onPress:()=>signOut()}]);
 const checkConnection=async()=>{setChecking(true);try{await fetchDashboard();Alert.alert('اتصال موفق','ارتباط با REST API ووکامرس برقرار است و اطلاعات فروشگاه دریافت شد.');}catch(e:any){Alert.alert('اتصال ناموفق',String(e?.message||'اینترنت یا دسترسی REST API را بررسی کنید.'));}finally{setChecking(false);}};
 const choices:{id:ThemeMode;title:string;icon:'phone-portrait-outline'|'sunny-outline'|'moon-outline'}[]=[
  {id:'system',title:'خودکار',icon:'phone-portrait-outline'},
  {id:'light',title:'روشن',icon:'sunny-outline'},
  {id:'dark',title:'ذغالی',icon:'moon-outline'}
 ];
 return <View style={[s.page,{backgroundColor:t.bg}]}><ScrollView contentContainerStyle={s.content}>
  <Text style={[s.title,{color:t.text}]}>تنظیمات شاهانه</Text>
  <Text style={[s.sub,{color:t.muted}]}>ظاهر برنامه، حساب و اتصال فروشگاه</Text>
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><Ionicons name="person-circle-outline" size={25} color={t.teal}/><View style={{flex:1}}>
    <Text style={[s.label,{color:t.text}]}>حساب فعال</Text>
    <Text style={[s.desc,{color:t.muted}]}>{user?.name||'مدیر فروشگاه'} · {user?.roles?.join('، ')||'مدیر'}</Text>
   </View></View>
  </View>
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><Ionicons name="color-palette-outline" size={24} color={t.teal}/><View style={{flex:1}}>
    <Text style={[s.label,{color:t.text}]}>نمایش و پوسته</Text>
    <Text style={[s.desc,{color:t.muted}]}>حالت برنامه را مستقل از تنظیمات گوشی انتخاب کنید.</Text>
   </View></View>
   <View style={s.options}>{choices.map(x=><Pressable key={x.id} onPress={()=>setMode(x.id)} style={[s.option,{borderColor:mode===x.id?t.teal:t.border,backgroundColor:mode===x.id?t.teal+'20':t.bg}]}>
    <Ionicons name={x.icon} size={19} color={mode===x.id?t.teal:t.muted}/><Text style={{color:mode===x.id?t.teal:t.text,fontSize:11,marginTop:4,fontFamily:'IRANYekanX-Bold'}}>{x.title}</Text>
   </Pressable>)}</View>
  </View>
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><Ionicons name="storefront-outline" size={24} color={t.teal}/><View style={{flex:1}}>
    <Text style={[s.label,{color:t.text}]}>اتصال فروشگاه</Text>
    <Text style={[s.desc,{color:t.muted}]}>ارتباط با شاهانه از طریق WordPress Application Password و WooCommerce REST API.</Text>
   </View></View>
   <Pressable onPress={checkConnection} disabled={checking} style={[s.button,{backgroundColor:t.teal,opacity:checking ? 0.65 : 1}]}>
    {checking?<ActivityIndicator color="#fff"/>:<Ionicons name="refresh-outline" size={18} color="#fff"/>}
    <Text style={{color:'#fff',fontFamily:'IRANYekanX-Bold',fontSize:12}}>آزمایش اتصال و دریافت اطلاعات</Text>
   </Pressable>
  </View>
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><Ionicons name="shield-checkmark-outline" size={24} color={t.teal}/><View style={{flex:1}}>
    <Text style={[s.label,{color:t.text}]}>امنیت حساب</Text>
    <Text style={[s.desc,{color:t.muted}]}>اطلاعات ورود در حافظه امن دستگاه نگهداری می‌شود. رمز برنامه را در پیام یا کد برنامه قرار ندهید.</Text>
   </View></View>
  </View>
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><Ionicons name="people-outline" size={24} color={t.teal}/><View style={{flex:1}}>
    <Text style={[s.label,{color:t.text}]}>مدیریت مدیران و دسترسی‌ها</Text>
    <Text style={[s.desc,{color:t.muted}]}>در این نسخه ورود مدیرکل و مدیر فروشگاه پشتیبانی می‌شود. تعریف مدیر جدید، نقش سفارشی و محدودیت دسترسی هنوز پیاده‌سازی نشده و نباید به‌عنوان قابلیت فعال نمایش داده شود.</Text>
   </View></View>
  </View>
  <Pressable onPress={doLogout} style={[s.logout,{backgroundColor:'#FCE8E6'}]}><Text style={{color:'#B3261E',fontFamily:'IRANYekanX-Bold'}}>خروج امن از حساب</Text></Pressable>
 </ScrollView></View>;
}
