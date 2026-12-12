import { Product } from "./product";

export interface OrderItem {
  product: Product;
  quantity: number;
  name: string; // Add this line
  price: number; // Add this line
}
