import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { fetchProducts, fetchCategories, saveProduct, saveCategory, WcProduct, WcCategory } from '../lib/api';

type Mode = 'products' | 'categories';
const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, paddingBottom: 110 },
  heading: { fontSize: 22, marginBottom: 4, textAlign: 'right', fontFamily: 'IRANYekanX-Bold' },
  sub: { fontSize: 12, marginBottom: 16, textAlign: 'right' },
  switch: { flexDirection: 'row-reverse', padding: 4, borderRadius: 16, marginBottom: 16 },
  switchBtn: { flex: 1, borderRadius: 12, paddingVertical: 11, alignItems: 'center' },
  search: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 11, textAlign: 'right', marginBottom: 12, fontFamily: 'IRANYekanX' },
  action: { borderRadius: 14, paddingVertical: 13, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, marginBottom: 14 },
  row: { borderWidth: 1, borderRadius: 16, padding: 14, marginBottom: 10, flexDirection: 'row-reverse', alignItems: 'center' },
  rowTitle: { fontSize: 14, textAlign: 'right', fontFamily: 'IRANYekanX-Bold' },
  rowMeta: { fontSize: 11, textAlign: 'right', marginTop: 4 },
  fieldLabel: { fontSize: 12, textAlign: 'right', marginBottom: 6, marginTop: 10 },
  field: { borderWidth: 1, borderRadius: 12, padding: 12, textAlign: 'right', fontFamily: 'IRANYekanX', minHeight: 46 },
  formCard: { borderWidth: 1, borderRadius: 18, padding: 16, marginTop: 4 },
  inline: { flexDirection: 'row-reverse', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 12, borderWidth: 1 },
  empty: { alignItems: 'center', padding: 28 },
  note: { fontSize: 11, lineHeight: 19, textAlign: 'right', marginTop: 10 },
});

