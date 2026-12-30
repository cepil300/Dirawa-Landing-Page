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
