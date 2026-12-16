import ScreenHeader from '../components/ScreenHeader';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '../theme';
import { fetchProducts, fetchCategories, saveProduct, saveCategory, saveProductVariations, fetchProductVariations, uploadProductImage, WcProduct, WcCategory } from '../lib/api';

type Mode = 'products' | 'categories';
const plainProductText = (value = '') => value.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>').replace(/&#8217;|&#39;/gi, '’').replace(/&quot;/gi, '"').replace(/\\s+/g, ' ').trim();
const normalizeDigits = (value: string) => value.replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/٬/g, '').replace(/٫/g, '.');

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 18, paddingTop: 17, paddingBottom: 120 },
  heading: { fontSize: 23, lineHeight: 36, marginBottom: 4, textAlign: 'right', fontFamily: 'IRANYekanX-Bold', flexShrink: 1 },
  sub: { fontSize: 12, marginBottom: 16, textAlign: 'right' },
  switch: { flexDirection: 'row-reverse', padding: 4, borderRadius: 16, marginBottom: 16 },
  switchBtn: { flex: 1, borderRadius: 12, paddingVertical: 11, alignItems: 'center' },
  search: { borderWidth: 1, borderRadius: 17, paddingHorizontal: 15, paddingVertical: 12, minHeight: 48, textAlign: 'right', textAlignVertical: 'center', includeFontPadding: false, marginBottom: 13, fontFamily: 'IRANYekanX' },
  action: { borderRadius: 14, paddingVertical: 13, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, marginBottom: 14 },
  row: { borderWidth: 1, borderRadius: 22, padding: 16, marginBottom: 12, flexDirection: 'row-reverse', alignItems: 'center', elevation: 2, shadowColor: '#27413E', shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  rowTitle: { fontSize: 14, lineHeight: 26, textAlign: 'right', fontFamily: 'IRANYekanX-Bold', flexShrink: 1, flexWrap: 'wrap', includeFontPadding: false },
  rowMeta: { fontSize: 11, lineHeight: 22, textAlign: 'right', marginTop: 5, flexShrink: 1, flexWrap: 'wrap', includeFontPadding: false },
  fieldLabel: { fontSize: 12, lineHeight: 21, textAlign: 'right', marginBottom: 6, marginTop: 10, flexShrink: 1 },
  field: { borderWidth: 1, borderRadius: 12, padding: 12, textAlign: 'right', textAlignVertical: 'center', includeFontPadding: false, fontFamily: 'IRANYekanX', minHeight: 48 },
  formCard: { borderWidth: 1, borderRadius: 24, padding: 18, marginTop: 4, elevation: 2, shadowColor: '#27413E', shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  inline: { flexDirection: 'row-reverse', gap: 8 },
  chip: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 12, borderWidth: 1 },
  empty: { alignItems: 'center', padding: 28 },
  note: { fontSize: 11, lineHeight: 19, textAlign: 'right', marginTop: 10 },
});

