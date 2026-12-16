import ScreenHeader from '../components/ScreenHeader';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as SecureStore from 'expo-secure-store';
import * as FileSystem from 'expo-file-system';
import AvatarIllustration from '../components/AvatarIllustration';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useThemeMode, ThemeMode, fontOptions, FontFamilyName } from '../theme';
import { useAuth } from '../auth';
import { createShopManager, deleteShopManager, updateShopManager, updateCurrentProfile, fetchDashboard, fetchStaff, WpStaff } from '../lib/api';

const s=StyleSheet.create({
 page:{flex:1},content:{padding:18,paddingTop:17,paddingBottom:120},
 title:{fontSize:23,lineHeight:36,textAlign:'right',fontFamily:'IRANYekanX-Bold',flexShrink:1},
 sub:{fontSize:12,textAlign:'right',marginTop:4,marginBottom:18},
 card:{borderWidth:1,borderRadius:23,padding:18,marginBottom:13,elevation:2,shadowColor:'#27413E',shadowOpacity:0.045,shadowRadius:12,shadowOffset:{width:0,height:4}},
 row:{flexDirection:'row-reverse',alignItems:'center',gap:12},
 label:{fontSize:13,lineHeight:24,textAlign:'right',fontFamily:'IRANYekanX-Bold',flexShrink:1},
 desc:{fontSize:11,textAlign:'right',marginTop:4,lineHeight:22,flexShrink:1},
 options:{flexDirection:'row-reverse',gap:7,marginTop:13},
 option:{flex:1,borderRadius:11,paddingVertical:11,alignItems:'center',borderWidth:1},
 button:{borderRadius:16,padding:14,alignItems:'center',justifyContent:'center',flexDirection:'row-reverse',gap:8,marginTop:9},
 logout:{borderRadius:14,padding:14,alignItems:'center',marginTop:12},
 field:{borderWidth:1,borderRadius:15,paddingHorizontal:14,paddingVertical:12,textAlign:'right',fontFamily:'IRANYekanX',fontSize:12,lineHeight:22,marginTop:10,includeFontPadding:false},
 staffRow:{flexDirection:'row-reverse',alignItems:'center',paddingVertical:10,borderBottomWidth:1},
});
export default function SettingsScreen(){
 const t=useTheme(); const {mode,setMode,fontFamilyName,setFontFamily}=useThemeMode(); const {user,signOut,biometricEnabled,setBiometricEnabled,saveLocalLock,localLockConfigured}=useAuth();
 const [checking,setChecking]=useState(false);
 const [staff,setStaff]=useState<WpStaff[]>([]);
 const [staffLoading,setStaffLoading]=useState(false);
 const [savingStaff,setSavingStaff]=useState(false);
 const [username,setUsername]=useState('');
 const [name,setName]=useState('');
 const [email,setEmail]=useState('');
 const [password,setPassword]=useState('');
 const [editing,setEditing]=useState<WpStaff|null>(null);
 const [editName,setEditName]=useState('');
 const [editEmail,setEditEmail]=useState('');
 const [securityBusy,setSecurityBusy]=useState(false);
 const [appLockUsername,setAppLockUsername]=useState('');
 const [appLockPassword,setAppLockPassword]=useState('');
 const [appLockConfirm,setAppLockConfirm]=useState('');
 const [appLockBusy,setAppLockBusy]=useState(false);
 const [profileName,setProfileName]=useState(user?.name||'');
 const [profileEmail,setProfileEmail]=useState((user as any)?.email||'');
 const [newPassword,setNewPassword]=useState('');
 const [profileBusy,setProfileBusy]=useState(false);
 const [avatarUri,setAvatarUri]=useState<string|null>(null);
 const [avatarPreset,setAvatarPreset]=useState('woman1');
 useEffect(()=>{SecureStore.getItemAsync('shahanee_avatar_uri').then(setAvatarUri).catch(()=>{});SecureStore.getItemAsync('shahanee_avatar_preset').then(v=>v&&setAvatarPreset(v)).catch(()=>{});},[]);
 const isAdmin=!!user?.roles?.includes('administrator');
 const loadStaff=useCallback(async()=>{if(!isAdmin)return;setStaffLoading(true);try{setStaff(await fetchStaff());}catch(e:any){Alert.alert('دریافت مدیران ناموفق بود',String(e?.message||''));}finally{setStaffLoading(false);}},[isAdmin]);
 useEffect(()=>{loadStaff();},[loadStaff]);
 const toggleBiometric=async()=>{setSecurityBusy(true);try{await setBiometricEnabled(!biometricEnabled);Alert.alert('امنیت ورود',!biometricEnabled?'ورود با اثر انگشت، تشخیص چهره یا رمز قفل دستگاه فعال شد.':'ورود بیومتریک غیرفعال شد.');}catch(e:any){Alert.alert('فعال‌سازی انجام نشد',e?.message==='biometric_not_available'?'این دستگاه اثر انگشت یا تشخیص چهرهٔ ثبت‌شده ندارد. ابتدا قفل صفحه و اطلاعات بیومتریک گوشی را تنظیم کنید.':'احراز هویت دستگاه تأیید نشد.');}finally{setSecurityBusy(false);}};
 const saveAppLock=async()=>{if(appLockUsername.trim().length<3||appLockPassword.length<6){Alert.alert('اطلاعات ناقص','نام کاربری حداقل ۳ و رمز شخصی حداقل ۶ کاراکتر باشد.');return;}if(appLockPassword!==appLockConfirm){Alert.alert('عدم تطابق رمز','تکرار رمز با رمز انتخابی یکسان نیست.');return;}setAppLockBusy(true);try{await saveLocalLock(appLockUsername,appLockPassword);setAppLockPassword('');setAppLockConfirm('');Alert.alert('قفل اپلیکیشن فعال شد','از این پس پس از بازشدن برنامه، با نام کاربری و رمز شخصی یا اثر انگشت وارد می‌شوید.');}catch(e:any){Alert.alert('ذخیره انجام نشد',String(e?.message||''));}finally{setAppLockBusy(false);}};
 const beginEdit=(p:WpStaff)=>{setEditing(p);setEditName(p.name||'');setEditEmail(p.email||'');};
 const saveEdit=async()=>{if(!editing||!editName.trim()||!editEmail.trim())return;try{await updateShopManager(editing.id,{name:editName.trim(),email:editEmail.trim()});setEditing(null);await loadStaff();Alert.alert('ذخیره شد','اطلاعات مدیر فروشگاه به‌روزرسانی شد.');}catch(e:any){Alert.alert('ویرایش ناموفق بود',String(e?.message||''));}};
 const confirmDelete=(p:WpStaff)=>{if(p.roles.includes('administrator'))return;Alert.alert('حذف مدیر فروشگاه',`حساب «${p.name}» حذف شود؟ سفارش‌ها و محتوای متعلق به این کاربر به حساب مدیر فعلی منتقل می‌شود.`,[{text:'انصراف',style:'cancel'},{text:'حذف حساب',style:'destructive',onPress:async()=>{try{await deleteShopManager(p.id,user?.id||0);await loadStaff();Alert.alert('حساب حذف شد','مدیر فروشگاه از وردپرس حذف شد.');}catch(e:any){Alert.alert('حذف ناموفق بود',String(e?.message||''));}}}]);};
 const saveProfile=async()=>{if(!profileName.trim()||!profileEmail.trim()){Alert.alert('اطلاعات ناقص','نام و ایمیل را وارد کنید.');return;}if(newPassword&&newPassword.length<12){Alert.alert('رمز کوتاه است','رمز جدید باید حداقل ۱۲ کاراکتر باشد.');return;}setProfileBusy(true);try{await updateCurrentProfile({name:profileName.trim(),email:profileEmail.trim(),...(newPassword?{password:newPassword}:{})});setNewPassword('');Alert.alert('ذخیره شد','اطلاعات حساب به‌روزرسانی شد. برای اطمینان از اعمال رمز جدید، نشست فعلی را خارج و با رمز برنامهٔ جدید وارد شوید.');}catch(e:any){Alert.alert('ذخیره ناموفق بود',String(e?.message||''));}finally{setProfileBusy(false);}};
 const removeStoredAvatar=async(uri:string|null)=>{if(!uri||!FileSystem.documentDirectory||!uri.startsWith(FileSystem.documentDirectory+'shahanee-avatar-'))return;try{await FileSystem.deleteAsync(uri,{idempotent:true});}catch{}};
 const chooseAvatar=async()=>{const p=await ImagePicker.requestMediaLibraryPermissionsAsync();if(!p.granted){Alert.alert('دسترسی لازم است','برای انتخاب تصویر آواتار اجازه دسترسی به گالری را بدهید.');return;}const r=await ImagePicker.launchImageLibraryAsync({mediaTypes:['images'],allowsEditing:true,aspect:[1,1],quality:0.85});if(r.canceled||!r.assets[0]?.uri)return;const asset=r.assets[0];if(!FileSystem.documentDirectory){Alert.alert('ذخیره ناموفق','فضای ذخیره‌سازی برنامه در دسترس نیست.');return;}const rawExt=(asset.fileName?.split('.').pop()||asset.uri.split('?')[0].split('.').pop()||'jpg').toLowerCase();const ext=['jpg','jpeg','png','webp'].includes(rawExt)?rawExt:'jpg';const destination=FileSystem.documentDirectory+'shahanee-avatar-'+Date.now()+'.'+ext;try{await FileSystem.copyAsync({from:asset.uri,to:destination});await SecureStore.setItemAsync('shahanee_avatar_uri',destination);await removeStoredAvatar(avatarUri);setAvatarUri(destination);}catch(e:any){try{await FileSystem.deleteAsync(destination,{idempotent:true});}catch{}Alert.alert('ذخیره آواتار ناموفق بود',String(e?.message||'دوباره تلاش کنید.'));}};
 const choosePreset=async(id:string)=>{await SecureStore.deleteItemAsync('shahanee_avatar_uri');await removeStoredAvatar(avatarUri);await SecureStore.setItemAsync('shahanee_avatar_preset',id);setAvatarPreset(id);setAvatarUri(null);};
 const doLogout=()=>Alert.alert('خروج از حساب','از حساب وردپرس خارج می‌شوید؟ اتصال ذخیره‌شده و قفل محلی نیز پاک می‌شوند.',[{text:'انصراف',style:'cancel'},{text:'خروج',style:'destructive',onPress:()=>signOut()}]);
 const checkConnection=async()=>{setChecking(true);try{await fetchDashboard();Alert.alert('اتصال موفق','ارتباط با REST API ووکامرس برقرار است و اطلاعات فروشگاه دریافت شد.');}catch(e:any){Alert.alert('اتصال ناموفق',String(e?.message||'اینترنت یا دسترسی REST API را بررسی کنید.'));}finally{setChecking(false);}};
 const addManager=async()=>{
  if(!username.trim()||!name.trim()||!email.trim()||password.length<12){Alert.alert('اطلاعات ناقص','نام کاربری، نام، ایمیل و رمز عبور حداقل ۱۲ کاراکتری را وارد کنید.');return;}
  setSavingStaff(true);
  try{await createShopManager({username:username.trim(),name:name.trim(),email:email.trim(),password});setUsername('');setName('');setEmail('');setPassword('');await loadStaff();Alert.alert('مدیر فروشگاه ایجاد شد','کاربر جدید با نقش محدود shop_manager ساخته شد.');}
  catch(e:any){Alert.alert('ساخت مدیر ناموفق بود',String(e?.message||'مجوز ایجاد کاربر یا اطلاعات را بررسی کنید.'));}
  finally{setSavingStaff(false);}
 };
 const choices:{id:ThemeMode;title:string;icon:'phone-portrait-outline'|'sunny-outline'|'moon-outline'}[]=[
  {id:'system',title:'خودکار',icon:'phone-portrait-outline'},
  {id:'light',title:'روشن',icon:'sunny-outline'},
  {id:'dark',title:'ذغالی',icon:'moon-outline'}
 ];
 return <View style={[s.page,{backgroundColor:t.bg}]}><ScrollView contentContainerStyle={s.content}>
  <ScreenHeader title="تنظیمات شاهانه" subtitle="شخصی‌سازی ظاهر، امنیت، اتصال و مدیران فروشگاه" icon="settings-outline" />
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><Ionicons name="person-circle-outline" size={25} color={t.teal}/><View style={{flex:1}}><Text style={[s.label,{color:t.text}]}>حساب فعال</Text><Text style={[s.desc,{color:t.muted}]}>{user?.name||'مدیر فروشگاه'} · {user?.roles?.join('، ')||'مدیر'}</Text></View></View>
  </View>
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><Ionicons name="person-circle-outline" size={24} color={t.teal}/><View style={{flex:1}}><Text style={[s.label,{color:t.text}]}>پروفایل و تصویر آواتار</Text><Text style={[s.desc,{color:t.muted}]}>نام نمایشی، ایمیل و رمز عبور حساب وردپرس را مدیریت کنید.</Text></View></View>
   <View style={{alignItems:'center',marginVertical:12}}>
    {avatarUri?<Image source={{uri:avatarUri}} style={{width:86,height:86,borderRadius:43}}/>:<AvatarIllustration preset={avatarPreset} size={86}/>}
    <Pressable onPress={chooseAvatar} style={[s.button,{backgroundColor:t.teal,paddingHorizontal:18}]}><Ionicons name="image-outline" size={17} color="#fff"/><Text style={{color:'#fff',fontFamily:'IRANYekanX-Bold',fontSize:11}}>انتخاب تصویر از گالری</Text></Pressable>
   </View>
   <Text style={{color:t.text,textAlign:'right',fontFamily:'IRANYekanX-Bold',fontSize:11,marginTop:5}}>آواتارهای آماده</Text>
   <View style={{flexDirection:'row-reverse',flexWrap:'wrap',justifyContent:'space-around',gap:10,marginTop:12}}>{[{id:'woman1',label:'خانم ۱'},{id:'woman2',label:'خانم ۲'},{id:'woman3',label:'خانم ۳'},{id:'man1',label:'آقا ۱'},{id:'man2',label:'آقا ۲'},{id:'man3',label:'آقا ۳'},{id:'girl',label:'دختر بچه'},{id:'boy',label:'پسر بچه'}].map(a=><Pressable key={a.id} onPress={()=>choosePreset(a.id)} style={{width:78,alignItems:'center',padding:5,borderRadius:13,borderWidth:avatarPreset===a.id&&!avatarUri?2:1,borderColor:avatarPreset===a.id&&!avatarUri?t.teal:t.border,backgroundColor:t.bg}}><AvatarIllustration preset={a.id} size={54}/><Text style={{color:t.text,fontSize:10,marginTop:5,fontFamily:'IRANYekanX-Bold'}}>{a.label}</Text></Pressable>)}</View>
   <TextInput value={profileName} onChangeText={setProfileName} placeholder="نام نمایشی" placeholderTextColor={t.muted} style={[s.field,{color:t.text,borderColor:t.border,backgroundColor:t.bg}]}/>
   <TextInput value={profileEmail} onChangeText={setProfileEmail} keyboardType="email-address" autoCapitalize="none" placeholder="ایمیل حساب" placeholderTextColor={t.muted} style={[s.field,{color:t.text,borderColor:t.border,backgroundColor:t.bg}]}/>
   <TextInput value={newPassword} onChangeText={setNewPassword} secureTextEntry placeholder="رمز عبور جدید (اختیاری، حداقل ۱۲ کاراکتر)" placeholderTextColor={t.muted} style={[s.field,{color:t.text,borderColor:t.border,backgroundColor:t.bg}]}/>
   <Pressable onPress={saveProfile} disabled={profileBusy} style={[s.button,{backgroundColor:t.teal,opacity:profileBusy?0.6:1}]}>{profileBusy?<ActivityIndicator color="#fff"/>:<Ionicons name="save-outline" size={17} color="#fff"/>}<Text style={{color:'#fff',fontFamily:'IRANYekanX-Bold'}}>ذخیره اطلاعات حساب</Text></Pressable>
   <Text style={{color:t.muted,textAlign:'right',fontSize:9,lineHeight:17,marginTop:8}}>نام کاربری ورود در وردپرس به‌صورت پیش‌فرض قابل تغییر از REST API استاندارد نیست؛ برای تغییر واقعی آن باید از پیشخوان وردپرس یا افزونه اختصاصی سمت سرور استفاده شود. آواتار انتخابی فعلاً روی همین دستگاه ذخیره می‌شود.</Text>
  </View>
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><Ionicons name="key-outline" size={24} color={t.teal}/><View style={{flex:1}}><Text style={[s.label,{color:t.text}]}>نام کاربری و رمز دلخواه اپلیکیشن</Text><Text style={[s.desc,{color:t.muted}]}>این مشخصات فقط قفل ورود همین اپ روی این گوشی هستند و رمز وردپرس یا Application Password را تغییر نمی‌دهند. {localLockConfigured?"قفل شخصی تنظیم شده است.":"برای استفاده از قفل شخصی، آن را تعریف کنید."}</Text></View></View>
   <TextInput value={appLockUsername} onChangeText={setAppLockUsername} autoCapitalize="none" placeholder="نام کاربری دلخواه اپلیکیشن" placeholderTextColor={t.muted} style={[s.field,{color:t.text,borderColor:t.border,backgroundColor:t.bg}]}/>
   <TextInput value={appLockPassword} onChangeText={setAppLockPassword} secureTextEntry placeholder={localLockConfigured?"رمز جدید اپلیکیشن":"رمز دلخواه (حداقل ۶ کاراکتر)"} placeholderTextColor={t.muted} style={[s.field,{color:t.text,borderColor:t.border,backgroundColor:t.bg}]}/>
   <TextInput value={appLockConfirm} onChangeText={setAppLockConfirm} secureTextEntry placeholder="تکرار رمز دلخواه" placeholderTextColor={t.muted} style={[s.field,{color:t.text,borderColor:t.border,backgroundColor:t.bg}]}/>
   <Pressable onPress={saveAppLock} disabled={appLockBusy} style={[s.button,{backgroundColor:t.teal,opacity:appLockBusy?0.65:1}]}>{appLockBusy?<ActivityIndicator color="#fff"/>:<Ionicons name="shield-checkmark-outline" size={18} color="#fff"/>}<Text style={{color:"#fff",fontFamily:"IRANYekanX-Bold",fontSize:12}}>{localLockConfigured?"تغییر نام کاربری و رمز اپلیکیشن":"ذخیره قفل شخصی اپلیکیشن"}</Text></Pressable>
  </View>
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><Ionicons name="color-palette-outline" size={24} color={t.teal}/><View style={{flex:1}}><Text style={[s.label,{color:t.text}]}>نمایش و پوسته</Text><Text style={[s.desc,{color:t.muted}]}>حالت برنامه را مستقل از تنظیمات گوشی انتخاب کنید.</Text></View></View>
   <View style={s.options}>{choices.map(x=><Pressable key={x.id} onPress={()=>setMode(x.id)} style={[s.option,{borderColor:mode===x.id?t.teal:t.border,backgroundColor:mode===x.id?t.teal+'20':t.bg}]}><Ionicons name={x.icon} size={19} color={mode===x.id?t.teal:t.muted}/><Text style={{color:mode===x.id?t.teal:t.text,fontSize:11,marginTop:4,fontFamily:'IRANYekanX-Bold'}}>{x.title}</Text></Pressable>)}</View>
   <Text style={{color:t.text,textAlign:'right',fontFamily:'IRANYekanX-Bold',fontSize:12,marginTop:18}}>نوع فونت برنامه</Text>
   <Text style={{color:t.muted,textAlign:'right',fontSize:10,lineHeight:19,marginTop:4}}>فونت انتخابی پس از راه‌اندازی دوباره، در تمام بخش‌های برنامه اعمال می‌شود.</Text>
   <View style={{gap:8,marginTop:10}}>
    {fontOptions.map(option=><Pressable key={option.id} onPress={async()=>{if(fontFamilyName===option.id)return;await setFontFamily(option.id as FontFamilyName);Alert.alert('فونت ذخیره شد','برای اعمال فونت جدید در همه صفحات، برنامه را کاملاً ببندید و دوباره باز کنید.');}} style={{padding:13,borderRadius:14,borderWidth:fontFamilyName===option.id?2:1,borderColor:fontFamilyName===option.id?t.teal:t.border,backgroundColor:fontFamilyName===option.id?t.teal+'12':t.bg}}>
     <View style={{flexDirection:'row-reverse',alignItems:'center',justifyContent:'space-between'}}><Text style={{color:t.text,fontFamily:'IRANYekanX-Bold',fontSize:12}}>{option.title}</Text>{fontFamilyName===option.id&&<Ionicons name="checkmark-circle" size={19} color={t.teal}/>}</View>
     <Text style={{color:t.muted,textAlign:'right',fontSize:10,marginTop:3}}>{option.description}</Text>
     <Text style={{color:t.text,textAlign:'right',fontSize:16,marginTop:8,fontFamily:'IRANYekanX'}}>شاهانه؛ استایل شیک برای کودکان خاص</Text>
    </Pressable>)}
   </View>
  </View>
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><Ionicons name="finger-print" size={24} color={t.teal}/><View style={{flex:1}}><Text style={[s.label,{color:t.text}]}>ورود امن با اثر انگشت یا چهره</Text><Text style={[s.desc,{color:t.muted}]}>در ورود بعدی، اثر انگشت، تشخیص چهره یا رمز قفل صفحه گوشی درخواست می‌شود. اطلاعات ورود وردپرس در حافظه امن دستگاه می‌ماند.</Text></View></View>
   <Pressable onPress={toggleBiometric} disabled={securityBusy} style={[s.button,{backgroundColor:biometricEnabled?t.green:t.teal,opacity:securityBusy?0.65:1}]}>{securityBusy?<ActivityIndicator color="#fff"/>:<Ionicons name={biometricEnabled?'shield-checkmark':'finger-print'} size={18} color="#fff"/>}<Text style={{color:'#fff',fontFamily:'IRANYekanX-Bold',fontSize:12}}>{biometricEnabled?'غیرفعال‌کردن ورود بیومتریک':'فعال‌کردن ورود بیومتریک'}</Text></Pressable>
   <Text style={{color:t.muted,fontSize:10,textAlign:'right',lineHeight:18,marginTop:8}}>این قابلیت از قفل امن خود گوشی استفاده می‌کند و رمز یا اثر انگشت شما به برنامه یا سایت ارسال نمی‌شود.</Text>
  </View>
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><Ionicons name="storefront-outline" size={24} color={t.teal}/><View style={{flex:1}}><Text style={[s.label,{color:t.text}]}>اتصال فروشگاه</Text><Text style={[s.desc,{color:t.muted}]}>ارتباط با شاهانه از طریق WordPress Application Password و WooCommerce REST API.</Text></View></View>
   <Pressable onPress={checkConnection} disabled={checking} style={[s.button,{backgroundColor:t.teal,opacity:checking?0.65:1}]}>{checking?<ActivityIndicator color="#fff"/>:<Ionicons name="refresh-outline" size={18} color="#fff"/>}<Text style={{color:'#fff',fontFamily:'IRANYekanX-Bold',fontSize:12}}>آزمایش اتصال و دریافت اطلاعات</Text></Pressable>
  </View>
  {isAdmin&&<View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><Ionicons name="people-outline" size={24} color={t.teal}/><View style={{flex:1}}><Text style={[s.label,{color:t.text}]}>مدیریت مدیران و دسترسی‌ها</Text><Text style={[s.desc,{color:t.muted}]}>ایجاد حساب مدیر فروشگاه با نقش محدود ووکامرس؛ رمز عبور فقط برای ارسال به وردپرس استفاده می‌شود و در برنامه ذخیره نمی‌شود.</Text></View></View>
   <TextInput value={username} onChangeText={setUsername} autoCapitalize="none" placeholder="نام کاربری" placeholderTextColor={t.muted} style={[s.field,{color:t.text,borderColor:t.border,backgroundColor:t.bg}]}/>
   <TextInput value={name} onChangeText={setName} placeholder="نام نمایشی" placeholderTextColor={t.muted} style={[s.field,{color:t.text,borderColor:t.border,backgroundColor:t.bg}]}/>
   <TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="ایمیل" placeholderTextColor={t.muted} style={[s.field,{color:t.text,borderColor:t.border,backgroundColor:t.bg}]}/>
   <TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="رمز عبور موقت (حداقل ۱۲ کاراکتر)" placeholderTextColor={t.muted} style={[s.field,{color:t.text,borderColor:t.border,backgroundColor:t.bg}]}/>
   <Pressable onPress={addManager} disabled={savingStaff} style={[s.button,{backgroundColor:t.teal,opacity:savingStaff?0.65:1}]}>{savingStaff?<ActivityIndicator color="#fff"/>:<Ionicons name="person-add-outline" size={18} color="#fff"/>}<Text style={{color:'#fff',fontFamily:'IRANYekanX-Bold',fontSize:12}}>ایجاد مدیر فروشگاه</Text></Pressable>
   <View style={{flexDirection:'row-reverse',alignItems:'center',justifyContent:'space-between',marginTop:17}}><Text style={[s.label,{color:t.text}]}>کاربران دارای دسترسی مدیریتی</Text><Pressable onPress={loadStaff}><Ionicons name="refresh" color={t.teal} size={18}/></Pressable></View>
   {staffLoading?<ActivityIndicator color={t.teal} style={{marginTop:12}}/>:staff.map(person=><View key={person.id} style={[s.staffRow,{borderBottomColor:t.border,flexWrap:'wrap'}]}><View style={{flex:1,minWidth:0}}><Text style={{color:t.text,textAlign:'right',fontSize:12,fontFamily:'IRANYekanX-Bold',flexShrink:1}}>{person.name}</Text><Text style={{color:t.muted,textAlign:'right',fontSize:10,marginTop:3,flexShrink:1}}>{person.email}</Text></View><Text style={{color:person.roles.includes('administrator')?t.orange:t.teal,fontSize:10,marginStart:10}}>{person.roles.includes('administrator')?'مدیرکل':'مدیر فروشگاه'}</Text>{!person.roles.includes('administrator')&&<View style={{flexDirection:'row-reverse',gap:7,width:'100%',marginTop:8}}><Pressable onPress={()=>beginEdit(person)} style={{padding:8,borderRadius:8,backgroundColor:t.teal+'20'}}><Text style={{color:t.teal,fontSize:10}}>ویرایش</Text></Pressable><Pressable onPress={()=>confirmDelete(person)} style={{padding:8,borderRadius:8,backgroundColor:'#E5393520'}}><Text style={{color:'#E53935',fontSize:10}}>حذف</Text></Pressable></View>}</View>)}
   <Text style={{color:t.muted,textAlign:'right',fontSize:9,lineHeight:17,marginTop:9}}>ایجاد، ویرایش و حذف حساب shop_manager فعال است. حساب مدیرکل از این فهرست قابل ویرایش یا حذف نیست. تعریف نقش کاملاً سفارشی نیازمند افزودن کد سمت وردپرس و ثبت نقش در هستهٔ سایت است؛ REST API استاندارد به‌تنهایی امکان ساخت نقش جدید را ندارد.</Text>
  </View>}
  {!isAdmin&&<View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}><View style={s.row}><Ionicons name="shield-checkmark-outline" size={24} color={t.teal}/><View style={{flex:1}}><Text style={[s.label,{color:t.text}]}>سطح دسترسی محدود</Text><Text style={[s.desc,{color:t.muted}]}>این حساب اجازه مدیریت کاربران و تغییر نقش‌ها را ندارد.</Text></View></View></View>}
  <View style={[s.card,{backgroundColor:t.card,borderColor:t.border}]}>
   <View style={s.row}><Ionicons name="lock-closed-outline" size={24} color={t.teal}/><View style={{flex:1}}><Text style={[s.label,{color:t.text}]}>امنیت حساب</Text><Text style={[s.desc,{color:t.muted}]}>اطلاعات ورود در حافظه امن دستگاه نگهداری می‌شود. رمز برنامه را در پیام یا کد برنامه قرار ندهید.</Text></View></View>
  </View>
  <Modal visible={!!editing} transparent animationType="fade" onRequestClose={()=>setEditing(null)}><View style={{flex:1,backgroundColor:'rgba(0,0,0,0.65)',justifyContent:'center',padding:22}}><View style={{backgroundColor:t.card,borderColor:t.border,borderWidth:1,borderRadius:18,padding:18}}><Text style={{color:t.text,textAlign:'right',fontSize:16,fontFamily:'IRANYekanX-Bold'}}>ویرایش مدیر فروشگاه</Text><TextInput value={editName} onChangeText={setEditName} placeholder="نام نمایشی" placeholderTextColor={t.muted} style={[s.field,{color:t.text,borderColor:t.border,backgroundColor:t.bg}]}/><TextInput value={editEmail} onChangeText={setEditEmail} keyboardType="email-address" autoCapitalize="none" placeholder="ایمیل" placeholderTextColor={t.muted} style={[s.field,{color:t.text,borderColor:t.border,backgroundColor:t.bg}]}/><View style={{flexDirection:'row-reverse',gap:8,marginTop:14}}><Pressable onPress={saveEdit} style={[s.button,{flex:1,backgroundColor:t.teal}]}><Text style={{color:'#fff',fontFamily:'IRANYekanX-Bold'}}>ذخیره تغییرات</Text></Pressable><Pressable onPress={()=>setEditing(null)} style={[s.button,{flex:1,backgroundColor:t.border}]}><Text style={{color:t.text,fontFamily:'IRANYekanX-Bold'}}>انصراف</Text></Pressable></View></View></View></Modal>
  <Pressable onPress={doLogout} style={[s.logout,{backgroundColor:'#FCE8E6'}]}><Text style={{color:'#B3261E',fontFamily:'IRANYekanX-Bold'}}>خروج از حساب وردپرس</Text></Pressable>
 </ScrollView></View>;
}
