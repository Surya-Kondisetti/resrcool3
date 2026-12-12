import { Product } from "./product";

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize?: string; // Make it optional if not always required
  selectedPrice?: number; // Make it optional if not always required
}
