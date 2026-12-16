import ScreenHeader from '../components/ScreenHeader';
import React,{useCallback,useEffect,useState} from 'react';
import {ActivityIndicator,Alert,Linking,Pressable,ScrollView,StyleSheet,Text,TextInput,View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useTheme} from '../theme';
import {fetchCustomers,fetchCustomerOrders,WcCustomer,WcOrderFull} from '../lib/api';
import {faDate,faGroup,faNum} from '../lib/format';

const s=StyleSheet.create({
 page:{flex:1},content:{padding:18,paddingTop:17,paddingBottom:120},
 title:{fontSize:23,lineHeight:38,textAlign:'right',fontFamily:'IRANYekanX-Bold',flexShrink:1,includeFontPadding:false},
 sub:{fontSize:12,lineHeight:22,textAlign:'right',marginTop:4,marginBottom:15,flexShrink:1,includeFontPadding:false},
 searchRow:{flexDirection:'row-reverse',gap:8,marginBottom:16,marginTop:5},
 field:{flex:1,borderWidth:1,borderRadius:16,paddingHorizontal:14,paddingVertical:12,minHeight:52,textAlign:'right',textAlignVertical:'center',includeFontPadding:false,fontFamily:'IRANYekanX',fontSize:12},
 card:{borderWidth:1,borderRadius:22,padding:17,marginBottom:12,elevation:2,shadowColor:'#27413E',shadowOpacity:0.05,shadowRadius:12,shadowOffset:{width:0,height:4}},
 row:{flexDirection:'row-reverse',alignItems:'center',justifyContent:'space-between'},
 name:{fontSize:13,lineHeight:26,fontFamily:'IRANYekanX-Bold',textAlign:'right',flexShrink:1,includeFontPadding:false},
 meta:{fontSize:10,lineHeight:22,textAlign:'right',marginTop:5,flexShrink:1,includeFontPadding:false},
 pager:{flexDirection:'row-reverse',justifyContent:'space-between',alignItems:'center',paddingVertical:14},
 sectionTitle:{fontSize:14,fontFamily:'IRANYekanX-Bold',textAlign:'right',marginTop:18,marginBottom:9},
 label:{fontSize:10,textAlign:'right',marginBottom:3},
 value:{fontSize:11,lineHeight:21,textAlign:'right',fontFamily:'IRANYekanX'},
 action:{flexDirection:'row-reverse',alignItems:'center',justifyContent:'center',gap:7,paddingVertical:11,paddingHorizontal:13,borderRadius:11,flex:1},
 badge:{paddingHorizontal:9,paddingVertical:5,borderRadius:20},
});
const STATUS:Record<string,string>={pending:'در انتظار پرداخت',processing:'در حال انجام','on-hold':'در انتظار بررسی',completed:'تکمیل‌شده',cancelled:'لغوشده',refunded:'مستردشده',failed:'ناموفق'};
const addressText=(a?:WcCustomer['billing'])=>a?[a.address_1,a.address_2,a.city,a.state,a.postcode,a.country].filter(Boolean).join('، '):'';
const fullName=(u:WcCustomer)=>[u.first_name,u.last_name].filter(Boolean).join(' ')||u.username||'مشتری';

