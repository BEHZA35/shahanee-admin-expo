import ScreenHeader from '../components/ScreenHeader';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useTheme } from '../theme';
import { fetchDashboard, fetchSalesSeries, fetchProfitSummary, DashboardData, SalesSeriesRange } from '../lib/api';
import { faGroup, faNum, currencyLabel } from '../lib/format';

const s=StyleSheet.create({
 page:{flex:1},content:{padding:18,paddingTop:17,paddingBottom:120},
 title:{fontSize:23,lineHeight:36,textAlign:'right',fontFamily:'IRANYekanX-Bold',flexShrink:1},
 sub:{fontSize:12,textAlign:'right',marginTop:4,marginBottom:16},
 grid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between'},
 card:{width:'48%',borderWidth:1,borderRadius:22,padding:16,marginBottom:13,elevation:2,shadowColor:'#27413E',shadowOpacity:0.05,shadowRadius:12,shadowOffset:{width:0,height:4}},
 label:{fontSize:11,lineHeight:20,textAlign:'right',flexShrink:1},value:{fontSize:17,lineHeight:28,textAlign:'right',fontFamily:'IRANYekanX-Bold',marginTop:8,flexShrink:1},
 section:{borderWidth:1,borderRadius:23,padding:18,marginTop:6,marginBottom:13,elevation:2,shadowColor:'#27413E',shadowOpacity:0.04,shadowRadius:10,shadowOffset:{width:0,height:3}},
 day:{flexDirection:'row-reverse',alignItems:'center',marginTop:13},
 barBg:{height:8,borderRadius:5,flex:1,marginHorizontal:10,overflow:'hidden'},
 bar:{height:8,borderRadius:5},
 sectionTitle:{fontFamily:'IRANYekanX-Bold',fontSize:14,lineHeight:24,textAlign:'right',flexShrink:1},
 row:{flexDirection:'row-reverse',alignItems:'center',paddingVertical:9,borderBottomWidth:1},
 button:{flexDirection:'row-reverse',alignItems:'center',justifyContent:'center',gap:8,padding:13,borderRadius:13,marginBottom:14}
});
export default function ReportsScreen(){
 const t=useTheme();
 const [data,setData]=useState<DashboardData|null>(null);
 const [range,setRange]=useState<SalesSeriesRange>('7d');
 const [profit,setProfit]=useState<any>(null);
 const [series,setSeries]=useState<{labels:string[];values:number[];total:number;note:string}|null>(null);
 const [loading,setLoading]=useState(true);
 const [exporting,setExporting]=useState(false);
 const reportDays:Record<SalesSeriesRange,number>={'7d':7,'30d':30,'12m':365};
 const rangeLabel=range==='7d'?'۷ روز اخیر':range==='30d'?'۳۰ روز اخیر':'۱۲ ماه اخیر';
 const load=useCallback(async()=>{setLoading(true);try{const [dashboard,salesSeries,profitSummary]=await Promise.all([fetchDashboard(),fetchSalesSeries(range),fetchProfitSummary(reportDays[range])]);setData(dashboard);setSeries(salesSeries);setProfit(profitSummary);}catch(e:any){Alert.alert('گزارش دریافت نشد',String(e?.message||'خطای دریافت اطلاعات'));}finally{setLoading(false);}},[range,reportDays[range]]);
 useEffect(()=>{load();},[load]);
 const max=Math.max(...(series?.values||[1]),1);
 const weekTotal=series?.total||0;
 const exportCsv=async()=>{
  if(!data)return;
  setExporting(true);
  try{
   const rows=[
    ['گزارش مدیریت شاهانه'],
    ['تاریخ تهیه',new Date().toLocaleString('fa-IR')],
    ['درآمد سال جاری ('+currencyLabel(data.currency)+')',data.revenue],
    ['درآمد ماه جاری ('+currencyLabel(data.currency)+')',data.monthlyRevenue],
    ['میانگین مبلغ سفارش ('+currencyLabel(data.currency)+')',data.averageOrderValue],
    ['کل سفارش‌ها',data.totalOrders],
    ['سفارش‌های در انتظار/پردازش',data.pendingOrders],
    ['کل مشتریان',data.totalCustomers],
    ['مشتریان جدید ۳۰ روز اخیر',data.newCustomers],
    ['محصولات فعال',data.activeProducts],
    [],
    ['روند فروش'],
    ['روز','مبلغ'],
    ['بازه گزارش',rangeLabel],
    ['توضیح',series?.note||''],
    ...((series?.labels||[]).map((label,i)=>[label,series?.values[i]||0])),
    [],
    ['مشتریان جدیدتر'],
    ['نام','ایمیل','تعداد سفارش','مجموع خرید'],
    ...data.recentCustomers.map(u=>[u.name,u.email,u.orders,u.spent]),
    [],
    ['پرفروش‌ها '+rangeLabel],
    ['محصول','تعداد فروش'],
    ...data.topProducts.map(p=>[p.name,p.quantity]),
    [],
    ['فروش دسته‌بندی‌ها '+rangeLabel],
    ['دسته‌بندی','فروش'],
    ...data.categorySales.map(p=>[p.name,p.amount]),
    [],
    ['محصولات نیازمند اصلاح (از ۱۰۰ محصول بررسی‌شده)'],
    ['محصول','موارد'],
    ...data.qualityIssues.map(p=>[p.name,p.issues.join('؛ ')]),
    [],
    ['محصولات کم‌موجودی'],
    ['محصول','تعداد'],
    ...data.lowStockProducts.map(p=>[p.name,p.stock_quantity]),
    [],
    ['محصولات ناموجود'],
    ...data.outOfStockProducts.map(p=>[p.name,'ناموجود'])
   ];
   const csv='\uFEFF'+rows.map(row=>row.map(cell=>'"'+String(cell??'').replace(/"/g,'""')+'"').join(',')).join('\n');
   const uri=(FileSystem.documentDirectory||'')+'shahanee-report.csv';
   await FileSystem.writeAsStringAsync(uri,csv,{encoding:FileSystem.EncodingType.UTF8});
   if(await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri,{mimeType:'text/csv',dialogTitle:'خروجی گزارش شاهانه'});
   else Alert.alert('خروجی آماده شد','قابلیت اشتراک‌گذاری فایل در این دستگاه در دسترس نیست.');
  }catch(e:any){Alert.alert('ساخت خروجی ناموفق بود',String(e?.message||''));}
  finally{setExporting(false);}
 };
 return <View style={[s.page,{backgroundColor:t.bg}]}><ScrollView contentContainerStyle={s.content} refreshControl={undefined}>
  <ScreenHeader title="گزارش‌های فروش" subtitle="تحلیل عملکرد فروشگاه بر پایه داده‌های ووکامرس" icon="analytics-outline" />
  <Pressable onPress={exportCsv} disabled={!data||exporting} style={[s.button,{backgroundColor:t.teal,opacity:!data||exporting?0.6:1}]}>
   {exporting?<ActivityIndicator color="#fff"/>:<Ionicons name="download-outline" size={18} color="#fff"/>}
   <Text style={{color:'#fff',fontFamily:'IRANYekanX-Bold',fontSize:12}}>خروجی اکسل‌خوان CSV گزارش‌ها</Text>
  </Pressable>
  <View style={{flexDirection:'row-reverse',gap:7,marginBottom:12}}>{([{id:'7d',label:'۷ روز'},{id:'30d',label:'۳۰ روز'},{id:'12m',label:'۱۲ ماه'}] as {id:SalesSeriesRange;label:string}[]).map(x=><Pressable key={x.id} onPress={()=>setRange(x.id)} style={{paddingVertical:9,paddingHorizontal:14,borderRadius:11,borderWidth:1,borderColor:range===x.id?t.teal:t.border,backgroundColor:range===x.id?t.teal:t.card}}><Text style={{color:range===x.id?'#fff':t.text,fontSize:11}}>{x.label}</Text></Pressable>)}</View>
  <Pressable onPress={load} style={{alignSelf:'flex-start',marginBottom:12,flexDirection:'row',alignItems:'center',gap:5}}><Ionicons name="refresh" size={16} color={t.teal}/><Text style={{color:t.teal,fontSize:11}}>به‌روزرسانی گزارش</Text></Pressable>
  {loading?<ActivityIndicator color={t.teal} style={{marginTop:30}}/>:data?<>
   <View style={s.grid}>
    {[{l:'درآمد سال جاری',v:faGroup(data.revenue)+' '+currencyLabel(data.currency)},{l:'درآمد ماه جاری',v:faGroup(data.monthlyRevenue)+' '+currencyLabel(data.currency)},{l:'میانگین مبلغ سفارش',v:faGroup(data.averageOrderValue)+' '+currencyLabel(data.currency)},{l:'کل سفارش‌ها',v:faGroup(data.totalOrders)},{l:'سفارش‌های در انتظار و پردازش',v:faGroup(data.pendingOrders)},{l:'کل مشتریان',v:faGroup(data.totalCustomers)},{l:'مشتریان جدید ۳۰ روز اخیر',v:faGroup(data.newCustomers)},{l:'محصولات فعال',v:faGroup(data.activeProducts)}].map(x=><View key={x.l} style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}><Text style={[s.label,{color:t.muted}]}>{x.l}</Text><Text style={[s.value,{color:t.text}]}>{x.v}</Text></View>)}
   </View>
   <View style={[s.section,{backgroundColor:t.card,borderColor:t.border}]}>
    <Text style={[s.sectionTitle,{color:t.text}]}>روند فروش در بازه انتخاب‌شده</Text>
    <Text style={{color:t.muted,textAlign:'right',fontSize:11,marginTop:5}}>جمع فروش بازه انتخاب‌شده: {faGroup(weekTotal)} {currencyLabel(data.currency)}</Text>
    <Text style={{color:t.muted,textAlign:'right',fontSize:9,marginTop:8}}>{series?.note}</Text>
    {weekTotal<=0?<Text style={{color:t.muted,textAlign:'center',fontSize:12,marginTop:22}}>در بازه انتخاب‌شده فروش ثبت‌شده‌ای وجود ندارد.</Text>:(series?.labels||[]).map((day,i)=><View key={day+i} style={s.day}><Text style={{color:t.muted,fontSize:10,width:54,textAlign:'right'}}>{day}</Text><View style={[s.barBg,{backgroundColor:t.border}]}><View style={[s.bar,{width:`${Math.max(0,((series?.values[i]||0)/max)*100)}%`,backgroundColor:t.teal}]}/></View><Text style={{color:t.text,fontSize:10,width:76,textAlign:'left'}}>{faGroup(series?.values[i]||0)}</Text></View>)}
   </View>
   <View style={[s.section,{backgroundColor:t.card,borderColor:t.border}]}>
    <Text style={[s.sectionTitle,{color:t.text}]}>برآورد سود عملیاتی کالاها · {rangeLabel}</Text>
    {profit?<>
     {[{l:'فروش اقلام (بدون ارسال)',v:profit.sales},{l:'بهای خرید ثبت‌شده',v:profit.cogs},{l:'مالیات ثبت‌شده',v:profit.tax},{l:'هزینه ارسال دریافت‌شده از مشتری',v:profit.shippingCollected},{l:'بازپرداخت‌ها',v:profit.refunds},{l:'مانده پس از اقلام بالا',v:profit.contribution}].map(x=><View key={x.l} style={[s.row,{borderBottomColor:t.border}]}><Text style={{color:t.text,flex:1,textAlign:'right',fontSize:11}}>{x.l}</Text><Text style={{color:x.l.startsWith('مانده')?t.teal:t.text,fontFamily:'IRANYekanX-Bold',fontSize:11}}>{faGroup(x.v)} {currencyLabel(profit.currency)}</Text></View>)}
     <Text style={{color:profit.missingCostLines?t.orange:t.muted,textAlign:'right',fontSize:10,lineHeight:19,marginTop:9}}>ردیف‌های فاقد بهای خرید یا دارای تنوع: {faNum(profit.missingCostLines)}. {profit.note}</Text>
    </>:<Text style={{color:t.muted,textAlign:'right'}}>داده محاسبه سود در دسترس نیست.</Text>}
   </View>
   <View style={[s.section,{backgroundColor:t.card,borderColor:t.border}]}>
    <Text style={[s.sectionTitle,{color:t.text}]}>پرفروش‌ترین محصولات · {rangeLabel}</Text>
    {data.topProducts.length?data.topProducts.map((p,i)=><View key={p.id} style={[s.row,{borderBottomColor:t.border}]}><Text style={{color:t.teal,width:24,fontFamily:'IRANYekanX-Bold'}}>{faNum(i+1)}</Text><Text style={{color:t.text,flex:1,minWidth:0,flexShrink:1,flexWrap:'wrap',textAlign:'right',fontSize:11,lineHeight:21,includeFontPadding:false}}>{p.name}</Text><Text style={{color:t.muted,fontSize:10,marginStart:8}}>{faNum(p.quantity)} عدد</Text></View>):<Text style={{color:t.muted,textAlign:'right',fontSize:11,marginTop:12}}>گزارش پرفروش‌ها موجود نیست یا فروشی ثبت نشده است.</Text>}
   </View>
   <View style={[s.section,{backgroundColor:t.card,borderColor:t.border}]}>
    <Text style={[s.sectionTitle,{color:t.text}]}>مشتریان تازه‌ثبت‌نام‌شده</Text>
    {data.recentCustomers.length?data.recentCustomers.map(u=><View key={u.id} style={[s.row,{borderBottomColor:t.border}]}><View style={{flex:1}}><Text style={{color:t.text,textAlign:'right',fontSize:11}}>{u.name}</Text><Text style={{color:t.muted,textAlign:'right',fontSize:9,marginTop:3}}>{u.email}</Text></View><View style={{alignItems:'flex-end',marginStart:8}}><Text style={{color:t.teal,fontSize:10}}>{faNum(u.orders)} سفارش</Text><Text style={{color:t.muted,fontSize:9,marginTop:3}}>{faGroup(u.spent)} {currencyLabel(data.currency)}</Text></View></View>):<Text style={{color:t.muted,textAlign:'right',fontSize:11,marginTop:12}}>مشتری تازه‌ای برای نمایش دریافت نشد.</Text>}
   </View>
   <View style={[s.section,{backgroundColor:t.card,borderColor:t.border}]}>
    <Text style={[s.sectionTitle,{color:t.text}]}>عملکرد دسته‌بندی‌ها · {rangeLabel}</Text>
    {data.categorySales.length?data.categorySales.map(p=><View key={p.id} style={[s.row,{borderBottomColor:t.border}]}><Text style={{color:t.text,flex:1,textAlign:'right',fontSize:11}}>{p.name}</Text><Text style={{color:t.teal,fontSize:10,fontFamily:'IRANYekanX-Bold'}}>{faGroup(p.amount)} {currencyLabel(data.currency)}</Text></View>):<Text style={{color:t.muted,textAlign:'right',fontSize:11,marginTop:12}}>داده فروش دسته‌بندی‌ها از API دریافت نشد.</Text>}
   </View>
   <View style={[s.section,{backgroundColor:t.card,borderColor:t.border}]}>
    <Text style={[s.sectionTitle,{color:t.text}]}>سلامت موجودی و کاتالوگ</Text>
    {[{label:'موجودی کم (۱ تا ۳ عدد)',value:data.lowStockProducts.length,color:t.orange},{label:'ناموجود',value:data.outOfStockProducts.length,color:'#E53935'},{label:'محصولات دارای نقص اطلاعات',value:data.qualityIssues.length,color:t.orange}].map(x=><View key={x.label} style={[s.row,{borderBottomColor:t.border}]}><Text style={{color:t.text,flex:1,textAlign:'right',fontSize:11}}>{x.label}</Text><Text style={{color:x.color,fontFamily:'IRANYekanX-Bold'}}>{faNum(x.value)}</Text></View>)}
    <Text style={{color:t.muted,textAlign:'right',fontSize:9,marginTop:9,lineHeight:17}}>کنترل کیفیت فقط ۱۰۰ محصول منتشرشده دریافت‌شده در این درخواست را بررسی می‌کند؛ شمارش موجودی نیز به محصولات دریافت‌شده از API محدود است.</Text>
   </View>
   <Text style={{color:t.muted,fontSize:10,textAlign:'right',lineHeight:18}}>مبالغ با واحد پول واقعی تنظیم‌شده در ووکامرس نمایش داده می‌شوند. بخش سود، برآورد مشارکت پس از بهای خرید، مالیات و بازپرداخت‌ها را نشان می‌دهد؛ تا زمان ثبت هزینه واقعی ارسال و بهای خرید تمام تنوع‌ها، سود خالص قطعی محسوب نمی‌شود.</Text>
  </>:<Text style={{color:t.muted,textAlign:'center',marginTop:30}}>اطلاعات گزارش در دسترس نیست.</Text>}
 </ScrollView></View>;
}
