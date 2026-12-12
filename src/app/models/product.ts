export interface Product {
  id: number;
  name: string;
  price: number;
  mrp?: number;
  discountPercent?: number;
  category: string;
  rating: number;
  imageUrl: string;
  description: string;
  colors: string[];
  images: string[];
  descriptionDetails: {
    model: string;
    features: string[];
  };
  specifications: { name: string; value: string }[];
  sizeOptions: {
    dimension: string;
    inch6Price: number;
    inch8Price: number;
    inch6Mrp?: number;
    inch8Mrp?: number;
    type?: string; // Optional: For sofa configurations (3 Seater, Single, etc.)
    details?: { // Optional: For additional dimension details
      length?: string;
      height?: string;
      width?: string;
      sitting?: string;
      sittingHeight?: string;
    };
  }[];
  reviews: {
    rating: number;
    count: number;
    comments: string[];
  };
  customizable?: boolean; // New field for customization
  colorVariants?: { // New field for color-specific details
    color: string;
    hexCode: string;
    imageUrl: string;
    images: string[];
  }[];
  sofaOptions?: { // Sofa configuration options
    name: string;
    price: number;
    mrp?: number;
    description?: string;
  }[];
}
