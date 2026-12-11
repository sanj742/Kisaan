export interface Product {
  revision: number;
  id: string;
  name: string;
  description: string;
  category: string;
  farmerId: string;
  farmerName: string;
  location: string;
  unit: string;
  price: number;
  quantity: number;
  harvestDate: string;
  isOrganic: boolean;
  images: string[];
  rating: number;
  reviews: number;
  isDemo: boolean;
  published: boolean;
}
export type CartLine = { product: Product; quantity: number };
export type Page<T> = { items: T[]; total: number };
export type Catalog = Page<Product> & {
  regions: string[];
  categories: string[];
};
export type Order = {
  id: string;
  totalPaise: number;
  createdAt: string;
  fulfilledAt: string | null;
  isDemo: boolean;
  buyer: { name: string };
  farmer: { displayName: string };
  items: {
    id: string;
    productId: string;
    productName: string;
    quantity: string;
    unit: string;
    unitPricePaise: number;
  }[];
};
export type Favorite = {
  farmer: { userId: string; displayName: string; region: string | null };
};
export type Review = {
  user: { name: string };
  stars: number;
  body: string;
  createdAt: string;
};
export type Report = {
  orders: number;
  active: number;
  listed: number;
  favorites: number;
  reviews: number;
  totalPaise: number;
  recent: Order[];
  products: Product[];
};
export type Forecast = {
  location: string;
  source: string;
  observedAt: string;
  summary: {
    temperature: number;
    rainfall: number;
    sunny: number;
    rainy: number;
  };
  current: {
    temperature: number;
    condition: string;
    humidity: number;
    rainfall: number;
    windSpeed: number;
  };
  forecast: {
    date: string;
    high: number;
    low: number;
    condition: string;
    precipitation: number;
  }[];
  alerts: { type: string; message: string; severity: string }[];
};
export type Scheme = {
  id: string;
  title: string;
  description: string;
  category: string;
  deadline: string;
  applicationLink: string;
  eligibility: string[];
  benefits: string[];
  documents: string[];
};
export type Bank = { name: string; url: string; product?: string };
