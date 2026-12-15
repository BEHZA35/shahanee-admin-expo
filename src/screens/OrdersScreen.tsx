import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { faDate, faGroup, currencyLabel } from '../lib/format';
import { fetchOrders, updateOrderStatus, WcOrderFull } from '../lib/api';

const s = StyleSheet.create({
  page: { flex: 1 }, content: { padding: 16, paddingBottom: 110 },
  title: { fontSize: 22, textAlign: 'right', fontFamily: 'IRANYekanX-Bold' },
  sub: { fontSize: 12, textAlign: 'right', marginTop: 4, marginBottom: 16 },
  filters: { flexDirection: 'row-reverse', gap: 7, marginBottom: 14 },
  filter: { paddingVertical: 9, paddingHorizontal: 12, borderRadius: 12, borderWidth: 1 },
  card: { borderWidth: 1, borderRadius: 17, padding: 14, marginBottom: 10 },
  row: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontSize: 14, textAlign: 'right', fontFamily: 'IRANYekanX-Bold' },
  meta: { fontSize: 11, textAlign: 'right', marginTop: 5 },
  actions: { flexDirection: 'row-reverse', flexWrap: 'wrap', gap: 7, marginTop: 12 },
  action: { paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10 },
});
const filters = [{id:'',label:'همه'},{id:'processing',label:'در حال انجام'},{id:'on-hold',label:'در انتظار'},{id:'completed',label:'تکمیل‌شده'},{id:'cancelled',label:'لغوشده'}];
const faStatus: Record<string,string> = {pending:'در انتظار پرداخت',processing:'در حال انجام', 'on-hold':'در انتظار بررسی',completed:'تکمیل‌شده',cancelled:'لغوشده',refunded:'مستردشده',failed:'ناموفق'};

export default function OrdersScreen() {
  const t=useTheme();
  const [items,setItems]=useState<WcOrderFull[]>([]);
  const [filter,setFilter]=useState('');
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState<number|null>(null);
  const load=useCallback(async()=>{setLoading(true);try{const r=await fetchOrders(1,filter);setItems(r.data);}catch(e:any){Alert.alert('دریافت سفارش‌ها ناموفق بود',String(e?.message||''));}finally{setLoading(false);}},[filter]);
  useEffect(()=>{load();},[load]);
  const change=async(id:number,status:string)=>{setBusy(id);try{await updateOrderStatus(id,status);await load();Alert.alert('وضعیت سفارش تغییر کرد.');}catch(e:any){Alert.alert('خطا',String(e?.message||''));}finally{setBusy(null);}};
  return <View style={[s.page,{backgroundColor:t.bg}]}><ScrollView contentContainerStyle={s.content}>
    <Text style={[s.title,{color:t.text}]}>مدیریت سفارش‌ها</Text>
    <Text style={[s.sub,{color:t.muted}]}>مشاهده و به‌روزرسانی مستقیم سفارش‌های ووکامرس</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>{filters.map(f=><Pressable key={f.id} onPress={()=>setFilter(f.id)} style={[s.filter,{borderColor:t.border,backgroundColor:filter===f.id?t.teal:t.card}]}><Text style={{color:filter===f.id?'#fff':t.text,fontSize:11}}>{f.label}</Text></Pressable>)}</ScrollView>
    {loading?<ActivityIndicator color={t.teal} style={{marginTop:30}}/>:items.length?items.map(o=><View key={o.id} style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
      <View style={s.row}><View style={{flex:1}}><Text style={[s.name,{color:t.text}]}>سفارش #{o.id}</Text><Text style={[s.meta,{color:t.muted}]}>{o.billing?.first_name||''} {o.billing?.last_name||''} · {faDate(o.date_created)}</Text></View><Text style={{color:t.teal,fontFamily:'IRANYekanX-Bold'}}>{faGroup(Number(o.total))} {currencyLabel(o.currency)}</Text></View>
      <Text style={[s.meta,{color:t.muted}]}>وضعیت: {faStatus[o.status]||o.status} · {o.line_items?.length||0} قلم کالا</Text>
      {busy===o.id?<ActivityIndicator color={t.teal} style={{marginTop:12}}/>:<View style={s.actions}>
        {o.status!=='processing'&&<Pressable onPress={()=>change(o.id,'processing')} style={[s.action,{backgroundColor:t.teal}]}><Text style={{color:'#fff',fontSize:10}}>در حال انجام</Text></Pressable>}
        {o.status!=='completed'&&<Pressable onPress={()=>change(o.id,'completed')} style={[s.action,{backgroundColor:'#238B57'}]}><Text style={{color:'#fff',fontSize:10}}>تکمیل سفارش</Text></Pressable>}
        {o.status!=='cancelled'&&<Pressable onPress={()=>Alert.alert('لغو سفارش', 'آیا از لغو این سفارش مطمئن هستید؟',[{text:'انصراف',style:'cancel'},{text:'لغو سفارش',style:'destructive',onPress:()=>change(o.id,'cancelled')}])} style={[s.action,{backgroundColor:'#FCE8E6'}]}><Text style={{color:'#B3261E',fontSize:10}}>لغو</Text></Pressable>}
      </View>}
    </View>):<Text style={{color:t.muted,textAlign:'center',marginTop:35}}>سفارشی در این فیلتر وجود ندارد.</Text>}
  </ScrollView></View>;
}
