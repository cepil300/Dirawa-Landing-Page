export type MenuCategory =
  | 'Coffee Series'
  | 'Milky Series'
  | 'Basic / Regular'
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
  tag?: string;
  image?: string;
  imageAlt?: string;
}
