import { useCallback, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  ArrowLeft,
  CheckCircle2,
  Coffee,
  Database,
  Download,
  Eye,
  EyeOff,
  Globe,
  LayoutTemplate,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  Upload,
  UserPlus,
  X,
} from 'lucide-react';
import { MENU_CATEGORIES } from '../data/menu';
import { withBase } from '../lib/assetUrl';
import {
  compressImage,
  formatBytes,
  uploadCompressedImage,
} from '../lib/imageUpload';
import {
  auth,
  googleProvider,
  PRIMARY_ADMIN_EMAIL,
} from '../lib/firebase';
import {
  addAdminMember,
  checkIsCurrentUserAdmin,
  deleteMenuItemDoc,
  listAdminMembers,
  removeAdminMember,
  resolveImageSrc,
  sanitizeSlugId,
  saveSiteContent,
  seedInitialDataToFirestore,
  upsertMenuItem,
} from '../lib/siteData';
import type {
  AdminMember,
  MenuCategory,
  MenuItem,
  PageBlock,
  SiteContent,
} from '../types/shop';
import { formatRupiah } from '../utils/format';
import { BrandLogo } from './BrandLogo';
import { ResilientImage } from './ResilientImage';
import { VisualBuilder } from './VisualBuilder';

interface AdminDashboardProps {
  siteContent: SiteContent;
  menuItems: MenuItem[];
  pageBlocks: PageBlock[];
  siteFromFirestore: boolean;
  menuFromFirestore: boolean;
  onDataUpdated: () => Promise<void>;
  onExitToSite: () => void;
}

type DashboardTab = 'menu' | 'website' | 'admin';

const EMPTY_MENU_DRAFT: MenuItem = {
  id: '',
  name: '',
  category: 'Coffee Series',
  price: 16000,
  priceLabel: '',
  description: '',
  notes: '',
  servingInfo: 'Disajikan dingin (Ice)',
  tag: '',
  featured: false,
  isAvailable: true,
  sortOrder: 32,
  image: '',
  imageAlt: '',
};

const EDITABLE_CATEGORIES: MenuCategory[] = MENU_CATEGORIES.filter(
  (c): c is MenuCategory => c !== 'Semua'
);