export default function CatalogScreen() {
  const t = useTheme();
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const [mode, setMode] = useState<Mode>('products');
  const [products, setProducts] = useState<WcProduct[]>([]);
  const [categories, setCategories] = useState<WcCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [productPage, setProductPage] = useState(1);
  const [productTotalPages, setProductTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState<'all' | 'publish' | 'draft'>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'instock' | 'outofstock'>('all');
  const [editingProduct, setEditingProduct] = useState<WcProduct | null>(null);
  const [editingCategory, setEditingCategory] = useState<WcCategory | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [salePrice, setSalePrice] = useState('');
  const [sku, setSku] = useState('');
  const [stock, setStock] = useState('');
  const [description, setDescription] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [extraAttributes, setExtraAttributes] = useState('');
  const [weight, setWeight] = useState('');
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const [status, setStatus] = useState<'draft' | 'publish'>('draft');
  const [parent, setParent] = useState(0);
  const [categoryIds, setCategoryIds] = useState<number[]>([]);
  const [productType, setProductType] = useState<'simple' | 'variable'>('simple');
  const [sizeOptions, setSizeOptions] = useState('');
  const [colorOptions, setColorOptions] = useState('');
  const [variationPrice, setVariationPrice] = useState('');
  const [variationStock, setVariationStock] = useState('');
  const [pickedImages, setPickedImages] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const [variationValues, setVariationValues] = useState<Record<string, { price: string; sale: string; stock: string; sku: string }>>({});
  const variationCombos = useMemo(() => {
    const dims = [
      ...(sizeOptions.trim() ? [{ name: 'سایز', options: [...new Set(sizeOptions.split(',').map(x => x.trim()).filter(Boolean))] }] : []),
      ...(colorOptions.trim() ? [{ name: 'رنگ', options: [...new Set(colorOptions.split(',').map(x => x.trim()).filter(Boolean))] }] : []),
    ];
    return dims.reduce((acc, dim) => acc.flatMap(row => dim.options.map(option => [...row, { name: dim.name, option }])), [[]] as { name: string; option: string }[][]);
  }, [sizeOptions, colorOptions]);
  const variableRowsValid = variationCombos.length > 0 && variationCombos.length <= 100 && variationCombos.every(attrs => {
    const key = attrs.map(a => `${a.name}=${a.option}`).sort().join('|');
    const value = variationValues[key];
    const rowPrice = normalizeDigits(value?.price || variationPrice);
    const rowStock = normalizeDigits(value?.stock || variationStock);
    const rowSale = normalizeDigits(value?.sale || '');
    return /^\d+(\.\d{1,2})?$/.test(rowPrice) && /^\d+$/.test(rowStock) && (!rowSale || (/^\d+(\.\d{1,2})?$/.test(rowSale) && Number(rowSale) < Number(rowPrice)));
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, c] = await Promise.all([fetchProducts(productPage, search, { status: statusFilter, stockStatus: stockFilter }), fetchCategories()]);
      setProducts(p.data);
      setProductTotalPages(Math.max(1, p.totalPages));
      setCategories(c.data);
    } catch (e: any) {
      Alert.alert('خطا در دریافت اطلاعات', String(e?.message || 'اتصال به ووکامرس برقرار نشد.'));
    } finally { setLoading(false); }
  }, [search, productPage, statusFilter, stockFilter]);

  useEffect(() => { load(); }, [load]);

  const resetForm = () => {
    setName(''); setPrice(''); setCostPrice(''); setSalePrice(''); setSku(''); setStock('');
    setDescription(''); setShortDescription(''); setExtraAttributes(''); setWeight(''); setLength(''); setWidth(''); setHeight(''); setStatus('draft'); setParent(0); setCategoryIds([]);
    setProductType('simple'); setSizeOptions(''); setColorOptions(''); setVariationPrice(''); setVariationStock(''); setPickedImages([]); setVariationValues({});
    setEditingProduct(null); setEditingCategory(null); setShowForm(false);
  };

  const startProduct = (p?: WcProduct) => {
    setEditingProduct(p || null);
    setProductType(p?.type === 'variable' ? 'variable' : 'simple');
    setSizeOptions(p?.attributes?.find(a => a.name.toLowerCase().includes('size') || a.name.includes('سایز'))?.options.join(', ') || '');
    setColorOptions(p?.attributes?.find(a => a.name.toLowerCase().includes('color') || a.name.includes('رنگ'))?.options.join(', ') || '');
    setVariationPrice(p?.price || ''); setVariationStock(p?.stock_quantity == null ? '' : String(p.stock_quantity));
    setPickedImages([]);
    setVariationValues({});
    if (p?.type === 'variable' && p.id) {
      fetchProductVariations(p.id).then(r => {
        const next: Record<string, { price: string; sale: string; stock: string; sku: string }> = {};
        r.data.forEach(v => {
          const key = v.attributes.map(a => `${a.name}=${a.option}`).sort().join('|');
          next[key] = { price: v.regular_price || v.price || '', sale: v.sale_price || '', stock: v.stock_quantity == null ? '' : String(v.stock_quantity), sku: v.sku || '' };
        });
        setVariationValues(next);
      }).catch(() => {});
    }
    setName(p?.name || ''); setPrice(p?.regular_price || p?.price || ''); setCostPrice(String((p as any)?.meta_data?.find((m:any)=>m.key==='_shahanee_cost_price')?.value||''));
    setSalePrice(p?.sale_price || ''); setSku(p?.sku || '');
    setStock(p?.stock_quantity == null ? '' : String(p.stock_quantity));
    setDescription(p?.description || ''); setShortDescription(p?.short_description || ''); setExtraAttributes(p?.attributes?.filter(a => !a.variation).map(a => `${a.name}: ${a.options.join('، ')}`).join('\n') || ''); setWeight(p?.weight || ''); setLength(p?.dimensions?.length || ''); setWidth(p?.dimensions?.width || ''); setHeight(p?.dimensions?.height || ''); setStatus(p?.status === 'publish' ? 'publish' : 'draft');
    setCategoryIds(p?.categories?.map(x => x.id) || []); setShowForm(true);
  };

  const startCategory = (c?: WcCategory) => {
    setEditingCategory(c || null); setName(c?.name || '');
    setDescription(c?.description || ''); setParent(c?.parent || 0); setShowForm(true);
  };

  useEffect(() => {
    if (route.params?.openAddProduct) {
      setMode('products');
      startProduct();
      navigation.setParams({ openAddProduct: false });
    }
  }, [route.params?.openAddProduct]);

  const chooseImages = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) { Alert.alert('دسترسی لازم است', 'برای انتخاب تصاویر محصول، اجازه دسترسی به گالری را فعال کنید.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, quality: 0.85, selectionLimit: 8 });
    if (!result.canceled) setPickedImages(result.assets.slice(0, 8));
  };

  const submit = async () => {
    if (!name.trim()) { Alert.alert('اطلاعات ناقص', 'نام را وارد کنید.'); return; }
    if (mode === 'products' && status === 'publish' && !(pickedImages.length || editingProduct?.images?.length)) { Alert.alert('انتشار مجاز نیست', 'برای انتشار محصول، حداقل یک تصویر ثبت کنید. محصول بدون تصویر در پیش‌نویس باقی می‌ماند.'); return; }
    if (mode === 'products' && status === 'publish' && (productType === 'simple' ? (!price.trim() || !stock.trim()) : !variableRowsValid)) { Alert.alert('انتشار مجاز نیست', 'برای انتشار، قیمت و موجودی تمام تنوع‌ها را کامل و معتبر وارد کنید.'); return; }
    setSaving(true);
    try {
      if (mode === 'products') {
        if (productType === 'simple' && price && !/^\d+(\.\d{1,2})?$/.test(normalizeDigits(price))) throw new Error('قیمت باید عددی باشد.');
        if (productType === 'simple' && salePrice && price && Number(normalizeDigits(salePrice)) >= Number(normalizeDigits(price))) throw new Error('قیمت تخفیف باید کمتر از قیمت اصلی باشد.');
        if (productType === 'simple' && stock.trim() && (!/^\d+$/.test(normalizeDigits(stock)))) throw new Error('موجودی باید عدد صحیح و غیرمنفی باشد.');
        if (productType === 'variable' && !variableRowsValid) throw new Error('قیمت و موجودی تمام تنوع‌ها باید معتبر باشد؛ حداکثر ۱۰۰ ترکیب مجاز است.');
        const uploadedImages = await Promise.all(pickedImages.map(async (asset, index) =>
          uploadProductImage(asset.uri, asset.fileName || `shahanee-${Date.now()}-${index}.jpg`, asset.mimeType || 'image/jpeg')
        ));
        const existingImages = pickedImages.length
          ? (editingProduct?.images || []).filter(image => image.id).map(image => ({ id: image.id }))
          : [];
        const images = [...existingImages, ...uploadedImages];
        const variableAttributes = productType === 'variable' ? [
          ...(sizeOptions.trim() ? [{ name: 'سایز', options: sizeOptions.split(',').map(x => x.trim()).filter(Boolean), variation: true, visible: true }] : []),
          ...(colorOptions.trim() ? [{ name: 'رنگ', options: colorOptions.split(',').map(x => x.trim()).filter(Boolean), variation: true, visible: true }] : []),
        ] : [];
        const customAttributes = extraAttributes.split('\n').map(line => { const parts = line.split(':'); return { name: (parts.shift() || '').trim(), options: parts.join(':').split(/[،,]/).map(x => x.trim()).filter(Boolean), variation: false, visible: true }; }).filter(a => a.name && a.options.length); 
        const attributes = [...variableAttributes, ...customAttributes];
        const saved = await saveProduct({
          id: editingProduct?.id, name: name.trim(), type: productType,
          status, regular_price: productType === 'simple' ? normalizeDigits(price) : '', sale_price: productType === 'simple' ? normalizeDigits(salePrice) : '', sku: productType === 'simple' ? sku : '', description, short_description: shortDescription,
          meta_data: [{ key: '_shahanee_cost_price', value: normalizeDigits(costPrice) }],
          weight: normalizeDigits(weight), dimensions: { length: normalizeDigits(length), width: normalizeDigits(width), height: normalizeDigits(height) },
          manage_stock: productType === 'simple' && stock.trim() !== '', stock_quantity: productType === 'simple' && stock.trim() ? Number(normalizeDigits(stock)) : null,
          categories: categoryIds.map(id => ({ id })),
          attributes,
          ...(images.length ? { images: images.map(x => ({ id: x.id })) } : {}),
        });
        if (productType === 'variable') {
          const rows = variationCombos.map(attrs => {
            const key = attrs.map(a => `${a.name}=${a.option}`).sort().join('|');
            const value = variationValues[key] || { price: '', sale: '', stock: '', sku: '' };
            const suffix = attrs.map(a => a.option.replace(/[^\p{L}\p{N}]+/gu, '-')).join('-').slice(0, 30);
            return { attributes: attrs, regularPrice: normalizeDigits(value.price || variationPrice), salePrice: normalizeDigits(value.sale || ''), stockQuantity: Number(normalizeDigits(value.stock || variationStock)), sku: value.sku || (sku ? `${sku}-${suffix}`.slice(0, 100) : '') };
          });
          await saveProductVariations(saved.id, rows);
        }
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
  const renderCategoryTree = (c: WcCategory, depth = 0): React.ReactNode => <View key={c.id}>{renderCategory(c, depth)}{childrenOf(c.id).map(child => renderCategoryTree(child, depth + 1))}</View>;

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
        <ScreenHeader title="مدیریت کاتالوگ" subtitle="محصولات، دسته‌بندی‌ها و موجودی فروشگاه شاهانه" icon="cube-outline" />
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
              <Text style={[styles.fieldLabel, { color: t.muted }]}>نوع محصول</Text>
              <View style={styles.inline}>
                {(['simple', 'variable'] as const).map(v => <Pressable key={v} onPress={() => setProductType(v)} style={[styles.chip, { borderColor: t.border, backgroundColor: productType === v ? t.teal : t.bg }]}><Text style={{ color: productType === v ? '#fff' : t.text }}>{v === 'simple' ? 'ساده' : 'متغیر (سایز و رنگ)'}</Text></Pressable>)}
              </View>
              {productType === 'variable' ? <>
                <Text style={[styles.fieldLabel, { color: t.muted }]}>سایزها (با کاما جدا کنید)</Text>
                <TextInput value={sizeOptions} onChangeText={setSizeOptions} placeholder="مثلاً ۲، ۳، ۴، ۵" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border }]} />
                <Text style={[styles.fieldLabel, { color: t.muted }]}>رنگ‌ها (با کاما جدا کنید)</Text>
                <TextInput value={colorOptions} onChangeText={setColorOptions} placeholder="مثلاً سفید، صورتی، آبی" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border }]} />
                <Text style={[styles.fieldLabel, { color: t.muted }]}>مقادیر پیش‌فرض (قابل تغییر برای هر تنوع)</Text>
                <View style={styles.inline}>
                  <TextInput value={variationPrice} onChangeText={setVariationPrice} keyboardType="decimal-pad" placeholder="قیمت پیش‌فرض" placeholderTextColor={t.muted} style={[styles.field, { flex: 1, color: t.text, borderColor: t.border }]} />
                  <TextInput value={variationStock} onChangeText={setVariationStock} keyboardType="number-pad" placeholder="موجودی پیش‌فرض" placeholderTextColor={t.muted} style={[styles.field, { flex: 1, color: t.text, borderColor: t.border }]} />
                </View>
                <Text style={[styles.fieldLabel, { color: t.muted }]}>جزئیات هر تنوع ({variationCombos.length} ترکیب)</Text>
                {variationCombos.map(attrs => {
                  const key = attrs.map(a => `${a.name}=${a.option}`).sort().join('|');
                  const value = variationValues[key] || { price: '', sale: '', stock: '', sku: '' };
                  return <View key={key} style={[styles.formCard, { borderColor: t.border, backgroundColor: t.bg, padding: 11 }]}>
                    <Text style={[styles.rowTitle, { color: t.text }]}>{attrs.map(a => `${a.name}: ${a.option}`).join(' · ')}</Text>
                    <View style={styles.inline}>
                      <TextInput value={value.price} onChangeText={v => setVariationValues(prev => ({ ...prev, [key]: { ...prev[key], price: v } }))} keyboardType="decimal-pad" placeholder={variationPrice || 'قیمت اصلی'} placeholderTextColor={t.muted} style={[styles.field, { flex: 1, color: t.text, borderColor: t.border }]} />
                      <TextInput value={value.sale} onChangeText={v => setVariationValues(prev => ({ ...prev, [key]: { ...prev[key], sale: v } }))} keyboardType="decimal-pad" placeholder="قیمت تخفیف" placeholderTextColor={t.muted} style={[styles.field, { flex: 1, color: t.text, borderColor: t.border }]} />
                    </View>
                    <TextInput value={value.stock} onChangeText={v => setVariationValues(prev => ({ ...prev, [key]: { ...prev[key], stock: v } }))} keyboardType="number-pad" placeholder={variationStock || 'موجودی'} placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border, marginTop: 8 }]} />
                    <TextInput value={value.sku} onChangeText={v => setVariationValues(prev => ({ ...prev, [key]: { ...prev[key], sku: v } }))} placeholder="SKU اختصاصی (اختیاری)" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border, marginTop: 8 }]} />
                  </View>;
                })}
                <Text style={[styles.note, { color: t.muted }]}>برای هر ترکیب سایز و رنگ، قیمت، موجودی و شناسه مستقل ثبت می‌شود. مقادیر پیش‌فرض فقط برای خانه‌های خالی استفاده می‌شوند.</Text>
              </> : <>
              <Text style={[styles.fieldLabel, { color: t.muted }]}>بهای تمام‌شده هر واحد (تومان)</Text>
              <TextInput value={costPrice} onChangeText={setCostPrice} keyboardType="decimal-pad" placeholder="هزینه خرید هر واحد" placeholderTextColor={t.muted} style={[styles.field,{color:t.text,borderColor:t.border}]}/>
              <Text style={[styles.note,{color:t.muted}]}>برای گزارش سود، هزینه خرید هر محصول را وارد کنید. هزینه تنوع‌های متغیر باید جداگانه تکمیل شود.</Text>
              <Text style={[styles.fieldLabel, { color: t.muted }]}>قیمت اصلی (تومان)</Text>
              <TextInput value={price} onChangeText={setPrice} keyboardType="decimal-pad" placeholder="مثلاً ۵۵۵۰۰۰" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border }]} />
              <Text style={[styles.fieldLabel, { color: t.muted }]}>قیمت تخفیف (اختیاری)</Text>
              <TextInput value={salePrice} onChangeText={setSalePrice} keyboardType="decimal-pad" placeholder="قیمت با تخفیف" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border }]} />
              <Text style={[styles.fieldLabel, { color: t.muted }]}>موجودی</Text>
              <TextInput value={stock} onChangeText={setStock} keyboardType="number-pad" placeholder="خالی = مدیریت موجودی خاموش" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border }]} />
              </>}
              <Text style={[styles.fieldLabel, { color: t.muted }]}>شناسه محصول / پیشوند SKU</Text>
              <TextInput value={sku} onChangeText={setSku} placeholder="شناسه یکتا" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border }]} />
              <Text style={[styles.fieldLabel, { color: t.muted }]}>دسته‌بندی</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row-reverse', gap: 7 }}>
                <Pressable onPress={() => setCategoryIds([])} style={[styles.chip, { borderColor: t.border, backgroundColor: !categoryIds.length ? t.teal : t.bg }]}><Text style={{ color: !categoryIds.length ? '#fff' : t.text }}>بدون دسته</Text></Pressable>
                {categories.map(c => { const selected = categoryIds.includes(c.id); return <Pressable key={c.id} onPress={() => setCategoryIds(prev => selected ? prev.filter(id => id !== c.id) : [...prev, c.id])} style={[styles.chip, { borderColor: t.border, backgroundColor: selected ? t.teal : t.bg }]}><Text style={{ color: selected ? '#fff' : t.text }}>{c.name}</Text></Pressable>; })}
              </ScrollView>
              <Text style={[styles.fieldLabel, { color: t.muted }]}>ویژگی‌های تکمیلی محصول</Text>
              <TextInput value={extraAttributes} onChangeText={setExtraAttributes} multiline placeholder={'هر ویژگی در یک خط؛ مثال:\nجنس: نخ پنبه‌ای\nمناسب سن: ۲ تا ۶ سال'} placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border, minHeight: 75, textAlignVertical: 'top' }]} />
              <Text style={[styles.note, { color: t.muted }]}>این ویژگی‌ها در مشخصات محصول نمایش داده می‌شوند و تنوع سایز و رنگ را تغییر نمی‌دهند.</Text>
              <Text style={[styles.fieldLabel, { color: t.muted }]}>توضیحات کوتاه برای صفحه محصول</Text>
              <TextInput value={shortDescription} onChangeText={setShortDescription} multiline placeholder="خلاصه معرفی محصول برای مشتری" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border, minHeight: 65, textAlignVertical: 'top' }]} />
              <Text style={[styles.fieldLabel, { color: t.muted }]}>وزن و ابعاد بسته‌بندی (اختیاری)</Text>
              <TextInput value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder="وزن (کیلوگرم)" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border }]} />
              <View style={styles.inline}>
                <TextInput value={length} onChangeText={setLength} keyboardType="decimal-pad" placeholder="طول (cm)" placeholderTextColor={t.muted} style={[styles.field, { flex: 1, color: t.text, borderColor: t.border }]} />
                <TextInput value={width} onChangeText={setWidth} keyboardType="decimal-pad" placeholder="عرض (cm)" placeholderTextColor={t.muted} style={[styles.field, { flex: 1, color: t.text, borderColor: t.border }]} />
                <TextInput value={height} onChangeText={setHeight} keyboardType="decimal-pad" placeholder="ارتفاع (cm)" placeholderTextColor={t.muted} style={[styles.field, { flex: 1, color: t.text, borderColor: t.border }]} />
              </View>
              <Text style={[styles.fieldLabel, { color: t.muted }]}>تصاویر محصول</Text>
              <Pressable onPress={chooseImages} style={[styles.action, { backgroundColor: t.bg, borderWidth: 1, borderColor: t.border, marginBottom: 4 }]}>
                <Ionicons name="images-outline" size={19} color={t.teal} />
                <Text style={{ color: t.teal, fontFamily: 'IRANYekanX-Bold' }}>انتخاب تصویر از گالری</Text>
              </Pressable>
              <Text style={[styles.note, { color: t.muted }]}>{pickedImages.length ? `${pickedImages.length} تصویر جدید انتخاب شده؛ پس از ذخیره در رسانه وردپرس بارگذاری می‌شود.` : `تصاویر فعلی: ${editingProduct?.images?.length || 0} · در صورت انتخاب تصویر جدید، به گالری اضافه می‌شود؛ تصاویر قبلی حفظ می‌شوند.`}</Text>
              {pickedImages.length > 0 && <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row-reverse', gap: 8, marginTop: 8 }}>{pickedImages.map((img, i) => <Image key={img.assetId || img.uri || String(i)} source={{ uri: img.uri }} style={{ width: 68, height: 68, borderRadius: 12 }} />)}</ScrollView>}
              <Text style={[styles.fieldLabel, { color: t.muted }]}>وضعیت انتشار</Text>
              <View style={styles.inline}>
                {(['draft', 'publish'] as const).map(v => <Pressable key={v} onPress={() => setStatus(v)} style={[styles.chip, { borderColor: t.border, backgroundColor: status === v ? t.teal : t.bg }]}><Text style={{ color: status === v ? '#fff' : t.text }}>{v === 'draft' ? 'پیش‌نویس' : 'انتشار'}</Text></Pressable>)}
              </View>
              <Text style={[styles.note, { color: t.muted }]}>پیش‌نویس حالت پیش‌فرض است؛ انتشار محصول فقط پس از تکمیل قیمت و موجودی مجاز می‌شود.</Text>
            </> : <>
              <Text style={[styles.fieldLabel, { color: t.muted }]}>دسته مادر</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row-reverse', gap: 7 }}>
                <Pressable onPress={() => setParent(0)} style={[styles.chip, { borderColor: t.border, backgroundColor: !parent ? t.teal : t.bg }]}><Text style={{ color: !parent ? '#fff' : t.text }}>بدون مادر</Text></Pressable>
                {categories.filter(c => c.id !== editingCategory?.id).map(c => <Pressable key={c.id} onPress={() => setParent(c.id)} style={[styles.chip, { borderColor: t.border, backgroundColor: parent === c.id ? t.teal : t.bg }]}><Text style={{ color: parent === c.id ? '#fff' : t.text }}>{c.name}</Text></Pressable>)}
              </ScrollView>
              <Text style={[styles.note, { color: t.muted }]}>دسته‌های خالی نیز نمایش داده می‌شوند و با این ابزار حذف خودکار نمی‌شوند.</Text>
            </>}
            <Text style={[styles.fieldLabel, { color: t.muted }]}>توضیحات کامل محصول</Text>
            <TextInput value={description} onChangeText={setDescription} multiline placeholder="توضیحات (اختیاری)" placeholderTextColor={t.muted} style={[styles.field, { color: t.text, borderColor: t.border, minHeight: 90, textAlignVertical: 'top' }]} />
            <Pressable disabled={saving} onPress={submit} style={[styles.action, { backgroundColor: t.orange, marginTop: 16, opacity: saving ? .6 : 1 }]}>
              {saving ? <ActivityIndicator color="#fff" /> : <Ionicons name="save-outline" color="#fff" size={19} />}
              <Text style={{ color: '#fff', fontFamily: 'IRANYekanX-Bold' }}>ذخیره در ووکامرس</Text>
            </Pressable>
            <Pressable onPress={resetForm} style={{ alignItems: 'center', padding: 10 }}><Text style={{ color: t.muted }}>انصراف</Text></Pressable>
          </View>
        ) : <>
          {mode === 'products' && <TextInput value={search} onChangeText={value => { setSearch(value); setProductPage(1); }} placeholder="جست‌وجوی نام محصول…" placeholderTextColor={t.muted} style={[styles.search, { backgroundColor: t.card, borderColor: t.border, color: t.text }]} />}
          {mode === 'products' && <>
            <Text style={{ color: t.muted, fontSize: 11, textAlign: 'right', marginBottom: 7, fontFamily: 'IRANYekanX-Bold' }}>وضعیت انتشار</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row-reverse', gap: 7, marginBottom: 10 }}>
              {([{ value: 'all', label: 'همه' }, { value: 'publish', label: 'منتشرشده' }, { value: 'draft', label: 'پیش‌نویس' }] as const).map(item => <Pressable key={item.value} onPress={() => { setStatusFilter(item.value); setProductPage(1); }} style={[styles.chip, { borderColor: statusFilter === item.value ? t.teal : t.border, backgroundColor: statusFilter === item.value ? t.teal : t.card }]}><Text style={{ color: statusFilter === item.value ? '#fff' : t.text, fontSize: 11, fontFamily: 'IRANYekanX' }}>{item.label}</Text></Pressable>)}
            </ScrollView>
            <Text style={{ color: t.muted, fontSize: 11, textAlign: 'right', marginBottom: 7, fontFamily: 'IRANYekanX-Bold' }}>وضعیت موجودی</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ flexDirection: 'row-reverse', gap: 7, marginBottom: 12 }}>
              {([{ value: 'all', label: 'همه' }, { value: 'instock', label: 'موجود' }, { value: 'outofstock', label: 'ناموجود' }] as const).map(item => <Pressable key={item.value} onPress={() => { setStockFilter(item.value); setProductPage(1); }} style={[styles.chip, { borderColor: stockFilter === item.value ? t.teal : t.border, backgroundColor: stockFilter === item.value ? t.teal : t.card }]}><Text style={{ color: stockFilter === item.value ? '#fff' : t.text, fontSize: 11, fontFamily: 'IRANYekanX' }}>{item.label}</Text></Pressable>)}
            </ScrollView>
          </>}
          <Pressable onPress={() => mode === 'products' ? startProduct() : startCategory()} style={[styles.action, { backgroundColor: t.teal }]}>
            <Ionicons name="add-circle-outline" size={20} color="#fff" />
            <Text style={{ color: '#fff', fontFamily: 'IRANYekanX-Bold' }}>{mode === 'products' ? 'افزودن محصول' : 'افزودن دسته‌بندی'}</Text>
          </Pressable>
          {loading ? <ActivityIndicator color={t.teal} style={{ marginTop: 30 }} /> : mode === 'products' ? (
            products.length ? <>
              {products.map(p => <Pressable key={p.id} onPress={() => startProduct(p)} style={[styles.row, { backgroundColor: t.card, borderColor: t.border }]}>
                {p.images?.[0]?.src ? <Image source={{ uri: p.images[0].src }} style={{ width: 54, height: 54, borderRadius: 12, marginLeft: 12 }} /> : <View style={{ width: 54, height: 54, borderRadius: 12, backgroundColor: t.bg, marginLeft: 12, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="image-outline" size={20} color={t.muted} /></View>}
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowTitle, { color: t.text }]}>{p.name}</Text>
                  {!!(p.short_description || p.description) && <Text style={[styles.rowMeta, { color: t.muted }]}>{plainProductText(p.short_description || p.description || '')}</Text>}
                  <Text style={[styles.rowMeta, { color: t.muted }]}>{p.price ? `${p.price} تومان` : 'بدون قیمت'} · SKU: {p.sku || '—'} · {p.status === 'publish' ? 'منتشرشده' : 'پیش‌نویس'} · {p.stock_status === 'instock' ? 'موجود' : 'ناموجود'}</Text>
                </View>
                <Ionicons name="create-outline" size={20} color={t.teal} />
              </Pressable>)}
              <View style={{ flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 }}>
                <Pressable disabled={productPage <= 1} onPress={() => setProductPage(p => Math.max(1, p - 1))} style={{ paddingVertical: 10, paddingHorizontal: 13, borderRadius: 10, borderWidth: 1, borderColor: t.border, opacity: productPage <= 1 ? 0.4 : 1 }}>
                  <Text style={{ color: productPage <= 1 ? t.muted : t.teal, fontFamily: 'IRANYekanX-Bold', fontSize: 11 }}>صفحه قبل</Text>
                </Pressable>
                <Text style={{ color: t.muted, fontSize: 11, fontFamily: 'IRANYekanX' }}>صفحه {productPage} از {productTotalPages}</Text>
                <Pressable disabled={productPage >= productTotalPages} onPress={() => setProductPage(p => Math.min(productTotalPages, p + 1))} style={{ paddingVertical: 10, paddingHorizontal: 13, borderRadius: 10, borderWidth: 1, borderColor: t.border, opacity: productPage >= productTotalPages ? 0.4 : 1 }}>
                  <Text style={{ color: productPage >= productTotalPages ? t.muted : t.teal, fontFamily: 'IRANYekanX-Bold', fontSize: 11 }}>صفحه بعد</Text>
                </Pressable>
              </View>
            </> : <View style={styles.empty}><Text style={{ color: t.muted }}>محصولی پیدا نشد.</Text></View>
          ) : categories.length ? categories.filter(c => !c.parent).map(c => renderCategoryTree(c)) : <View style={styles.empty}><Text style={{ color: t.muted }}>دسته‌بندی‌ای وجود ندارد.</Text></View>}
        </>}
      </ScrollView>
    </View>
  );
}
