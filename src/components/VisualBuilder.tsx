import { useCallback, useEffect, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Columns2,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  LayoutGrid,
  Loader2,
  Megaphone,
  Minus,
  Monitor,
  Plus,
  Redo2,
  RotateCcw,
  Save,
  Settings,
  Smartphone,
  Tablet,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { HERO_IMAGE, ROASTERY_IMAGE } from '../data/menu';
import {
  compressImage,
  formatBytes,
  uploadCompressedImage,
} from '../lib/imageUpload';
import {
  ADDABLE_BLOCK_TYPES,
  BLOCK_META,
  createBlock,
  DEFAULT_HOME_BLOCKS,
  generateBlockId,
  isBuiltInBlock,
  savePageLayout,
} from '../lib/pageLayout';
import { resolveImageSrc } from '../lib/siteData';
import type {
  BlockAlign,
  BlockBgTone,
  BlockPadding,
  BuilderBlockType,
  FeatureCardItem,
  MenuItem,
  PageBlock,
  SiteContent,
} from '../types/shop';
import { BrandLogo } from './BrandLogo';
import { PageBlockRenderer } from './PageBlockRenderer';
import { ResilientImage } from './ResilientImage';

interface VisualBuilderProps {
  initialBlocks: PageBlock[];
  siteContent: SiteContent;
  menuItems: MenuItem[];
  onSaved: () => Promise<void>;
  onClose: () => void;
}

type ViewportMode = 'desktop' | 'tablet' | 'mobile';
type SettingsTab = 'content' | 'design';

const MODULE_ICON: Record<BuilderBlockType, typeof Megaphone> = {
  hero: LayoutGrid,
  highlights: LayoutGrid,
  story: Columns2,
  location: LayoutGrid,
  cta_banner: Megaphone,
  text_block: Type,
  split_media: Columns2,
  feature_cards: LayoutGrid,
  spacer: Minus,
};

const QUICK_LINKS = [
  { label: 'Halaman Menu', value: 'menu' },
  { label: 'Halaman Cerita', value: 'cerita' },
  { label: 'Bagian Lokasi', value: 'lokasi' },
  { label: 'Atas Beranda', value: 'beranda' },
];

export function VisualBuilder({
  initialBlocks,
  siteContent,
  menuItems,
  onSaved,
  onClose,
}: VisualBuilderProps) {
  const [blocks, setBlocks] = useState<PageBlock[]>(() =>
    initialBlocks.length > 0 ? initialBlocks : DEFAULT_HOME_BLOCKS
  );
  const [past, setPast] = useState<PageBlock[][]>([]);
  const [future, setFuture] = useState<PageBlock[][]>([]);
  const [isDirty, setIsDirty] = useState(false);

  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('content');
  const [insertIndex, setInsertIndex] = useState<number | null>(null);

  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [toast, setToast] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [uploadingImg, setUploadingImg] = useState(false);
  const [imgStats, setImgStats] = useState<string | null>(null);
  const [imgError, setImgError] = useState<string | null>(null);
  const [editingInline, setEditingInline] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const selectedBlock = blocks.find((b) => b.id === selectedId) || null;

  const getEffectiveField = (
    block: PageBlock,
    field: 'eyebrow' | 'heading' | 'body' | 'imageUrl' | 'buttonLabel' | 'secondaryButtonLabel'
  ): string => {
    const raw = block[field];
    if (focusedField === `${block.id}:${field}`) return raw ?? '';
    if (typeof raw === 'string' && raw.trim() !== '') return raw;
    if (block.type === 'hero') {
      if (field === 'eyebrow') return siteContent.shopFullName;
      if (field === 'heading') return siteContent.heroTitle;
      if (field === 'body') return siteContent.shopDescription;
      if (field === 'imageUrl') return siteContent.heroImageUrl || HERO_IMAGE;
      if (field === 'buttonLabel') return 'Lihat menu';
      if (field === 'secondaryButtonLabel') return 'Lokasi & jam buka';
    }
    if (block.type === 'highlights') {
      if (field === 'heading') return 'Favorit DIRAWA';
      if (field === 'buttonLabel') return 'Lihat semua menu';
    }
    if (block.type === 'story') {
      if (field === 'heading') return 'Setia menemani sore hingga malam';
      if (field === 'body')
        return `Berlokasi di kawasan Kunciran Jaya, Cipondoh, ${siteContent.shopFullName} hadir dengan latar pemandangan sunset di pinggir danau untuk bekerja santai maupun berkumpul bersama teman.`;
      if (field === 'imageUrl') return ROASTERY_IMAGE;
      if (field === 'buttonLabel') return 'Baca cerita kami';
    }
    if (block.type === 'location') {
      if (field === 'eyebrow') return siteContent.bannerTitle;
      if (field === 'body') return siteContent.bannerSubtitle;
      if (field === 'heading') return 'Lokasi & jam buka';
      if (field === 'buttonLabel') return 'Buka Google Maps';
    }
    return raw || '';
  };

  const handleInlineFieldEdit = (
    blockId: string,
    field: keyof PageBlock,
    value: string
  ) => {
    commitChange((prev) =>
      prev.map((b) => (b.id === blockId ? { ...b, [field]: value } : b))
    );
  };

  const startFieldEdit = (
    block: PageBlock,
    field: 'eyebrow' | 'heading' | 'body' | 'buttonLabel' | 'secondaryButtonLabel'
  ) => {
    const current = getEffectiveField(block, field);
    setFocusedField(`${block.id}:${field}`);
    if ((block[field] ?? '') === '' && current !== '') {
      setBlocks((prev) =>
        prev.map((b) => (b.id === block.id ? { ...b, [field]: current } : b))
      );
    }
  };

  useEffect(() => {
    if (!toast || toast.type === 'error') return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const commitChange = useCallback(
    (updater: (prev: PageBlock[]) => PageBlock[]) => {
      setBlocks((prev) => {
        const next = updater(prev);
        setPast((h) => [...h.slice(-24), prev]);
        setFuture([]);
        setIsDirty(true);
        return next;
      });
    },
    []
  );

  const handleUndo = () => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    setPast((h) => h.slice(0, -1));
    setFuture((f) => [blocks, ...f.slice(0, 24)]);
    setBlocks(previous);
    setIsDirty(true);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((h) => [...h.slice(-24), blocks]);
    setBlocks(next);
    setIsDirty(true);
  };

  const updateSelectedBlock = (patch: Partial<PageBlock>) => {
    if (!selectedId) return;
    commitChange((prev) =>
      prev.map((b) => (b.id === selectedId ? { ...b, ...patch } : b))
    );
  };

  const handleMove = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= blocks.length) return;
    commitChange((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const handleDropReorder = (toIndex: number) => {
    if (dragIndex === null || dragIndex === toIndex) {
      setDragIndex(null);
      setDragOverIndex(null);
      return;
    }
    commitChange((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(dragIndex, 1);
      copy.splice(toIndex, 0, moved);
      return copy;
    });
    setDragIndex(null);
    setDragOverIndex(null);
  };

  const handleToggleVisibility = (id: string) => {
    commitChange((prev) =>
      prev.map((b) => (b.id === id ? { ...b, visible: !b.visible } : b))
    );
  };

  const handleDuplicate = (index: number) => {
    const source = blocks[index];
    if (!source || isBuiltInBlock(source.type)) return;
    const clone: PageBlock = {
      ...source,
      id: generateBlockId(source.type),
      cards: source.cards ? source.cards.map((c) => ({ ...c })) : undefined,
    };
    commitChange((prev) => {
      const copy = [...prev];
      copy.splice(index + 1, 0, clone);
      return copy;
    });
    setSelectedId(clone.id);
    setSettingsTab('content');
  };

  const handleDelete = (id: string) => {
    const target = blocks.find((b) => b.id === id);
    if (!target || isBuiltInBlock(target.type)) return;
    commitChange((prev) => prev.filter((b) => b.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const handleInsertModule = (type: BuilderBlockType) => {
    if (blocks.length >= 25) {
      setToast({ type: 'error', text: 'Maksimal 25 seksi pada halaman Beranda.' });
      setInsertIndex(null);
      return;
    }
    const newBlock = createBlock(type);
    const idx = insertIndex ?? blocks.length;
    commitChange((prev) => {
      const copy = [...prev];
      copy.splice(idx, 0, newBlock);
      return copy;
    });
    setInsertIndex(null);
    setSelectedId(newBlock.id);
    setSettingsTab('content');
    setImgStats(null);
    setImgError(null);
  };

  const handleResetDefault = () => {
    commitChange(() => DEFAULT_HOME_BLOCKS.map((b) => ({ ...b })));
    setConfirmReset(false);
    setSelectedId(null);
    setToast({
      type: 'success',
      text: 'Tata letak dikembalikan ke versi awal. Klik Simpan untuk menerapkan ke website.',
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setToast(null);
    try {
      await savePageLayout(blocks);
      await onSaved();
      setIsDirty(false);
      setToast({
        type: 'success',
        text: 'Tata letak Beranda berhasil disimpan & tayang live!',
      });
    } catch (err) {
      setToast({
        type: 'error',
        text:
          err instanceof Error && !err.message.startsWith('{')
            ? err.message
            : 'Gagal menyimpan tata letak. Pastikan aturan Firestore sudah diperbarui.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleUploadBlockPhoto = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !selectedBlock) return;
    setUploadingImg(true);
    setImgError(null);
    setImgStats(null);
    try {
      const maxDim = selectedBlock.type === 'hero' ? 1600 : 1200;
      const targetBytes =
        selectedBlock.type === 'hero' ? 280 * 1024 : 200 * 1024;
      const compressed = await compressImage(file, {
        maxDimension: maxDim,
        targetBytes,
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
        `builder-${selectedBlock.type}`
      );
      updateSelectedBlock({ imageUrl: url });
      setImgStats(
        `${formatBytes(compressed.originalSize)} → ${formatBytes(
          compressed.compressedSize
        )} (hemat ${savedPct}%) · ${compressed.width}×${compressed.height} px ${compressed.ext.toUpperCase()}`
      );
    } catch (err) {
      setImgError(
        err instanceof Error ? err.message : 'Gagal mengunggah foto.'
      );
    } finally {
      setUploadingImg(false);
    }
  };

  const openSettingsFor = (block: PageBlock) => {
    setSelectedId(block.id);
    setImgStats(null);
    setImgError(null);
  };

  const updateCard = (
    idx: number,
    patch: Partial<FeatureCardItem>
  ) => {
    if (!selectedBlock) return;
    const nextCards = [...(selectedBlock.cards || [])];
    nextCards[idx] = { ...nextCards[idx], ...patch };
    updateSelectedBlock({ cards: nextCards });
  };

  const addCard = () => {
    if (!selectedBlock) return;
    const current = selectedBlock.cards || [];
    if (current.length >= 6) return;
    updateSelectedBlock({
      cards: [
        ...current,
        {
          badge: `0${current.length + 1}`,
          title: 'Kartu Baru',
          description: 'Tambahkan deskripsi singkat di sini.',
        },
      ],
    });
  };

  const removeCard = (idx: number) => {
    if (!selectedBlock) return;
    updateSelectedBlock({
      cards: (selectedBlock.cards || []).filter((_, i) => i !== idx),
    });
  };

  const frameWidthClass =
    viewport === 'mobile'
      ? 'max-w-[390px]'
      : viewport === 'tablet'
      ? 'max-w-[768px]'
      : 'max-w-full';

  return (
    <div className="fixed inset-0 z-50 bg-[#EBF0EC] flex flex-col overflow-hidden text-[#0F1A14]">
      {/* Top Divi-Style Toolbar */}
      <header className="h-14 bg-[#194D2E] text-white px-3 sm:px-5 flex items-center justify-between gap-2 shrink-0 border-b border-white/10">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="h-8 px-3 rounded-full bg-white/12 hover:bg-white/20 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Dashboard</span>
          </button>
          <span className="hidden md:block h-4 w-px bg-white/20" />
          <div className="hidden md:flex items-center gap-2 min-w-0">
            <span className="text-xs font-bold tracking-wide uppercase text-white/90 truncate">
              Visual Builder · Beranda
            </span>
            {isDirty && (
              <span className="w-2 h-2 rounded-full bg-amber-300 shrink-0" title="Belum disimpan" />
            )}
          </div>
        </div>

        {/* Center Responsive Viewport Switcher */}
        <div className="hidden sm:flex items-center bg-white/10 rounded-full p-0.5">
          {(
            [
              { id: 'desktop', label: 'Desktop', Icon: Monitor },
              { id: 'tablet', label: 'Tablet', Icon: Tablet },
              { id: 'mobile', label: 'HP', Icon: Smartphone },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setViewport(id)}
              title={label}
              aria-label={`Pratinjau ${label}`}
              className={`h-7 px-2.5 rounded-full text-xs font-medium inline-flex items-center gap-1 cursor-pointer transition-colors ${
                viewport === id
                  ? 'bg-white text-[#194D2E]'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
            </button>
          ))}
        </div>

        {/* Right Actions: Undo/Redo, Reset, Save */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={handleUndo}
            disabled={past.length === 0}
            title="Urungkan"
            aria-label="Urungkan"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={future.length === 0}
            title="Ulangi"
            aria-label="Ulangi"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          {confirmReset ? (
            <div className="hidden lg:flex items-center gap-1.5 bg-white/15 rounded-full px-2 py-1">
              <button
                type="button"
                onClick={handleResetDefault}
                className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-300 text-[#0F1A14] cursor-pointer"
              >
                Ya, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[11px] px-1.5 cursor-pointer"
              >
                Batal
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              title="Reset tata letak bawaan"
              aria-label="Reset tata letak bawaan"
              className="hidden sm:inline-flex w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || uploadingImg}
            className="h-8 px-3.5 sm:px-4 rounded-full bg-white text-[#194D2E] hover:bg-[#EAF2ED] disabled:opacity-60 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>{saving ? 'Menyimpan...' : 'Simpan & Tayang'}</span>
          </button>
        </div>
      </header>

      {/* Inline Toast Bar */}
      {toast && (
        <div
          className={`px-4 py-2 text-xs font-semibold flex items-center justify-between gap-3 shrink-0 ${
            toast.type === 'success'
              ? 'bg-[#EAF2ED] text-[#194D2E] border-b border-[#194D2E]/15'
              : 'bg-red-50 text-red-800 border-b border-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>{toast.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="cursor-pointer opacity-70 hover:opacity-100"
            aria-label="Tutup pesan"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Workspace Body: Canvas + Optional Docked Settings Drawer */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Live Interactive Canvas */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6">
          <div
            className={`mx-auto bg-white shadow-xl rounded-[14px] overflow-hidden transition-all duration-300 border border-[#0F1A14]/10 ${frameWidthClass}`}
          >
            {/* Preview Site Header */}
            <div className="h-16 px-5 sm:px-8 border-b border-[#0F1A14]/8 flex items-center justify-between bg-white/95 select-none pointer-events-none">
              <BrandLogo variant="green" className="h-5" />
              <div className="hidden sm:flex items-center gap-5 text-xs font-semibold text-[#526058]">
                <span className="text-[#194D2E]">Beranda</span>
                <span>Menu</span>
                <span>Cerita</span>
                <span>Lokasi</span>
              </div>
            </div>

            {/* Interactive Sections */}
            <div className="relative">
              {/* Top Insert Button */}
              <div className="relative h-0 flex items-center justify-center z-20">
                <button
                  type="button"
                  onClick={() => setInsertIndex(0)}
                  title="Tambah seksi di paling atas"
                  className="translate-y-1/2 w-7 h-7 rounded-full bg-[#194D2E] hover:bg-[#123922] text-white shadow-md flex items-center justify-center opacity-0 hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {blocks.map((block, index) => {
                const isSelected = block.id === selectedId;
                const builtIn = isBuiltInBlock(block.type);
                const meta = BLOCK_META[block.type];
                const isDragOver = dragOverIndex === index && dragIndex !== index;

                return (
                  <div
                    key={block.id}
                    draggable={!editingInline}
                    onDragStart={(e) => {
                      if (editingInline) {
                        e.preventDefault();
                        return;
                      }
                      setDragIndex(index);
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (dragOverIndex !== index) setDragOverIndex(index);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleDropReorder(index);
                    }}
                    onDragEnd={() => {
                      setDragIndex(null);
                      setDragOverIndex(null);
                    }}
                    className={`relative group transition-all ${
                      isDragOver ? 'border-t-4 border-[#194D2E]' : ''
                    } ${
                      isSelected
                        ? 'ring-2 ring-inset ring-[#194D2E] z-10'
                        : 'hover:ring-2 hover:ring-inset hover:ring-[#194D2E]/55'
                    }`}
                  >
                    {/* Floating Divi-Style Section Toolbar */}
                    <div
                      className={`absolute top-2.5 left-2.5 z-30 flex items-center gap-0.5 rounded-full bg-[#194D2E] text-white px-2 py-1 shadow-lg transition-opacity ${
                        isSelected
                          ? 'opacity-100'
                          : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
                      }`}
                    >
                      <span
                        title="Seret untuk urutkan"
                        className="p-1 cursor-grab active:cursor-grabbing text-white/75 hover:text-white"
                      >
                        <GripVertical className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-[11px] font-semibold px-1.5 max-w-[140px] truncate">
                        {meta.label}
                      </span>
                      <span className="w-px h-3.5 bg-white/20 mx-0.5" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMove(index, -1);
                        }}
                        disabled={index === 0}
                        title="Naikkan"
                        aria-label="Naikkan seksi"
                        className="p-1 rounded-full hover:bg-white/15 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMove(index, 1);
                        }}
                        disabled={index === blocks.length - 1}
                        title="Turunkan"
                        aria-label="Turunkan seksi"
                        className="p-1 rounded-full hover:bg-white/15 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openSettingsFor(block);
                        }}
                        title="Pengaturan blok"
                        aria-label="Pengaturan blok"
                        className="p-1 rounded-full hover:bg-white/15 cursor-pointer"
                      >
                        <Settings className="w-3.5 h-3.5" />
                      </button>
                      {!builtIn && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDuplicate(index);
                          }}
                          title="Duplikat"
                          aria-label="Duplikat seksi"
                          className="p-1 rounded-full hover:bg-white/15 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleVisibility(block.id);
                        }}
                        title={
                          block.visible
                            ? 'Sembunyikan di website'
                            : 'Tampilkan di website'
                        }
                        aria-label={
                          block.visible
                            ? 'Sembunyikan seksi'
                            : 'Tampilkan seksi'
                        }
                        className="p-1 rounded-full hover:bg-white/15 cursor-pointer"
                      >
                        {block.visible ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-amber-300" />
                        )}
                      </button>
                      {!builtIn && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(block.id);
                          }}
                          title="Hapus seksi"
                          aria-label="Hapus seksi"
                          className="p-1 rounded-full hover:bg-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {!block.visible && (
                      <div className="absolute top-2.5 right-2.5 z-30 rounded-full bg-amber-100 border border-amber-300 text-amber-900 px-2.5 py-0.5 text-[11px] font-semibold">
                        Disembunyikan di live web
                      </div>
                    )}

                    {/* Actual Live Rendered Block (click text directly to edit inline) */}
                    <div
                      onClick={(e) => {
                        const target = e.target as HTMLElement;
                        if (target.closest('a')) e.preventDefault();
                        openSettingsFor(block);
                      }}
                      className={`cursor-pointer ${
                        !block.visible ? 'opacity-40 grayscale-[40%]' : ''
                      }`}
                    >
                      <PageBlockRenderer
                        block={block}
                        siteContent={siteContent}
                        menuItems={menuItems}
                        isBuilder
                        onInlineEdit={(field, value) =>
                          handleInlineFieldEdit(block.id, field, value)
                        }
                        onEditingChange={setEditingInline}
                      />
                    </div>

                    {/* Between-Section Divi '+' Insert Button */}
                    <div className="relative h-0 flex items-center justify-center z-20">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setInsertIndex(index + 1);
                        }}
                        title="Tambah seksi di sini"
                        aria-label="Tambah seksi baru di sini"
                        className="w-8 h-8 rounded-full bg-[#194D2E] hover:bg-[#123922] text-white shadow-md border-2 border-white flex items-center justify-center opacity-40 hover:opacity-100 group-hover:opacity-100 transition-all hover:scale-110 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* Bottom Add Section CTA */}
              <div className="py-10 px-6 bg-[#F7FAF8] border-t border-dashed border-[#194D2E]/25 flex flex-col items-center justify-center gap-2 text-center">
                <button
                  type="button"
                  onClick={() => setInsertIndex(blocks.length)}
                  className="h-10 px-5 rounded-full bg-[#194D2E] hover:bg-[#123922] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tambah Modul / Seksi Baru</span>
                </button>
                <p className="text-xs text-[#526058]">
                  Klik seksi mana saja untuk mengedit, atau seret untuk mengatur
                  urutan.
                </p>
              </div>
            </div>

            {/* Preview Footer Bar */}
            <div className="bg-[#194D2E] text-white/85 px-6 py-5 flex items-center justify-between text-xs select-none pointer-events-none">
              <BrandLogo variant="white" className="h-4" />
              <span>© {new Date().getFullYear()} {siteContent.shopFullName}</span>
            </div>
          </div>
        </div>

        {/* Right Divi-Style Module Settings Drawer */}
        {selectedBlock && (
          <aside className="w-full sm:w-[340px] lg:w-[370px] bg-white border-l border-[#0F1A14]/12 flex flex-col shrink-0 shadow-xl z-40 fixed sm:static inset-y-0 right-0">
            <div className="h-14 px-4 bg-[#F7FAF8] border-b border-[#0F1A14]/10 flex items-center justify-between gap-2 shrink-0">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#526058]">
                  Pengaturan Seksi
                </p>
                <h2 className="text-sm font-bold text-[#194D2E] truncate">
                  {BLOCK_META[selectedBlock.type].label}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="w-8 h-8 rounded-full bg-[#EAF2ED] hover:bg-[#dce9e0] text-[#194D2E] inline-flex items-center justify-center cursor-pointer"
                aria-label="Tutup panel pengaturan"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Konten / Desain Tabs */}
            <div className="grid grid-cols-2 border-b border-[#0F1A14]/10 shrink-0">
              {(
                [
                  { id: 'content', label: 'Konten' },
                  { id: 'design', label: 'Desain' },
                ] as const
              ).map(({ id, label }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSettingsTab(id)}
                  className={`h-10 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                    settingsTab === id
                      ? 'border-[#194D2E] text-[#194D2E] bg-white'
                      : 'border-transparent text-[#526058] bg-[#F7FAF8] hover:text-[#194D2E]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Settings Form Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {settingsTab === 'content' ? (
                <>
                  {/* Helpful Inline Editing Tip */}
                  <p className="text-[11px] text-[#526058] bg-[#EAF2ED] rounded-[10px] px-3 py-2 leading-relaxed">
                    Klik langsung teks di halaman kiri untuk mengedit cepat, atau ubah lewat kolom di bawah.
                  </p>

                  {/* Eyebrow / Banner Title for location */}
                  {['hero', 'location', 'cta_banner', 'text_block', 'split_media', 'feature_cards'].includes(
                    selectedBlock.type
                  ) && (
                    <div>
                      <label className="block text-xs font-semibold text-[#526058] mb-1">
                        {selectedBlock.type === 'location'
                          ? 'Judul Banner Hijau'
                          : 'Label Kecil (di atas judul)'}
                      </label>
                      <input
                        type="text"
                        maxLength={selectedBlock.type === 'location' ? 120 : 60}
                        value={getEffectiveField(selectedBlock, 'eyebrow')}
                        onFocus={() => startFieldEdit(selectedBlock, 'eyebrow')}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) =>
                          updateSelectedBlock({ eyebrow: e.target.value })
                        }
                        placeholder="Opsional"
                        className="w-full h-9 px-3 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                      />
                    </div>
                  )}

                  {/* Heading */}
                  {selectedBlock.type !== 'spacer' && (
                    <div>
                      <label className="block text-xs font-semibold text-[#526058] mb-1">
                        Judul Seksi
                      </label>
                      <input
                        type="text"
                        maxLength={140}
                        value={getEffectiveField(selectedBlock, 'heading')}
                        onFocus={() => startFieldEdit(selectedBlock, 'heading')}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) =>
                          updateSelectedBlock({ heading: e.target.value })
                        }
                        className="w-full h-9 px-3 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                      />
                    </div>
                  )}

                  {/* Body Text */}
                  {['hero', 'story', 'location', 'cta_banner', 'text_block', 'split_media'].includes(
                    selectedBlock.type
                  ) && (
                    <div>
                      <label className="block text-xs font-semibold text-[#526058] mb-1">
                        {selectedBlock.type === 'location'
                          ? 'Subjudul Banner Hijau'
                          : 'Teks / Deskripsi'}
                      </label>
                      <textarea
                        rows={4}
                        maxLength={800}
                        value={getEffectiveField(selectedBlock, 'body')}
                        onFocus={() => startFieldEdit(selectedBlock, 'body')}
                        onBlur={() => setFocusedField(null)}
                        onChange={(e) =>
                          updateSelectedBlock({ body: e.target.value })
                        }
                        className="w-full p-3 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                      />
                    </div>
                  )}

                  {/* Image Uploader for hero, story, split_media */}
                  {['hero', 'story', 'split_media'].includes(selectedBlock.type) && (
                    <div className="rounded-[12px] bg-[#F7FAF8] border border-[#0F1A14]/10 p-3 space-y-2.5">
                      <label className="block text-xs font-semibold text-[#526058]">
                        Foto (otomatis dikompres WebP)
                      </label>
                      <div className="flex items-center gap-3">
                        <div className="w-20 aspect-[16/10] rounded-[8px] overflow-hidden bg-[#EAF2ED] border border-[#0F1A14]/10 shrink-0">
                          <ResilientImage
                            src={resolveImageSrc(
                              getEffectiveField(selectedBlock, 'imageUrl'),
                              ''
                            )}
                            alt="Pratinjau foto"
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <label
                            className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#194D2E] hover:bg-[#123922] text-white text-xs font-semibold cursor-pointer ${
                              uploadingImg ? 'opacity-60 pointer-events-none' : ''
                            }`}
                          >
                            {uploadingImg ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Upload className="w-3.5 h-3.5" />
                            )}
                            <span>{uploadingImg ? 'Proses...' : 'Upload Foto'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleUploadBlockPhoto}
                              disabled={uploadingImg}
                              className="sr-only"
                            />
                          </label>
                          {selectedBlock.imageUrl && (
                            <button
                              type="button"
                              onClick={() => {
                                setImgStats(null);
                                setImgError(null);
                                updateSelectedBlock({ imageUrl: '' });
                              }}
                              className="h-8 px-2.5 rounded-full bg-white border border-[#0F1A14]/15 text-[11px] font-semibold text-[#526058] hover:text-red-700 cursor-pointer"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      </div>
                      {imgStats && (
                        <p className="text-[11px] font-semibold text-[#194D2E]">
                          {imgStats}
                        </p>
                      )}
                      {imgError && (
                        <p className="text-[11px] font-medium text-red-700">
                          {imgError}
                        </p>
                      )}
                      <input
                        type="text"
                        maxLength={500}
                        placeholder="Atau paste URL foto (https://...)"
                        value={selectedBlock.imageUrl || ''}
                        onChange={(e) =>
                          updateSelectedBlock({ imageUrl: e.target.value })
                        }
                        className="w-full h-8 px-3 rounded-[8px] bg-white border border-[#0F1A14]/15 text-xs focus:outline-none focus:border-[#194D2E]"
                      />
                    </div>
                  )}

                  {/* Image Position for split_media */}
                  {selectedBlock.type === 'split_media' && (
                    <div>
                      <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                        Posisi Foto
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {(['left', 'right'] as const).map((pos) => (
                          <button
                            key={pos}
                            type="button"
                            onClick={() =>
                              updateSelectedBlock({ imagePosition: pos })
                            }
                            className={`h-9 rounded-[10px] text-xs font-semibold border cursor-pointer ${
                              (selectedBlock.imagePosition || 'left') === pos
                                ? 'bg-[#194D2E] text-white border-[#194D2E]'
                                : 'bg-white text-[#526058] border-[#0F1A14]/15'
                            }`}
                          >
                            {pos === 'left' ? 'Kiri' : 'Kanan'}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Button Controls */}
                  {['hero', 'highlights', 'story', 'location', 'cta_banner', 'text_block', 'split_media'].includes(
                    selectedBlock.type
                  ) && (
                    <div className="space-y-2.5 pt-2 border-t border-[#0F1A14]/10">
                      <div>
                        <label className="block text-xs font-semibold text-[#526058] mb-1">
                          Teks Tombol Utama
                        </label>
                        <input
                          type="text"
                          maxLength={50}
                          value={getEffectiveField(selectedBlock, 'buttonLabel')}
                          onChange={(e) =>
                            updateSelectedBlock({ buttonLabel: e.target.value })
                          }
                          placeholder="Kosongkan untuk sembunyikan"
                          className="w-full h-9 px-3 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                        />
                      </div>

                      {selectedBlock.type !== 'location' && (
                        <div>
                          <label className="block text-xs font-semibold text-[#526058] mb-1">
                            Tujuan Tombol
                          </label>
                          <div className="flex flex-wrap gap-1.5 mb-2">
                            {QUICK_LINKS.map((q) => (
                              <button
                                key={q.value}
                                type="button"
                                onClick={() =>
                                  updateSelectedBlock({ buttonLink: q.value })
                                }
                                className={`h-7 px-2.5 rounded-full text-[11px] font-semibold cursor-pointer ${
                                  selectedBlock.buttonLink === q.value
                                    ? 'bg-[#194D2E] text-white'
                                    : 'bg-[#EAF2ED] text-[#194D2E]'
                                }`}
                              >
                                {q.label}
                              </button>
                            ))}
                          </div>
                          <input
                            type="text"
                            maxLength={400}
                            value={selectedBlock.buttonLink || ''}
                            onChange={(e) =>
                              updateSelectedBlock({ buttonLink: e.target.value })
                            }
                            placeholder="menu, cerita, lokasi, atau https://..."
                            className="w-full h-8 px-3 rounded-[8px] border border-[#0F1A14]/15 text-xs focus:outline-none focus:border-[#194D2E]"
                          />
                        </div>
                      )}

                      {selectedBlock.type === 'hero' && (
                        <div className="pt-2 space-y-2">
                          <label className="block text-xs font-semibold text-[#526058]">
                            Teks Tombol Kedua
                          </label>
                          <input
                            type="text"
                            maxLength={50}
                            value={getEffectiveField(
                              selectedBlock,
                              'secondaryButtonLabel'
                            )}
                            onChange={(e) =>
                              updateSelectedBlock({
                                secondaryButtonLabel: e.target.value,
                              })
                            }
                            className="w-full h-9 px-3 rounded-[10px] border border-[#0F1A14]/15 text-sm focus:outline-none focus:border-[#194D2E]"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Story Toggles */}
                  {selectedBlock.type === 'story' && (
                    <div className="space-y-2.5 pt-2 border-t border-[#0F1A14]/10">
                      <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedBlock.showStats !== false}
                          onChange={(e) =>
                            updateSelectedBlock({ showStats: e.target.checked })
                          }
                          className="w-4 h-4 accent-[#194D2E]"
                        />
                        <span>Tampilkan statistik &amp; jam buka</span>
                      </label>
                      <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedBlock.showConceptCards !== false}
                          onChange={(e) =>
                            updateSelectedBlock({
                              showConceptCards: e.target.checked,
                            })
                          }
                          className="w-4 h-4 accent-[#194D2E]"
                        />
                        <span>Tampilkan 2 kartu sajian utama</span>
                      </label>
                    </div>
                  )}

                  {/* Location Banner Toggle */}
                  {selectedBlock.type === 'location' && (
                    <div className="pt-2 border-t border-[#0F1A14]/10">
                      <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedBlock.showBanner !== false}
                          onChange={(e) =>
                            updateSelectedBlock({ showBanner: e.target.checked })
                          }
                          className="w-4 h-4 accent-[#194D2E]"
                        />
                        <span>Tampilkan banner ajakan hijau</span>
                      </label>
                    </div>
                  )}

                  {/* Spacer Options */}
                  {selectedBlock.type === 'spacer' && (
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#526058] mb-1.5">
                          Tinggi Spasi
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {(
                            [
                              { id: 'sm', label: 'Kecil' },
                              { id: 'md', label: 'Sedang' },
                              { id: 'lg', label: 'Besar' },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() =>
                                updateSelectedBlock({ spacerHeight: opt.id })
                              }
                              className={`h-9 rounded-[10px] text-xs font-semibold border cursor-pointer ${
                                (selectedBlock.spacerHeight || 'md') === opt.id
                                  ? 'bg-[#194D2E] text-white border-[#194D2E]'
                                  : 'bg-white text-[#526058] border-[#0F1A14]/15'
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(selectedBlock.showDivider)}
                          onChange={(e) =>
                            updateSelectedBlock({ showDivider: e.target.checked })
                          }
                          className="w-4 h-4 accent-[#194D2E]"
                        />
                        <span>Tampilkan garis pemisah tipis</span>
                      </label>
                    </div>
                  )}

                  {/* Feature Cards Editor */}
                  {selectedBlock.type === 'feature_cards' && (
                    <div className="space-y-3 pt-2 border-t border-[#0F1A14]/10">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-[#526058]">
                          Daftar Kartu ({(selectedBlock.cards || []).length}/6)
                        </label>
                        {(selectedBlock.cards || []).length < 6 && (
                          <button
                            type="button"
                            onClick={addCard}
                            className="h-7 px-3 rounded-full bg-[#EAF2ED] text-[#194D2E] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                            <span>Tambah</span>
                          </button>
                        )}
                      </div>
                      {(selectedBlock.cards || []).map((card, i) => (
                        <div
                          key={i}
                          className="p-3 rounded-[10px] bg-[#F7FAF8] border border-[#0F1A14]/10 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              maxLength={30}
                              value={card.badge}
                              onChange={(e) =>
                                updateCard(i, { badge: e.target.value })
                              }
                              placeholder="Badge (cth: 01)"
                              className="w-24 h-8 px-2.5 rounded-[8px] bg-white border border-[#0F1A14]/15 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => removeCard(i)}
                              className="text-red-700 hover:bg-red-50 p-1 rounded cursor-pointer"
                              aria-label="Hapus kartu"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <input
                            type="text"
                            maxLength={80}
                            value={card.title}
                            onChange={(e) =>
                              updateCard(i, { title: e.target.value })
                            }
                            placeholder="Judul kartu"
                            className="w-full h-8 px-2.5 rounded-[8px] bg-white border border-[#0F1A14]/15 text-xs font-semibold"
                          />
                          <textarea
                            rows={2}
                            maxLength={240}
                            value={card.description}
                            onChange={(e) =>
                              updateCard(i, { description: e.target.value })
                            }
                            placeholder="Deskripsi singkat"
                            className="w-full p-2.5 rounded-[8px] bg-white border border-[#0F1A14]/15 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                /* DESIGN TAB */
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-semibold text-[#526058] mb-2">
                      Warna Latar Seksi
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'white', label: 'Putih', swatch: 'bg-white border-[#0F1A14]/20' },
                          { id: 'sage', label: 'Hijau Muda', swatch: 'bg-[#EAF2ED] border-[#194D2E]/20' },
                          { id: 'green', label: 'Hijau Tua', swatch: 'bg-[#194D2E] border-[#194D2E]' },
                        ] as Array<{ id: BlockBgTone; label: string; swatch: string }>
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateSelectedBlock({ bgTone: opt.id })}
                          className={`p-2 rounded-[10px] border text-center cursor-pointer transition-colors ${
                            selectedBlock.bgTone === opt.id
                              ? 'border-[#194D2E] ring-1 ring-[#194D2E] bg-[#F7FAF8]'
                              : 'border-[#0F1A14]/12 hover:border-[#194D2E]/50'
                          }`}
                        >
                          <div className={`w-full h-6 rounded-[6px] border mb-1.5 ${opt.swatch}`} />
                          <span className="text-[11px] font-semibold text-[#0F1A14]">
                            {opt.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#526058] mb-2">
                      Jarak / Padding Vertikal
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'compact', label: 'Ringkas' },
                          { id: 'normal', label: 'Normal' },
                          { id: 'spacious', label: 'Lega' },
                        ] as Array<{ id: BlockPadding; label: string }>
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => updateSelectedBlock({ padding: opt.id })}
                          className={`h-9 rounded-[10px] text-xs font-semibold border cursor-pointer ${
                            selectedBlock.padding === opt.id
                              ? 'bg-[#194D2E] text-white border-[#194D2E]'
                              : 'bg-white text-[#526058] border-[#0F1A14]/15'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {['cta_banner', 'text_block'].includes(selectedBlock.type) && (
                    <div>
                      <label className="block text-xs font-semibold text-[#526058] mb-2">
                        Perataan Teks
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            { id: 'left', label: 'Kiri', Icon: AlignLeft },
                            { id: 'center', label: 'Tengah', Icon: AlignCenter },
                            { id: 'right', label: 'Kanan', Icon: AlignRight },
                          ] as Array<{ id: BlockAlign; label: string; Icon: typeof AlignLeft }>
                        ).map(({ id, label, Icon }) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => updateSelectedBlock({ align: id })}
                            className={`h-9 rounded-[10px] text-xs font-semibold border inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                              (selectedBlock.align || 'left') === id
                                ? 'bg-[#194D2E] text-white border-[#194D2E]'
                                : 'bg-white text-[#526058] border-[#0F1A14]/15'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="pt-3 border-t border-[#0F1A14]/10">
                    <label className="flex items-center justify-between gap-3 cursor-pointer">
                      <div>
                        <p className="text-sm font-semibold text-[#0F1A14]">
                          Tampilkan di website
                        </p>
                        <p className="text-[11px] text-[#526058]">
                          Jika dimatikan, seksi disembunyikan dari pengunjung.
                        </p>
                      </div>
                      <input
                        type="checkbox"
                        checked={selectedBlock.visible}
                        onChange={(e) =>
                          updateSelectedBlock({ visible: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#194D2E]"
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Add Module Picker Modal */}
      {insertIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setInsertIndex(null)}
          className="fixed inset-0 z-50 bg-[#0F1A14]/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-[16px] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#0F1A14]/10">
              <div>
                <h2 className="text-lg font-bold text-[#194D2E]">
                  Tambah Modul Baru
                </h2>
                <p className="text-xs text-[#526058]">
                  Pilih jenis blok untuk disisipkan ke halaman Beranda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInsertIndex(null)}
                className="w-8 h-8 rounded-full bg-[#EAF2ED] text-[#194D2E] flex items-center justify-center cursor-pointer"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ADDABLE_BLOCK_TYPES.map((type) => {
                const meta = BLOCK_META[type];
                const Icon = MODULE_ICON[type];
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleInsertModule(type)}
                    className="p-4 rounded-[12px] border border-[#0F1A14]/12 hover:border-[#194D2E] hover:bg-[#F7FAF8] text-left flex items-start gap-3 transition-colors cursor-pointer"
                  >
                    <div className="w-9 h-9 rounded-[10px] bg-[#EAF2ED] text-[#194D2E] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#0F1A14]">
                        {meta.label}
                      </p>
                      <p className="text-xs text-[#526058] mt-0.5 leading-relaxed">
                        {meta.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
