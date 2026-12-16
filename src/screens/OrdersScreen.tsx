import ScreenHeader from '../components/ScreenHeader';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, Modal, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { faDate, faGroup, faNum, currencyLabel } from '../lib/format';
import { fetchOrders, updateOrderStatus, updateOrderTracking, fetchOrderRefunds, createOrderRefund, fetchOrderNotes, createOrderNote, getOrderTrackingCode, normalizePostTrackingCode, WcOrderFull, WcOrderNote } from '../lib/api';

const s=StyleSheet.create({
 page:{flex:1},content:{padding:18,paddingTop:17,paddingBottom:120},
 title:{fontSize:23,lineHeight:38,textAlign:'right',fontFamily:'IRANYekanX-Bold',flexShrink:1,includeFontPadding:false},
 sub:{fontSize:12,lineHeight:22,textAlign:'right',marginTop:4,marginBottom:16,flexShrink:1,includeFontPadding:false},
 filters:{flexDirection:'row-reverse',flexWrap:'wrap',gap:7,marginBottom:14,justifyContent:'flex-start'},
 filter:{paddingVertical:9,paddingHorizontal:7,borderRadius:15,borderWidth:1,flexGrow:1,flexBasis:'22%',minWidth:78,minHeight:56,alignItems:'center',justifyContent:'center'},
 searchRow:{flexDirection:'row-reverse',gap:8,marginBottom:15,marginTop:5},
 search:{flex:1,borderWidth:1,borderRadius:16,paddingHorizontal:14,paddingVertical:12,minHeight:52,textAlign:'right',textAlignVertical:'center',includeFontPadding:false,fontFamily:'IRANYekanX',fontSize:12},
 card:{borderWidth:1,borderRadius:22,padding:17,marginBottom:12,elevation:2,shadowColor:'#27413E',shadowOpacity:0.05,shadowRadius:12,shadowOffset:{width:0,height:4}},
 row:{flexDirection:'row-reverse',justifyContent:'space-between',alignItems:'center'},
 name:{fontSize:14,lineHeight:28,textAlign:'right',fontFamily:'IRANYekanX-Bold',flexShrink:1,includeFontPadding:false},
 meta:{fontSize:11,lineHeight:23,textAlign:'right',marginTop:5,flexShrink:1,includeFontPadding:false},
 actions:{flexDirection:'row-reverse',flexWrap:'wrap',gap:7,marginTop:12},
 action:{paddingVertical:9,paddingHorizontal:7,borderRadius:10,flexGrow:1,flexBasis:'30%',minWidth:96,minHeight:42,alignItems:'center',justifyContent:'center'},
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
 const [trackingOrder,setTrackingOrder]=useState<number|null>(null);
 const [trackingCode,setTrackingCode]=useState('');
 const [savingTracking,setSavingTracking]=useState(false);
 const [refundOrder,setRefundOrder]=useState<number|null>(null);
 const [refundAmount,setRefundAmount]=useState('');
 const [refundReason,setRefundReason]=useState('');
 const [savingRefund,setSavingRefund]=useState(false);
 const [noteOrder,setNoteOrder]=useState<number|null>(null);
 const [detailOrder,setDetailOrder]=useState<WcOrderFull|null>(null);
 const [notesOrderView,setNotesOrderView]=useState<number|null>(null);
 const [orderNotes,setOrderNotes]=useState<WcOrderNote[]>([]);
 const [notesLoading,setNotesLoading]=useState(false);
 const [noteText,setNoteText]=useState('');
 const [savingNote,setSavingNote]=useState(false);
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
 const saveTracking=async()=>{
  const normalizedCode=normalizePostTrackingCode(trackingCode);
  if(!trackingOrder||!/^\d{24}$/.test(normalizedCode)){Alert.alert('کد رهگیری نامعتبر است','کد رهگیری مرسوله پست باید دقیقاً ۲۴ رقم باشد.');return;}
  setSavingTracking(true);
  try{await updateOrderTracking(trackingOrder,normalizedCode);Alert.alert('ذخیره شد','کد رهگیری ۲۴ رقمی در اطلاعات سفارش ذخیره شد.');setTrackingOrder(null);setTrackingCode('');await load();}
  catch(e:any){Alert.alert('ذخیره کد رهگیری ناموفق بود',String(e?.message||''));}
  finally{setSavingTracking(false);}
 };
 const refundHistory=async(id:number)=>{
  try{const r=await fetchOrderRefunds(id);Alert.alert('سوابق بازپرداخت سفارش #'+id,r.data.length?r.data.map(x=>`بازپرداخت #${x.id} · ${faGroup(Number(x.amount))} · ${faDate(x.date_created)}\n${x.reason||'بدون توضیح'}`).join('\n\n'):'برای این سفارش سابقه بازپرداختی ثبت نشده است.');}
  catch(e:any){Alert.alert('دریافت سوابق بازپرداخت ناموفق بود',String(e?.message||''));}
 };
 const saveRefund=async()=>{
  const amount=Number(refundAmount.replace(/,/g,'').trim());
  if(!refundOrder||!Number.isFinite(amount)||amount<=0){Alert.alert('مبلغ نامعتبر','مبلغ بازپرداخت را به‌درستی وارد کنید.');return;}
  Alert.alert('تأیید بازپرداخت دستی', 'این عملیات فقط رکورد بازپرداخت را در ووکامرس ثبت می‌کند و پول را از درگاه بانکی برنمی‌گرداند. آیا ادامه می‌دهید؟',[
   {text:'انصراف',style:'cancel'},
   {text:'ثبت بازپرداخت',style:'destructive',onPress:async()=>{
    setSavingRefund(true);
    try{await createOrderRefund(refundOrder,amount,refundReason);Alert.alert('ثبت شد','بازپرداخت دستی در ووکامرس ثبت شد. برای انتقال وجه، بازپرداخت را از مسیر بانکی/درگاه انجام دهید.');setRefundOrder(null);setRefundAmount('');setRefundReason('');await load();}
    catch(e:any){Alert.alert('ثبت بازپرداخت ناموفق بود',String(e?.message||''));}
    finally{setSavingRefund(false);}
   }}
  ]);
 };
 const saveNote=async()=>{
  if(!noteOrder||!noteText.trim()){Alert.alert('یادداشت خالی است','متن یادداشت را وارد کنید.');return;}
  setSavingNote(true);
  try{await createOrderNote(noteOrder,noteText);Alert.alert('ذخیره شد','یادداشت داخلی به سفارش اضافه شد.');setNoteOrder(null);setNoteText('');}
  catch(e:any){Alert.alert('ثبت یادداشت ناموفق بود',String(e?.message||''));}
  finally{setSavingNote(false);}
 };
 const showNotes=async(id:number)=>{
  setNotesOrderView(id);setOrderNotes([]);setNotesLoading(true);
  try{const r=await fetchOrderNotes(id);setOrderNotes(r.data);}
  catch(e:any){setNotesOrderView(null);Alert.alert('دریافت یادداشت‌ها ناموفق بود',String(e?.message||''));}
  finally{setNotesLoading(false);}
 };
 const address=(a:any)=>[a?.address_1,a?.address_2,a?.city,a?.state,a?.postcode,a?.country].filter(Boolean).join('، ')||'ثبت نشده';
 const details=(o:WcOrderFull)=>setDetailOrder(o);
 return <View style={[s.page,{backgroundColor:t.bg}]}><ScrollView contentContainerStyle={s.content}>
  <ScreenHeader title="مدیریت سفارش‌ها" subtitle="پیگیری، وضعیت پرداخت، مرسوله و جزئیات سفارش‌ها" icon="receipt-outline" />
  <View style={s.searchRow}>
   <TextInput value={search} onChangeText={setSearch} onSubmitEditing={applySearch} returnKeyType="search" placeholder="شماره سفارش یا عبارت جست‌وجو..." placeholderTextColor={t.muted} style={[s.search,{backgroundColor:t.card,borderColor:t.border,color:t.text}]}/>
   <Pressable onPress={applySearch} style={{backgroundColor:t.teal,borderRadius:12,width:46,alignItems:'center',justifyContent:'center'}}><Ionicons name="search" size={19} color="#fff"/></Pressable>
  </View>
  <View style={s.filters}>{filters.map(f=><Pressable key={f.id} onPress={()=>selectFilter(f.id)} style={[s.filter,{borderColor:t.border,backgroundColor:filter===f.id?t.teal:t.card}]}><Text style={{color:filter===f.id?'#fff':t.text,fontSize:10,textAlign:'center',lineHeight:20,width:'100%',flexShrink:1,flexWrap:'wrap',includeFontPadding:false}}>{f.label}</Text></Pressable>)}</View>
  {loading?<ActivityIndicator color={t.teal} style={{marginTop:30}}/>:items.length?items.map(o=><View key={o.id} style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <Pressable onPress={()=>details(o)}>
    <View style={s.row}><View style={{flex:1}}><Text style={[s.name,{color:t.text}]}>سفارش #{faNum(o.id)}</Text><Text style={[s.meta,{color:t.muted}]}>{o.billing?.first_name||''} {o.billing?.last_name||''} · {faDate(o.date_created)}</Text></View><Text style={{color:t.teal,fontFamily:'IRANYekanX-Bold'}}>{faGroup(Number(o.total))} {currencyLabel(o.currency)}</Text></View>
    <Text style={[s.meta,{color:t.muted}]}>وضعیت: {faStatus[o.status]||o.status} · {faNum(o.line_items?.length||0)} قلم کالا · لمس برای جزئیات</Text>
   </Pressable>
   {busy===o.id?<ActivityIndicator color={t.teal} style={{marginTop:12}}/>:<View style={s.actions}>
    <Pressable onPress={()=>{setTrackingOrder(o.id);setTrackingCode('');}} style={[s.action,{backgroundColor:t.teal+'20'}]}><Text style={{color:t.teal,fontSize:11,textAlign:'center',lineHeight:18,width:'100%',flexShrink:1,flexWrap:'wrap',includeFontPadding:false}}>ثبت کد رهگیری</Text></Pressable>
    {!!getOrderTrackingCode(o)&&<><Pressable onPress={()=>Linking.openURL('https://tracking.post.ir').catch(()=>Alert.alert('خطا','باز کردن سامانه پست ممکن نشد.'))} style={[s.action,{backgroundColor:'#0799A520'}]}><Text style={{color:t.teal,fontSize:11,textAlign:'center',lineHeight:18,width:'100%',flexShrink:1,flexWrap:'wrap',includeFontPadding:false}}>پیگیری در پست</Text></Pressable><Pressable onPress={()=>Share.share({message:`کد رهگیری مرسوله سفارش شاهانه #${o.id}: ${getOrderTrackingCode(o)}\nسامانه رسمی پست: https://tracking.post.ir`})} style={[s.action,{backgroundColor:t.border}]}><Text style={{color:t.text,fontSize:11,textAlign:'center',lineHeight:18,width:'100%',flexShrink:1,flexWrap:'wrap',includeFontPadding:false}}>اشتراک کد رهگیری</Text></Pressable></>}
    <Pressable onPress={()=>refundHistory(o.id)} style={[s.action,{backgroundColor:t.border}]}><Text style={{color:t.text,fontSize:11,textAlign:'center',lineHeight:18,width:'100%',flexShrink:1,flexWrap:'wrap',includeFontPadding:false}}>سوابق بازپرداخت</Text></Pressable>
    <Pressable onPress={()=>{setRefundOrder(o.id);setRefundAmount('');setRefundReason('');}} style={[s.action,{backgroundColor:'#FFF1E6'}]}><Text style={{color:'#A64B00',fontSize:11,textAlign:'center',lineHeight:18,width:'100%',flexShrink:1,flexWrap:'wrap',includeFontPadding:false}}>ثبت بازپرداخت</Text></Pressable>
    <Pressable onPress={()=>{setNoteOrder(o.id);setNoteText('');}} style={[s.action,{backgroundColor:t.border}]}><Text style={{color:t.text,fontSize:11,textAlign:'center',lineHeight:18,width:'100%',flexShrink:1,flexWrap:'wrap',includeFontPadding:false}}>یادداشت داخلی</Text></Pressable>
    <Pressable onPress={()=>showNotes(o.id)} style={[s.action,{backgroundColor:t.border}]}><Text style={{color:t.text,fontSize:11,textAlign:'center',lineHeight:18,width:'100%',flexShrink:1,flexWrap:'wrap',includeFontPadding:false}}>مشاهده یادداشت‌ها</Text></Pressable>
    {o.status!=='processing'&&<Pressable onPress={()=>change(o.id,'processing')} style={[s.action,{backgroundColor:t.teal}]}><Text style={{color:'#fff',fontSize:11,textAlign:'center',lineHeight:18,width:'100%',flexShrink:1,flexWrap:'wrap',includeFontPadding:false}}>در حال انجام</Text></Pressable>}
    {o.status!=='completed'&&<Pressable onPress={()=>change(o.id,'completed')} style={[s.action,{backgroundColor:'#238B57'}]}><Text style={{color:'#fff',fontSize:11,textAlign:'center',lineHeight:18,width:'100%',flexShrink:1,flexWrap:'wrap',includeFontPadding:false}}>تکمیل سفارش</Text></Pressable>}
    {o.status!=='cancelled'&&o.status!=='refunded'&&<Pressable onPress={()=>Alert.alert('لغو سفارش','آیا از لغو این سفارش مطمئن هستید؟',[{text:'انصراف',style:'cancel'},{text:'لغو سفارش',style:'destructive',onPress:()=>change(o.id,'cancelled')}])} style={[s.action,{backgroundColor:'#FCE8E6'}]}><Text style={{color:'#B3261E',fontSize:11,textAlign:'center',lineHeight:18,width:'100%',flexShrink:1,flexWrap:'wrap',includeFontPadding:false}}>لغو</Text></Pressable>}
   </View>}
  </View>):<Text style={{color:t.muted,textAlign:'center',marginTop:35}}>سفارشی با این فیلتر یا عبارت پیدا نشد.</Text>}
  {!loading&&<View style={s.pager}><Pressable disabled={page<=1} onPress={()=>setPage(p=>Math.max(1,p-1))} style={{padding:10,backgroundColor:page<=1?t.bg:t.card,borderRadius:10,borderWidth:1,borderColor:t.border}}><Text style={{color:page<=1?t.muted:t.teal}}>صفحه قبل</Text></Pressable><Text style={{color:t.muted,fontSize:11}}>صفحه {faNum(page)} از {faNum(totalPages)}</Text><Pressable disabled={page>=totalPages} onPress={()=>setPage(p=>Math.min(totalPages,p+1))} style={{padding:10,backgroundColor:page>=totalPages?t.bg:t.card,borderRadius:10,borderWidth:1,borderColor:t.border}}><Text style={{color:page>=totalPages?t.muted:t.teal}}>صفحه بعد</Text></Pressable></View>}
 </ScrollView>
  <Modal visible={trackingOrder!==null} transparent animationType="fade" onRequestClose={()=>setTrackingOrder(null)}>
   <View style={{flex:1,backgroundColor:'rgba(0,0,0,0.6)',justifyContent:'center',padding:22}}>
    <View style={{backgroundColor:t.card,borderColor:t.border,borderWidth:1,borderRadius:18,padding:18}}>
     <Text style={{color:t.text,textAlign:'right',fontFamily:'IRANYekanX-Bold',fontSize:15}}>ثبت کد رهگیری سفارش #{trackingOrder?faNum(trackingOrder):''}</Text>
     <Text style={{color:t.muted,textAlign:'right',fontSize:11,marginTop:7}}>کد ۲۴ رقمی درج‌شده روی رسید شرکت ملی پست را وارد کنید. ارقام فارسی و انگلیسی پذیرفته می‌شوند؛ کد در اطلاعات سفارش ذخیره می‌شود.</Text>
     <TextInput value={trackingCode} onChangeText={setTrackingCode} keyboardType="number-pad" maxLength={30} placeholder="کد رهگیری ۲۴ رقمی پست" placeholderTextColor={t.muted} autoCapitalize="characters" style={{borderWidth:1,borderColor:t.border,backgroundColor:t.bg,color:t.text,borderRadius:12,padding:12,textAlign:'right',marginTop:14}} />
     <Pressable onPress={()=>Linking.openURL('https://tracking.post.ir').catch(()=>Alert.alert('خطا','باز کردن سامانه پست ممکن نشد.'))} style={{marginTop:10,padding:10,borderRadius:10,backgroundColor:t.border,alignItems:'center'}}><Text style={{color:t.teal,fontSize:11}}>باز کردن سامانه رسمی رهگیری پست</Text></Pressable>
     <View style={{flexDirection:'row-reverse',gap:8,marginTop:14}}>
      <Pressable onPress={saveTracking} disabled={savingTracking} style={{flex:1,backgroundColor:t.teal,borderRadius:11,padding:12,alignItems:'center'}}>{savingTracking?<ActivityIndicator color="#fff"/>:<Text style={{color:'#fff',fontFamily:'IRANYekanX-Bold'}}>ذخیره کد</Text>}</Pressable>
      <Pressable onPress={()=>setTrackingOrder(null)} style={{flex:1,backgroundColor:t.border,borderRadius:11,padding:12,alignItems:'center'}}><Text style={{color:t.text}}>انصراف</Text></Pressable>
     </View>
    </View>
   </View>
  </Modal>
  <Modal visible={refundOrder!==null} transparent animationType="fade" onRequestClose={()=>setRefundOrder(null)}>
   <View style={{flex:1,backgroundColor:'rgba(0,0,0,0.6)',justifyContent:'center',padding:22}}>
    <View style={{backgroundColor:t.card,borderColor:t.border,borderWidth:1,borderRadius:18,padding:18}}>
     <Text style={{color:t.text,textAlign:'right',fontFamily:'IRANYekanX-Bold',fontSize:15}}>بازپرداخت دستی سفارش #{refundOrder?faNum(refundOrder):''}</Text>
     <Text style={{color:t.muted,textAlign:'right',fontSize:11,marginTop:7}}>مبلغ را با واحد پول فروشگاه وارد کنید. این کار فقط رکورد بازپرداخت ووکامرس را ثبت می‌کند و انتقال وجه بانکی انجام نمی‌دهد.</Text>
     <TextInput value={refundAmount} onChangeText={setRefundAmount} keyboardType="decimal-pad" placeholder="مبلغ بازپرداخت" placeholderTextColor={t.muted} style={{borderWidth:1,borderColor:t.border,backgroundColor:t.bg,color:t.text,borderRadius:12,padding:12,textAlign:'right',marginTop:14}}/>
     <TextInput value={refundReason} onChangeText={setRefundReason} placeholder="علت بازپرداخت (اختیاری)" placeholderTextColor={t.muted} style={{borderWidth:1,borderColor:t.border,backgroundColor:t.bg,color:t.text,borderRadius:12,padding:12,textAlign:'right',marginTop:9}}/>
     <View style={{flexDirection:'row-reverse',gap:8,marginTop:14}}>
      <Pressable onPress={saveRefund} disabled={savingRefund} style={{flex:1,backgroundColor:'#B45309',borderRadius:11,padding:12,alignItems:'center'}}>{savingRefund?<ActivityIndicator color="#fff"/>:<Text style={{color:'#fff',fontFamily:'IRANYekanX-Bold'}}>ثبت بازپرداخت</Text>}</Pressable>
      <Pressable onPress={()=>setRefundOrder(null)} style={{flex:1,backgroundColor:t.border,borderRadius:11,padding:12,alignItems:'center'}}><Text style={{color:t.text}}>انصراف</Text></Pressable>
     </View>
    </View>
   </View>
  </Modal>
  <Modal visible={noteOrder!==null} transparent animationType="fade" onRequestClose={()=>setNoteOrder(null)}>
   <View style={{flex:1,backgroundColor:'rgba(0,0,0,0.6)',justifyContent:'center',padding:22}}>
    <View style={{backgroundColor:t.card,borderColor:t.border,borderWidth:1,borderRadius:18,padding:18}}>
     <Text style={{color:t.text,textAlign:'right',fontFamily:'IRANYekanX-Bold',fontSize:15}}>یادداشت داخلی سفارش #{noteOrder?faNum(noteOrder):''}</Text>
     <Text style={{color:t.muted,textAlign:'right',fontSize:11,marginTop:7}}>این یادداشت فقط در مدیریت ووکامرس قابل مشاهده است و برای مشتری ارسال نمی‌شود.</Text>
     <TextInput value={noteText} onChangeText={setNoteText} multiline placeholder="یادداشت را بنویسید..." placeholderTextColor={t.muted} style={{borderWidth:1,borderColor:t.border,backgroundColor:t.bg,color:t.text,borderRadius:12,padding:12,textAlign:'right',textAlignVertical:'top',minHeight:100,marginTop:14}}/>
     <View style={{flexDirection:'row-reverse',gap:8,marginTop:14}}>
      <Pressable onPress={saveNote} disabled={savingNote} style={{flex:1,backgroundColor:t.teal,borderRadius:11,padding:12,alignItems:'center'}}>{savingNote?<ActivityIndicator color="#fff"/>:<Text style={{color:'#fff',fontFamily:'IRANYekanX-Bold'}}>ذخیره یادداشت</Text>}</Pressable>
      <Pressable onPress={()=>setNoteOrder(null)} style={{flex:1,backgroundColor:t.border,borderRadius:11,padding:12,alignItems:'center'}}><Text style={{color:t.text}}>انصراف</Text></Pressable>
     </View>
    </View>
   </View>
  </Modal>
   <Modal visible={!!detailOrder} transparent animationType="fade" onRequestClose={()=>setDetailOrder(null)}>
    <View style={{flex:1,backgroundColor:'rgba(0,0,0,0.58)',justifyContent:'center',padding:16}}>
     <View style={{maxHeight:'88%',backgroundColor:t.card,borderColor:t.border,borderWidth:1,borderRadius:20,overflow:'hidden'}}>
      <View style={{padding:16,borderBottomWidth:1,borderBottomColor:t.border,flexDirection:'row-reverse',alignItems:'center',justifyContent:'space-between'}}>
       <Text style={{color:t.text,fontFamily:'IRANYekanX-Bold',fontSize:15,flex:1,textAlign:'right'}}>جزئیات سفارش #{detailOrder?faNum(detailOrder.id):''}</Text>
       <Pressable onPress={()=>setDetailOrder(null)} hitSlop={10}><Ionicons name="close-circle" size={25} color={t.muted}/></Pressable>
      </View>
      {detailOrder&&<ScrollView contentContainerStyle={{padding:16}} showsVerticalScrollIndicator>
       {[
        ['مشتری',[detailOrder.billing?.first_name,detailOrder.billing?.last_name].filter(Boolean).join(' ')||'—'],
        ['تلفن',detailOrder.billing?.phone||'—'],['ایمیل',detailOrder.billing?.email||'—'],
        ['نشانی صورتحساب',address(detailOrder.billing)],['نشانی ارسال',address(detailOrder.shipping||detailOrder.billing)],
        ['روش پرداخت',detailOrder.payment_method_title||'—'],
        ['روش ارسال',detailOrder.shipping_lines?.map(x=>x.method_title).filter(Boolean).join('، ')||'—'],
        ['هزینه ارسال',faGroup((detailOrder.shipping_lines||[]).reduce((n,x)=>n+Number(x.total||0),0))],
        ['تاریخ',faDate(detailOrder.date_created)],
       ].map(([label,value])=><View key={String(label)} style={{marginBottom:12}}>
        <Text style={{color:t.muted,fontSize:10,textAlign:'right',marginBottom:3}}>{label}</Text>
        <Text style={{color:t.text,fontSize:12,lineHeight:23,textAlign:'right',flexWrap:'wrap'}}>{value}</Text>
       </View>)}
       <Text style={{color:t.text,fontFamily:'IRANYekanX-Bold',fontSize:13,textAlign:'right',marginTop:8,marginBottom:8}}>اقلام سفارش</Text>
       {(detailOrder.line_items||[]).length?detailOrder.line_items.map(line=><View key={line.id} style={{paddingVertical:10,borderBottomWidth:1,borderBottomColor:t.border}}>
        <Text style={{color:t.text,fontSize:12,lineHeight:23,textAlign:'right',flexWrap:'wrap'}}>{line.name}</Text>
        <Text style={{color:t.muted,fontSize:10,textAlign:'right',marginTop:4}}>{faNum(line.quantity)} عدد · {faGroup(Number(line.total))}</Text>
       </View>):<Text style={{color:t.muted,textAlign:'right'}}>بدون قلم</Text>}
       <Text style={{color:t.teal,fontFamily:'IRANYekanX-Bold',fontSize:13,textAlign:'right',marginTop:14}}>مبلغ کل: {faGroup(Number(detailOrder.total))} {currencyLabel(detailOrder.currency)}</Text>
      </ScrollView>}
     </View>
    </View>
   </Modal>
   <Modal visible={notesOrderView!==null} transparent animationType="fade" onRequestClose={()=>setNotesOrderView(null)}>
    <View style={{flex:1,backgroundColor:'rgba(0,0,0,0.58)',justifyContent:'center',padding:16}}>
     <View style={{maxHeight:'88%',backgroundColor:t.card,borderColor:t.border,borderWidth:1,borderRadius:20,overflow:'hidden'}}>
      <View style={{padding:16,borderBottomWidth:1,borderBottomColor:t.border,flexDirection:'row-reverse',alignItems:'center',justifyContent:'space-between'}}>
       <Text style={{color:t.text,fontFamily:'IRANYekanX-Bold',fontSize:15,flex:1,textAlign:'right'}}>یادداشت‌های سفارش #{notesOrderView?faNum(notesOrderView):''}</Text>
       <Pressable onPress={()=>setNotesOrderView(null)} hitSlop={10}><Ionicons name="close-circle" size={25} color={t.muted}/></Pressable>
      </View>
      {notesLoading?<ActivityIndicator color={t.teal} style={{margin:28}}/>:<ScrollView contentContainerStyle={{padding:16}}>
       {orderNotes.length?orderNotes.map(note=><View key={note.id} style={{paddingVertical:12,borderBottomWidth:1,borderBottomColor:t.border}}>
        <Text style={{color:t.teal,fontFamily:'IRANYekanX-Bold',fontSize:11,textAlign:'right'}}>{note.customer_note?'یادداشت مشتری':'یادداشت داخلی'} · {faDate(note.date_created)}</Text>
        <Text style={{color:t.text,fontSize:12,lineHeight:24,textAlign:'right',marginTop:6,flexWrap:'wrap'}}>{note.note}</Text>
       </View>):<Text style={{color:t.muted,textAlign:'center',padding:20}}>برای این سفارش یادداشتی ثبت نشده است.</Text>}
      </ScrollView>}
     </View>
    </View>
   </Modal>
</View>;
}
