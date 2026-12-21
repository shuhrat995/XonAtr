export type Volume = { ml: number; price: number };

export type StockStatus = "in_stock" | "out_of_stock";

export type Product = {
  id: string;
  sku: string;
  slug: string;
  name: string;
  brand?: string;
  family: string;
  familyKey: string;
  gender: string;
  volumes: Volume[];
  price: number;
  cost: number;
  wholesalePrice?: number;
  stock: number;
  stockStatus?: StockStatus;
  image: string;
  notesImage?: string;
  notes: { top: string[]; mid: string[]; base: string[] };
  longevityHours?: number;
  description: string;
  rating: number;
  reviews: number;
  badge: string | null;
  status: string;
  createdAt: string;
};

export type OrderItem = {
  productId: string;
  name: string;
  ml: number;
  price: number;
  qty: number;
  image?: string;
};

export type OrderStatus = "yangi" | "tasdiqlangan" | "yetkazilmoqda" | "yakunlangan" | "bekor";

export type Order = {
  id: string;
  code: string;
  customer: { name: string; phone: string };
  city: string;
  address: string;
  items: OrderItem[];
  total: number;
  payment: string;
  status: OrderStatus;
  note: string;
  source?: string;
  userId?: string;
  createdAt: string;
};

export type CustomerProfileRecord = {
  id: string;
  name: string;
  phone: string;
  region?: string;
  district: string;
  street: string;
  note: string;
  source: string;
  orders: number;
  totalSpent: number;
  createdAt: string;
  updatedAt: string;
};

export type ProductsResponse = {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  pages: number;
  facets: {
    families: { key: string; name: string; count: number }[];
    totalStock: number;
    critical: number;
    genders: { key: string; label: string; count: number }[];
  };
};

export type SiteColors = {
  primary: string;
  secondary: string;
  tertiary: string;
};

export type SiteSettings = {
  shopName: string;
  tagline: string;
  description: string;
  logoUrl: string;
  faviconUrl: string;
  colors: SiteColors;
  phone: string;
  email: string;
  address: string;
  hours: string;
  telegram: string;
  instagram: string;
  regions: string[];
  wholesaleEnabled: boolean;
};

export type SiteSettingsResponse = SiteSettings & { demoMode?: boolean };

export type DailySales = {
  date: string;
  label: string;
  orders: number;
  revenue: number;
};

export type StatsResponse = {
  products: { total: number; active: number; critical: number; totalStock: number };
  revenue: { today: number; total: number; avgCheck: number; orders: number; todayOrders: number };
  families: { key: string; name: string; count: number; share: number }[];
  topSellers: { productId: string; name: string; ml: number; sold: number; revenue: number; image?: string; stock: number }[];
  lowStock: Product[];
  recentOrders: Order[];
  statusCounts: Record<string, number>;
  daily: DailySales[];
  inventory: { costValue: number; retailValue: number; potentialProfit: number };
  canceled: number;
};
