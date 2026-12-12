import { Component, OnInit } from '@angular/core';
import { AuthService } from '../service/auth.service';
import { SupabaseService } from '../service/supabase.service';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css']
})
export class OrdersComponent implements OnInit {
  orders: any[] = [];
  loading = true;

  constructor(
    private authService: AuthService,
    private supabase: SupabaseService
  ) {}

  async ngOnInit() {
    try {
      await this.authService.waitForAuth();
      const user = await this.authService.getCurrentUser();
      if (!user) {
        this.loading = false;
        return;
      }

      let query = this.supabase.client
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (user.email) {
        query = query.or(`user_id.eq.${user.id},customer_email.eq.${user.email}`);
      } else {
        query = query.eq('user_id', user.id);
      }

      const { data, error } = await query;
      if (!error && data) {
        this.orders = data.map((row: any) => ({
          ...row,
          orderId: row.order_id || row.orderId || row.id,
          paymentId: row.payment_id || row.paymentId || '',
          totalPrice: Number(row.total_price ?? row.totalPrice ?? 0),
          deliveryAddress: row.delivery_address || row.deliveryAddress || '',
          createdAt: row.created_at || row.createdAt,
          items: Array.isArray(row.items) ? row.items : [],
          customer: row.customer || {}
        }));
      }
    } catch (err) {
      console.error('Error loading orders:', err);
    } finally {
      this.loading = false;
    }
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

  getItemPrice(item: any): number {
    return item?.totalPrice ?? item?.unitPrice ?? item?.selectedPrice ?? item?.price ?? item?.product?.price ?? 0;
  }

  getDeliveryAddress(order: any): string {
    if (order?.deliveryAddress) {
      return order.deliveryAddress;
    }
    const c = order?.customer;
    if (!c) return 'N/A';
    const parts = [c.address, c.state, c.pincode, c.country].filter(Boolean);
    return parts.length > 0 ? parts.join(', ') : 'N/A';
  }
}
