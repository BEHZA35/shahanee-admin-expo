import React,{useCallback,useEffect,useState} from 'react';
import {ActivityIndicator,Alert,Pressable,ScrollView,StyleSheet,Text,TextInput,View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useTheme} from '../theme';
import {fetchCustomers,WcCustomer} from '../lib/api';
import {faDate,faGroup,faNum} from '../lib/format';

const s=StyleSheet.create({
 page:{flex:1},content:{padding:16,paddingBottom:110},
 title:{fontSize:22,lineHeight:38,textAlign:'right',fontFamily:'IRANYekanX-Bold',flexShrink:1,includeFontPadding:false},
 sub:{fontSize:12,lineHeight:22,textAlign:'right',marginTop:4,marginBottom:15,flexShrink:1,includeFontPadding:false},
 searchRow:{flexDirection:'row-reverse',gap:8,marginBottom:14},
 field:{flex:1,borderWidth:1,borderRadius:13,paddingHorizontal:13,paddingVertical:10,textAlign:'right',fontFamily:'IRANYekanX',fontSize:12},
 card:{borderWidth:1,borderRadius:16,padding:14,marginBottom:10},
 row:{flexDirection:'row-reverse',alignItems:'center',justifyContent:'space-between'},
 name:{fontSize:13,lineHeight:27,fontFamily:'IRANYekanX-Bold',textAlign:'right',flexShrink:1,includeFontPadding:false},
 meta:{fontSize:10,lineHeight:22,textAlign:'right',marginTop:5,flexShrink:1,includeFontPadding:false},
 pager:{flexDirection:'row-reverse',justifyContent:'space-between',alignItems:'center',paddingVertical:14}
});
export default function CustomersScreen(){
 const t=useTheme();
 const [items,setItems]=useState<WcCustomer[]>([]);
 const [search,setSearch]=useState('');
 const [applied,setApplied]=useState('');
 const [page,setPage]=useState(1);
 const [totalPages,setTotalPages]=useState(1);
 const [loading,setLoading]=useState(true);
 const load=useCallback(async()=>{setLoading(true);try{const r=await fetchCustomers(page,applied);setItems(r.data);setTotalPages(Math.max(1,r.totalPages));}catch(e:any){Alert.alert('دریافت مشتریان ناموفق بود',String(e?.message||''));}finally{setLoading(false);}},[page,applied]);
 useEffect(()=>{load();},[load]);
 const detail=(u:WcCustomer)=>Alert.alert('اطلاعات مشتری',`نام: ${[u.first_name,u.last_name].filter(Boolean).join(' ')||'—'}\nایمیل: ${u.email||'—'}\nتلفن: ${u.billing?.phone||'—'}\nتاریخ عضویت: ${faDate(u.date_created)}\nتعداد سفارش: ${faNum(u.orders_count)}\nمجموع خرید: ${faGroup(Number(u.total_spent))}`);
 return <View style={[s.page,{backgroundColor:t.bg}]}><ScrollView contentContainerStyle={s.content}>
  <Text style={[s.title,{color:t.text}]}>مدیریت مشتریان</Text>
  <Text style={[s.sub,{color:t.muted}]}>جست‌وجو و مشاهده سوابق خرید مشتریان ووکامرس</Text>
  <View style={s.searchRow}><TextInput value={search} onChangeText={setSearch} onSubmitEditing={()=>{setApplied(search.trim());setPage(1);}} returnKeyType="search" placeholder="نام، ایمیل یا نام کاربری..." placeholderTextColor={t.muted} style={[s.field,{backgroundColor:t.card,borderColor:t.border,color:t.text}]}/><Pressable onPress={()=>{setApplied(search.trim());setPage(1);}} style={{width:46,borderRadius:12,backgroundColor:t.teal,alignItems:'center',justifyContent:'center'}}><Ionicons name="search" size={19} color="#fff"/></Pressable></View>
  {loading?<ActivityIndicator color={t.teal} style={{marginTop:30}}/>:items.length?items.map(u=><Pressable key={u.id} onPress={()=>detail(u)} style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><View style={{flex:1,minWidth:0}}><Text style={[s.name,{color:t.text}]}>{[u.first_name,u.last_name].filter(Boolean).join(' ')||u.username||'مشتری'}</Text><Text style={[s.meta,{color:t.muted}]}>{u.email||'ایمیل ثبت نشده'} · {u.billing?.phone||'تلفن ثبت نشده'}</Text></View><Ionicons name="chevron-back" size={18} color={t.teal}/></View>
   <View style={[s.row,{marginTop:12}]}><View><Text style={{color:t.muted,fontSize:9,textAlign:'right'}}>مجموع خرید</Text><Text style={{color:t.teal,fontFamily:'IRANYekanX-Bold',fontSize:11}}>{faGroup(Number(u.total_spent))}</Text></View><Text style={{color:t.muted,fontSize:10}}>{faNum(u.orders_count)} سفارش · عضویت {faDate(u.date_created)}</Text></View>
  </Pressable>):<Text style={{color:t.muted,textAlign:'center',marginTop:30}}>مشتری‌ای با این عبارت پیدا نشد.</Text>}
  {!loading&&<View style={s.pager}><Pressable disabled={page<=1} onPress={()=>setPage(p=>Math.max(1,p-1))} style={{padding:10,borderWidth:1,borderColor:t.border,borderRadius:10}}><Text style={{color:page<=1?t.muted:t.teal}}>صفحه قبل</Text></Pressable><Text style={{color:t.muted,fontSize:11}}>صفحه {faNum(page)} از {faNum(totalPages)}</Text><Pressable disabled={page>=totalPages} onPress={()=>setPage(p=>Math.min(totalPages,p+1))} style={{padding:10,borderWidth:1,borderColor:t.border,borderRadius:10}}><Text style={{color:page>=totalPages?t.muted:t.teal}}>صفحه بعد</Text></Pressable></View>}
 </ScrollView></View>;
}
