import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  FULL_MENU,
  HERO_IMAGE,
  OPENING_HOURS,
  SHOP_INFO,
} from '../data/menu';
import type {
  AdminMember,
  MenuCategory,
  MenuItem,
  SiteContent,
} from '../types/shop';
import { withBase } from './assetUrl';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
} from './firebase';

const SITE_CONTENT_COLLECTION = 'siteContent';
const SITE_CONTENT_DOC_ID = 'main';
const MENU_ITEMS_COLLECTION = 'menuItems';
const ADMINS_COLLECTION = 'admins';

export const BUNDLED_IMAGE_OPTIONS: Array<{ label: string; path: string }> = [
  { label: 'Hero Kedai Dirawa', path: '/src/assets/images/hero_coffeeshop_interior_1798380578810.jpg' },
  { label: 'Americano', path: '/src/assets/images/dirawa_cup_americano_1798493779202.jpg' },
  { label: 'Kopi Dirawa', path: '/src/assets/images/dirawa_cup_kopi_susu_v2_1798532306263.jpg' },
  { label: 'Aren Latte', path: '/src/assets/images/dirawa_cup_kopi_susu_1798493779354.jpg' },
  { label: 'Taro Coffee Latte', path: '/src/assets/images/dirawa_cup_taro_latte_blend_1798496151667.jpg' },
  { label: 'Salted Caramel', path: '/src/assets/images/dirawa_cup_salted_caramel_v2_1798531818247.jpg' },
  { label: 'Butterscotch', path: '/src/assets/images/dirawa_cup_butterscotch_latte_1798530570317.jpg' },
  { label: 'Pandan', path: '/src/assets/images/dirawa_cup_pandan_latte_1798493781053.jpg' },
  { label: 'Taro Latte (Non Coffee)', path: '/src/assets/images/dirawa_cup_cloud_taro_1798493780335.jpg' },
  { label: 'Matcha Latte', path: '/src/assets/images/dirawa_cup_cloud_matcha_1798494380414.jpg' },
  { label: 'Red Velvet Latte', path: '/src/assets/images/dirawa_cup_red_velvet_nostraw_1798532721361.jpg' },
  { label: 'Choco Milo Latte', path: '/src/assets/images/dirawa_cup_cloud_milo_1798494378719.jpg' },
  { label: 'Taro Matcha Latte', path: '/src/assets/images/dirawa_cup_taro_matcha_latte_1798534226315.jpg' },
  { label: 'Choco Matcha Latte', path: '/src/assets/images/dirawa_cup_choco_matcha_latte_1798566563240.jpg' },
  { label: 'Taro Cream Cheese', path: '/src/assets/images/dirawa_cup_taro_cream_cheese_1798566565023.jpg' },
  { label: 'Thai Tea Cream Cheese', path: '/src/assets/images/dirawa_cup_thai_tea_1798493780687.jpg' },
  { label: 'Classic Matcha', path: '/src/assets/images/dirawa_classic_matcha_1798495608379.jpg' },
  { label: 'Classic Taro', path: '/src/assets/images/dirawa_classic_taro_1798495605477.jpg' },
  { label: 'Classic Red Velvet', path: '/src/assets/images/dirawa_classic_red_velvet_1798495606822.jpg' },
  { label: 'Classic Thai Tea', path: '/src/assets/images/dirawa_classic_thai_tea_1798495607733.jpg' },
  { label: 'Nutrisari', path: '/src/assets/images/classic_iced_nutrisari_1798495390069.jpg' },
  { label: 'Kapal Api (Hot)', path: '/src/assets/images/classic_hot_kapal_api_1798495390339.jpg' },
  { label: 'Good Day', path: '/src/assets/images/classic_iced_good_day_1798495391889.jpg' },
  { label: 'Good Day Cappuccino', path: '/src/assets/images/classic_iced_good_day_cappuccino_1798566564706.jpg' },
  { label: 'Egg & Cheese Toast', path: '/src/assets/images/food_ref_egg_toast_1798535556953.jpg' },
  { label: 'Beef Patty Burger', path: '/src/assets/images/food_green_beef_burger_1798532306464.jpg' },
  { label: 'Roti Bakar', path: '/src/assets/images/food_ref_roti_bakar_1798535552841.jpg' },
  { label: 'Mix Platter', path: '/src/assets/images/food_green_mix_platter_v2_1798566568221.jpg' },
  { label: 'Baso Goreng', path: '/src/assets/images/food_ref_baso_goreng_1798535555125.jpg' },
  { label: 'Sosis Goreng', path: '/src/assets/images/food_ref_sosis_goreng_1798535556711.jpg' },
  { label: 'Kentang Goreng', path: '/src/assets/images/food_ref_kentang_goreng_1798535556063.jpg' },
];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroTitle: 'Segelas kopi yang menemani senjamu',
  heroImageUrl: '/src/assets/images/hero_coffeeshop_interior_1798380578810.jpg',
  bannerTitle: 'Singgah di Dirawa Coffee Cipondoh',
  bannerSubtitle:
    'Nikmati kopi fresh brew, non-kopi, dan camilan hangat di tepi danau Kunciran Jaya. Buka setiap hari mulai pukul 16.00 WIB (Sabtu hingga 01.00 WIB).',
  shopFullName: SHOP_INFO.fullName,
  shopDescription: SHOP_INFO.description,
  address: SHOP_INFO.address,
  city: SHOP_INFO.city,
  plusCode: SHOP_INFO.plusCode,
  phone: SHOP_INFO.phone,
  phoneHref: SHOP_INFO.phoneHref,
  website: SHOP_INFO.website,
  websiteUrl: SHOP_INFO.websiteUrl,
  mapsUrl: SHOP_INFO.mapsUrl,
  mapsEmbedUrl: SHOP_INFO.mapsEmbedUrl,
  hoursRegularDays: OPENING_HOURS[0]?.days ?? 'Minggu – Jumat',
  hoursRegularTime: OPENING_HOURS[0]?.time ?? '16.00 – 00.00 WIB',
  hoursSaturdayDays: OPENING_HOURS[1]?.days ?? 'Sabtu',
  hoursSaturdayTime: OPENING_HOURS[1]?.time ?? '16.00 – 01.00 WIB',
};

