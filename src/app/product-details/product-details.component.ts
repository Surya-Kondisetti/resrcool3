import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../service/product.service';
import { Product } from '../models/product';

@Component({
  selector: 'app-product-details',
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.css']
})
export class ProductDetailsComponent implements OnInit {
  selectedTab: string = 'Description';
  selectedImage: string = '';
  product!: Product;
  selectedDimension: string = '';
  selectedInch: string = '6-inch';
  selectedPrice: number = 0;
  selectedMrp: number | null = null;
  selectedDiscount: number | null = null;
  selectedSofaOption: string = ''; // For sofa feature selection

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private productService: ProductService
  ) { }

  ngOnInit() {
    this.route.params.subscribe(params => {
      const productId = +params['id'];
      const found = this.productService.getProducts().find(p => p.id === productId);
      if (!found) {
        this.router.navigate(['/not-found']);
        return;
      }
      this.product = found;
      this.selectedImage = this.product.images[0];

      // Ensure required properties exist (defensive programming)
      if (!this.product.reviews) {
        this.product.reviews = { rating: 0, count: 0, comments: [] };
      }
      if (!this.product.descriptionDetails) {
        this.product.descriptionDetails = { model: '', features: [] };
      }
      if (!this.product.specifications) {
        this.product.specifications = [];
      }

      // Get navigation state
      const routerNav = this.router.getCurrentNavigation();
      const navState = (routerNav && routerNav.extras && routerNav.extras.state)
        ? routerNav.extras.state
        : history.state as {
          selectedDimension?: string;
          selectedInch?: string;
          selectedSofaOption?: string;
        };

      // Initialize based on product category
      if (this.product.category === 'Sofa') {
        // For sofas: use sofa options
        if (this.product.sofaOptions && this.product.sofaOptions.length > 0) {
          // Use passed state if available, otherwise use first option
          this.selectedSofaOption = navState?.selectedSofaOption || this.product.sofaOptions[0].name;
        }
        // Clear dimension/inch for sofas
        this.selectedDimension = '';
        this.selectedInch = '';
      } else if (this.product.category === 'Mattress') {
        // For mattresses: support passed size/inch or default to 6-inch
        this.selectedDimension = navState?.selectedDimension || (this.product.sizeOptions?.[0]?.dimension || '');
        this.selectedInch = navState?.selectedInch || '6-inch';
        this.selectedSofaOption = '';
      } else {
        // For pillows and other products: use size options
        if (navState?.selectedDimension && navState?.selectedInch) {
          this.selectedDimension = navState.selectedDimension;
          this.selectedInch = navState.selectedInch;
        } else if (this.product.sizeOptions && this.product.sizeOptions.length > 0) {
          this.selectedDimension = this.product.sizeOptions[0].dimension;
          this.selectedInch = '6-inch';
        } else {
          this.selectedDimension = '';
          this.selectedInch = '';
        }
        // Clear sofa option for non-sofas
        this.selectedSofaOption = '';
      }

      this.updatePrice();
    });
  }

  selectTab(tab: string) {
    this.selectedTab = tab;
  }

  changeImage(img: string) {
    this.selectedImage = img;
  }

  updatePrice() {
    this.selectedDiscount = this.product.discountPercent ?? null;

    // For sofa products, use sofa options only
    if (this.product.category === 'Sofa') {
      if (this.product.sofaOptions && this.product.sofaOptions.length > 0) {
        const selectedSofa = this.product.sofaOptions.find(option => option.name === this.selectedSofaOption);
        if (selectedSofa) {
          this.selectedPrice = selectedSofa.price;
          this.selectedMrp = selectedSofa.mrp ?? this.product.mrp ?? null;
          return;
        }
      }
      // Fallback to base price if no sofa option selected
      this.selectedPrice = this.product.price;
      this.selectedMrp = this.product.mrp ?? null;
      return;
    }

    // For mattresses: use selected dimension/inch (defaults to 6-inch)
    if (this.product.category === 'Mattress') {
      if (this.product.sizeOptions && this.product.sizeOptions.length > 0) {
        const selectedOption =
          this.product.sizeOptions.find(opt => opt.dimension === this.selectedDimension) ||
          this.product.sizeOptions[0];
        if (selectedOption) {
          const is8Inch = this.selectedInch === '8-inch';
          this.selectedPrice = is8Inch ? selectedOption.inch8Price : selectedOption.inch6Price;
          this.selectedMrp = (is8Inch ? selectedOption.inch8Mrp : selectedOption.inch6Mrp) ?? this.product.mrp ?? null;
          return;
        }
      }
      // Fallback to base price
      this.selectedPrice = this.product.price;
      this.selectedMrp = this.product.mrp ?? null;
      return;
    }

    // For pillows and other products with size options, use size options
    if (this.product.sizeOptions && this.product.sizeOptions.length > 0 && this.selectedDimension) {
      const selectedOption = this.product.sizeOptions.find(
        option => option.dimension === this.selectedDimension
      );
      if (selectedOption) {
        const is6Inch = this.selectedInch === '6-inch';
        this.selectedPrice = is6Inch
          ? selectedOption.inch6Price
          : selectedOption.inch8Price;
        this.selectedMrp = (is6Inch ? selectedOption.inch6Mrp : selectedOption.inch8Mrp) ?? this.product.mrp ?? null;
        return;
      }
    }

    // Fallback to base price
    this.selectedPrice = this.product.price;
    this.selectedMrp = this.product.mrp ?? null;
  }

  selectInch(inch: string) {
    this.selectedInch = inch;
    this.updatePrice();
  }

  selectSofaOption(optionName: string) {
    this.selectedSofaOption = optionName;
    this.updatePrice();
  }

  addToCart() {
    let selectedSize: string;

    // For sofa products, use sofa option name
    if (this.product.category === 'Sofa') {
      if (this.selectedSofaOption) {
        selectedSize = this.selectedSofaOption;
      } else {
        alert('Please select a sofa configuration');
        return;
      }
    } else if (this.product.category === 'Mattress') {
      selectedSize = this.selectedInch || '6-inch';
    } else {
      // For pillows and other products with size options
      if (this.product.sizeOptions && this.product.sizeOptions.length > 0) {
        if (this.selectedDimension && this.selectedInch) {
          selectedSize = `${this.selectedInch} ${this.selectedDimension}`;
        } else {
          selectedSize = 'Standard';
        }
      } else {
        // For products without size options
        selectedSize = 'Standard';
      }
    }

    this.productService.addToCart(this.product, 1, selectedSize, this.selectedPrice);
    alert('Item added to cart');
    this.router.navigate(['/cart']);
  }
}
