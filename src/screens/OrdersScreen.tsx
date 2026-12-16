import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { faDate, faGroup, faNum, currencyLabel } from '../lib/format';
import { fetchOrders, updateOrderStatus, fetchOrderRefunds, WcOrderFull } from '../lib/api';

const s=StyleSheet.create({
 page:{flex:1},content:{padding:16,paddingBottom:110},
 title:{fontSize:22,lineHeight:38,textAlign:'right',fontFamily:'IRANYekanX-Bold',flexShrink:1,includeFontPadding:false},
 sub:{fontSize:12,lineHeight:22,textAlign:'right',marginTop:4,marginBottom:16,flexShrink:1,includeFontPadding:false},
 filters:{flexDirection:'row-reverse',flexWrap:'wrap',gap:7,marginBottom:14,justifyContent:'flex-start'},
 filter:{paddingVertical:9,paddingHorizontal:12,borderRadius:12,borderWidth:1},
 searchRow:{flexDirection:'row-reverse',gap:8,marginBottom:13},
 search:{flex:1,borderWidth:1,borderRadius:13,paddingHorizontal:13,paddingVertical:10,textAlign:'right',fontFamily:'IRANYekanX',fontSize:12},
 card:{borderWidth:1,borderRadius:17,padding:14,marginBottom:10},
 row:{flexDirection:'row-reverse',justifyContent:'space-between',alignItems:'center'},
 name:{fontSize:14,lineHeight:28,textAlign:'right',fontFamily:'IRANYekanX-Bold',flexShrink:1,includeFontPadding:false},
 meta:{fontSize:11,lineHeight:23,textAlign:'right',marginTop:5,flexShrink:1,includeFontPadding:false},
 actions:{flexDirection:'row-reverse',flexWrap:'wrap',gap:7,marginTop:12},
 action:{paddingVertical:8,paddingHorizontal:10,borderRadius:10},
 pager:{flexDirection:'row-reverse',justifyContent:'space-between',alignItems:'center',paddingVertical:14}
});
const filters=[{id:'',label:'همه'},{id:'pending',label:'پرداخت‌نشده'},{id:'processing',label:'در حال انجام'},{id:'on-hold',label:'در انتظار'},{id:'completed',label:'تکمیل‌شده'},{id:'cancelled',label:'لغوشده'},{id:'refunded',label:'مستردشده'},{id:'failed',label:'ناموفق'}];
const faStatus:Record<string,string>={pending:'در انتظار پرداخت',processing:'در حال انجام','on-hold':'در انتظار بررسی',completed:'تکمیل‌شده',cancelled:'لغوشده',refunded:'مستردشده',failed:'ناموفق'};
export default function OrdersScreen(){
 const t=useTheme();
 const [items,setItems]=useState<WcOrderFull[]>([]);
 const [filter,setFilter]=useState('');
 const [search,setSearch]=useState('');
 const [appliedSearch,setAppliedSearch]=useState('');
 const [page,setPage]=useState(1);
 const [totalPages,setTotalPages]=useState(1);
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState<number|null>(null);
 const load=useCallback(async()=>{
  setLoading(true);
  try{const r=await fetchOrders(page,filter,appliedSearch);setItems(r.data);setTotalPages(Math.max(1,r.totalPages));}
  catch(e:any){Alert.alert('دریافت سفارش‌ها ناموفق بود',String(e?.message||''));}
  finally{setLoading(false);}
 },[page,filter,appliedSearch]);
 useEffect(()=>{load();},[load]);
 const selectFilter=(id:string)=>{setFilter(id);setPage(1);};
 const applySearch=()=>{setAppliedSearch(search.trim());setPage(1);};
 const change=async(id:number,status:string)=>{
  setBusy(id);
  try{await updateOrderStatus(id,status);await load();Alert.alert('وضعیت سفارش تغییر کرد.');}
  catch(e:any){Alert.alert('خطا',String(e?.message||''));}
  finally{setBusy(null);}
 };
 const refundHistory=async(id:number)=>{
  try{const r=await fetchOrderRefunds(id);Alert.alert('سوابق بازپرداخت سفارش #'+id,r.data.length?r.data.map(x=>`بازپرداخت #${x.id} · ${faGroup(Number(x.amount))} · ${faDate(x.date_created)}\n${x.reason||'بدون توضیح'}`).join('\n\n'):'برای این سفارش سابقه بازپرداختی ثبت نشده است.');}
  catch(e:any){Alert.alert('دریافت سوابق بازپرداخت ناموفق بود',String(e?.message||''));}
 };
 const details=(o:WcOrderFull)=>Alert.alert('جزئیات سفارش #'+o.id,
  `مشتری: ${o.billing?.first_name||''} ${o.billing?.last_name||''}\nتلفن: ${o.billing?.phone||'—'}\nایمیل: ${o.billing?.email||'—'}\nپرداخت: ${o.payment_method_title||'—'}\nتاریخ: ${faDate(o.date_created)}\n\nاقلام:\n${(o.line_items||[]).map(x=>`${x.name} × ${x.quantity} — ${faGroup(Number(x.total))}`).join('\n')||'بدون قلم'}`);
 return <View style={[s.page,{backgroundColor:t.bg}]}><ScrollView contentContainerStyle={s.content}>
  <Text style={[s.title,{color:t.text}]}>مدیریت سفارش‌ها</Text>
  <Text style={[s.sub,{color:t.muted}]}>جست‌وجو، مشاهده جزئیات و به‌روزرسانی مستقیم سفارش‌های ووکامرس</Text>
  <View style={s.searchRow}>
   <TextInput value={search} onChangeText={setSearch} onSubmitEditing={applySearch} returnKeyType="search" placeholder="شماره سفارش یا عبارت جست‌وجو..." placeholderTextColor={t.muted} style={[s.search,{backgroundColor:t.card,borderColor:t.border,color:t.text}]}/>
   <Pressable onPress={applySearch} style={{backgroundColor:t.teal,borderRadius:12,width:46,alignItems:'center',justifyContent:'center'}}><Ionicons name="search" size={19} color="#fff"/></Pressable>
  </View>
  <View style={s.filters}>{filters.map(f=><Pressable key={f.id} onPress={()=>selectFilter(f.id)} style={[s.filter,{borderColor:t.border,backgroundColor:filter===f.id?t.teal:t.card}]}><Text style={{color:filter===f.id?'#fff':t.text,fontSize:10}}>{f.label}</Text></Pressable>)}</View>
  {loading?<ActivityIndicator color={t.teal} style={{marginTop:30}}/>:items.length?items.map(o=><View key={o.id} style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <Pressable onPress={()=>details(o)}>
    <View style={s.row}><View style={{flex:1}}><Text style={[s.name,{color:t.text}]}>سفارش #{faNum(o.id)}</Text><Text style={[s.meta,{color:t.muted}]}>{o.billing?.first_name||''} {o.billing?.last_name||''} · {faDate(o.date_created)}</Text></View><Text style={{color:t.teal,fontFamily:'IRANYekanX-Bold'}}>{faGroup(Number(o.total))} {currencyLabel(o.currency)}</Text></View>
    <Text style={[s.meta,{color:t.muted}]}>وضعیت: {faStatus[o.status]||o.status} · {faNum(o.line_items?.length||0)} قلم کالا · لمس برای جزئیات</Text>
   </Pressable>
   {busy===o.id?<ActivityIndicator color={t.teal} style={{marginTop:12}}/>:<View style={s.actions}>
    <Pressable onPress={()=>refundHistory(o.id)} style={[s.action,{backgroundColor:t.border}]}><Text style={{color:t.text,fontSize:10}}>سوابق بازپرداخت</Text></Pressable>
    {o.status!=='processing'&&<Pressable onPress={()=>change(o.id,'processing')} style={[s.action,{backgroundColor:t.teal}]}><Text style={{color:'#fff',fontSize:10}}>در حال انجام</Text></Pressable>}
    {o.status!=='completed'&&<Pressable onPress={()=>change(o.id,'completed')} style={[s.action,{backgroundColor:'#238B57'}]}><Text style={{color:'#fff',fontSize:10}}>تکمیل سفارش</Text></Pressable>}
    {o.status!=='cancelled'&&o.status!=='refunded'&&<Pressable onPress={()=>Alert.alert('لغو سفارش','آیا از لغو این سفارش مطمئن هستید؟',[{text:'انصراف',style:'cancel'},{text:'لغو سفارش',style:'destructive',onPress:()=>change(o.id,'cancelled')}])} style={[s.action,{backgroundColor:'#FCE8E6'}]}><Text style={{color:'#B3261E',fontSize:10}}>لغو</Text></Pressable>}
   </View>}
  </View>):<Text style={{color:t.muted,textAlign:'center',marginTop:35}}>سفارشی با این فیلتر یا عبارت پیدا نشد.</Text>}
  {!loading&&<View style={s.pager}><Pressable disabled={page<=1} onPress={()=>setPage(p=>Math.max(1,p-1))} style={{padding:10,backgroundColor:page<=1?t.bg:t.card,borderRadius:10,borderWidth:1,borderColor:t.border}}><Text style={{color:page<=1?t.muted:t.teal}}>صفحه قبل</Text></Pressable><Text style={{color:t.muted,fontSize:11}}>صفحه {faNum(page)} از {faNum(totalPages)}</Text><Pressable disabled={page>=totalPages} onPress={()=>setPage(p=>Math.min(totalPages,p+1))} style={{padding:10,backgroundColor:page>=totalPages?t.bg:t.card,borderRadius:10,borderWidth:1,borderColor:t.border}}><Text style={{color:page>=totalPages?t.muted:t.teal}}>صفحه بعد</Text></Pressable></View>}
 </ScrollView></View>;
}
