import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import type {
  BlockAlign,
  BlockBgTone,
  BlockPadding,
  BuilderBlockType,
  FeatureCardItem,
  PageBlock,
} from '../types/shop';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';

const PAGE_LAYOUTS_COLLECTION = 'pageLayouts';
const HOME_LAYOUT_DOC_ID = 'beranda';
const MAX_BLOCKS = 25;

export const DEFAULT_HOME_BLOCKS: PageBlock[] = [
  {
    id: 'section-hero',
    type: 'hero',
    visible: true,
    bgTone: 'white',
    padding: 'normal',
    buttonLabel: 'Lihat menu',
    buttonLink: 'menu',
    secondaryButtonLabel: 'Lokasi & jam buka',
    secondaryButtonLink: 'lokasi',
  },
  {
    id: 'section-highlights',
    type: 'highlights',
    visible: true,
    bgTone: 'white',
    padding: 'normal',
    heading: 'Favorit DIRAWA',
    buttonLabel: 'Lihat semua menu',
    buttonLink: 'menu',
  },
  {
    id: 'section-story',
    type: 'story',
    visible: true,
    bgTone: 'white',
    padding: 'normal',
    heading: 'Setia menemani sore hingga malam',
    body: '',
    buttonLabel: 'Baca cerita kami',
    buttonLink: 'cerita',
    showStats: true,
    showConceptCards: true,
  },
  {
    id: 'section-location',
    type: 'location',
    visible: true,
    bgTone: 'white',
    padding: 'normal',
    heading: 'Lokasi & jam buka',
    buttonLabel: 'Buka Google Maps',
    showBanner: true,
  },
];

export interface BuilderBlockMeta {
  type: BuilderBlockType;
  label: string;
  description: string;
  isBuiltIn: boolean;
}

export const BLOCK_META: Record<BuilderBlockType, BuilderBlockMeta> = {
  hero: {
    type: 'hero',
    label: 'Hero Utama',
    description: 'Banner besar, judul utama, deskripsi singkat, dan tombol aksi.',
    isBuiltIn: true,
  },
  highlights: {
    type: 'highlights',
    label: 'Favorit DIRAWA',
    description: 'Slider otomatis menampilkan menu pilihan dari database.',
    isBuiltIn: true,
  },
  story: {
    type: 'story',
    label: 'Cerita & Statistik',
    description: 'Paragraf cerita kedai, jam buka, jumlah menu, dan kartu sajian.',
    isBuiltIn: true,
  },
  location: {
    type: 'location',
    label: 'Lokasi & Maps',
    description: 'Banner ajakan, peta Google Maps, alamat, dan jam operasional.',
    isBuiltIn: true,
  },
  cta_banner: {
    type: 'cta_banner',
    label: 'Banner Promo / CTA',
    description: 'Blok ajakan lebar dengan judul, keterangan singkat, dan tombol.',
    isBuiltIn: false,
  },
  text_block: {
    type: 'text_block',
    label: 'Teks & Judul',
    description: 'Blok editorial rapi untuk pengumuman, promo, atau cerita tambahan.',
    isBuiltIn: false,
  },
  split_media: {
    type: 'split_media',
    label: 'Foto + Teks (2 Kolom)',
    description: 'Tata letak berdampingan dengan upload foto terkompres dan teks.',
    isBuiltIn: false,
  },
  feature_cards: {
    type: 'feature_cards',
    label: 'Kartu Sorotan (2–3 Kolom)',
    description: 'Deretan kartu untuk keunggulan kedai, jadwal acara, atau promo.',
    isBuiltIn: false,
  },
  spacer: {
    type: 'spacer',
    label: 'Pemisah / Spasi',
    description: 'Tambahkan ruang napas antar seksi dengan garis tipis opsional.',
    isBuiltIn: false,
  },
};

export const ADDABLE_BLOCK_TYPES: BuilderBlockType[] = [
  'cta_banner',
  'text_block',
  'split_media',
  'feature_cards',
  'spacer',
];

