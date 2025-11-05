

export interface PriceHistory {
  price: number;
  date: string; // ISO string
}

export interface ProductPrice {
  storeId: string;
  history: PriceHistory[];
}

export type Unit = 'g' | 'kg' | 'ml' | 'l' | 'pcs';

export interface ProductVariant {
    id: string; 
    weight: number; 
    unit: Unit;
    barcode: string | null;
    prices: ProductPrice[];
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  image: string | null; // base64 string
  variants: ProductVariant[];
  isFavorite?: boolean;
}

export interface Store {
  id: string;
  name: string;
  logo: string | null; // base64 string
  isFavorite?: boolean;
}

export interface ShoppingListItem {
  productId: string;
  totalQuantity: number;
  unit: Unit;
  recipeContributions?: Record<string, { name: string; quantity: number }>;
  isBought?: boolean;
}

export interface ShoppingListItemWithDetails {
  product?: Product;
  totalQuantity: number;
  unit: Unit;
  productId: string;
}

export interface RecipeIngredient {
  productId: string;
  quantity: number;
  unit: Unit;
}

export interface Recipe {
  id: string;
  name: string;
  link: string | null;
  notes: string | null;
  ingredients: RecipeIngredient[];
  image: string | null;
  isFavorite?: boolean;
}

export interface ProductCategory {
  id: string;
  name: string;
  color: string;
  icon: string;
}

// Type for Gemini's structured response
export interface ShoppingSuggestion {
  plan: {
    storeName: string;
    items: {
      productName: string;
      variantDescription: string; // e.g., "1 x 1kg pack"
      price: number;
    }[];
    storeTotal: number;
  }[];
  grandTotal: number;
}