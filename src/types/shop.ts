export type MenuCategory =
  | 'Coffee Series'
  | 'Non Coffee Series'
  | 'Fusion Series'
  | 'Classic Series'
  | 'Toast & Burger'
  | 'Snacks / Bites';

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  priceLabel?: string;
  description: string;
  notes: string;
  servingInfo: string;
  featured?: boolean;
  isAvailable?: boolean;
  sortOrder?: number;
  tag?: string;
  image?: string;
  imageAlt?: string;
}

export interface SiteContent {
  heroTitle: string;
  heroImageUrl: string;
  bannerTitle: string;
  bannerSubtitle: string;
  shopFullName: string;
  shopDescription: string;
  address: string;
  city: string;
  plusCode: string;
  phone: string;
  phoneHref: string;
  website: string;
  websiteUrl: string;
  mapsUrl: string;
  mapsEmbedUrl: string;
  hoursRegularDays: string;
  hoursRegularTime: string;
  hoursSaturdayDays: string;
  hoursSaturdayTime: string;
}

export interface AdminMember {
  uid: string;
  email: string;
  role: 'admin';
}

export type BuilderBlockType =
  | 'hero'
  | 'highlights'
  | 'story'
  | 'location'
  | 'cta_banner'
  | 'text_block'
  | 'split_media'
  | 'feature_cards'
  | 'spacer';

export type BlockBgTone = 'white' | 'sage' | 'green';
export type BlockPadding = 'compact' | 'normal' | 'spacious';
export type BlockAlign = 'left' | 'center' | 'right';

export interface FeatureCardItem {
  badge: string;
  title: string;
  description: string;
}

export interface PageBlock {
  id: string;
  type: BuilderBlockType;
  visible: boolean;
  bgTone: BlockBgTone;
  padding: BlockPadding;
  align?: BlockAlign;
  eyebrow?: string;
  heading?: string;
  body?: string;
  buttonLabel?: string;
  buttonLink?: string;
  secondaryButtonLabel?: string;
  secondaryButtonLink?: string;
  imageUrl?: string;
  imagePosition?: 'left' | 'right';
  showStats?: boolean;
  showConceptCards?: boolean;
  showBanner?: boolean;
  spacerHeight?: 'sm' | 'md' | 'lg';
  showDivider?: boolean;
  cards?: FeatureCardItem[];
}

export interface PageLayout {
  blocks: PageBlock[];
}

