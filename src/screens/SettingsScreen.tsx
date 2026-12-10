import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { useAuth } from '../auth';

const s=StyleSheet.create({page:{flex:1},content:{padding:18,paddingBottom:110},title:{fontSize:22,textAlign:'right',fontFamily:'IRANYekanX-Bold'},sub:{fontSize:12,textAlign:'right',marginTop:4,marginBottom:18},card:{borderWidth:1,borderRadius:17,padding:15,marginBottom:12},row:{flexDirection:'row-reverse',alignItems:'center',gap:12},label:{fontSize:13,textAlign:'right',fontFamily:'IRANYekanX-Bold'},desc:{fontSize:11,textAlign:'right',marginTop:4,lineHeight:18},logout:{borderRadius:14,padding:14,alignItems:'center',marginTop:12}});
export default function SettingsScreen(){
 const t=useTheme(); const {user,signOut}=useAuth();
 const doLogout=()=>Alert.alert('خروج از حساب','از حساب مدیریت خارج می‌شوید؟',[{text:'انصراف',style:'cancel'},{text:'خروج',style:'destructive',onPress:()=>signOut()}]);
 const rows=[{icon:'storefront-outline' as const,title:'اتصال فروشگاه',desc:'اتصال فعلی از طریق WordPress Application Password و REST API ووکامرس انجام می‌شود.'},{icon:'shield-checkmark-outline' as const,title:'امنیت حساب',desc:'اطلاعات ورود در حافظه امن دستگاه نگهداری می‌شود؛ کلیدهای API نباید در کد یا مخزن قرار بگیرند.'},{icon:'color-palette-outline' as const,title:'نمایش و پوسته',desc:'حالت روشن یا تیره از تنظیمات ظاهری دستگاه پیروی می‌کند.'},{icon:'people-outline' as const,title:'دسترسی مدیران',desc:'ورود فعلاً برای نقش مدیرکل و مدیر فروشگاه مجاز است. مدیریت چندمدیره و سطوح دسترسی سفارشی در مرحله توسعه بعدی قرار دارد.'},{icon:'cloud-done-outline' as const,title:'وضعیت اتصال',desc:'برای دریافت اطلاعات زنده، اینترنت و دسترسی REST API سایت باید فعال باشد.'}];
 return <View style={[s.page,{backgroundColor:t.bg}]}><ScrollView contentContainerStyle={s.content}>
 <Text style={[s.title,{color:t.text}]}>تنظیمات شاهانه</Text><Text style={[s.sub,{color:t.muted}]}>حساب، اتصال و امنیت پنل مدیریت</Text>
 <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}><Text style={[s.label,{color:t.text}]}>حساب فعال</Text><Text style={[s.desc,{color:t.muted}]}>{user?.name||'مدیر فروشگاه'} · {user?.roles?.join('، ')||'مدیر'}</Text></View>
 {rows.map(r=><View key={r.title} style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}><View style={s.row}><Ionicons name={r.icon} size={22} color={t.teal}/><View style={{flex:1}}><Text style={[s.label,{color:t.text}]}>{r.title}</Text><Text style={[s.desc,{color:t.muted}]}>{r.desc}</Text></View></View></View>)}
 <Pressable onPress={doLogout} style={[s.logout,{backgroundColor:'#FCE8E6'}]}><Text style={{color:'#B3261E',fontFamily:'IRANYekanX-Bold'}}>خروج امن از حساب</Text></Pressable>
 </ScrollView></View>;
}