export default function CatalogScreen() {
  const t = useTheme();
  const [mode, setMode] = useState<Mode>('products');
  const [products, setProducts] = useState<WcProduct[]>([]);
  const [categories, setCategories] = useState<WcCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState<WcProduct | null>(null);
  const [editingCategory, setEditingCategory] = useState<WcCategory | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [sku, setSku] = useState('');
  const [stock, setStock] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'draft' | 'publish'>('draft');
  const [parent, setParent] = useState(0);
  const [categoryId, setCategoryId] = useState(0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, c] = await Promise.all([fetchProducts(1, search), fetchCategories()]);
      setProducts(p.data);
      setCategories(c.data);
    } catch (e: any) {
      Alert.alert('خطا در دریافت اطلاعات', String(e?.message || 'اتصال به ووکامرس برقرار نشد.'));
    } finally { setLoading(false); }
  }, [search]);

  useEffect(() => { load(); }, [load]);

  const resetForm = () => {
    setName(''); setPrice(''); setSalePrice(''); setSku(''); setStock('');
    setDescription(''); setStatus('draft'); setParent(0); setCategoryId(0);
    setEditingProduct(null); setEditingCategory(null); setShowForm(false);
  };

  const startProduct = (p?: WcProduct) => {
    setEditingProduct(p || null);
    setName(p?.name || ''); setPrice(p?.regular_price || p?.price || '');
    setSalePrice(p?.sale_price || ''); setSku(p?.sku || '');
    setStock(p?.stock_quantity == null ? '' : String(p.stock_quantity));
    setDescription(''); setStatus(p?.status === 'publish' ? 'publish' : 'draft');
    setCategoryId(p?.categories?.[0]?.id || 0); setShowForm(true);
  };

  const startCategory = (c?: WcCategory) => {
    setEditingCategory(c || null); setName(c?.name || '');
    setDescription(c?.description || ''); setParent(c?.parent || 0); setShowForm(true);
  };

  const submit = async () => {
    if (!name.trim()) { Alert.alert('اطلاعات ناقص', 'نام را وارد کنید.'); return; }
    if (mode === 'products' && status === 'publish' && (!price.trim() || !stock.trim())) { Alert.alert('انتشار مجاز نیست', 'برای انتشار محصول، قیمت و تعداد موجودی را وارد کنید. در غیر این صورت محصول را به‌صورت پیش‌نویس ذخیره کنید.'); return; }
    setSaving(true);
    try {
      if (mode === 'products') {
        if (price && !/^\\d+(\\.\\d{1,2})?$/.test(price)) throw new Error('قیمت باید عددی باشد.');
        await saveProduct({
          id: editingProduct?.id, name: name.trim(), type: editingProduct?.type === 'variable' ? 'variable' : 'simple',
          status, regular_price: price, sale_price: salePrice, sku, description,
          manage_stock: stock.trim() !== '', stock_quantity: stock.trim() ? Number(stock) : null,
          categories: categoryId ? [{ id: categoryId }] : [],
        });
      } else {
        await saveCategory({ id: editingCategory?.id, name: name.trim(), description, parent });
      }
      resetForm();
      await load();
      Alert.alert('انجام شد', mode === 'products' ? 'محصول در ووکامرس ذخیره شد.' : 'دسته‌بندی در ووکامرس ذخیره شد.');
    } catch (e: any) {
      Alert.alert('ذخیره انجام نشد', String(e?.message || 'خطای نامشخص'));
    } finally { setSaving(false); }
  };

  const childrenOf = (id: number) => categories.filter(c => c.parent === id);
  const renderCategory = (c: WcCategory, depth = 0): React.ReactNode => (
    <Pressable key={c.id} onPress={() => startCategory(c)} style={[styles.row, { backgroundColor: t.card, borderColor: t.border, marginRight: depth * 14 }]}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowTitle, { color: t.text }]}>{c.name}</Text>
        <Text style={[styles.rowMeta, { color: t.muted }]}>{c.count} محصول · {c.parent ? 'زیر‌دسته' : 'دسته اصلی'}</Text>
      </View>
      <Ionicons name="chevron-back" size={18} color={t.muted} />
    </Pressable>
  );

  return (
    <View style={[styles.screen, { backgroundColor: t.bg }]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={[styles.heading, { color: t.text }]}>مدیریت کاتالوگ</Text>
        <Text style={[styles.sub, { color: t.muted }]}>محصولات، دسته‌بندی‌ها و موجودی فروشگاه شاهانه</Text>
        <View style={[styles.switch, { backgroundColor: t.border }]}>
          {(['products', 'categories'] as Mode[]).map(m => (
            <Pressable key={m} onPress={() => { setMode(m); resetForm(); }} style={[styles.switchBtn, mode === m && { backgroundColor: t.card, elevation: 2 }]}>
              <Text style={{ color: mode === m ? t.teal : t.muted, fontFamily: 'IRANYekanX-Bold' }}>{m === 'products' ? 'محصولات' : 'دسته‌بندی‌ها'}</Text>
            </Pressable>
          ))}
        </View>

        {showForm ? (
          <View style={[styles.formCard, { backgroundColor: t.card, borderColor: t.border }]}>
            <Text style={[styles.rowTitle, { color: t.text, fontSize: 17 }]}>{mode === 'products' ? (editingProduct ? 'ویرایش محصول' : 'ثبت محصول جدید') : (editingCategory ? 'ویرایش دسته‌بندی' : 'دسته‌بندی جدید')}</Text>
            <Text style={[styles.fieldLabel, { color: t.muted }]}>نام</Text>
            <TextInput value={name} onChangeText={setName} placeholder="نام را وارد کنید" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border }]} />
            {mode === 'products' ? <>
              <Text style={[styles.fieldLabel, { color: t.muted }]}>قیمت اصلی (تومان)</Text>
              <TextInput value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="مثلاً ۵۵۵۰۰۰" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border }]} />
              <Text style={[styles.fieldLabel, { color: t.muted }]}>قیمت تخفیف (اختیاری)</Text>
              <TextInput value={salePrice} onChangeText={setSalePrice} keyboardType="decimal-pad" placeholder="قیمت با تخفیف" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border }]} />
              <Text style={[styles.fieldLabel, { color: t.muted }]}>شناسه محصول (SKU)</Text>
              <TextInput value={sku} onChangeText={setSku} placeholder="SKU" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border }]} />
              <Text style={[styles.fieldLabel, { color: t.muted }]}>موجودی</Text>
              <TextInput value={stock} onChangeText={setStock} keyboardType="number-pad" placeholder="خالی = مدیریت موجودی خاموش" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border }]} />
              <Text style={[styles.fieldLabel, { color: t.muted }]}>دسته‌بندی</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row-reverse', gap: 7 }}>
                <Pressable onPress={() => setCategoryId(0)} style={[styles.chip, { borderColor: t.border, backgroundColor: !categoryId ? t.teal : t.bg }]}><Text style={{ color: !categoryId ? '#fff' : t.text }}>بدون دسته</Text></Pressable>
                {categories.map(c => <Pressable key={c.id} onPress={() => setCategoryId(c.id)} style={[styles.chip, { borderColor: t.border, backgroundColor: categoryId === c.id ? t.teal : t.bg }]}><Text style={{ color: categoryId === c.id ? '#fff' : t.text }}>{c.name}</Text></Pressable>)}
              </ScrollView>
              <Text style={[styles.fieldLabel, { color: t.muted }]}>وضعیت انتشار</Text>
              <View style={styles.inline}>
                {(['draft', 'publish'] as const).map(v => <Pressable key={v} onPress={() => setStatus(v)} style={[styles.chip, { borderColor: t.border, backgroundColor: status === v ? t.teal : t.bg }]}><Text style={{ color: status === v ? '#fff' : t.text }}>{v === 'draft' ? 'پیش‌نویس' : 'انتشار'}</Text></Pressable>)}
              </View>
              <Text style={[styles.note, { color: t.muted }]}>برای جلوگیری از انتشار ناقص، وضعیت پیش‌نویس به‌صورت پیش‌فرض انتخاب شده است. ویرایش کامل ویژگی‌ها و تنوع‌های سایز/رنگ در مرحله بعدی تکمیل می‌شود.</Text>
            </> : <>
              <Text style={[styles.fieldLabel, { color: t.muted }]}>دسته مادر</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row-reverse', gap: 7 }}>
                <Pressable onPress={() => setParent(0)} style={[styles.chip, { borderColor: t.border, backgroundColor: !parent ? t.teal : t.bg }]}><Text style={{ color: !parent ? '#fff' : t.text }}>بدون مادر</Text></Pressable>
                {categories.filter(c => c.id !== editingCategory?.id).map(c => <Pressable key={c.id} onPress={() => setParent(c.id)} style={[styles.chip, { borderColor: t.border, backgroundColor: parent === c.id ? t.teal : t.bg }]}><Text style={{ color: parent === c.id ? '#fff' : t.text }}>{c.name}</Text></Pressable>)}
              </ScrollView>
              <Text style={[styles.note, { color: t.muted }]}>دسته‌های خالی نیز نمایش داده می‌شوند و با این ابزار حذف خودکار نمی‌شوند.</Text>
            </>}
            <Text style={[styles.fieldLabel, { color: t.muted }]}>توضیحات</Text>
            <TextInput value={description} onChangeText={setDescription} multiline placeholder="توضیحات (اختیاری)" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border, minHeight: 90, textAlignVertical: 'top' }]} />
            <Pressable disabled={saving} onPress={submit} style={[styles.action, { backgroundColor: t.orange, marginTop: 16, opacity: saving ? .6 : 1 }]}>
              {saving ? <ActivityIndicator color="#fff" /> : <Ionicons name="save-outline" color="#fff" size={19} />}
              <Text style={{ color: '#fff', fontFamily: 'IRANYekanX-Bold' }}>ذخیره در ووکامرس</Text>
            </Pressable>
            <Pressable onPress={resetForm} style={{ alignItems: 'center', padding: 10 }}><Text style={{ color: t.muted }}>انصراف</Text></Pressable>
          </View>
        ) : <>
          {mode === 'products' && <TextInput value={search} onChangeText={setSearch} placeholder="جست‌وجوی نام محصول…" placeholderTextColor={t.muted} style={[styles.search, { backgroundColor: t.card, borderColor: t.border, color: t.text }]} />}
          <Pressable onPress={() => mode === 'products' ? startProduct() : startCategory()} style={[styles.action, { backgroundColor: t.teal }]}>
            <Ionicons name="add-circle-outline" size={20} color="#fff" />
            <Text style={{ color: '#fff', fontFamily: 'IRANYekanX-Bold' }}>{mode === 'products' ? 'افزودن محصول' : 'افزودن دسته‌بندی'}</Text>
          </Pressable>
          {loading ? <ActivityIndicator color={t.teal} style={{ marginTop: 30 }} /> : mode === 'products' ? (
            products.length ? products.map(p => <Pressable key={p.id} onPress={() => startProduct(p)} style={[styles.row, { backgroundColor: t.card, borderColor: t.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: t.text }]}>{p.name}</Text>
                <Text style={[styles.rowMeta, { color: t.muted }]}>{p.price ? `${p.price} تومان` : 'بدون قیمت'} · {p.status === 'publish' ? 'منتشرشده' : 'پیش‌نویس'} · {p.stock_status === 'instock' ? 'موجود' : 'ناموجود'}</Text>
              </View>
              <Ionicons name="create-outline" size={20} color={t.teal} />
            </Pressable>) : <View style={styles.empty}><Text style={{ color: t.muted }}>محصولی پیدا نشد.</Text></View>
          ) : categories.length ? categories.filter(c => !c.parent).map(c => <View key={c.id}>{renderCategory(c)}{childrenOf(c.id).map(ch => renderCategory(ch, 1))}</View>) : <View style={styles.empty}><Text style={{ color: t.muted }}>دسته‌بندی‌ای وجود ندارد.</Text></View>}
        </>}
      </ScrollView>
    </View>
  );
}
