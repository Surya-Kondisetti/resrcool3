import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { AuthService } from '../service/auth.service';
import { SupabaseService } from '../service/supabase.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  orders: any[] = [];
  recent: any[] = [];
  previous: any[] = [];
  user: any = null;
  showPaymentSuccess = false;

  loading = false;
  ordersLoading = true;
  expanded: { [key: string]: boolean } = {};

  private subscriptions: Subscription = new Subscription();
  private currentUserId: string | null = null;
  private paymentAlertShown = false;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private supabase: SupabaseService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.subscriptions.add(
      this.route.queryParams.subscribe(params => {
        if (params['paymentSuccess'] === 'true') {
          this.showPaymentSuccess = true;

          if (!this.paymentAlertShown) {
            this.paymentAlertShown = true;
            setTimeout(() => {
              alert('🎉 Payment Successful!\n\nYour order has been confirmed and is being processed.\nThank you for shopping with us!');
              this.router.navigate(['/dashboard'], { queryParams: {}, replaceUrl: true });
            }, 150);
          }

          if (this.currentUserId) {
            this.fetchUserOrders(this.currentUserId, this.user?.email);
          }
        }
      })
    );

    this.subscriptions.add(
      this.router.events.pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd)
      ).subscribe((event: NavigationEnd) => {
        if (event.urlAfterRedirects === '/dashboard' && this.currentUserId) {
          this.fetchUserOrders(this.currentUserId, this.user?.email);
        }
      })
    );

    this.subscriptions.add(
      this.authService.getProfile().subscribe(profile => {
        if (profile) {
          this.user = profile;
        }
      })
    );

    this.loadInitialDashboard();
  }

  private async loadInitialDashboard(): Promise<void> {
    await this.authService.waitForAuth();
    const authUser = await this.authService.getCurrentUser();
    if (!authUser) {
      this.currentUserId = null;
      this.orders = [];
      this.recent = [];
      this.previous = [];
      this.ordersLoading = false;
      this.updateOverallLoading();
      return;
    }

    this.currentUserId = authUser.id;
    await this.fetchUserOrders(authUser.id, authUser.email);
  }

  loadOrders(userId: string) {
    this.fetchUserOrders(userId, this.user?.email);
  }

  private mapSupabaseOrder(row: any): any {
    return {
      ...row,
      id: row.id,
      orderId: row.order_id || row.orderId || row.id,
      paymentId: row.payment_id || row.paymentId || '',
      totalPrice: Number(row.total_price ?? row.totalPrice ?? 0),
      deliveryAddress: row.delivery_address || row.deliveryAddress || '',
      trackingNumber: row.tracking_number || row.trackingNumber || '',
      createdAt: row.created_at || row.createdAt,
      items: Array.isArray(row.items) ? row.items : [],
      customer: row.customer || {}
    };
  }

  private async fetchUserOrders(userId: string, userEmail?: string): Promise<void> {
    this.ordersLoading = true;
    this.updateOverallLoading();

    try {
      let query = this.supabase.client
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (userEmail) {
        query = query.or(`user_id.eq.${userId},customer_email.eq.${userEmail}`);
      } else {
        query = query.eq('user_id', userId);
      }

      const { data, error } = await query;
      if (error) {
        console.error('Error loading orders from Supabase:', error.message);
        this.orders = [];
      } else {
        this.orders = (data || []).map(row => this.mapSupabaseOrder(row));
      }

      this.recent = this.orders.slice(0, 5);
      this.previous = this.orders.slice(5);

      if (this.orders.length > 0 && this.showPaymentSuccess) {
        const latestId = this.orders[0].orderId;
        if (latestId) {
          this.expanded[latestId] = true;
        }
      }
    } catch (err) {
      console.error('Unexpected error loading orders:', err);
      this.orders = [];
      this.recent = [];
      this.previous = [];
    } finally {
      this.ordersLoading = false;
      this.updateOverallLoading();
    }
  }

  getTotalSpent(): number {
    return this.orders.reduce((total, order) => total + (order.totalPrice || 0), 0);
  }

  getCompletedOrdersCount(): number {
    return this.orders.filter(order => order.status === 'completed').length;
  }

  updateOverallLoading() {
    this.loading = this.ordersLoading;
  }

  toggleExpand(orderId: string) {
    this.expanded[orderId] = !this.expanded[orderId];
  }

  getItemImage(item: any): string {
    return item?.imageUrl
      || (item?.product?.images && item.product.images.length > 0 ? item.product.images[0] : '')
      || item?.product?.imageUrl
      || 'assets/navbarlcons/restcool.png';
  }

  getItemName(item: any): string {
    return item?.name || item?.product?.name || 'Product';
  }

  getItemCategory(item: any): string {
    return item?.category || item?.product?.category || 'Item';
  }

  getItemUnitPrice(item: any): number {
    return item?.unitPrice ?? item?.selectedPrice ?? item?.product?.price ?? item?.price ?? 0;
  }

  getItemTotalPrice(item: any): number {
    if (item?.totalPrice != null) {
      return item.totalPrice;
    }
    return this.getItemUnitPrice(item) * (item?.quantity || 1);
  }

  getDeliveryAddress(order: any): string {
    if (order?.deliveryAddress) {
      return order.deliveryAddress;
    }
    const c = order?.customer;
    if (!c) {
      return 'N/A';
    }
    const parts = [c.address, c.state, c.pincode, c.country].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : 'N/A';
  }

  getTotalItemsCount(): number {
    return this.orders.reduce((sum, order) => {
      const items = Array.isArray(order?.items) ? order.items : [];
      const orderQty = items.reduce((qSum: number, it: any) => qSum + (it?.quantity || 1), 0);
      return sum + (orderQty || order?.itemCount || 0);
    }, 0);
  }

  getStatusStep(status: string): number {
    const s = (status || '').toLowerCase();
    if (s === 'completed' || s === 'delivered') return 4;
    if (s === 'shipped' || s === 'dispatched') return 3;
    if (s === 'confirmed' || s === 'processing') return 2;
    return 1;
  }

  private escapeHtml(value: any): string {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  printOrderReceipt(order: any): void {
    const win = window.open('', '_blank', 'width=760,height=840');
    if (!win) return;

    const items = Array.isArray(order?.items) ? order.items : [];
    const rows = items.map((item: any) => `
      <tr>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;">
          <strong>${this.escapeHtml(this.getItemName(item))}</strong><br/>
          <small style="color:#64748b;">${this.escapeHtml(this.getItemCategory(item))} • ${this.escapeHtml(item?.selectedSize || 'Standard')}</small>
        </td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;">${this.escapeHtml(item?.quantity || 1)}</td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:right;">₹${this.escapeHtml(this.getItemUnitPrice(item))}</td>
        <td style="padding:10px;border-bottom:1px solid #e2e8f0;text-align:right;"><strong>₹${this.escapeHtml(this.getItemTotalPrice(item))}</strong></td>
      </tr>
    `).join('');

    win.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>RestCool Receipt - ${this.escapeHtml(order?.orderId)}</title>
        </head>
        <body style="font-family:Arial,sans-serif;padding:32px;color:#0f172a;max-width:700px;margin:0 auto;">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #092A5E;padding-bottom:16px;margin-bottom:20px;">
            <div>
              <h1 style="margin:0;color:#092A5E;font-size:24px;">RestCool</h1>
              <p style="margin:4px 0 0;color:#64748b;font-size:13px;">Order Invoice &amp; Receipt</p>
            </div>
            <div style="text-align:right;font-size:13px;">
              <div><strong>Order #:</strong> ${this.escapeHtml(order?.orderId)}</div>
              <div><strong>Date:</strong> ${this.escapeHtml(new Date(order?.createdAt).toLocaleString())}</div>
              <div><strong>Status:</strong> ${this.escapeHtml((order?.status || 'confirmed').toUpperCase())}</div>
            </div>
          </div>
          <div style="background:#f8fafc;padding:14px 16px;border-radius:8px;margin-bottom:20px;font-size:13px;line-height:1.6;">
            <strong>Billed &amp; Shipped To:</strong><br/>
            ${this.escapeHtml(order?.customer?.name || this.user?.name || 'Customer')}<br/>
            ${this.escapeHtml(order?.customer?.email || this.user?.email || '')} ${order?.customer?.phone ? ' | ' + this.escapeHtml(order.customer.phone) : ''}<br/>
            ${this.escapeHtml(this.getDeliveryAddress(order))}
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:14px;margin-bottom:20px;">
            <thead>
              <tr style="background:#f1f5f9;">
                <th style="padding:10px;text-align:left;">Item &amp; Type</th>
                <th style="padding:10px;text-align:center;">Qty</th>
                <th style="padding:10px;text-align:right;">Price</th>
                <th style="padding:10px;text-align:right;">Total</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <div style="text-align:right;font-size:16px;border-top:2px solid #e2e8f0;padding-top:12px;">
            <div>Shipping: <span style="color:#166BDB;">Free</span></div>
            <div style="font-size:20px;margin-top:6px;"><strong>Total Paid: ₹${this.escapeHtml(order?.totalPrice)}</strong></div>
            ${order?.paymentId ? `<div style="font-size:12px;color:#64748b;margin-top:4px;">Payment ID: ${this.escapeHtml(order.paymentId)}</div>` : ''}
          </div>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    win.print();
  }

  alert(message: string) {
    window.alert(message);
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