export function resolveImageSrc(raw?: string, fallback = ''): string {
  const value = (raw || '').trim();
  if (!value) return fallback;
  if (/^https?:\/\//i.test(value)) return value;
  if (value.startsWith('/')) return withBase(value);
  return fallback;
}

function normalizeStoredImagePath(raw?: string): string {
  const value = (raw || '').trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;
  const idx = value.indexOf('/src/assets/');
  if (idx >= 0) return value.slice(idx);
  const assetsIdx = value.indexOf('/assets/');
  if (assetsIdx >= 0) return value.slice(assetsIdx);
  return value;
}

export function sanitizeSlugId(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
}

const VALID_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;
const HTTP_URL_RE = /^https?:\/\/.+/;
const MAPS_EMBED_RE = /^https:\/\/(www\.)?google\.com\/maps\/embed.+/;
const PHONE_HREF_RE = /^tel:\+?[0-9\-\s]+$/;

function isValidImagePathInput(value: string): boolean {
  if (value === '') return true;
  if (value.length > 500) return false;
  return /^https?:\/\/.+/.test(value) || /^\/[^/].+/.test(value);
}

export async function fetchSiteContent(): Promise<{
  content: SiteContent;
  fromFirestore: boolean;
}> {
  const path = `${SITE_CONTENT_COLLECTION}/${SITE_CONTENT_DOC_ID}`;
  try {
    const snap = await getDoc(
      doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC_ID)
    );
    if (!snap.exists()) {
      return { content: DEFAULT_SITE_CONTENT, fromFirestore: false };
    }
    const data = snap.data();
    return {
      content: {
        heroTitle:
          typeof data.heroTitle === 'string' && data.heroTitle
            ? data.heroTitle
            : DEFAULT_SITE_CONTENT.heroTitle,
        heroImageUrl:
          typeof data.heroImageUrl === 'string'
            ? data.heroImageUrl
            : DEFAULT_SITE_CONTENT.heroImageUrl,
        bannerTitle:
          typeof data.bannerTitle === 'string' && data.bannerTitle
            ? data.bannerTitle
            : DEFAULT_SITE_CONTENT.bannerTitle,
        bannerSubtitle:
          typeof data.bannerSubtitle === 'string' && data.bannerSubtitle
            ? data.bannerSubtitle
            : DEFAULT_SITE_CONTENT.bannerSubtitle,
        shopFullName:
          typeof data.shopFullName === 'string' && data.shopFullName
            ? data.shopFullName
            : DEFAULT_SITE_CONTENT.shopFullName,
        shopDescription:
          typeof data.shopDescription === 'string' && data.shopDescription
            ? data.shopDescription
            : DEFAULT_SITE_CONTENT.shopDescription,
        address:
          typeof data.address === 'string' && data.address
            ? data.address
            : DEFAULT_SITE_CONTENT.address,
        city:
          typeof data.city === 'string' && data.city
            ? data.city
            : DEFAULT_SITE_CONTENT.city,
        plusCode:
          typeof data.plusCode === 'string' && data.plusCode
            ? data.plusCode
            : DEFAULT_SITE_CONTENT.plusCode,
        phone:
          typeof data.phone === 'string' && data.phone
            ? data.phone
            : DEFAULT_SITE_CONTENT.phone,
        phoneHref:
          typeof data.phoneHref === 'string' && data.phoneHref
            ? data.phoneHref
            : DEFAULT_SITE_CONTENT.phoneHref,
        website:
          typeof data.website === 'string' && data.website
            ? data.website
            : DEFAULT_SITE_CONTENT.website,
        websiteUrl:
          typeof data.websiteUrl === 'string' && data.websiteUrl
            ? data.websiteUrl
            : DEFAULT_SITE_CONTENT.websiteUrl,
        mapsUrl:
          typeof data.mapsUrl === 'string' && data.mapsUrl
            ? data.mapsUrl
            : DEFAULT_SITE_CONTENT.mapsUrl,
        mapsEmbedUrl:
          typeof data.mapsEmbedUrl === 'string' && data.mapsEmbedUrl
            ? data.mapsEmbedUrl
            : DEFAULT_SITE_CONTENT.mapsEmbedUrl,
        hoursRegularDays:
          typeof data.hoursRegularDays === 'string' && data.hoursRegularDays
            ? data.hoursRegularDays
            : DEFAULT_SITE_CONTENT.hoursRegularDays,
        hoursRegularTime:
          typeof data.hoursRegularTime === 'string' && data.hoursRegularTime
            ? data.hoursRegularTime
            : DEFAULT_SITE_CONTENT.hoursRegularTime,
        hoursSaturdayDays:
          typeof data.hoursSaturdayDays === 'string' && data.hoursSaturdayDays
            ? data.hoursSaturdayDays
            : DEFAULT_SITE_CONTENT.hoursSaturdayDays,
        hoursSaturdayTime:
          typeof data.hoursSaturdayTime === 'string' && data.hoursSaturdayTime
            ? data.hoursSaturdayTime
            : DEFAULT_SITE_CONTENT.hoursSaturdayTime,
      },
      fromFirestore: true,
    };
  } catch (error) {
    console.warn('Menggunakan data website bawaan (Firestore belum dimuat):', path, error);
    return { content: DEFAULT_SITE_CONTENT, fromFirestore: false };
  }
}

