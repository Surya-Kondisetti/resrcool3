import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../service/auth.service';
import { SupabaseService } from '../service/supabase.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit, OnDestroy {
  user: any;
  orders: any[] = [];
  loading = true;
  private subs = new Subscription();

  constructor(
    private authService: AuthService,
    private supabase: SupabaseService,
    private router: Router
  ) {}

  async ngOnInit() {
    this.subs.add(
      this.authService.getProfile().subscribe((profile: any) => {
        this.user = profile;
      })
    );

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
          createdAt: row.created_at || row.createdAt
        }));
      }
    } catch (err) {
      console.error('Error loading profile orders:', err);
    } finally {
      this.loading = false;
    }
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }
}