export default function CustomersScreen(){
 const t=useTheme();
 const [items,setItems]=useState<WcCustomer[]>([]);
 const [search,setSearch]=useState('');
 const [applied,setApplied]=useState('');
 const [page,setPage]=useState(1);
 const [totalPages,setTotalPages]=useState(1);
 const [loading,setLoading]=useState(true);
 const [selected,setSelected]=useState<WcCustomer|null>(null);
 const [orders,setOrders]=useState<WcOrderFull[]>([]);
 const [ordersLoading,setOrdersLoading]=useState(false);
 const load=useCallback(async()=>{setLoading(true);try{const r=await fetchCustomers(page,applied);setItems(r.data);setTotalPages(Math.max(1,r.totalPages));}catch(e:any){Alert.alert('دریافت مشتریان ناموفق بود',String(e?.message||''));}finally{setLoading(false);}},[page,applied]);
 useEffect(()=>{load();},[load]);
 const openCustomer=async(u:WcCustomer)=>{setSelected(u);setOrders([]);setOrdersLoading(true);try{const r=await fetchCustomerOrders(u.id);setOrders(r.data);}catch(e:any){Alert.alert('دریافت سوابق خرید ناموفق بود',String(e?.message||''));}finally{setOrdersLoading(false);}};
 const contact=async(kind:'phone'|'email')=>{if(!selected)return;const value=kind==='phone'?selected.billing?.phone:selected.email;if(!value){Alert.alert('اطلاعات موجود نیست',kind==='phone'?'برای این مشتری شماره تلفن ثبت نشده است.':'برای این مشتری ایمیل ثبت نشده است.');return;}const url=kind==='phone'?'tel:'+value:'mailto:'+value;try{await Linking.openURL(url);}catch{Alert.alert('امکان بازکردن برنامه تماس وجود ندارد.');}};
 const section=(title:string,value?:string)=> <View style={{marginBottom:11}}><Text style={[s.label,{color:t.muted}]}>{title}</Text><Text style={[s.value,{color:t.text}]}>{value||'—'}</Text></View>;
 if(selected)return <View style={[s.page,{backgroundColor:t.bg}]}><ScrollView contentContainerStyle={s.content}>
  <Pressable onPress={()=>setSelected(null)} style={[s.row,{justifyContent:'flex-start',gap:7,marginBottom:13}]}><Ionicons name="arrow-forward" size={19} color={t.teal}/><Text style={{color:t.teal,fontSize:12}}>بازگشت به فهرست مشتریان</Text></Pressable>
  <Text style={[s.title,{color:t.text}]}>پرونده مشتری</Text>
  <Text style={[s.sub,{color:t.muted}]}>اطلاعات تماس، نشانی‌ها و سوابق خرید</Text>
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <Text style={[s.name,{color:t.text,fontSize:16}]}>{fullName(selected)}</Text>
   <Text style={[s.meta,{color:t.muted}]}>{selected.email||'ایمیل ثبت نشده'} · {selected.billing?.phone||'تلفن ثبت نشده'}</Text>
   <View style={[s.row,{gap:9,marginTop:15}]}>
    <Pressable onPress={()=>contact('phone')} style={[s.action,{backgroundColor:t.teal}]}><Ionicons name="call-outline" size={16} color="#fff"/><Text style={{color:'#fff',fontSize:11}}>تماس</Text></Pressable>
    <Pressable onPress={()=>contact('email')} style={[s.action,{backgroundColor:'#FF8A00'}]}><Ionicons name="mail-outline" size={16} color="#fff"/><Text style={{color:'#fff',fontSize:11}}>ایمیل</Text></Pressable>
   </View>
  </View>
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <Text style={[s.sectionTitle,{color:t.text,marginTop:0}]}>خلاصه حساب</Text>
   <View style={s.row}><View style={{alignItems:'center',flex:1}}><Text style={{color:t.teal,fontSize:17,fontFamily:'IRANYekanX-Bold'}}>{faNum(selected.orders_count)}</Text><Text style={[s.label,{color:t.muted}]}>تعداد سفارش</Text></View><View style={{alignItems:'center',flex:1}}><Text style={{color:t.teal,fontSize:15,fontFamily:'IRANYekanX-Bold'}}>{faGroup(Number(selected.total_spent))}</Text><Text style={[s.label,{color:t.muted}]}>مجموع خرید</Text></View></View>
   <View style={{marginTop:12}}>{section('تاریخ عضویت',faDate(selected.date_created))}{section('نام کاربری',selected.username)}</View>
  </View>
  <Text style={[s.sectionTitle,{color:t.text}]}>نشانی صورت‌حساب</Text>
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>{section('نام گیرنده',[selected.billing?.first_name,selected.billing?.last_name].filter(Boolean).join(' '))}{section('نشانی',addressText(selected.billing))}{section('تلفن',selected.billing?.phone)}{section('ایمیل',selected.billing?.email||selected.email)}</View>
  <Text style={[s.sectionTitle,{color:t.text}]}>نشانی ارسال</Text>
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>{section('نام گیرنده',[selected.shipping?.first_name,selected.shipping?.last_name].filter(Boolean).join(' '))}{section('نشانی',addressText(selected.shipping)||'نشانی ارسال جداگانه ثبت نشده است')}</View>
  <View style={[s.row,{marginTop:8,marginBottom:9}]}><Text style={[s.sectionTitle,{color:t.text,margin:0}]}>تاریخچه سفارش‌ها</Text><Text style={{color:t.muted,fontSize:10}}>{faNum(orders.length)} سفارش اخیر</Text></View>
  {ordersLoading?<ActivityIndicator color={t.teal} style={{marginTop:20}}/>:orders.length?orders.map(o=><View key={o.id} style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><Text style={[s.name,{color:t.text}]}>سفارش #{faNum(o.id)}</Text><View style={[s.badge,{backgroundColor:'#E8F6F5'}]}><Text style={{color:t.teal,fontSize:10}}>{STATUS[o.status]||o.status}</Text></View></View>
   <Text style={[s.meta,{color:t.muted}]}>{faDate(o.date_created)} · {o.payment_method_title||'روش پرداخت نامشخص'}</Text>
   {(o.line_items||[]).slice(0,4).map(line=><View key={line.id} style={[s.row,{marginTop:7}]}><Text style={{color:t.muted,fontSize:10}}>{faNum(line.quantity)} عدد</Text><Text style={{color:t.text,fontSize:10,lineHeight:18,flex:1,flexShrink:1,textAlign:'right',marginLeft:8}}>{line.name}</Text></View>)}
   {(o.line_items||[]).length>4&&<Text style={{color:t.muted,fontSize:9,textAlign:'right',marginTop:5}}>و {faNum(o.line_items.length-4)} قلم دیگر</Text>}
   <View style={[s.row,{marginTop:12,paddingTop:9,borderTopWidth:1,borderTopColor:t.border}]}><Text style={{color:t.teal,fontFamily:'IRANYekanX-Bold',fontSize:12}}>{faGroup(Number(o.total))}</Text><Text style={{color:t.muted,fontSize:10}}>مبلغ سفارش</Text></View>
  </View>):<Text style={{color:t.muted,textAlign:'center',marginTop:16}}>برای این مشتری سفارشی ثبت نشده است.</Text>}
 </ScrollView></View>;
 return <View style={[s.page,{backgroundColor:t.bg}]}><ScrollView contentContainerStyle={s.content}>
  <ScreenHeader title="مدیریت مشتریان" subtitle="پرونده خریداران، اطلاعات تماس و سوابق خرید" icon="people-outline" />
  <View style={s.searchRow}><TextInput value={search} onChangeText={setSearch} onSubmitEditing={()=>{setApplied(search.trim());setPage(1);}} returnKeyType="search" placeholder="نام، ایمیل یا نام کاربری..." placeholderTextColor={t.muted} style={[s.field,{backgroundColor:t.card,borderColor:t.border,color:t.text}]}/><Pressable onPress={()=>{setApplied(search.trim());setPage(1);}} style={{width:46,borderRadius:12,backgroundColor:t.teal,alignItems:'center',justifyContent:'center'}}><Ionicons name="search" size={19} color="#fff"/></Pressable></View>
  {loading?<ActivityIndicator color={t.teal} style={{marginTop:30}}/>:items.length?items.map(u=><Pressable key={u.id} onPress={()=>openCustomer(u)} style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><View style={{flex:1}}><Text style={[s.name,{color:t.text}]}>{fullName(u)}</Text><Text style={[s.meta,{color:t.muted}]}>{u.email||'ایمیل ثبت نشده'} · {u.billing?.phone||'تلفن ثبت نشده'}</Text></View><Ionicons name="chevron-back" size={18} color={t.teal}/></View>
   <View style={[s.row,{marginTop:12}]}><View><Text style={{color:t.muted,fontSize:9,textAlign:'right'}}>مجموع خرید</Text><Text style={{color:t.teal,fontFamily:'IRANYekanX-Bold',fontSize:11}}>{faGroup(Number(u.total_spent))}</Text></View><Text style={{color:t.muted,fontSize:10}}>{faNum(u.orders_count)} سفارش · عضویت {faDate(u.date_created)}</Text></View>
  </Pressable>):<Text style={{color:t.muted,textAlign:'center',marginTop:30}}>مشتری‌ای با این عبارت پیدا نشد.</Text>}
  {!loading&&<View style={s.pager}><Pressable disabled={page<=1} onPress={()=>setPage(p=>Math.max(1,p-1))} style={{padding:10,borderWidth:1,borderColor:t.border,borderRadius:10}}><Text style={{color:page<=1?t.muted:t.teal}}>صفحه قبل</Text></Pressable><Text style={{color:t.muted,fontSize:11}}>صفحه {faNum(page)} از {faNum(totalPages)}</Text><Pressable disabled={page>=totalPages} onPress={()=>setPage(p=>Math.min(totalPages,p+1))} style={{padding:10,borderWidth:1,borderColor:t.border,borderRadius:10}}><Text style={{color:page>=totalPages?t.muted:t.teal}}>صفحه بعد</Text></Pressable></View>}
 </ScrollView></View>;
}
