import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Product } from '../models/product';
import { CartItem } from '../models/cart-item';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private cart = new BehaviorSubject<CartItem[]>([]);
  cart$ = this.cart.asObservable();

  constructor() { }


  // Hardcoded data kept for reference or seeding
  private products: Product[] = [
    {
      id: 1,
      name: "Memory Pillows",
      price: 1200,
      mrp: 2400,
      discountPercent: 50,
      category: "Pillows",
      rating: 4.9,
      imageUrl: "assets/Rest Cool/Pillows/Memory Pillows/Memory_Pillows_1.png",
      description: "Premium memory foam pillow for ultimate comfort and support.",
      colors: ["#5C3D2E", "#E0C097", "#B85C38"],
      images: [

        "assets/Rest Cool/Pillows/Memory Pillows/Memory_Pillows_2.png",
        "assets/Rest Cool/Pillows/Memory Pillows/Memory_Pillows_3.png",
        "assets/Rest Cool/Pillows/Memory Pillows/Memory_Pillows_4.png"
      ],
      descriptionDetails: {
        model: "RC-2025-MEM",
        features: [
          "Hypoallergenic memory foam",
          "Ergonomic design for neck support",
          "Breathable cover for cool sleep",
          "Dust mite resistant"
        ]
      },
      specifications: [
        { name: "Material", value: "Memory Foam" },

        { name: "Dimensions", value: "26\" x 18\"" }
      ],
      reviews: {
        rating: 4.8,
        count: 210,
        comments: [
          "Best pillow for side sleepers! - Anita R.",
          "Reduced my neck pain significantly. - Rajiv S.",
          "Worth every penny for the comfort. - Meera K."
        ]
      },
      sizeOptions: []
    },
    {
      id: 2,
      name: "Fiber Pillows",
      price: 900,
      mrp: 1800,
      discountPercent: 50,
      category: "Pillows",
      rating: 4.5,
      imageUrl: "assets/Rest Cool/Pillows/Fiber Pillows/Fiber_Pillows_1.png",
      description: "Soft and fluffy fiber pillows for a cozy sleep experience.",
      colors: ["#5C3D2E", "#E0C097", "#B85C38"],
      images: [
        "assets/Rest Cool/Pillows/Fiber Pillows/Fiber_Pillows_1.png",
        "assets/Rest Cool/Pillows/Fiber Pillows/Fiber_Pillows_2.png",
        "assets/Rest Cool/Pillows/Fiber Pillows/Fiber_Pillows_3.png",
        "assets/Rest Cool/Pillows/Fiber Pillows/Fiber_Pillows_4.png",

      ],
      descriptionDetails: {
        model: "RC-2025-FIBER",
        features: [
          "Soft and fluffy fiber fill",
          "Hypoallergenic and dust mite resistant",
          "Machine washable cover",
          "Affordable and comfortable"
        ]
      },
      specifications: [
        { name: "Material", value: "Fiber" },
        { name: "Dimensions", value: "26\" x 18\"" }
      ],
      reviews: {
        rating: 4.4,
        count: 300,
        comments: [
          "Very soft and comfortable. - Priya T.",
          "Great value for money. - Amit R.",
          "Perfect for side sleepers. - Neha S."
        ]
      },
      sizeOptions: []
    },
    {
      id: 3,
      name: "Foam Pillows",
      price: 600,
      mrp: 1200,
      discountPercent: 50,
      category: "Pillows",
      rating: 4.6,
      imageUrl: "assets/Rest Cool/Pillows/Foam Pillows/Foam_Pillows_1.png",
      description: "High-quality foam pillows for neck and head support.",
      colors: ["#5C3D2E", "#E0C097", "#B85C38"],
      images: [
        "assets/Rest Cool/Pillows/Foam Pillows/Foam_Pillows_1.png",
        "assets/Rest Cool/Pillows/Foam Pillows/Foam_Pillows_4.png",
        "assets/Rest Cool/Pillows/Foam Pillows/Foam_Pillows_5.png",
        "assets/Rest Cool/Pillows/Foam Pillows/Foam_Pillows_6.png"
      ],
      descriptionDetails: {
        model: "RC-2025-FOAM",
        features: [
          "High-quality foam for support",
          "Hypoallergenic and dust mite resistant",
          "Breathable cover for cool sleep",
          "Durable and long-lasting"
        ]
      },
      specifications: [
        { name: "Material", value: "Foam" },
        { name: "Dimensions", value: "26\" x 18\"" }
      ],
      reviews: {
        rating: 4.5,
        count: 250,
        comments: [
          "Very supportive and comfortable. - Rajesh K.",
          "Great for neck pain relief. - Meera P.",
          "Worth the price. - Anil S."
        ]
      },
      sizeOptions: []
    },
    {
      id: 4,
      name: "Contour Pillows",
      price: 1060,
      mrp: 2120,
      discountPercent: 50,
      category: "Pillows",
      rating: 4.8,
      imageUrl: "assets/Rest Cool/Pillows/Contour Pillows/Contour_Pillows_2.jpg",
      description: "Ergonomic wave-contoured memory foam pillow engineered for cervical neck alignment and pressure relief.",
      colors: ["#5C3D2E", "#E0C097", "#B85C38"],
      images: [
        "assets/Rest Cool/Pillows/Contour Pillows/Contour_Pillows_2.jpg",
        "assets/Rest Cool/Pillows/Contour Pillows/Contour_Pillows_3.jpg",
        "assets/Rest Cool/Pillows/Contour Pillows/Contour_Pillows_4.jpg",
        "assets/Rest Cool/Pillows/Contour Pillows/Contour_Pillows_5.jpg"
      ],
      descriptionDetails: {
        model: "RC-2025-CONTOUR",
        features: [
          "Ergonomic wave contour design for cervical support",
          "High-density molded memory foam core",
          "Breathable knitted outer cover with mesh side panels",
          "Ideal for back and side sleepers"
        ]
      },
      specifications: [
        { name: "Material", value: "Contoured Memory Foam" },
        { name: "Dimensions", value: "24\" x 16\"" }
      ],
      reviews: {
        rating: 4.8,
        count: 140,
        comments: [
          "Relieved my cervical stiffness within a week. - Karthik M.",
          "Perfect contour height for neck support. - Sneha V."
        ]
      },
      sizeOptions: []
    },
    {
      id: 5,
      name: "Back Rest",
      price: 21999,
      mrp: 43998,
      discountPercent: 50,
      category: "Mattress",
      rating: 4.7,
      imageUrl: "assets/Rest Cool/Mattress/1/1_4.png",
      description: "Smooth knitted fabric (mixed with Aloe Vera Juice) with High GSM.  Rebonded + Super Soft (6\" variant),  Rebonded +  High Resilience Foam (8\" variant).",
      colors: ["#5C3D2E", "#E0C097", "#B85C38"],
      images: [
        "assets/Rest Cool/Mattress/1/1_1.png",
        "assets/Rest Cool/Mattress/1/1_2.png",
        "assets/Rest Cool/Mattress/1/1_3.png",
        "assets/Mattress Layers/Back Rest 6.png",
        "assets/Mattress Layers/Back Rest 8.png"
      ],
      descriptionDetails: {
        model: "Model-2",
        features: [
          "Smooth knitted fabric (mixed with Aloe Vera Juice) with High GSM",
          " Rebonded + Memory Layer + Super Soft (6\" variant)",
          " Rebonded + Memory Layer + Super Soft (8\" variant)",
          "7 Years Warranty"
        ]
      },
      specifications: [
        { name: "Warranty", value: "7 Years" },
        { name: "Fabric", value: "Smooth knitted fabric (mixed with Aloe Vera Juice) with High GSM" },
        { name: "Layer (6-inch)", value: " Rebonded + Memory Layer + Super Soft" },
        { name: "Layer (8-inch)", value: "Rebonded + Memory Layer + Super Soft" }
      ],
      sizeOptions: [
        { dimension: "72x30", inch6Price: 21999, inch8Price: 26399, inch6Mrp: 43998, inch8Mrp: 52798 },
        { dimension: "72x36", inch6Price: 21999, inch8Price: 26399, inch6Mrp: 43998, inch8Mrp: 52798 },
        { dimension: "75x36", inch6Price: 21999, inch8Price: 26399, inch6Mrp: 43998, inch8Mrp: 52798 },
        { dimension: "72x48", inch6Price: 21999, inch8Price: 26399, inch6Mrp: 43998, inch8Mrp: 52798 },
        { dimension: "75x48", inch6Price: 21999, inch8Price: 26399, inch6Mrp: 43998, inch8Mrp: 52798 },
        { dimension: "75x60", inch6Price: 21999, inch8Price: 26399, inch6Mrp: 43998, inch8Mrp: 52798 },
        { dimension: "75x72", inch6Price: 21999, inch8Price: 26399, inch6Mrp: 43998, inch8Mrp: 52798 },
        { dimension: "78x60", inch6Price: 21999, inch8Price: 26399, inch6Mrp: 43998, inch8Mrp: 52798 },
        { dimension: "78x72", inch6Price: 21999, inch8Price: 26399, inch6Mrp: 43998, inch8Mrp: 52798 }
      ],
      reviews: {
        rating: 4.7,
        count: 120,
        comments: [
          "Comfortable and supportive! - User1",
          "Great for back pain relief. - User2",
          "Good value for money. - User3"
        ]
      }
    },
    {
      id: 6,
      name: "Dual Rest",
      price: 23999,
      mrp: 47998,
      discountPercent: 50,
      category: "Mattress",
      rating: 4.8,
      imageUrl: "assets/Rest Cool/Mattress/3/3_1.png",
      description: "SOFT knitted fabric (mixed with Aloe Vera Juice) with High GSM.  High Resilience Foam +  Super Soft + Memory Foam (6\" variant), High Resilience Foam + Super Soft + 10mm Memory Foam (8\" variant).",
      colors: ["#5C3D2E", "#E0C097", "#B85C38"],
      images: [
        "assets/Rest Cool/Mattress/2/2_1.png",
        "assets/Rest Cool/Mattress/2/2_2.png",
        "assets/Rest Cool/Mattress/2/2_3.png",
        "assets/Mattress Layers/Dual Rest 6.png",
        "assets/Mattress Layers/Dual Rest 8.png"
      ],
      descriptionDetails: {
        model: "Model-1",
        features: [
          "SOFT knitted fabric (mixed with Aloe Vera Juice) with High GSM",
          "High Resilience Foam + Super Soft + Memory Foam (6\" variant)",
          " High Resilience Foam +  Super Soft + Memory Foam (8\" variant)",
          "15 Years Warranty"
        ]
      },
      specifications: [
        { name: "Warranty", value: "15 Years" },
        { name: "Fabric", value: "SOFT knitted fabric (mixed with Aloe Vera Juice) with High GSM" },
        { name: "Layer (6-inch)", value: "High Resilience Foam + Super Soft + 10mm Memory Foam" },
        { name: "Layer (8-inch)", value: "High Resilience Foam +  Super Soft + 10mm Memory Foam" }
      ],
      sizeOptions: [
        { dimension: "72x30", inch6Price: 23999, inch8Price: 28799, inch6Mrp: 47998, inch8Mrp: 57598 },
        { dimension: "72x36", inch6Price: 23999, inch8Price: 28799, inch6Mrp: 47998, inch8Mrp: 57598 },
        { dimension: "75x36", inch6Price: 23999, inch8Price: 28799, inch6Mrp: 47998, inch8Mrp: 57598 },
        { dimension: "72x48", inch6Price: 23999, inch8Price: 28799, inch6Mrp: 47998, inch8Mrp: 57598 },
        { dimension: "75x48", inch6Price: 23999, inch8Price: 28799, inch6Mrp: 47998, inch8Mrp: 57598 },
        { dimension: "75x60", inch6Price: 23999, inch8Price: 28799, inch6Mrp: 47998, inch8Mrp: 57598 },
        { dimension: "75x72", inch6Price: 23999, inch8Price: 28799, inch6Mrp: 47998, inch8Mrp: 57598 },
        { dimension: "78x60", inch6Price: 23999, inch8Price: 28799, inch6Mrp: 47998, inch8Mrp: 57598 }
      ],
      reviews: {
        rating: 4.8,
        count: 200,
        comments: [
          "Extremely comfortable and supportive! - User1",
          "Perfect for back pain relief. - User2",
          "Worth the investment for quality sleep. - User3"
        ]
      }
    },
    {
      id: 7,
      name: "Cool Rest",
      price: 25999,
      mrp: 51998,
      discountPercent: 50,
      category: "Mattress",
      rating: 4.8,
      imageUrl: "assets/Rest Cool/Mattress/2/2_5.png",
      description: "Soft knitted fabric (mixed with Aloe Vera Juice) with High GSM. High Resilience Foam +  Super Soft + Memory Foam (6\" variant), High Resilience Foam +  Super Soft + Memory Foam (8\" variant).",
      colors: ["#5C3D2E", "#E0C097", "#B85C38"],
      images: [
        "assets/Rest Cool/Mattress/3/3_1.png",
        "assets/Rest Cool/Mattress/3/3_3.png",
        "assets/Mattress Layers/Cool Rest 6.png",
        "assets/Mattress Layers/Cool Rest 8.png",
      ],
      descriptionDetails: {
        model: "Model-3",
        features: [
          "Soft knitted fabric (mixed with Aloe Vera Juice) with High GSM",
          " High Resilience Foam + Rebounded +  Latex Foam (6\" variant)",
          " High Resilience Foam + Rebounded +  Latex Foam (8\" variant)",
          "7 Years Warranty"
        ]
      },
      specifications: [
        { name: "Warranty", value: "7 Years" },
        { name: "Fabric", value: "Soft knitted fabric (mixed with Aloe Vera Juice) with High GSM" },
        { name: "Layer (6-inch)", value: " High Resilience Foam + Rebounded +  Latex Foam" },
        { name: "Layer (8-inch)", value: " High Resilience Foam + Rebounded +  Latex Foam" }
      ],
      sizeOptions: [
        { dimension: "72x30", inch6Price: 25999, inch8Price: 39999, inch6Mrp: 51998, inch8Mrp: 79998 },
        { dimension: "72x36", inch6Price: 25999, inch8Price: 39999, inch6Mrp: 51998, inch8Mrp: 79998 },
        { dimension: "75x36", inch6Price: 25999, inch8Price: 39999, inch6Mrp: 51998, inch8Mrp: 79998 },
        { dimension: "72x48", inch6Price: 25999, inch8Price: 39999, inch6Mrp: 51998, inch8Mrp: 79998 },
        { dimension: "75x48", inch6Price: 25999, inch8Price: 39999, inch6Mrp: 51998, inch8Mrp: 79998 },
        { dimension: "75x60", inch6Price: 25999, inch8Price: 39999, inch6Mrp: 51998, inch8Mrp: 79998 },
        { dimension: "75x72", inch6Price: 25999, inch8Price: 39999, inch6Mrp: 51998, inch8Mrp: 79998 },
        { dimension: "78x60", inch6Price: 25999, inch8Price: 39999, inch6Mrp: 51998, inch8Mrp: 79998 }
      ],
      reviews: {
        rating: 4.8,
        count: 150,
        comments: [
          "Very comfortable and cool! - User1",
          "Perfect for hot sleepers. - User2",
          "Great support and durability. - User3"
        ]
      }
    },
    {
      id: 8,
      name: "Gold Foam",
      price: 18999,
      mrp: 37998,
      discountPercent: 50,
      category: "Mattress",
      rating: 4.9,
      imageUrl: "assets/Rest Cool/Mattress/4/4_4.png",
      description: "Soft knitted fabric (mixed with Aloe Vera Juice) with High GSM.  High Density Foam (6\" variant),  High Density Foam (8\" variant).",
      colors: ["#5C3D2E", "#E0C097", "#B85C38"],
      images: [
        "assets/Rest Cool/Mattress/4/4_1.png",
        "assets/Rest Cool/Mattress/4/4_2.png",
        "assets/Rest Cool/Mattress/4/4_3.png",
        "assets/Rest Cool/Mattress/4/4_4.png",
        "assets/Mattress Layers/Gold Foam 6.png",
        "assets/Mattress Layers/Gold Foam 8.png"
      ],
      descriptionDetails: {
        model: "Model-4",
        features: [
          "Soft knitted fabric (mixed with Aloe Vera Juice) with High GSM",
          " High Density Foam (6\" variant)",
          " High Density Foam (8\" variant)",
          "5 Years Warranty"
        ]
      },
      specifications: [
        { name: "Warranty", value: "5 Years" },
        { name: "Fabric", value: "Soft knitted fabric (mixed with Aloe Vera Juice) with High GSM" },
        { name: "Layer (6-inch)", value: "High Density Foam" },
        { name: "Layer (8-inch)", value: "High Density Foam" }
      ],
      sizeOptions: [
        { dimension: "72x30", inch6Price: 18999, inch8Price: 23199, inch6Mrp: 37998, inch8Mrp: 46398 },
        { dimension: "72x36", inch6Price: 18999, inch8Price: 23199, inch6Mrp: 37998, inch8Mrp: 46398 },
        { dimension: "75x36", inch6Price: 18999, inch8Price: 23199, inch6Mrp: 37998, inch8Mrp: 46398 },
        { dimension: "72x48", inch6Price: 18999, inch8Price: 23199, inch6Mrp: 37998, inch8Mrp: 46398 },
        { dimension: "75x48", inch6Price: 18999, inch8Price: 23199, inch6Mrp: 37998, inch8Mrp: 46398 },
        { dimension: "75x60", inch6Price: 18999, inch8Price: 23199, inch6Mrp: 37998, inch8Mrp: 46398 },
        { dimension: "75x72", inch6Price: 18999, inch8Price: 23199, inch6Mrp: 37998, inch8Mrp: 46398 },
        { dimension: "78x60", inch6Price: 18999, inch8Price: 23199, inch6Mrp: 37998, inch8Mrp: 46398 }
      ],
      reviews: {
        rating: 4.9,
        count: 300,
        comments: [
          "Luxurious and comfortable! - User1",
          "Best sleep ever. - User2",
          "Worth every penny. - User3"
        ]
      }
    }, {
      id: 9,
      name: "Emerald Sofa (Blue Color)",
      price: 16000,
      mrp: 32000,
      discountPercent: 50,
      category: "Sofa",
      rating: 4.9,
      imageUrl: "assets/Sofas/1/2.png",
      description: "Soft knitted fabric (mixed with Aloe Vera Juice) with High GSM.  High Density Foam (6\" variant),  High Density Foam (8\" variant).",
      colors: ["#5C3D2E", "#E0C097", "#B85C38"],
      images: [
        "assets/Sofas/1/1.png",
        "assets/Sofas/1/2.png",
        "assets/Sofas/1/3 Measure.png",
        "assets/Sofas/1/3.png",
        "assets/Sofas/1/4.png",
        "assets/Sofas/1/5.png",
        "assets/Sofas/1/6.png"
      ],
      descriptionDetails: {
        model: "Model-4",
        features: [
          "Imported premium fabric with High GSM",
          "2 Years Warranty",
          "Cushioning - full foam - High density HR Foam"
        ]
      },
      specifications: [
        { name: "Warranty", value: "2 Years" },
        { name: "Fabric", value: "Good Fabric" },
        { name: "Cushion", value: "Foam" },
        { name: "Frame Material", value: "Wood" }
      ],
      sizeOptions: [],
      sofaOptions: [
        { name: "3 + 1 + 1 Set", price: 16000, mrp: 32000, description: "Complete sofa set with 3 seater, 1 single, and 1 single" },
        { name: "3 Seater", price: 8400, mrp: 16800, description: "3 seater sofa" },
        { name: "2 Seater", price: 6800, mrp: 13600, description: "2 seater sofa" }
      ],
      reviews: {
        rating: 4.9,
        count: 300,
        comments: [
          "Perfect balance of luxury and comfort - Harsha",
          "Transformed our living room completely - Ganesh",
          "Best investment for our home - Siva"
        ]
      }
    },
    {
      id: 10,
      name: "Diamond Sofa (Yellow Color)",
      price: 36000,
      mrp: 72000,
      discountPercent: 50,
      category: "Sofa",
      rating: 4.9,
      imageUrl: "assets/Sofas/2/1.png",
      description: "Soft knitted fabric (mixed with Aloe Vera Juice) with High GSM.  High Density Foam (6\" variant),  High Density Foam (8\" variant).",
      colors: ["#5C3D2E", "#E0C097", "#B85C38"],
      images: [
        "assets/Sofas/2/1.png",
        "assets/Sofas/2/2.png",
        "assets/Sofas/2/3.png",
        "assets/Sofas/2/4.png",
        "assets/Sofas/2/5_Mes.png",
        "assets/Sofas/2/5.png"
      ],
      descriptionDetails: {
        model: "Model-4",
        features: [
          "Imported premium fabric with High GSM",
          "2 Years Warranty",
          "Cushioning - full foam - High density HR Foam"
        ]
      },
      specifications: [
        { name: "Warranty", value: "2 Years" },
        { name: "Fabric", value: "Good and soft fabric" },
        { name: "Cushion", value: "Foam" },
        { name: "Frame Material", value: "Wood" }
      ],
      sizeOptions: [],
      sofaOptions: [
        { name: "Corner (9 × 7)", price: 36000, mrp: 72000, description: "Corner sofa 9 × 7 configuration" },
        { name: "Corner (7 × 7)", price: 32400, mrp: 64800, description: "Corner sofa 7 × 7 configuration" }
      ],
      reviews: {
        rating: 4.9,
        count: 300,
        comments: [
          "Perfect balance of luxury and comfort - Harsha",
          "Transformed our living room completely - Ganesh",
          "Best investment for our home - Siva"
        ]
      }
    },
    {
      id: 11,
      name: "Sapphire Sofa (Brown Color)",
      price: 36000,
      mrp: 72000,
      discountPercent: 50,
      category: "Sofa",
      rating: 4.9,
      imageUrl: "assets/Sofas/3/1.png",
      description: "Soft knitted fabric (mixed with Aloe Vera Juice) with High GSM.  High Density Foam (6\" variant),  High Density Foam (8\" variant).",
      colors: ["#5C3D2E", "#E0C097", "#B85C38"],
      images: [
        "assets/Sofas/3/1.png",
        "assets/Sofas/3/2.png",
        "assets/Sofas/3/3_measures.png",
        "assets/Sofas/3/3.png",
        "assets/Sofas/3/4.png",
        "assets/Sofas/3/5.png",
        "assets/Sofas/3/6.png"
      ],
      descriptionDetails: {
        model: "Model-4",
        features: [
          "Imported premium fabric with High GSM",
          "2 Years Warranty",
          "Cushioning - full foam - High density HR Foam"
        ]
      },
      specifications: [
        { name: "Warranty", value: "2 Years" },
        { name: "Fabric", value: "Good Fabric" },
        { name: "Cushion", value: "Foam" },
        { name: "Frame Material", value: "Wood" }
      ],
      sizeOptions: [],
      sofaOptions: [
        { name: "3 + 1 + 1 Set", price: 36000, mrp: 72000, description: "Complete sofa set with 3 seater, 1 single, and 1 single" },
        { name: "3 Seater", price: 18900, mrp: 37800, description: "3 seater sofa" },
        { name: "2 Seater", price: 15300, mrp: 30600, description: "2 seater sofa" }
      ],
      reviews: {
        rating: 4.9,
        count: 300,
        comments: [
          "Perfect balance of luxury and comfort - Harsha",
          "Transformed our living room completely - Ganesh",
          "Best investment for our home - Siva"
        ]
      }
    },
    {
      id: 12,
      name: "Ruby Sofa (Grey Color)",
      price: 18000,
      mrp: 36000,
      discountPercent: 50,
      category: "Sofa",
      rating: 4.9,
      imageUrl: "assets/Sofas/4/1.png",
      description: "Soft knitted fabric (mixed with Aloe Vera Juice) with High GSM.  High Density Foam (6\" variant),  High Density Foam (8\" variant).",
      colors: ["#5C3D2E", "#E0C097", "#B85C38"],
      images: [
        "assets/Sofas/4/1.png",
        "assets/Sofas/4/2.png",
        "assets/Sofas/4/3.png",
        "assets/Sofas/4/4.png",
        "assets/Sofas/4/5 Mes.png",
        "assets/Sofas/4/5.png",
        "assets/Sofas/4/6.png"
      ],
      descriptionDetails: {
        model: "Model-4",
        features: [
          "Imported premium fabric with High GSM",
          "2 Years Warranty",
          "Cushioning - full foam - High density HR Foam"
        ]
      },
      specifications: [
        { name: "Warranty", value: "2 Years" },
        { name: "Fabric", value: "Soft Fabric" },
        { name: "Cushion", value: "Foam" },
        { name: "Frame Material", value: "Wood" }
      ],
      sizeOptions: [],
      sofaOptions: [
        { name: "Lounge Sofa", price: 18000, mrp: 36000, description: "Full size lounge sofa" },
        { name: "Lounge (Small)", price: 16800, mrp: 33600, description: "Compact lounge sofa" }
      ],
      reviews: {
        rating: 4.9,
        count: 300,
        comments: [
          "Perfect balance of luxury and comfort - Harsha",
          "Transformed our living room completely - Ganesh",
          "Best investment for our home - Siva"
        ]
      }
    }
  ];



  getProducts(): Product[] {
    return [...this.products];
  }

  addToCart(product: Product, quantity: number = 1, selectedSize?: string, selectedPrice?: number) {
    const current = this.cart.getValue();
    const existingItem = current.find(item => item.product.id === product.id && item.selectedSize === selectedSize);
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      current.push({ product, quantity, selectedSize, selectedPrice });
    }
    this.cart.next([...current]);
  }

  removeFromCart(productId: number, selectedSize?: string) {
    let current = this.cart.getValue();
    current = current.filter(item => !(item.product.id === productId && item.selectedSize === selectedSize));
    this.cart.next(current);
  }

  updateQuantity(productId: number, quantity: number, selectedSize?: string) {
    let current = this.cart.getValue();
    const item = current.find(item => item.product.id === productId && item.selectedSize === selectedSize);
    if (item) {
      item.quantity = quantity;
      this.cart.next([...current]);
    }
  }

  getCartItems(): CartItem[] {
    return this.cart.getValue();
  }

  clearLocalCart() {
    this.cart.next([]);
  }
}