export async function fetchMenuItems(): Promise<{
  items: MenuItem[];
  fromFirestore: boolean;
}> {
  try {
    const q = query(
      collection(db, MENU_ITEMS_COLLECTION),
      orderBy('sortOrder', 'asc'),
      limit(100)
    );
    const snap = await getDocs(q);
    if (snap.empty) {
      return {
        items: FULL_MENU.map((item, idx) => ({
          ...item,
          isAvailable: true,
          sortOrder: idx + 1,
        })),
        fromFirestore: false,
      };
    }
    const items: MenuItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        category: data.category as MenuCategory,
        price: Number(data.price || 0),
        priceLabel:
          typeof data.priceLabel === 'string' && data.priceLabel
            ? data.priceLabel
            : undefined,
        description: String(data.description || ''),
        notes: String(data.notes || ''),
        servingInfo: String(data.servingInfo || ''),
        tag:
          typeof data.tag === 'string' && data.tag ? data.tag : undefined,
        featured: Boolean(data.featured),
        isAvailable: data.isAvailable !== false,
        sortOrder: Number(data.sortOrder ?? 0),
        image: resolveImageSrc(
          typeof data.image === 'string' ? data.image : '',
          HERO_IMAGE
        ),
        imageAlt: String(data.imageAlt || data.name || ''),
      };
    });
    return { items, fromFirestore: true };
  } catch (error) {
    console.warn('Menggunakan daftar menu bawaan (Firestore belum dimuat):', error);
    return {
      items: FULL_MENU.map((item, idx) => ({
        ...item,
        isAvailable: true,
        sortOrder: idx + 1,
      })),
      fromFirestore: false,
    };
  }
}

