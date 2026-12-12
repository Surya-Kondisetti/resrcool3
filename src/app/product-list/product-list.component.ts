import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, NavigationExtras } from '@angular/router';
import { ProductService } from '../service/product.service';
import { Product } from '../models/product';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  filtered: Product[] = [];
  searchKey: string = "";
  public filterCategory: any; // Corrected syntax

  selectedCategories: string[] = [];
  selectedDimensions: string[] = [];
  selectedInches: string[] = [];
  selectedRating: number | null = null;
  minPrice: number | null = null;
  maxPrice: number | null = null;

  currentPage = 1;
  itemsPerPage = 12;
  showMobileFilters = false;

  categories = ['Mattress', 'Sofa', 'Pillows'];
  dimensions = ['72x30', '72x36', '75x36', '72x48', '75x48', '75x60', '75x72', '78x60', '78x72'];
  inches = ['6-inch', '8-inch'];

  // Single selected values used for card price + passing to details
  selectedDimension: string | null = null;
  selectedInch: string | null = null;

  constructor(
    private productService: ProductService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.products = this.productService.getProducts();
    this.filtered = [...this.products];
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const rawCat = (params['category'] || '').toString().trim().toLowerCase();
      if (rawCat) {
        const matched = this.categories.find(
          c => c.toLowerCase() === rawCat || `${c.toLowerCase()}s` === rawCat
        );
        this.selectedCategories = matched ? [matched] : [];
      } else {
        this.selectedCategories = [];
      }
      this.filterProducts();
    });
  }


  // Category
  toggleCategory(cat: string) {
    if (this.selectedCategories.includes(cat)) {
      this.selectedCategories = this.selectedCategories.filter(c => c !== cat);
    } else {
      this.selectedCategories.push(cat);
    }
    this.filterProducts();
  }

  // Dimensions (only one active)
  toggleDimension(dim: string) {
    if (this.selectedDimensions.includes(dim)) {
      this.selectedDimensions = this.selectedDimensions.filter(d => d !== dim);
      this.selectedDimension = null;
    } else {
      this.selectedDimensions = [dim];
      this.selectedDimension = dim;
    }
    this.filterProducts();
  }

  // Inches (only one active)
  toggleInch(inch: string) {
    if (this.selectedInches.includes(inch)) {
      this.selectedInches = this.selectedInches.filter(i => i !== inch);
      this.selectedInch = null;
    } else {
      this.selectedInches = [inch];
      this.selectedInch = inch;
    }
    this.filterProducts();
  }

  // Main filter
  filterProducts() {
    this.filtered = this.products.filter(product => {
      const inCategory = this.selectedCategories.length
        ? this.selectedCategories.includes(product.category)
        : true;

      const inRating = this.selectedRating !== null
        ? product.rating >= this.selectedRating
        : true;

      const inMinPrice = this.minPrice != null
        ? (!product.sizeOptions
          ? product.price >= this.minPrice!
          : product.sizeOptions.some(
            opt => opt.inch6Price >= this.minPrice! || opt.inch8Price >= this.minPrice!
          ))
        : true;

      const inMaxPrice = this.maxPrice != null
        ? (!product.sizeOptions
          ? product.price <= this.maxPrice!
          : product.sizeOptions.some(
            opt => opt.inch6Price <= this.maxPrice! || opt.inch8Price <= this.maxPrice!
          ))
        : true;

      const inDimensions = this.selectedDimensions.length
        ? product.sizeOptions?.some(opt => this.selectedDimensions.includes(opt.dimension))
        : true;

      const inInches = this.selectedInches.length
        ? product.sizeOptions?.some(opt =>
          (this.selectedInches.includes('6-inch') && !!opt.inch6Price) ||
          (this.selectedInches.includes('8-inch') && !!opt.inch8Price)
        )
        : true;

      return inCategory && inRating && inMinPrice && inMaxPrice && inDimensions && inInches;
    });

    this.currentPage = 1;
  }

  // Price on card – uses currently selected dimension+inch or sofa option
  getProductPrice(product: Product): number {
    // For sofas: show first sofa option price
    if (product.category === 'Sofa' && product.sofaOptions && product.sofaOptions.length > 0) {
      return product.sofaOptions[0].price;
    }

    // For mattresses and other products with size options: use selected dimension/inch
    if (product.sizeOptions && product.sizeOptions.length > 0) {
      const sizeOption = this.selectedDimension
        ? product.sizeOptions.find(opt => opt.dimension === this.selectedDimension) || product.sizeOptions[0]
        : product.sizeOptions[0];

      if (this.selectedInch === '8-inch') {
        return sizeOption.inch8Price || sizeOption.inch6Price || product.price;
      }
      if (this.selectedInch === '6-inch') {
        return sizeOption.inch6Price || sizeOption.inch8Price || product.price;
      }
      return sizeOption.inch6Price || sizeOption.inch8Price || product.price;
    }

    // Fallback to base price
    return product.price;
  }

  getProductMrp(product: Product): number | null {
    if (product.category === 'Sofa' && product.sofaOptions && product.sofaOptions.length > 0) {
      return product.sofaOptions[0].mrp ?? product.mrp ?? null;
    }
    if (product.sizeOptions && product.sizeOptions.length > 0) {
      const sizeOption = this.selectedDimension
        ? product.sizeOptions.find(opt => opt.dimension === this.selectedDimension) || product.sizeOptions[0]
        : product.sizeOptions[0];
      if (this.selectedInch === '8-inch') {
        return sizeOption.inch8Mrp ?? product.mrp ?? null;
      }
      return sizeOption.inch6Mrp ?? product.mrp ?? null;
    }
    return product.mrp ?? null;
  }

  // Pagination helpers
  get paginatedProducts(): Product[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    return this.filtered.slice(startIndex, startIndex + this.itemsPerPage);
  }

  get totalPages(): number {
    return Math.ceil(this.filtered.length / this.itemsPerPage);
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  // Navigate to details with state
  viewProductDetails(productId: number) {
    const product = this.products.find(p => p.id === productId);
    const navigationExtras: NavigationExtras = {
      state: {
        selectedDimension: this.selectedDimension,
        selectedInch: this.selectedInch,
        // For sofas, pass the first sofa option to match the price shown in list
        selectedSofaOption: product?.category === 'Sofa' && product?.sofaOptions && product.sofaOptions.length > 0
          ? product.sofaOptions[0].name
          : undefined
      }
    };
    this.router.navigate(['/product-details', productId], navigationExtras);
  }

  resetFilters() {
    this.selectedCategories = [];
    this.selectedDimensions = [];
    this.selectedInches = [];
    this.selectedDimension = null;
    this.selectedInch = null;
    this.selectedRating = null;
    this.minPrice = null;
    this.maxPrice = null;
    if (this.route.snapshot.queryParams['category']) {
      this.router.navigate(['/product-list']);
    }
    this.filterProducts();
  }

  toggleMobileFilters() {
    this.showMobileFilters = !this.showMobileFilters;
  }
}
