import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { fetchDashboard, DashboardData } from '../lib/api';
import { faGroup } from '../lib/format';

const s=StyleSheet.create({page:{flex:1},content:{padding:16,paddingBottom:110},title:{fontSize:22,textAlign:'right',fontFamily:'IRANYekanX-Bold'},sub:{fontSize:12,textAlign:'right',marginTop:4,marginBottom:16},grid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'},card:{width:'48%',borderWidth:1,borderRadius:17,padding:14,marginBottom:12},label:{fontSize:11,textAlign:'right'},value:{fontSize:18,textAlign:'right',fontFamily:'IRANYekanX-Bold',marginTop:8},section:{borderWidth:1,borderRadius:17,padding:15,marginTop:5},day:{flexDirection:'row-reverse',alignItems:'center',marginTop:13},barBg:{height:8,borderRadius:5,flex:1,marginHorizontal:10,overflow:'hidden'},bar:{height:8,borderRadius:5}});
export default function ReportsScreen(){
 const t=useTheme(); const [data,setData]=useState<DashboardData|null>(null); const [loading,setLoading]=useState(true);
 useEffect(()=>{fetchDashboard().then(setData).catch(e=>Alert.alert('گزارش دریافت نشد',String(e?.message||''))).finally(()=>setLoading(false));},[]);
 const max=Math.max(...(data?.weekly.values||[1]),1);
 const paid=(data?.weekly.values||[]).reduce((a,b)=>a+b,0);
 return <View style={[s.page,{backgroundColor:t.bg}]}><ScrollView contentContainerStyle={s.content}>
 <Text style={[s.title,{color:t.text}]}>گزارش‌های فروش</Text><Text style={[s.sub,{color:t.muted}]}>خلاصه عملکرد فروشگاه بر اساس داده‌های ووکامرس</Text>
 {loading?<ActivityIndicator color={t.teal} style={{marginTop:30}}/>:data?<><View style={s.grid}>
 {[{l:'درآمد سال جاری',v:faGroup(data.revenue)+' تومان'},{l:'کل سفارش‌ها',v:faGroup(data.totalOrders)},{l:'محصولات فعال',v:faGroup(data.activeProducts)},{l:'مشتریان',v:faGroup(data.newCustomers)}].map(x=><View key={x.l} style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}><Text style={[s.label,{color:t.muted}]}>{x.l}</Text><Text style={[s.value,{color:t.text}]}>{x.v}</Text></View>)}
 </View>
 <View style={[s.section,{backgroundColor:t.card,borderColor:t.border}]}><Text style={{color:t.text,textAlign:'right',fontFamily:'IRANYekanX-Bold'}}>فروش هفت روز اخیر</Text><Text style={{color:t.muted,textAlign:'right',fontSize:11,marginTop:5}}>جمع فروش ثبت‌شده: {faGroup(paid)} تومان</Text>
 {paid <= 0 ? <Text style={{color:t.muted,textAlign:'center',fontSize:12,marginTop:22}}>در هفت روز اخیر فروش ثبت‌شده‌ای وجود ندارد.</Text> : (data.weekly.labels||[]).map((day,i)=><View key={day+i} style={s.day}><Text style={{color:t.muted,fontSize:10,width:54,textAlign:'right'}}>{day}</Text><View style={[s.barBg,{backgroundColor:t.border}]}><View style={[s.bar,{width:`${Math.max(0,(data.weekly.values[i]/max)*100)}%`,backgroundColor:t.teal}]}/></View><Text style={{color:t.text,fontSize:10,width:76,textAlign:'left'}}>{faGroup(data.weekly.values[i])}</Text></View>)}
 </View><Text style={{color:t.muted,fontSize:10,textAlign:'right',lineHeight:18,marginTop:12}}>این گزارش بر اساس اطلاعاتی است که REST API ووکامرس در دسترس قرار می‌دهد. محاسبه سود خالص، هزینه ارسال، مالیات و مقایسه بازه‌های سفارشی در نسخه تکمیلی گزارش‌ها اضافه می‌شود.</Text>
 </>:null}
 </ScrollView></View>;
}