export async function checkIsCurrentUserAdmin(): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  if (user.email === PRIMARY_ADMIN_EMAIL) return true;
  const path = `${ADMINS_COLLECTION}/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, ADMINS_COLLECTION, user.uid));
    return snap.exists();
  } catch (error) {
    console.warn('Gagal memverifikasi status admin:', path, error);
    return false;
  }
}

export async function saveSiteContent(content: SiteContent): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan login sebagai admin terlebih dahulu.');

  const heroImageUrl = normalizeStoredImagePath(content.heroImageUrl).slice(0, 500);
  if (!isValidImagePathInput(heroImageUrl)) {
    throw new Error('URL foto hero harus diawali https:// atau /.');
  }
  if (!HTTP_URL_RE.test(content.websiteUrl.trim())) {
    throw new Error('URL situs harus diawali https:// atau http://.');
  }
  if (!HTTP_URL_RE.test(content.mapsUrl.trim())) {
    throw new Error('Link Google Maps harus diawali https:// atau http://.');
  }
  if (!MAPS_EMBED_RE.test(content.mapsEmbedUrl.trim())) {
    throw new Error('URL embed peta harus berasal dari https://www.google.com/maps/embed...');
  }
  if (!PHONE_HREF_RE.test(content.phoneHref.trim())) {
    throw new Error('Format tautan telepon harus seperti tel:+6289513244915.');
  }

  const payload = {
    heroTitle: content.heroTitle.trim().slice(0, 120),
    heroImageUrl,
    bannerTitle: content.bannerTitle.trim().slice(0, 120),
    bannerSubtitle: content.bannerSubtitle.trim().slice(0, 400),
    shopFullName: content.shopFullName.trim().slice(0, 100),
    shopDescription: content.shopDescription.trim().slice(0, 500),
    address: content.address.trim().slice(0, 250),
    city: content.city.trim().slice(0, 120),
    plusCode: content.plusCode.trim().slice(0, 120),
    phone: content.phone.trim().slice(0, 40),
    phoneHref: content.phoneHref.trim().slice(0, 60),
    website: content.website.trim().slice(0, 100),
    websiteUrl: content.websiteUrl.trim().slice(0, 250),
    mapsUrl: content.mapsUrl.trim().slice(0, 500),
    mapsEmbedUrl: content.mapsEmbedUrl.trim().slice(0, 1000),
    hoursRegularDays: content.hoursRegularDays.trim().slice(0, 60),
    hoursRegularTime: content.hoursRegularTime.trim().slice(0, 60),
    hoursSaturdayDays: content.hoursSaturdayDays.trim().slice(0, 60),
    hoursSaturdayTime: content.hoursSaturdayTime.trim().slice(0, 60),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  const path = `${SITE_CONTENT_COLLECTION}/${SITE_CONTENT_DOC_ID}`;
  try {
    await setDoc(doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC_ID), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function upsertMenuItem(item: MenuItem): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan login sebagai admin terlebih dahulu.');

  const id = VALID_ID_RE.test(item.id) ? item.id : sanitizeSlugId(item.name);
  if (!id || !VALID_ID_RE.test(id)) {
    throw new Error('ID menu tidak valid. Gunakan huruf, angka, atau tanda hubung.');
  }
  const price = Math.round(Number(item.price));
  if (!Number.isFinite(price) || price < 0 || price > 1000000) {
    throw new Error('Harga harus berupa angka antara 0 sampai 1.000.000.');
  }
  const image = normalizeStoredImagePath(item.image).slice(0, 500);
  if (!isValidImagePathInput(image)) {
    throw new Error('URL foto menu harus diawali https:// atau /.');
  }

  const payload: Record<string, unknown> = {
    name: item.name.trim().slice(0, 80),
    category: item.category,
    price,
    priceLabel: (item.priceLabel || '').trim().slice(0, 100),
    description: item.description.trim().slice(0, 400),
    notes: (item.notes || '').trim().slice(0, 120),
    servingInfo: (item.servingInfo || '').trim().slice(0, 120),
    tag: (item.tag || '').trim().slice(0, 30),
    featured: Boolean(item.featured),
    isAvailable: item.isAvailable !== false,
    sortOrder: Math.max(0, Math.min(10000, Math.round(Number(item.sortOrder ?? 0)))),
    image,
    imageAlt: (item.imageAlt || item.name).trim().slice(0, 200),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  };

  const path = `${MENU_ITEMS_COLLECTION}/${id}`;
  try {
    await setDoc(doc(db, MENU_ITEMS_COLLECTION, id), payload);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMenuItemDoc(itemId: string): Promise<void> {
  if (!VALID_ID_RE.test(itemId)) {
    throw new Error('ID menu tidak valid.');
  }
  const path = `${MENU_ITEMS_COLLECTION}/${itemId}`;
  try {
    await deleteDoc(doc(db, MENU_ITEMS_COLLECTION, itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedInitialDataToFirestore(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan login sebagai admin terlebih dahulu.');

  const batch = writeBatch(db);
  batch.set(doc(db, SITE_CONTENT_COLLECTION, SITE_CONTENT_DOC_ID), {
    ...DEFAULT_SITE_CONTENT,
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });

  FULL_MENU.forEach((item, index) => {
    batch.set(doc(db, MENU_ITEMS_COLLECTION, item.id), {
      name: item.name.slice(0, 80),
      category: item.category,
      price: item.price,
      priceLabel: (item.priceLabel || '').slice(0, 100),
      description: item.description.slice(0, 400),
      notes: item.notes.slice(0, 120),
      servingInfo: item.servingInfo.slice(0, 120),
      tag: (item.tag || '').slice(0, 30),
      featured: Boolean(item.featured),
      isAvailable: true,
      sortOrder: index + 1,
      image: normalizeStoredImagePath(item.image).slice(0, 500),
      imageAlt: (item.imageAlt || item.name).slice(0, 200),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch-seed');
  }
}

export async function listAdminMembers(): Promise<AdminMember[]> {
  const path = ADMINS_COLLECTION;
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => ({
      uid: d.id,
      email: String(d.data().email || ''),
      role: 'admin',
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addAdminMember(
  targetUid: string,
  email: string
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan login sebagai admin terlebih dahulu.');
  const cleanUid = targetUid.trim();
  if (!VALID_ID_RE.test(cleanUid)) {
    throw new Error('UID Firebase tidak valid.');
  }
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@') || cleanEmail.length > 160) {
    throw new Error('Alamat email tidak valid.');
  }
  const path = `${ADMINS_COLLECTION}/${cleanUid}`;
  try {
    await setDoc(doc(db, ADMINS_COLLECTION, cleanUid), {
      email: cleanEmail,
      role: 'admin',
      addedAt: serverTimestamp(),
      addedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAdminMember(targetUid: string): Promise<void> {
  if (!VALID_ID_RE.test(targetUid)) {
    throw new Error('UID Firebase tidak valid.');
  }
  const path = `${ADMINS_COLLECTION}/${targetUid}`;
  try {
    await deleteDoc(doc(db, ADMINS_COLLECTION, targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
