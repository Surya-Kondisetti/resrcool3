import { Component, NgZone, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import { CartItem } from '../models/cart-item';
import { ProductService } from '../service/product.service';
import { AuthService } from '../service/auth.service';
import { OtpService } from '../service/otp.service';
import { EmailService } from '../service/email.service';
import { SupabaseService } from '../service/supabase.service';
import { environment } from '../../environments/environment';

declare var Razorpay: any;

@Component({
  selector: 'app-cart',
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit, OnDestroy {
  private razorpayCheckInterval: any;
  private rzpPollInterval: any = null;
  private subs = new Subscription();
  private rzpInstance: any = null;
  private paymentHandled = false;

  cartItems: CartItem[] = [];
  customerName = '';
  customerEmail = '';
  customerPhone = '';
  phoneNumber = '';
  customerPassword = '';
  selectedCountryCode = '+91';
  customerPincode = '';
  customerState = '';
  customerCountry = 'India';
  customerAddress = '';
  customerSecondaryPhone = '';
  otpSent = false;
  otpVerified = false;
  enteredOtp = '';
  loading = false;
  razorpayLoaded = false;
  isLoggedIn = false;
  paymentSuccessData: { orderId: string; paymentId: string; totalPrice: number } | null = null;

  constructor(
    private router: Router,
    public productService: ProductService,
    private authService: AuthService,
    private supabase: SupabaseService,
    private otpService: OtpService,
    private emailService: EmailService,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.cartItems = this.productService.getCartItems();
    this.checkRazorpay();

    this.subs.add(
      this.authService.isLoggedIn$.subscribe(async loggedIn => {
        this.isLoggedIn = loggedIn;
        if (loggedIn) {
          const user = await this.authService.getCurrentUser();
          if (user?.id) {
            await this.loadUserAddresses(user.id);
          }
        }
      })
    );

    this.subs.add(
      this.authService.getProfile().subscribe(profile => {
        if (profile) {
          this.customerName = profile.name || this.customerName;
          this.customerEmail = profile.email || this.customerEmail;
          this.customerPhone = profile.phone || this.customerPhone;

          if (profile.phone) {
            const phoneStr = profile.phone.toString().trim();
            if (phoneStr.startsWith('+')) {
              const matchedCode = [
                '+971', '+966', '+965', '+974', '+968', '+973', '+852', '+886', '+880', '+977',
                '+234', '+254', '+351', '+358', '+964', '+961', '+962', '+972', '+91', '+44',
                '+61', '+64', '+65', '+60', '+62', '+63', '+66', '+84', '+86', '+81', '+82',
                '+92', '+94', '+27', '+20', '+49', '+33', '+39', '+34', '+31', '+32', '+41',
                '+43', '+46', '+47', '+45', '+48', '+90', '+98', '+55', '+52', '+54', '+56',
                '+57', '+1', '+7'
              ].find(code => phoneStr.startsWith(code));
              if (matchedCode) {
                this.selectedCountryCode = matchedCode;
                this.phoneNumber = phoneStr.substring(matchedCode.length);
              } else {
                this.phoneNumber = phoneStr;
              }
            } else {
              this.phoneNumber = phoneStr;
              this.customerPhone = `${this.selectedCountryCode}${phoneStr}`;
            }
          }
        }
      })
    );
  }

  async loadUserAddresses(userId: string): Promise<void> {
    try {
      const { data, error } = await this.supabase.client
        .from('user_addresses')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1);

      if (!error && data && data.length > 0) {
        const latestAddress = data[0];
        this.customerAddress = latestAddress.address || this.customerAddress;
        this.customerPincode = latestAddress.pincode || this.customerPincode;
        this.customerState = latestAddress.state || this.customerState;
        this.customerCountry = latestAddress.country || this.customerCountry;
        this.customerSecondaryPhone = latestAddress.secondary_phone || this.customerSecondaryPhone;
      }
    } catch (err) {
      console.warn('Could not load saved addresses:', err);
    }
  }

  checkRazorpay(): void {
    if (typeof (window as any).Razorpay !== 'undefined') {
      this.razorpayLoaded = true;
      return;
    }

    if (!document.querySelector('script[src*="checkout.razorpay.com/v1/checkout.js"]')) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => {
        this.ngZone.run(() => {
          this.razorpayLoaded = true;
        });
      };
      document.body.appendChild(script);
    }

    this.razorpayCheckInterval = setInterval(() => {
      if (typeof (window as any).Razorpay !== 'undefined') {
        this.ngZone.run(() => {
          this.razorpayLoaded = true;
        });
        clearInterval(this.razorpayCheckInterval);
      }
    }, 200);
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
    if (this.razorpayCheckInterval) {
      clearInterval(this.razorpayCheckInterval);
    }
    this.stopRazorpayPolling();
  }

  private stopRazorpayPolling(): void {
    if (this.rzpPollInterval) {
      clearInterval(this.rzpPollInterval);
      this.rzpPollInterval = null;
    }
  }

  getTotalPrice(): number {
    return this.cartItems.reduce((total, item) => {
      const itemPrice = item.selectedPrice || item.product.price;
      return total + itemPrice * item.quantity;
    }, 0);
  }

  getItemTotal(item: CartItem): number {
    const itemPrice = item.selectedPrice || item.product.price;
    return itemPrice * item.quantity;
  }

  updateQuantity(productId: number, quantity: number, selectedSize?: string): void {
    if (quantity <= 0) {
      this.productService.removeFromCart(productId, selectedSize);
    } else {
      this.productService.updateQuantity(productId, quantity, selectedSize);
    }
    this.cartItems = this.productService.getCartItems();
  }

  async sendOtp(): Promise<void> {
    const rawPhone = (this.phoneNumber || '').toString().trim();
    const email = (this.customerEmail || '').trim();

    if (!email) {
      alert('Please enter your email address to receive the verification OTP.');
      return;
    }

    if (!rawPhone) {
      alert('Please enter your phone number');
      return;
    }

    if (!/^\d+$/.test(rawPhone)) {
      alert('Phone number should contain only digits');
      return;
    }

    this.customerPhone = `${this.selectedCountryCode}${rawPhone}`;
    this.loading = true;

    try {
      await this.otpService.generateAndSaveOtp(email, this.customerPhone);
      this.ngZone.run(() => {
        this.loading = false;
        this.otpSent = true;
        alert(`A 6-digit verification OTP has been sent to ${email}!`);
      });
    } catch (error: any) {
      this.ngZone.run(() => {
        this.loading = false;
        alert('Failed to send OTP: ' + (error?.message || error));
      });
    }
  }

  verifyOtp(): void {
    if (!this.enteredOtp || this.enteredOtp.trim().length !== 6) {
      alert('Please enter a valid 6-digit OTP');
      return;
    }

    this.loading = true;
    this.otpService.verifyOtp(this.customerPhone, this.enteredOtp.trim()).subscribe({
      next: () => {
        this.ngZone.run(() => {
          this.loading = false;
          this.otpVerified = true;
          alert('Verification successful! Please enter your delivery address.');
        });
      },
      error: (err) => {
        this.ngZone.run(() => {
          this.loading = false;
          alert(err?.message || 'OTP verification failed.');
        });
      }
    });
  }

  createAccountFromCheckout(): void {
    if (!this.customerEmail || !this.customerName || !this.customerPassword) {
      alert('Please provide name, email and a password to create an account.');
      return;
    }

    const userPayload = {
      name: this.customerName,
      email: this.customerEmail,
      password: this.customerPassword,
      phone: this.customerPhone || this.phoneNumber
    };

    this.authService.register(userPayload).subscribe({
      next: () => {
        alert('Account created and signed in. You can access your Dashboard.');
      },
      error: (err) => {
        console.error('Account creation failed', err);
        alert('Account creation failed: ' + (err?.message || err));
      }
    });
  }

  goToLogin(): void {
    this.router.navigate(['/login'], { queryParams: { returnUrl: '/cart' } });
  }

  goToRegister(): void {
    this.router.navigate(['/register'], { queryParams: { returnUrl: '/cart' } });
  }

  proceedToPayment(event?: Event): void {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }

    if (!this.isLoggedIn || !this.authService.isAuthenticated()) {
      Swal.fire({
        icon: 'warning',
        title: 'Login Required',
        text: 'Please log in to your account before making a payment.',
        showCancelButton: true,
        confirmButtonText: 'Go to Login',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#3279F0'
      }).then(res => {
        if (res.isConfirmed) {
          this.goToLogin();
        }
      });
      return;
    }

    const rawPhone = (this.phoneNumber || '').toString().replace(/\s+/g, '').trim();
    this.customerPhone = rawPhone
      ? (rawPhone.startsWith('+') ? rawPhone : `${this.selectedCountryCode}${rawPhone}`)
      : '';

    const name = (this.customerName || '').trim();
    const email = (this.customerEmail || '').trim();
    const phone = (this.customerPhone || '').trim();
    const pincode = (this.customerPincode || '').toString().trim();
    const state = (this.customerState || '').trim();
    const address = (this.customerAddress || '').trim();

    const missingFields: string[] = [];
    if (!name) missingFields.push('Name');
    if (!email) missingFields.push('Email');
    if (!phone) missingFields.push('Phone Number');
    if (!pincode) missingFields.push('Pincode');
    if (!state) missingFields.push('State');
    if (!address) missingFields.push('Address');

    if (missingFields.length > 0) {
      alert(`Please fill in all required fields: ${missingFields.join(', ')}.`);
      return;
    }

    if (this.cartItems.length === 0) {
      alert('Your cart is empty.');
      return;
    }

    const RazorpayCtor = (window as any).Razorpay || (typeof Razorpay !== 'undefined' ? Razorpay : null);
    if (!RazorpayCtor) {
      alert('Payment gateway is still loading or blocked by browser extensions. Please refresh and try again.');
      this.checkRazorpay();
      return;
    }

    const orderId = this.generateUniqueOrderId();
    const totalAmount = this.getTotalPrice();

    this.openRazorpayCheckout(orderId, totalAmount);
  }

  private generateUniqueOrderId(): string {
    const now = new Date();
    const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let randomPart = '';
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const bytes = new Uint8Array(6);
      crypto.getRandomValues(bytes);
      for (let i = 0; i < bytes.length; i++) {
        randomPart += chars[bytes[i] % chars.length];
      }
    } else {
      randomPart = Math.random().toString(36).substring(2, 8).toUpperCase();
    }
    const timeSuffix = Date.now().toString(36).slice(-3).toUpperCase();
    return `RC-${datePart}-${randomPart}${timeSuffix}`;
  }

  private async createBackendRazorpayOrder(
    amountInPaise: number,
    orderId: string,
    customer: any
  ): Promise<{ orderId?: string; keyId?: string; configured?: boolean }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          amountInPaise,
          receipt: orderId,
          notes: {
            order_id: orderId,
            customer_email: customer.email,
            customer_phone: customer.phone
          }
        })
      });
      if (!response.ok) {
        return {};
      }
      return await response.json();
    } catch (err) {
      console.warn('Could not create backend Razorpay order, using direct checkout:', err);
      return {};
    } finally {
      clearTimeout(timer);
    }
  }

  private async checkBackendRazorpayStatus(rzpOrderId: string): Promise<{ paid?: boolean; paymentId?: string }> {
    try {
      const response = await fetch(`/api/razorpay/status?orderId=${encodeURIComponent(rzpOrderId)}`);
      if (!response.ok) {
        return {};
      }
      return await response.json();
    } catch {
      return {};
    }
  }

  private handleSuccessfulPayment(paymentId: string, orderDetails: any, orderId: string): void {
    if (this.paymentHandled) return;
    this.paymentHandled = true;
    this.stopRazorpayPolling();
    try {
      if (this.rzpInstance && typeof this.rzpInstance.close === 'function') {
        this.rzpInstance.close();
      }
    } catch {
      // Modal may already be closed
    }
    this.saveOrder(orderDetails, paymentId, orderId);
  }

  private startRazorpayStatusPolling(rzpOrderId: string, orderDetails: any, orderId: string): void {
    this.stopRazorpayPolling();
    let inFlight = false;
    this.rzpPollInterval = setInterval(async () => {
      if (this.paymentHandled || inFlight) return;
      inFlight = true;
      try {
        const statusData = await this.checkBackendRazorpayStatus(rzpOrderId);
        if (statusData?.paid && !this.paymentHandled) {
          const recoveredPaymentId = statusData.paymentId || `pay_${Date.now()}`;
          this.ngZone.run(() => {
            console.log('Razorpay payment confirmed via order status polling:', statusData);
            this.handleSuccessfulPayment(recoveredPaymentId, orderDetails, orderId);
          });
        }
      } finally {
        inFlight = false;
      }
    }, 3000);
  }

  async openRazorpayCheckout(orderId: string, totalAmount: number): Promise<void> {
    if (!this.isLoggedIn || !this.authService.isAuthenticated()) {
      alert('Please log in before proceeding to payment.');
      this.goToLogin();
      return;
    }

    const orderDetails = {
      items: this.cartItems,
      totalPrice: totalAmount,
      customer: {
        name: this.customerName.trim(),
        email: this.customerEmail.trim(),
        phone: this.customerPhone.replace(/\s+/g, ''),
        secondaryPhone: this.customerSecondaryPhone.trim(),
        pincode: this.customerPincode.toString().trim(),
        state: this.customerState.trim(),
        country: (this.customerCountry || 'India').trim(),
        address: this.customerAddress.trim()
      }
    };

    const RazorpayCtor = (window as any).Razorpay || Razorpay;
    const amountInPaise = Math.round(Number(totalAmount) * 100);
    if (!amountInPaise || amountInPaise < 100) {
      alert('Minimum payable amount is ₹1.00.');
      return;
    }

    this.paymentHandled = false;
    this.stopRazorpayPolling();
    this.loading = true;

    const rzpOrderData = await this.createBackendRazorpayOrder(amountInPaise, orderId, orderDetails.customer);
    const rzpOrderId = rzpOrderData?.orderId || '';
    const razorpayKey = rzpOrderData?.keyId || environment.razorpay.keyId;

    if (!rzpOrderId && rzpOrderData?.configured === false) {
      console.warn('RAZORPAY_KEY_SECRET not set on server; UPI QR polling fallback unavailable until configured.');
    }

    this.loading = false;
    const logoUrl = `${window.location.origin}/assets/navbarlcons/restcool.png`;

    const options: any = {
      key: razorpayKey,
      amount: amountInPaise,
      currency: 'INR',
      name: 'Rest Cool Furnishings',
      description: `Payment for ${this.cartItems.length} items`,
      image: logoUrl,
      ...(rzpOrderId ? { order_id: rzpOrderId } : {}),
      handler: (response: any) => {
        this.ngZone.run(() => {
          const paymentId = response?.razorpay_payment_id || `pay_${Date.now()}`;
          console.log('Razorpay payment success:', response);
          this.handleSuccessfulPayment(paymentId, orderDetails, orderId);
        });
      },
      prefill: {
        name: orderDetails.customer.name,
        email: orderDetails.customer.email,
        contact: orderDetails.customer.phone
      },
      notes: {
        order_id: orderId,
        address: orderDetails.customer.address
      },
      theme: { color: '#3279F0' },
      modal: {
        escape: false,
        ondismiss: async () => {
          this.stopRazorpayPolling();
          if (this.paymentHandled) return;

          if (rzpOrderId) {
            const finalStatus = await this.checkBackendRazorpayStatus(rzpOrderId);
            if (finalStatus?.paid) {
              this.ngZone.run(() => {
                this.handleSuccessfulPayment(
                  finalStatus.paymentId || `pay_${Date.now()}`,
                  orderDetails,
                  orderId
                );
              });
              return;
            }
          }

          this.ngZone.run(() => {
            if (this.paymentHandled) return;
            this.loading = false;
            Swal.fire({
              icon: 'info',
              title: 'Payment Cancelled',
              text: 'Your payment window was closed before completing payment.',
              confirmButtonColor: '#3279F0'
            });
          });
        }
      }
    };

    try {
      this.rzpInstance = new RazorpayCtor(options);
      this.rzpInstance.on('payment.failed', (response: any) => {
        this.ngZone.run(() => {
          this.stopRazorpayPolling();
          this.loading = false;
          const desc = response?.error?.description || response?.error?.reason || 'Payment failed.';
          console.error('Razorpay payment.failed:', response?.error || response);
          Swal.fire({
            icon: 'error',
            title: 'Payment Failed',
            text: desc,
            confirmButtonColor: '#3279F0'
          });
        });
      });
      this.rzpInstance.open();
      if (rzpOrderId) {
        this.startRazorpayStatusPolling(rzpOrderId, orderDetails, orderId);
      }
    } catch (err: any) {
      this.stopRazorpayPolling();
      console.error('Error opening Razorpay checkout:', err);
      alert('Unable to open Razorpay checkout: ' + (err?.message || err));
    }
  }

  async saveOrder(orderDetails: any, paymentId: string, orderId: string): Promise<void> {
    this.loading = true;
    this.paymentSuccessData = {
      orderId,
      paymentId,
      totalPrice: Number(orderDetails.totalPrice) || 0
    };

    // Show immediate non-blocking confirmation UI while DB & email complete
    Swal.fire({
      icon: 'success',
      title: 'Payment Received!',
      html: `Confirming Order <strong>#${orderId}</strong>...<br/><small>Payment ID: ${paymentId}</small>`,
      allowOutsideClick: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    const currentUser = await this.authService.getCurrentUser();
    await this.saveOrderToDatabase(orderDetails, paymentId, orderId, currentUser);
  }

  private async saveOrderToDatabase(orderDetails: any, paymentId: string, orderId: string, user: any): Promise<void> {
    const isAuthenticatedUser = !!(user && user.id);
    const normalizedItems = (orderDetails.items || []).map((item: CartItem) => {
      const unitPrice = item.selectedPrice || item.product?.price || 0;
      const qty = item.quantity || 1;
      const imageUrl = (item.product?.images && item.product.images.length > 0)
        ? item.product.images[0]
        : (item.product?.imageUrl || '');

      return {
        productId: item.product?.id ?? null,
        name: item.product?.name || 'Product',
        category: item.product?.category || 'General',
        imageUrl,
        selectedSize: item.selectedSize || 'Standard',
        quantity: qty,
        unitPrice,
        totalPrice: unitPrice * qty,
        product: item.product
      };
    });

    const c = orderDetails.customer || {};
    const formattedAddress = [c.address, c.state, c.pincode, c.country].filter(Boolean).join(', ');
    const createdAt = new Date().toISOString();

    const orderData = {
      ...orderDetails,
      items: normalizedItems,
      deliveryAddress: formattedAddress,
      paymentId,
      userId: isAuthenticatedUser ? user.id : null,
      orderId,
      status: 'confirmed',
      createdAt
    };

    const buildOrderRow = (uid: string | null) => ({
      order_id: orderId,
      user_id: uid,
      customer_email: (c.email || '').trim(),
      payment_id: paymentId,
      status: 'confirmed',
      total_price: Number(orderDetails.totalPrice) || 0,
      delivery_address: formattedAddress,
      customer: c,
      items: normalizedItems,
      created_at: createdAt
    });

    const saveDbTask = async () => {
      let { error: orderErr } = await this.supabase.client
        .from('orders')
        .insert(buildOrderRow(isAuthenticatedUser ? user.id : null));

      if (orderErr && isAuthenticatedUser) {
        const retryRes = await this.supabase.client
          .from('orders')
          .insert(buildOrderRow(null));
        orderErr = retryRes.error;
      }

      if (orderErr) {
        throw orderErr;
      }

      if (isAuthenticatedUser) {
        try {
          await this.supabase.client.from('user_addresses').insert({
            user_id: user.id,
            address: c.address || '',
            pincode: c.pincode || '',
            state: c.state || '',
            country: c.country || 'India',
            secondary_phone: c.secondaryPhone || ''
          });
        } catch (addrErr) {
          console.warn('Could not save user_addresses row:', addrErr);
        }
      }
    };

    const [dbOutcome] = await Promise.allSettled([
      saveDbTask(),
      this.emailService.sendOrderNotification(orderData)
    ]);

    const dbErrorMsg = dbOutcome.status === 'rejected'
      ? (dbOutcome.reason?.message || 'Order saved via email; database sync pending.')
      : null;

    if (dbErrorMsg) {
      console.error('Supabase save order warning:', dbOutcome);
    }

    this.ngZone.run(async () => {
      this.productService.clearLocalCart();
      this.cartItems = [];
      this.loading = false;

      await Swal.fire({
        icon: 'success',
        title: 'Payment Successful!',
        html: `
          <div style="text-align:left;font-size:14px;line-height:1.6;">
            <div><strong>Order ID:</strong> ${orderId}</div>
            <div><strong>Payment ID:</strong> ${paymentId}</div>
            <div><strong>Amount Paid:</strong> ₹${orderDetails.totalPrice}</div>
            ${dbErrorMsg ? `<div style="margin-top:8px;color:#b45309;font-size:12px;">Note: ${dbErrorMsg}</div>` : ''}
          </div>
        `,
        confirmButtonText: isAuthenticatedUser ? 'Go to My Dashboard' : 'Continue Shopping',
        confirmButtonColor: '#166BDB'
      });

      if (isAuthenticatedUser) {
        this.router.navigate(['/dashboard'], { queryParams: { paymentSuccess: 'true' } });
      } else {
        this.router.navigate(['/']);
      }
    });
  }
}