export function isBuiltInBlock(type: BuilderBlockType): boolean {
  return BLOCK_META[type].isBuiltIn;
}

export function generateBlockId(type: BuilderBlockType): string {
  const rand = Math.random().toString(36).slice(2, 7);
  return `${type.replace(/_/g, '-')}-${Date.now().toString(36)}-${rand}`;
}

export function createBlock(type: BuilderBlockType): PageBlock {
  const id = generateBlockId(type);
  switch (type) {
    case 'cta_banner':
      return {
        id,
        type,
        visible: true,
        bgTone: 'green',
        padding: 'normal',
        align: 'left',
        eyebrow: 'Info Kedai',
        heading: 'Mampir sore ini, nikmati sunset tepi danau',
        body: 'Suasana santai dengan pilihan kopi, non-kopi, toast hangat, dan camilan di kawasan Kunciran Jaya, Cipondoh.',
        buttonLabel: 'Lihat semua menu',
        buttonLink: 'menu',
      };
    case 'text_block':
      return {
        id,
        type,
        visible: true,
        bgTone: 'white',
        padding: 'normal',
        align: 'center',
        eyebrow: 'Cerita Singkat',
        heading: 'Ruang hangat untuk ngopi dan berbincang',
        body: 'Tuliskan informasi terbaru, pengumuman jam operasional khusus, atau catatan kecil tentang kedai Anda di sini.',
        buttonLabel: '',
        buttonLink: 'menu',
      };
    case 'split_media':
      return {
        id,
        type,
        visible: true,
        bgTone: 'sage',
        padding: 'normal',
        imagePosition: 'left',
        imageUrl: '',
        eyebrow: 'Suasana',
        heading: 'Spot nyaman tepi danau Cipondoh',
        body: 'Cocok untuk bekerja santai di sore hari maupun berkumpul bersama teman hingga malam. Upload foto langsung dari perangkat Anda.',
        buttonLabel: 'Lokasi & jam buka',
        buttonLink: 'lokasi',
      };
    case 'feature_cards':
      return {
        id,
        type,
        visible: true,
        bgTone: 'white',
        padding: 'normal',
        eyebrow: 'Keunggulan',
        heading: 'Kenapa mampir ke DIRAWA?',
        cards: [
          {
            badge: '01',
            title: 'Pemandangan Danau',
            description: 'Suasana terbuka dengan angin sepoi-sepoi dan cahaya senja yang tenang.',
          },
          {
            badge: '02',
            title: 'Menu Lengkap',
            description: 'Mulai dari Coffee, Non Coffee, Fusion, Classic hingga Toast & Snacks.',
          },
          {
            badge: '03',
            title: 'Harga Bersahabat',
            description: 'Racikan segar dengan harga terjangkau untuk nongkrong setiap hari.',
          },
        ],
      };
    case 'spacer':
      return {
        id,
        type,
        visible: true,
        bgTone: 'white',
        padding: 'compact',
        spacerHeight: 'md',
        showDivider: true,
      };
    default: {
      const base = DEFAULT_HOME_BLOCKS.find((b) => b.type === type);
      return base ? { ...base, id } : { id, type, visible: true, bgTone: 'white', padding: 'normal' };
    }
  }
}

