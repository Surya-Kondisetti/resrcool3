import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/service/auth.service';
import { CartItem } from 'src/app/models/cart-item';
import { ProductService } from 'src/app/service/product.service';

declare const bootstrap: any;

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.css']
})
export class NavbarComponent implements OnInit {
  cartItemCount = 0;
  cartItems: CartItem[] = [];
  isLoggedIn = false;

  constructor(
    private productService: ProductService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    this.productService.cart$.subscribe(cart => {
      this.cartItems = cart;
      this.cartItemCount = cart.reduce((total, item) => total + item.quantity, 0);
    });

    // Subscribe to authentication state
    this.authService.isLoggedIn$.subscribe(isLoggedIn => {
      this.isLoggedIn = isLoggedIn;
    });
  }

  removeFromCart(productId: number) {
    this.productService.removeFromCart(productId);
  }

  increaseQuantity(productId: number) {
    const item = this.cartItems.find(item => item.product.id === productId);
    if (item) {
      this.productService.updateQuantity(productId, item.quantity + 1);
    }
  }

  decreaseQuantity(productId: number) {
    const item = this.cartItems.find(item => item.product.id === productId);
    if (item && item.quantity > 1) {
      this.productService.updateQuantity(productId, item.quantity - 1);
    }
  }

  getTotalPrice() {
    return this.cartItems.reduce((total, item) => {
      const itemPrice = item.selectedPrice || item.product.price || 0;
      return total + itemPrice * item.quantity;
    }, 0);
  }

  onSearch() {
    this.closeOffcanvas();
    this.router.navigate(['/product-list']);
  }

  closeOffcanvas() {
    const offcanvasEl = document.getElementById('offcanvasNavbar');
    if (offcanvasEl && typeof bootstrap !== 'undefined' && bootstrap.Offcanvas) {
      const instance = bootstrap.Offcanvas.getInstance(offcanvasEl);
      if (instance) {
        instance.hide();
      }
    }
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