export function AdminDashboard({
  siteContent,
  menuItems,
  pageBlocks,
  siteFromFirestore,
  menuFromFirestore,
  onDataUpdated,
  onExitToSite,
}: AdminDashboardProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  const [tab, setTab] = useState<DashboardTab>('menu');
  const [builderOpen, setBuilderOpen] = useState(false);
  const [notice, setNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Menu tab state
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<'Semua' | MenuCategory>(
    'Semua'
  );
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isNewItem, setIsNewItem] = useState(false);
  const [savingItem, setSavingItem] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [uploadingMenuImg, setUploadingMenuImg] = useState(false);
  const [menuImgStats, setMenuImgStats] = useState<string | null>(null);
  const [menuImgError, setMenuImgError] = useState<string | null>(null);

  // Website content tab state
  const [contentDraft, setContentDraft] = useState<SiteContent>(siteContent);
  const [savingContent, setSavingContent] = useState(false);
  const [uploadingHeroImg, setUploadingHeroImg] = useState(false);
  const [heroImgStats, setHeroImgStats] = useState<string | null>(null);
  const [heroImgError, setHeroImgError] = useState<string | null>(null);

  // Admin & Data tab state
  const [admins, setAdmins] = useState<AdminMember[]>([]);
  const [loadingAdmins, setLoadingAdmins] = useState(false);
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [confirmSeed, setConfirmSeed] = useState(false);

  const showNotice = useCallback((type: 'success' | 'error', text: string) => {
    setNotice({ type, text });
  }, []);

  useEffect(() => {
    if (!notice || notice.type === 'error') return;
    const t = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    setContentDraft(siteContent);
  }, [siteContent]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        const ok = await checkIsCurrentUserAdmin();
        setIsAdmin(ok);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const refreshAdmins = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingAdmins(true);
    try {
      const list = await listAdminMembers();
      setAdmins(list);
    } catch {
      showNotice('error', 'Gagal memuat daftar admin tambahan.');
    } finally {
      setLoadingAdmins(false);
    }
  }, [isAdmin, showNotice]);

  useEffect(() => {
    if (tab === 'admin' && isAdmin) {
      void refreshAdmins();
    }
  }, [tab, isAdmin, refreshAdmins]);

  const handleSignIn = async () => {
    setAuthLoading(true);
    setNotice(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      const host = window.location.hostname;
      if (code === 'auth/unauthorized-domain') {
        showNotice(
          'error',
          `Domain "${host}" belum diizinkan untuk login. Tambahkan "${host}" di Firebase Console → Authentication → Settings → Authorized domains.`
        );
      } else if (code === 'auth/popup-blocked') {
        showNotice(
          'error',
          'Popup login diblokir oleh browser. Izinkan popup untuk situs ini lalu coba lagi.'
        );
      } else if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        showNotice(
          'error',
          'Jendela login ditutup sebelum selesai. Silakan coba lagi.'
        );
      } else if (code === 'auth/operation-not-allowed') {
        showNotice(
          'error',
          'Login Google belum diaktifkan di Firebase Console → Authentication → Sign-in method.'
        );
      } else if (code === 'auth/network-request-failed') {
        showNotice(
          'error',
          'Koneksi internet terganggu saat login. Periksa jaringan lalu coba lagi.'
        );
      } else {
        console.error('Firebase Auth Sign-In error:', code, err);
        showNotice(
          'error',
          code
            ? `Login gagal (${code}). Silakan coba lagi.`
            : 'Login dibatalkan atau gagal. Silakan coba lagi.'
        );
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setIsAdmin(false);
  };

  const openCreateMenu = () => {
    setIsNewItem(true);
    setMenuImgStats(null);
    setMenuImgError(null);
    setEditingItem({
      ...EMPTY_MENU_DRAFT,
      sortOrder: menuItems.length + 1,
    });
  };

  const openEditMenu = (item: MenuItem) => {
    setIsNewItem(false);
    setMenuImgStats(null);
    setMenuImgError(null);
    setEditingItem({
      ...item,
      priceLabel: item.priceLabel || '',
      tag: item.tag || '',
      isAvailable: item.isAvailable !== false,
      sortOrder: item.sortOrder ?? 1,
      image: item.image || '',
      imageAlt: item.imageAlt || '',
    });
  };

  const handleUploadMenuPhoto = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !editingItem) return;

    setUploadingMenuImg(true);
    setMenuImgError(null);
    setMenuImgStats(null);
    try {
      const compressed = await compressImage(file, {
        maxDimension: 1000,
        targetBytes: 180 * 1024,
      });
      const savedPct = Math.max(
        0,
        Math.round(
          ((compressed.originalSize - compressed.compressedSize) /
            Math.max(1, compressed.originalSize)) *
            100
        )
      );
      const url = await uploadCompressedImage(
        compressed,
        'menu-images',
        editingItem.id || editingItem.name || 'menu'
      );
      setEditingItem((prev) => (prev ? { ...prev, image: url } : prev));
      setMenuImgStats(
        `${formatBytes(compressed.originalSize)} → ${formatBytes(
          compressed.compressedSize
        )} (hemat ${savedPct}%) · ${compressed.width}×${compressed.height} px ${compressed.ext.toUpperCase()}`
      );
    } catch (err) {
      setMenuImgError(
        err instanceof Error ? err.message : 'Gagal mengunggah foto menu.'
      );
    } finally {
      setUploadingMenuImg(false);
    }
  };

  const handleUploadHeroPhoto = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploadingHeroImg(true);
    setHeroImgError(null);
    setHeroImgStats(null);
    try {
      const compressed = await compressImage(file, {
        maxDimension: 1600,
        targetBytes: 280 * 1024,
      });
      const savedPct = Math.max(
        0,
        Math.round(
          ((compressed.originalSize - compressed.compressedSize) /
            Math.max(1, compressed.originalSize)) *
            100
        )
      );
      const url = await uploadCompressedImage(
        compressed,
        'site-images',
        'hero-dirawa'
      );
      setContentDraft((prev) => ({ ...prev, heroImageUrl: url }));
      setHeroImgStats(
        `${formatBytes(compressed.originalSize)} → ${formatBytes(
          compressed.compressedSize
        )} (hemat ${savedPct}%) · ${compressed.width}×${compressed.height} px ${compressed.ext.toUpperCase()}`
      );
    } catch (err) {
      setHeroImgError(
        err instanceof Error ? err.message : 'Gagal mengunggah foto hero.'
      );
    } finally {
      setUploadingHeroImg(false);
    }
  };

  const handleSaveMenu = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    if (!editingItem.name.trim()) {
      showNotice('error', 'Nama menu wajib diisi.');
      return;
    }
    if (!editingItem.description.trim()) {
      showNotice('error', 'Deskripsi menu wajib diisi.');
      return;
    }
    setSavingItem(true);
    try {
      const targetId = isNewItem
        ? sanitizeSlugId(editingItem.id || editingItem.name)
        : editingItem.id;
      await upsertMenuItem({
        ...editingItem,
        id: targetId,
      });
      await onDataUpdated();
      setEditingItem(null);
      showNotice(
        'success',
        isNewItem
          ? `Menu "${editingItem.name}" berhasil ditambahkan.`
          : `Perubahan "${editingItem.name}" tersimpan.`
      );
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Gagal menyimpan menu. Pastikan akun memiliki akses admin.'
      );
    } finally {
      setSavingItem(false);
    }
  };

  const handleDeleteMenu = async (item: MenuItem) => {
    try {
      await deleteMenuItemDoc(item.id);
      await onDataUpdated();
      setConfirmDeleteId(null);
      showNotice('success', `Menu "${item.name}" telah dihapus.`);
    } catch {
      showNotice('error', 'Gagal menghapus menu dari database.');
    }
  };

  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingContent(true);
    try {
      await saveSiteContent(contentDraft);
      await onDataUpdated();
      showNotice('success', 'Konten website & informasi toko berhasil disimpan.');
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Gagal menyimpan konten website. Periksa kembali format URL.'
      );
    } finally {
      setSavingContent(false);
    }
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    try {
      await seedInitialDataToFirestore();
      await onDataUpdated();
      setConfirmSeed(false);
      showNotice(
        'success',
        'Seluruh 31 menu dan info website awal berhasil dimuat ke database.'
      );
    } catch {
      showNotice('error', 'Gagal memuat data awal ke database.');
    } finally {
      setSeeding(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addAdminMember(newAdminUid, newAdminEmail);
      setNewAdminUid('');
      setNewAdminEmail('');
      await refreshAdmins();
      showNotice('success', 'Admin tambahan berhasil didaftarkan.');
    } catch (err) {
      showNotice(
        'error',
        err instanceof Error && !err.message.startsWith('{')
          ? err.message
          : 'Gagal menambahkan admin.'
      );
    }
  };

  const handleRemoveAdmin = async (uid: string) => {
    try {
      await removeAdminMember(uid);
      await refreshAdmins();
      showNotice('success', 'Akses admin berhasil dicabut.');
    } catch {
      showNotice('error', 'Gagal menghapus admin.');
    }
  };

  const filteredItems = menuItems.filter((item) => {
    const matchCat =
      filterCategory === 'Semua' || item.category === filterCategory;
    if (!matchCat) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q)
    );
  });

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F7FAF8] flex items-center justify-center p-6">
        <Loader2 className="w-7 h-7 text-[#194D2E] animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F7FAF8] flex flex-col items-center justify-center p-5">
        <div className="w-full max-w-md rounded-[16px] bg-white border border-[#0F1A14]/10 p-8 sm:p-10 text-center">
          <div className="flex justify-center mb-6">
            <BrandLogo variant="green" className="h-7" />
          </div>
          <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#194D2E]">
            Panel Pengelola
          </h1>
          <p className="mt-2 text-[15px] text-[#526058] leading-relaxed">
            Halaman ini khusus untuk pengelola {siteContent.shopFullName}.
            Masuk dengan akun Google admin untuk mengedit menu dan konten
            website.
          </p>

          {notice && (
            <div className="mt-5 rounded-[12px] px-4 py-3 text-sm bg-red-50 text-red-800 border border-red-200">
              {notice.text}
            </div>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            disabled={authLoading}
            className="mt-7 w-full h-11 rounded-full bg-[#194D2E] hover:bg-[#123922] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {authLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ShieldCheck className="w-4 h-4" />
            )}
            <span>Masuk dengan Google</span>
          </button>

          <button
            type="button"
            onClick={onExitToSite}
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#526058] hover:text-[#194D2E] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke website</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#F7FAF8] flex flex-col items-center justify-center p-5">
        <div className="w-full max-w-md rounded-[16px] bg-white border border-[#0F1A14]/10 p-8 sm:p-10 text-center">
          <ShieldAlert className="w-10 h-10 text-amber-600 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-[#0F1A14]">Akses Ditolak</h1>
          <p className="mt-2 text-sm text-[#526058] leading-relaxed">
            Akun <strong className="text-[#0F1A14]">{user.email}</strong> tidak
            memiliki izin untuk mengedit halaman ini.
          </p>
          <p className="mt-3 text-xs text-[#526058] bg-[#EAF2ED] rounded-[10px] px-3 py-2 font-mono break-all">
            UID: {user.uid}
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full h-10 rounded-full bg-[#194D2E] hover:bg-[#123922] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Keluar &amp; ganti akun
            </button>
            <button
              type="button"
              onClick={onExitToSite}
              className="w-full h-10 rounded-full border border-[#0F1A14]/15 text-[#0F1A14] hover:border-[#194D2E] text-sm font-medium transition-colors cursor-pointer"
            >
              Kembali ke website
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7FAF8] text-[#0F1A14]">
      {/* Top Admin Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#0F1A14]/10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo variant="green" className="h-5 sm:h-6" />
            <span className="hidden sm:inline-block h-5 w-px bg-[#0F1A14]/15" />
            <span className="hidden sm:inline-block text-sm font-semibold text-[#194D2E] truncate">
              Dashboard Pengelola
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <span className="hidden md:inline-block text-xs text-[#526058]">
              {user.email}
            </span>
            <button
              type="button"
              onClick={onExitToSite}
              className="h-9 px-3.5 rounded-full border border-[#0F1A14]/15 hover:border-[#194D2E] text-xs sm:text-sm font-semibold text-[#194D2E] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Lihat Web</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="h-9 px-3.5 rounded-full bg-[#EAF2ED] hover:bg-[#dce9e0] text-xs sm:text-sm font-semibold text-[#194D2E] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Inline Toast Banner */}
        {notice && (
          <div
            role="status"
            className={`mb-5 rounded-[12px] px-4 py-3 text-sm font-medium flex items-center justify-between gap-3 ${
              notice.type === 'success'
                ? 'bg-[#EAF2ED] text-[#194D2E] border border-[#194D2E]/20'
                : 'bg-red-50 text-red-800 border border-red-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notice.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="cursor-pointer opacity-70 hover:opacity-100"
              aria-label="Tutup pemberitahuan"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Database not yet initialized banner */}
        {(!siteFromFirestore || !menuFromFirestore) && (
          <div className="mb-6 rounded-[16px] bg-[#194D2E] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base sm:text-lg font-bold">
                Database belum diisi data awal
              </h2>
              <p className="mt-1 text-sm text-white/85">
                Saat ini website masih memakai data bawaan. Klik tombol di
                samping sekali untuk menyalin seluruh 31 menu &amp; informasi
                kedai ke database agar siap diedit permanen.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSeedDatabase}
              disabled={seeding}
              className="h-10 px-5 rounded-full bg-white text-[#194D2E] hover:bg-[#EAF2ED] text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-70"
            >
              {seeding ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Database className="w-4 h-4" />
              )}
              <span>{seeding ? 'Memuat...' : 'Muat Data Awal'}</span>
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6 border-b border-[#0F1A14]/10 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'menu', label: `Menu (${menuItems.length})`, Icon: Coffee },
                { id: 'website', label: 'Website & Info', Icon: Globe },
                { id: 'admin', label: 'Akses & Data', Icon: Database },
              ] as const
            ).map(({ id, label, Icon }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`h-10 px-4 rounded-full text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#194D2E] text-white'
                      : 'bg-white border border-[#0F1A14]/12 text-[#526058] hover:text-[#194D2E]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setBuilderOpen(true)}
            className="h-10 px-4 rounded-full bg-[#EAF2ED] hover:bg-[#194D2E] text-[#194D2E] hover:text-white border border-[#194D2E]/20 text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LayoutTemplate className="w-4 h-4" />
            <span>Buka Visual Builder</span>
          </button>
        </div>

        {builderOpen && (
          <VisualBuilder
            initialBlocks={pageBlocks}
            siteContent={siteContent}
            menuItems={menuItems.filter((item) => item.isAvailable !== false)}
            onSaved={onDataUpdated}
            onClose={() => setBuilderOpen(false)}
          />
        )}

        {/* MENU TAB */}
        {tab === 'menu' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 max-w-2xl">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#526058] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari nama menu..."
                    className="w-full h-10 pl-10 pr-4 rounded-full bg-white border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <select
                  value={filterCategory}
                  onChange={(e) =>
                    setFilterCategory(e.target.value as 'Semua' | MenuCategory)
                  }
                  aria-label="Filter kategori"
                  className="h-10 px-4 rounded-full bg-white border border-[#0F1A14]/15 text-sm text-[#0F1A14] focus:outline-none focus:border-[#194D2E]"
                >
                  {MENU_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'Semua' ? 'Semua Kategori' : cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={withBase('/downloads/foto-menu-dirawa.zip')}
                  download="foto-menu-dirawa.zip"
                  className="h-10 px-4 rounded-full bg-white border border-[#0F1A14]/15 hover:border-[#194D2E] text-[#194D2E] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span className="hidden sm:inline">Download Foto (.zip)</span>
                  <span className="sm:hidden">ZIP</span>
                </a>
                <button
                  type="button"
                  onClick={openCreateMenu}
                  className="h-10 px-5 rounded-full bg-[#194D2E] hover:bg-[#123922] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Menu</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredItems.map((item) => {
                const hidden = item.isAvailable === false;
                return (
                  <div
                    key={item.id}
                    className={`rounded-[16px] bg-white border border-[#0F1A14]/10 p-4 flex flex-col gap-3 ${
                      hidden ? 'opacity-65' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-20 h-20 rounded-[12px] overflow-hidden bg-[#EAF2ED] shrink-0">
                        <ResilientImage
                          src={resolveImageSrc(item.image)}
                          alt={item.imageAlt || item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-bold text-[#0F1A14] leading-snug truncate">
                            {item.name}
                          </h3>
                          {item.featured && (
                            <Star
                              className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0 mt-0.5"
                              aria-label="Menu unggulan"
                            />
                          )}
                        </div>
                        <p className="text-xs text-[#526058] mt-0.5">
                          {item.category}
                        </p>
                        <p className="text-sm font-bold text-[#194D2E] mt-1 tabular-nums">
                          {item.priceLabel || formatRupiah(item.price)}
                        </p>
                        <div className="mt-1.5 flex items-center gap-2 text-[11px] font-medium">
                          {hidden ? (
                            <span className="inline-flex items-center gap-1 text-red-700">
                              <EyeOff className="w-3 h-3" /> Disembunyikan
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[#194D2E]">
                              <Eye className="w-3 h-3" /> Tampil di web
                            </span>
                          )}
                          {item.tag && (
                            <span className="text-[#526058]">· {item.tag}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="mt-auto pt-3 border-t border-[#0F1A14]/8 flex items-center justify-between gap-2">
                      {confirmDeleteId === item.id ? (
                        <div className="flex items-center gap-2 w-full">
                          <span className="text-xs text-red-700 font-medium mr-auto">
                            Hapus menu ini?
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteMenu(item)}
                            className="h-8 px-3 rounded-full bg-red-600 text-white text-xs font-semibold cursor-pointer"
                          >
                            Ya, hapus
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="h-8 px-3 rounded-full bg-[#EAF2ED] text-[#194D2E] text-xs font-semibold cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => openEditMenu(item)}
                            className="h-8 px-3.5 rounded-full bg-[#EAF2ED] hover:bg-[#dce9e0] text-[#194D2E] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            className="h-8 px-3 rounded-full text-red-700 hover:bg-red-50 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Hapus</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* WEBSITE & INFO TAB */}
        {tab === 'website' && (
          <form
            onSubmit={handleSaveContent}
            className="max-w-4xl rounded-[16px] bg-white border border-[#0F1A14]/10 p-6 sm:p-8 space-y-7"
          >
            <div>
              <h2 className="text-lg font-bold text-[#194D2E]">
                Tampilan Utama (Beranda)
              </h2>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Judul Besar Hero
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={contentDraft.heroTitle}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        heroTitle: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Foto Hero (upload otomatis dikompres atau paste URL)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                    <div className="w-32 aspect-[16/9] rounded-[10px] overflow-hidden bg-[#EAF2ED] shrink-0 border border-[#0F1A14]/10">
                      <ResilientImage
                        src={resolveImageSrc(contentDraft.heroImageUrl)}
                        alt="Pratinjau foto hero"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 w-full space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <label
                          className={`inline-flex items-center gap-2 h-9 px-4 rounded-full bg-[#EAF2ED] hover:bg-[#dce9e0] text-[#194D2E] text-xs font-semibold cursor-pointer transition-colors ${
                            uploadingHeroImg ? 'opacity-60 pointer-events-none' : ''
                          }`}
                        >
                          {uploadingHeroImg ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {uploadingHeroImg
                              ? 'Mengompres & mengunggah...'
                              : 'Upload Foto Hero'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleUploadHeroPhoto}
                            disabled={uploadingHeroImg}
                            className="sr-only"
                          />
                        </label>
                        <span className="text-[11px] text-[#526058]">
                          Otomatis maks 1600px · WebP ringan
                        </span>
                      </div>
                      {heroImgStats && (
                        <p className="text-[12px] font-medium text-[#194D2E]">
                          {heroImgStats}
                        </p>
                      )}
                      {heroImgError && (
                        <p className="text-[12px] font-medium text-red-700">
                          {heroImgError}
                        </p>
                      )}
                      <input
                        type="text"
                        maxLength={500}
                        placeholder="https://... atau /src/assets/..."
                        value={contentDraft.heroImageUrl}
                        onChange={(e) =>
                          setContentDraft({
                            ...contentDraft,
                            heroImageUrl: e.target.value,
                          })
                        }
                        className="w-full h-9 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-xs focus:outline-none focus:border-[#194D2E]"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Nama Lengkap Kedai
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={contentDraft.shopFullName}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        shopFullName: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Judul Banner Ajakan
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={contentDraft.bannerTitle}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        bannerTitle: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Deskripsi Singkat Kedai
                  </label>
                  <textarea
                    rows={3}
                    required
                    maxLength={500}
                    value={contentDraft.shopDescription}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        shopDescription: e.target.value,
                      })
                    }
                    className="w-full p-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Subjudul Banner Ajakan
                  </label>
                  <textarea
                    rows={2}
                    required
                    maxLength={400}
                    value={contentDraft.bannerSubtitle}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        bannerSubtitle: e.target.value,
                      })
                    }
                    className="w-full p-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#0F1A14]/10">
              <h2 className="text-lg font-bold text-[#194D2E]">
                Jam Buka
              </h2>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Hari Reguler
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={contentDraft.hoursRegularDays}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        hoursRegularDays: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Jam Buka Reguler
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={contentDraft.hoursRegularTime}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        hoursRegularTime: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Hari Khusus
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={contentDraft.hoursSaturdayDays}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        hoursSaturdayDays: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Jam Buka Khusus
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={contentDraft.hoursSaturdayTime}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        hoursSaturdayTime: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-[#0F1A14]/10">
              <h2 className="text-lg font-bold text-[#194D2E]">
                Kontak, Alamat &amp; Google Maps
              </h2>
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Alamat Jalan
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={250}
                    value={contentDraft.address}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        address: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Kota / Provinsi / Kode Pos
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={contentDraft.city}
                    onChange={(e) =>
                      setContentDraft({ ...contentDraft, city: e.target.value })
                    }
                    className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Plus Code Lokasi
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={contentDraft.plusCode}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        plusCode: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Nomor Telepon Tampil
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    value={contentDraft.phone}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        phone: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Tautan Telepon (format tel:+62...)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={contentDraft.phoneHref}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        phoneHref: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Nama Domain Tampil
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={contentDraft.website}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        website: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    URL Website Lengkap
                  </label>
                  <input
                    type="url"
                    required
                    maxLength={250}
                    value={contentDraft.websiteUrl}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        websiteUrl: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    Link Google Maps
                  </label>
                  <input
                    type="url"
                    required
                    maxLength={500}
                    value={contentDraft.mapsUrl}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        mapsUrl: e.target.value,
                      })
                    }
                    className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                    URL Embed Iframe Google Maps
                  </label>
                  <textarea
                    rows={2}
                    required
                    maxLength={1000}
                    value={contentDraft.mapsEmbedUrl}
                    onChange={(e) =>
                      setContentDraft({
                        ...contentDraft,
                        mapsEmbedUrl: e.target.value,
                      })
                    }
                    className="w-full p-3.5 rounded-[10px] border border-[#0F1A14]/15 text-xs font-mono focus:outline-none focus:border-[#194D2E]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3">
              <button
                type="submit"
                disabled={savingContent}
                className="h-11 px-6 rounded-full bg-[#194D2E] hover:bg-[#123922] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                {savingContent && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Simpan Perubahan Website</span>
              </button>
            </div>
          </form>
        )}

        {/* ADMIN & DATA TAB */}
        {tab === 'admin' && (
          <div className="max-w-3xl space-y-6">
            <div className="rounded-[16px] bg-white border border-[#0F1A14]/10 p-6 sm:p-7">
              <h2 className="text-lg font-bold text-[#194D2E]">
                Sinkronisasi Data Awal
              </h2>
              <p className="mt-1.5 text-sm text-[#526058] leading-relaxed">
                Status saat ini: Info website{' '}
                <strong>
                  {siteFromFirestore ? 'tersimpan di database' : 'masih bawaan'}
                </strong>
                , Daftar menu{' '}
                <strong>
                  {menuFromFirestore ? 'tersimpan di database' : 'masih bawaan'}
                </strong>
                . Tombol di bawah akan menulis ulang seluruh 31 menu &amp; info
                website bawaan ke Firestore.
              </p>

              <div className="mt-4">
                {confirmSeed ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-sm text-amber-800 font-medium">
                      Yakin ingin menimpa data dengan versi bawaan?
                    </span>
                    <button
                      type="button"
                      onClick={handleSeedDatabase}
                      disabled={seeding}
                      className="h-9 px-4 rounded-full bg-[#194D2E] text-white text-sm font-semibold cursor-pointer"
                    >
                      {seeding ? 'Memproses...' : 'Ya, Muat Ulang'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmSeed(false)}
                      className="h-9 px-4 rounded-full bg-[#EAF2ED] text-[#194D2E] text-sm font-semibold cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmSeed(true)}
                    className="h-10 px-5 rounded-full bg-[#EAF2ED] hover:bg-[#dce9e0] text-[#194D2E] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Database className="w-4 h-4" />
                    <span>Muat Data Awal ke Database</span>
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-[16px] bg-white border border-[#0F1A14]/10 p-6 sm:p-7">
              <h2 className="text-lg font-bold text-[#194D2E]">
                Download Semua Foto Menu
              </h2>
              <p className="mt-1.5 text-sm text-[#526058] leading-relaxed">
                Berisi seluruh 31 foto menu Dirawa Coffee Cipondoh yang sudah
                dikelompokkan rapi per folder kategori (Coffee Series, Non
                Coffee, Fusion, Classic, Toast &amp; Burger, Snacks / Bites) dalam
                satu arsip ZIP (~14 MB).
              </p>
              <div className="mt-4">
                <a
                  href={withBase('/downloads/foto-menu-dirawa.zip')}
                  download="foto-menu-dirawa.zip"
                  className="h-10 px-5 rounded-full bg-[#194D2E] hover:bg-[#123922] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download foto-menu-dirawa.zip</span>
                </a>
              </div>
            </div>

            <div className="rounded-[16px] bg-white border border-[#0F1A14]/10 p-6 sm:p-7">
              <h2 className="text-lg font-bold text-[#194D2E]">
                Kelola Akses Admin
              </h2>
              <p className="mt-1.5 text-sm text-[#526058]">
                Admin utama: <strong>{PRIMARY_ADMIN_EMAIL}</strong>. Kamu juga
                bisa menambahkan pengelola lain dengan memasukkan UID Firebase
                dan email Google-nya (UID tampil di layar Akses Ditolak saat ia
                coba login).
              </p>

              <form
                onSubmit={handleAddAdmin}
                className="mt-5 grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3"
              >
                <input
                  type="text"
                  required
                  value={newAdminUid}
                  onChange={(e) => setNewAdminUid(e.target.value)}
                  placeholder="UID Firebase"
                  className="h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                />
                <input
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="Email Google"
                  className="h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                />
                <button
                  type="submit"
                  className="h-10 px-4 rounded-full bg-[#194D2E] hover:bg-[#123922] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Tambah</span>
                </button>
              </form>

              <div className="mt-5 divide-y divide-[#0F1A14]/10 border-t border-[#0F1A14]/10">
                {loadingAdmins ? (
                  <p className="py-4 text-sm text-[#526058]">Memuat...</p>
                ) : admins.length === 0 ? (
                  <p className="py-4 text-sm text-[#526058]">
                    Belum ada admin tambahan.
                  </p>
                ) : (
                  admins.map((member) => (
                    <div
                      key={member.uid}
                      className="py-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F1A14] truncate">
                          {member.email}
                        </p>
                        <p className="text-xs text-[#526058] font-mono truncate">
                          {member.uid}
                        </p>
                      </div>
                      {member.uid !== user.uid && (
                        <button
                          type="button"
                          onClick={() => handleRemoveAdmin(member.uid)}
                          className="h-8 px-3 rounded-full text-red-700 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                        >
                          Cabut akses
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Menu Editor Modal */}
      {editingItem && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#0F1A14]/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveMenu}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-[16px] bg-white p-6 sm:p-7 space-y-4"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#0F1A14]/10">
              <h2 className="text-xl font-bold text-[#194D2E]">
                {isNewItem ? 'Tambah Menu Baru' : `Edit ${editingItem.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="w-9 h-9 rounded-full bg-[#EAF2ED] flex items-center justify-center text-[#194D2E] cursor-pointer"
                aria-label="Tutup form"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#526058] mb-1">
                  Nama Menu *
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={editingItem.name}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, name: e.target.value })
                  }
                  className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#526058] mb-1">
                  Kategori *
                </label>
                <select
                  value={editingItem.category}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      category: e.target.value as MenuCategory,
                    })
                  }
                  className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                >
                  {EDITABLE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#526058] mb-1">
                  Harga (Rp) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  max={1000000}
                  step={500}
                  value={editingItem.price}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      price: Number(e.target.value),
                    })
                  }
                  className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#526058] mb-1">
                  Label Harga Khusus (opsional)
                </label>
                <input
                  type="text"
                  maxLength={100}
                  placeholder="cth: Rp 5.000 (Hot) / Rp 6.000 (Ice)"
                  value={editingItem.priceLabel || ''}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      priceLabel: e.target.value,
                    })
                  }
                  className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#526058] mb-1">
                  Badge / Tag (opsional)
                </label>
                <input
                  type="text"
                  maxLength={30}
                  placeholder="cth: Favorit, Baru, Terlaris"
                  value={editingItem.tag || ''}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, tag: e.target.value })
                  }
                  className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#526058] mb-1">
                  Urutan Tampil
                </label>
                <input
                  type="number"
                  min={0}
                  max={10000}
                  value={editingItem.sortOrder ?? 0}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      sortOrder: Number(e.target.value),
                    })
                  }
                  className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#526058] mb-1">
                  Deskripsi *
                </label>
                <textarea
                  rows={2}
                  required
                  maxLength={400}
                  value={editingItem.description}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      description: e.target.value,
                    })
                  }
                  className="w-full p-3 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#526058] mb-1">
                  Catatan Rasa
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={editingItem.notes}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, notes: e.target.value })
                  }
                  className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#526058] mb-1">
                  Info Penyajian
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={editingItem.servingInfo}
                  onChange={(e) =>
                    setEditingItem({
                      ...editingItem,
                      servingInfo: e.target.value,
                    })
                  }
                  className="w-full h-10 px-3.5 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                />
              </div>
              <div className="sm:col-span-2 rounded-[12px] bg-[#F7FAF8] border border-[#0F1A14]/10 p-4">
                <label className="block text-xs font-semibold text-[#526058] mb-2.5">
                  Foto Menu (upload otomatis dikompres agar ringan &amp; tetap tajam)
                </label>
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                  <div className="w-24 h-24 rounded-[12px] overflow-hidden bg-[#EAF2ED] border border-[#0F1A14]/10 shrink-0">
                    <ResilientImage
                      src={resolveImageSrc(editingItem.image)}
                      alt={editingItem.imageAlt || editingItem.name || 'Pratinjau menu'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 w-full space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <label
                        className={`inline-flex items-center gap-2 h-9 px-4 rounded-full bg-[#194D2E] hover:bg-[#123922] text-white text-xs font-semibold cursor-pointer transition-colors ${
                          uploadingMenuImg ? 'opacity-60 pointer-events-none' : ''
                        }`}
                      >
                        {uploadingMenuImg ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Upload className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {uploadingMenuImg
                            ? 'Mengompres & mengunggah...'
                            : 'Upload Foto Baru'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadMenuPhoto}
                          disabled={uploadingMenuImg}
                          className="sr-only"
                        />
                      </label>
                      {editingItem.image && (
                        <button
                          type="button"
                          onClick={() => {
                            setMenuImgStats(null);
                            setMenuImgError(null);
                            setEditingItem({ ...editingItem, image: '' });
                          }}
                          className="h-9 px-3.5 rounded-full bg-white border border-[#0F1A14]/15 hover:border-red-300 hover:text-red-700 text-xs font-semibold text-[#526058] cursor-pointer transition-colors"
                        >
                          Hapus foto
                        </button>
                      )}
                      <span className="text-[11px] text-[#526058]">
                        JPG / PNG / WebP · otomatis maks 1000px
                      </span>
                    </div>
                    {menuImgStats && (
                      <p className="text-[12px] font-semibold text-[#194D2E]">
                        Terkompres: {menuImgStats}
                      </p>
                    )}
                    {menuImgError && (
                      <p className="text-[12px] font-medium text-red-700 leading-snug">
                        {menuImgError}
                      </p>
                    )}
                    <input
                      type="text"
                      maxLength={500}
                      placeholder="Atau paste URL foto (https://...)"
                      value={editingItem.image || ''}
                      onChange={(e) =>
                        setEditingItem({ ...editingItem, image: e.target.value })
                      }
                      aria-label="URL foto menu"
                      className="w-full h-9 px-3 rounded-[10px] bg-white border border-[#0F1A14]/15 text-xs focus:outline-none focus:border-[#194D2E]"
                    />
                  </div>
                </div>
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-sm font-medium text-[#0F1A14] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingItem.isAvailable !== false}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        isAvailable: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-[#194D2E]"
                  />
                  <span>Tampilkan di website</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm font-medium text-[#0F1A14] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(editingItem.featured)}
                    onChange={(e) =>
                      setEditingItem({
                        ...editingItem,
                        featured: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-[#194D2E]"
                  />
                  <span>Jadikan unggulan di Beranda</span>
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-[#0F1A14]/10 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="h-10 px-5 rounded-full bg-[#EAF2ED] text-[#194D2E] text-sm font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingItem || uploadingMenuImg}
                className="h-10 px-6 rounded-full bg-[#194D2E] hover:bg-[#123922] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                {savingItem && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Simpan Menu</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
