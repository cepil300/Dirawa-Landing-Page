import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CeritaPage } from './components/CeritaPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LocationSection } from './components/LocationSection';
import { MenuSection } from './components/MenuSection';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ProductModal } from './components/ProductModal';
import { RandomHighlightSection } from './components/RandomHighlightSection';
import { StorySection } from './components/StorySection';
import { FULL_MENU } from './data/menu';
import { joinBase, stripBase } from './lib/assetUrl';
import {
  DEFAULT_SITE_CONTENT,
  fetchMenuItems,
  fetchSiteContent,
} from './lib/siteData';
import type { MenuCategory, MenuItem, SiteContent } from './types/shop';

type AppTab = 'beranda' | 'menu' | 'cerita' | 'admin';

function getTabFromPath(pathname: string): AppTab {
  const clean = stripBase(pathname).replace(/\/+$/, '').toLowerCase();
  if (clean === '/admin') return 'admin';
  if (clean === '/menu') return 'menu';
  if (clean === '/cerita') return 'cerita';
  return 'beranda';
}

function getPathForTab(tab: AppTab): string {
  if (tab === 'admin') return joinBase('/admin');
  if (tab === 'menu') return joinBase('/menu');
  if (tab === 'cerita') return joinBase('/cerita');
  return joinBase('/');
}

function syncUrl(path: string) {
  try {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
  } catch {
    // Ignore history restrictions in sandboxed iframes
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(() =>
    getTabFromPath(window.location.pathname)
  );
  const [selectedCategory, setSelectedCategory] = useState<
    'Semua' | MenuCategory
  >('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState<MenuItem | null>(null);
  const [activeSection, setActiveSection] = useState<string>(() =>
    getTabFromPath(window.location.pathname)
  );

  // Live content from Firestore with instant fallback to bundled defaults
  const [siteContent, setSiteContent] = useState<SiteContent>(
    DEFAULT_SITE_CONTENT
  );
  const [allMenuItems, setAllMenuItems] = useState<MenuItem[]>(() =>
    FULL_MENU.map((item, idx) => ({
      ...item,
      isAvailable: true,
      sortOrder: idx + 1,
    }))
  );
  const [siteFromFirestore, setSiteFromFirestore] = useState(false);
  const [menuFromFirestore, setMenuFromFirestore] = useState(false);

  const loadLiveData = useCallback(async () => {
    const [siteRes, menuRes] = await Promise.all([
      fetchSiteContent(),
      fetchMenuItems(),
    ]);
    setSiteContent(siteRes.content);
    setSiteFromFirestore(siteRes.fromFirestore);
    setAllMenuItems(menuRes.items);
    setMenuFromFirestore(menuRes.fromFirestore);
  }, []);

  useEffect(() => {
    void loadLiveData();
  }, [loadLiveData]);

  const publicMenuItems = useMemo(
    () => allMenuItems.filter((item) => item.isAvailable !== false),
    [allMenuItems]
  );

  useEffect(() => {
    const handlePopState = () => {
      const tab = getTabFromPath(window.location.pathname);
      setActiveTab(tab);
      setActiveSection(tab);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (activeTab === 'admin') {
      document.title = 'Dashboard Pengelola — Dirawa Coffee Cipondoh';
    } else if (activeTab === 'menu') {
      document.title = `Menu — ${siteContent.shopFullName}`;
    } else if (activeTab === 'cerita') {
      document.title = `Cerita Kami — ${siteContent.shopFullName}`;
    } else {
      document.title = `${siteContent.shopFullName} — Kedai Kopi Tepi Danau`;
    }
  }, [activeTab, siteContent.shopFullName]);

  useEffect(() => {
    if (activeTab !== 'beranda') return;
    const sectionIds = ['beranda', 'cerita', 'lokasi'];
    const handleScroll = () => {
      const scrollY = window.scrollY + 140;
      let current = 'beranda';
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollY) {
          current = id;
        }
      }
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [activeTab]);

  const handleNavigate = useCallback(
    (target: string) => {
      if (target === 'admin') {
        setActiveTab('admin');
        setActiveSection('admin');
        syncUrl(getPathForTab('admin'));
        window.scrollTo({ top: 0, behavior: 'auto' });
        return;
      }

      if (target === 'menu') {
        setActiveTab('menu');
        setActiveSection('menu');
        syncUrl(getPathForTab('menu'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      if (target === 'cerita') {
        setActiveTab('cerita');
        setActiveSection('cerita');
        syncUrl(getPathForTab('cerita'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      syncUrl(getPathForTab('beranda'));

      const scrollToTarget = () => {
        setActiveSection(target);
        if (target === 'beranda') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        const el = document.getElementById(target);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      };

      if (activeTab !== 'beranda') {
        setActiveTab('beranda');
        window.setTimeout(scrollToTarget, 60);
      } else {
        scrollToTarget();
      }
    },
    [activeTab]
  );

  const handleSelectMenuCategory = useCallback((category: MenuCategory) => {
    setSelectedCategory(category);
    setSearchQuery('');
    setActiveTab('menu');
    setActiveSection('menu');
    syncUrl(getPathForTab('menu'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (activeTab === 'admin') {
    return (
      <AdminDashboard
        siteContent={siteContent}
        menuItems={allMenuItems}
        siteFromFirestore={siteFromFirestore}
        menuFromFirestore={menuFromFirestore}
        onDataUpdated={loadLiveData}
        onExitToSite={() => handleNavigate('beranda')}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F1A14]">
      <Header
        activeTab={activeTab}
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      <main className="flex-1">
        {activeTab === 'beranda' ? (
          <>
            <HeroSection
              siteContent={siteContent}
              onExploreMenu={() => handleNavigate('menu')}
              onVisitLocation={() => handleNavigate('lokasi')}
            />

            <RandomHighlightSection
              items={publicMenuItems}
              onSelectItem={setActiveProduct}
              onOpenMenuTab={() => handleNavigate('menu')}
              isModalOpen={activeProduct !== null}
            />

            <StorySection
              siteContent={siteContent}
              menuCount={publicMenuItems.length}
              onSelectMenuCategory={handleSelectMenuCategory}
              onOpenCeritaTab={() => handleNavigate('cerita')}
            />

            <LocationSection siteContent={siteContent} />
          </>
        ) : activeTab === 'menu' ? (
          <MenuSection
            items={publicMenuItems}
            siteContent={siteContent}
            selectedCategory={selectedCategory}
            searchQuery={searchQuery}
            onCategoryChange={setSelectedCategory}
            onSearchChange={setSearchQuery}
            onSelectItem={setActiveProduct}
          />
        ) : (
          <CeritaPage
            siteContent={siteContent}
            menuCount={publicMenuItems.length}
            onOpenMenu={(cat = 'Semua') =>
              handleSelectMenuCategory(cat as MenuCategory)
            }
            onVisitLocation={() => handleNavigate('lokasi')}
          />
        )}
      </main>

      <Footer siteContent={siteContent} onNavigate={handleNavigate} />

      <MobileBottomNav
        activeTab={activeTab}
        activeSection={activeSection}
        onNavigate={handleNavigate}
      />

      <ProductModal
        item={activeProduct}
        onClose={() => setActiveProduct(null)}
      />
    </div>
  );
}