export function isSafeActionLink(raw?: string): boolean {
  const v = (raw || '').trim();
  if (!v) return true;
  if (['beranda', 'menu', 'cerita', 'lokasi'].includes(v)) return true;
  if (/^https?:\/\//i.test(v)) return true;
  if (/^tel:\+?[0-9\-\s]+$/i.test(v)) return true;
  if (v.startsWith('/') && !v.startsWith('//')) return true;
  return false;
}

const VALID_TYPES = new Set<BuilderBlockType>([
  'hero',
  'highlights',
  'story',
  'location',
  'cta_banner',
  'text_block',
  'split_media',
  'feature_cards',
  'spacer',
]);
const VALID_BG = new Set<BlockBgTone>(['white', 'sage', 'green']);
const VALID_PAD = new Set<BlockPadding>(['compact', 'normal', 'spacious']);
const VALID_ALIGN = new Set<BlockAlign>(['left', 'center', 'right']);

function clampStr(val: unknown, max: number): string {
  return typeof val === 'string' ? val.trim().slice(0, max) : '';
}

function sanitizeImageUrl(val: unknown): string {
  const s = clampStr(val, 500);
  if (!s) return '';
  if (/^https?:\/\//i.test(s)) return s;
  if (s.startsWith('/') && !s.startsWith('//')) return s;
  return '';
}

function sanitizeCard(raw: unknown): FeatureCardItem | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;
  const title = clampStr(r.title, 80);
  if (!title) return null;
  return {
    badge: clampStr(r.badge, 30),
    title,
    description: clampStr(r.description, 240),
  };
}

export function sanitizeBlockForFirestore(block: PageBlock): Record<string, unknown> {
  const safeId = block.id
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 64) || generateBlockId(block.type);
  const out: Record<string, unknown> = {
    id: safeId,
    type: VALID_TYPES.has(block.type) ? block.type : 'text_block',
    visible: block.visible !== false,
    bgTone: VALID_BG.has(block.bgTone) ? block.bgTone : 'white',
    padding: VALID_PAD.has(block.padding) ? block.padding : 'normal',
  };

  if (block.align && VALID_ALIGN.has(block.align)) out.align = block.align;
  if (typeof block.eyebrow === 'string') out.eyebrow = clampStr(block.eyebrow, 60);
  if (typeof block.heading === 'string') out.heading = clampStr(block.heading, 140);
  if (typeof block.body === 'string') out.body = clampStr(block.body, 800);
  if (typeof block.buttonLabel === 'string') out.buttonLabel = clampStr(block.buttonLabel, 50);
  if (typeof block.buttonLink === 'string' && isSafeActionLink(block.buttonLink)) {
    out.buttonLink = clampStr(block.buttonLink, 400);
  }
  if (typeof block.secondaryButtonLabel === 'string') {
    out.secondaryButtonLabel = clampStr(block.secondaryButtonLabel, 50);
  }
  if (
    typeof block.secondaryButtonLink === 'string' &&
    isSafeActionLink(block.secondaryButtonLink)
  ) {
    out.secondaryButtonLink = clampStr(block.secondaryButtonLink, 400);
  }
  if (typeof block.imageUrl === 'string') out.imageUrl = sanitizeImageUrl(block.imageUrl);
  if (block.imagePosition === 'left' || block.imagePosition === 'right') {
    out.imagePosition = block.imagePosition;
  }
  if (typeof block.showStats === 'boolean') out.showStats = block.showStats;
  if (typeof block.showConceptCards === 'boolean') out.showConceptCards = block.showConceptCards;
  if (typeof block.showBanner === 'boolean') out.showBanner = block.showBanner;
  if (
    block.spacerHeight === 'sm' ||
    block.spacerHeight === 'md' ||
    block.spacerHeight === 'lg'
  ) {
    out.spacerHeight = block.spacerHeight;
  }
  if (typeof block.showDivider === 'boolean') out.showDivider = block.showDivider;
  if (Array.isArray(block.cards)) {
    out.cards = block.cards
      .map(sanitizeCard)
      .filter((c): c is FeatureCardItem => c !== null)
      .slice(0, 6);
  }

  return out;
}

export function parseBlocksFromData(raw: unknown): PageBlock[] {
  if (!Array.isArray(raw)) return DEFAULT_HOME_BLOCKS;
  const parsed: PageBlock[] = [];
  for (const entry of raw.slice(0, MAX_BLOCKS)) {
    if (typeof entry !== 'object' || entry === null) continue;
    const r = entry as Record<string, unknown>;
    const type = r.type as BuilderBlockType;
    if (!VALID_TYPES.has(type)) continue;
    const id = clampStr(r.id, 64) || generateBlockId(type);
    const block: PageBlock = {
      id,
      type,
      visible: r.visible !== false,
      bgTone: VALID_BG.has(r.bgTone as BlockBgTone)
        ? (r.bgTone as BlockBgTone)
        : 'white',
      padding: VALID_PAD.has(r.padding as BlockPadding)
        ? (r.padding as BlockPadding)
        : 'normal',
    };
    if (VALID_ALIGN.has(r.align as BlockAlign)) block.align = r.align as BlockAlign;
    if (typeof r.eyebrow === 'string') block.eyebrow = clampStr(r.eyebrow, 60);
    if (typeof r.heading === 'string') block.heading = clampStr(r.heading, 140);
    if (typeof r.body === 'string') block.body = clampStr(r.body, 800);
    if (typeof r.buttonLabel === 'string') block.buttonLabel = clampStr(r.buttonLabel, 50);
    if (typeof r.buttonLink === 'string' && isSafeActionLink(r.buttonLink)) {
      block.buttonLink = clampStr(r.buttonLink, 400);
    }
    if (typeof r.secondaryButtonLabel === 'string') {
      block.secondaryButtonLabel = clampStr(r.secondaryButtonLabel, 50);
    }
    if (
      typeof r.secondaryButtonLink === 'string' &&
      isSafeActionLink(r.secondaryButtonLink)
    ) {
      block.secondaryButtonLink = clampStr(r.secondaryButtonLink, 400);
    }
    if (typeof r.imageUrl === 'string') block.imageUrl = sanitizeImageUrl(r.imageUrl);
    if (r.imagePosition === 'left' || r.imagePosition === 'right') {
      block.imagePosition = r.imagePosition;
    }
    if (typeof r.showStats === 'boolean') block.showStats = r.showStats;
    if (typeof r.showConceptCards === 'boolean') {
      block.showConceptCards = r.showConceptCards;
    }
    if (typeof r.showBanner === 'boolean') block.showBanner = r.showBanner;
    if (
      r.spacerHeight === 'sm' ||
      r.spacerHeight === 'md' ||
      r.spacerHeight === 'lg'
    ) {
      block.spacerHeight = r.spacerHeight;
    }
    if (typeof r.showDivider === 'boolean') block.showDivider = r.showDivider;
    if (Array.isArray(r.cards)) {
      block.cards = r.cards
        .map(sanitizeCard)
        .filter((c): c is FeatureCardItem => c !== null)
        .slice(0, 6);
    }
    parsed.push(block);
  }
  return parsed.length > 0 ? parsed : DEFAULT_HOME_BLOCKS;
}

export async function fetchPageLayout(): Promise<{
  blocks: PageBlock[];
  fromFirestore: boolean;
}> {
  const path = `${PAGE_LAYOUTS_COLLECTION}/${HOME_LAYOUT_DOC_ID}`;
  try {
    const snap = await getDoc(
      doc(db, PAGE_LAYOUTS_COLLECTION, HOME_LAYOUT_DOC_ID)
    );
    if (!snap.exists()) {
      return { blocks: DEFAULT_HOME_BLOCKS, fromFirestore: false };
    }
    const data = snap.data();
    return {
      blocks: parseBlocksFromData(data.blocks),
      fromFirestore: true,
    };
  } catch (error) {
    console.warn('Menggunakan tata letak Beranda bawaan:', path, error);
    return { blocks: DEFAULT_HOME_BLOCKS, fromFirestore: false };
  }
}

export async function savePageLayout(blocks: PageBlock[]): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Silakan login sebagai admin terlebih dahulu.');
  if (blocks.length === 0) {
    throw new Error('Minimal harus ada 1 seksi pada halaman.');
  }
  if (blocks.length > MAX_BLOCKS) {
    throw new Error(`Maksimal ${MAX_BLOCKS} seksi pada halaman Beranda.`);
  }

  const sanitized = blocks.map(sanitizeBlockForFirestore);
  const path = `${PAGE_LAYOUTS_COLLECTION}/${HOME_LAYOUT_DOC_ID}`;
  try {
    await setDoc(doc(db, PAGE_LAYOUTS_COLLECTION, HOME_LAYOUT_DOC_ID), {
      blocks: sanitized,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
