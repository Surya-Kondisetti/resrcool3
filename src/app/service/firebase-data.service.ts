import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import { SupabaseService } from './supabase.service';

@Injectable({
  providedIn: 'root'
})
export class FirebaseDataService {
  constructor(private supabase: SupabaseService) {}

  async saveCustomerInquiry(inquiry: any): Promise<void> {
    await this.supabase.client.from('inquiries').insert({ payload: inquiry });
  }

  async saveNewsletterSubscription(email: string): Promise<void> {
    await this.supabase.client.from('newsletter').insert({ email });
  }

  async saveProductReview(productId: number, review: any): Promise<void> {
    await this.supabase.client.from('product_reviews').insert({
      product_id: productId,
      review
    });
  }

  getProductReviews(productId: number): Observable<any[]> {
    return from(
      this.supabase.client
        .from('product_reviews')
        .select('*')
        .eq('product_id', productId)
        .then(({ data }) => (data || []).map((row: any) => row.review))
    );
  }

  async saveUserCart(userId: string, cartItems: any[]): Promise<void> {
    await this.supabase.client.from('user_carts').upsert(
      {
        user_id: userId,
        items: cartItems,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'user_id' }
    );
  }

  getUserCart(userId: string): Observable<any> {
    return from(
      this.supabase.client
        .from('user_carts')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle()
        .then(({ data }) => data || null)
    );
  }

  async saveWishlist(userId: string, productId: number): Promise<void> {
    await this.supabase.client.from('wishlists').insert({
      user_id: userId,
      product_id: productId
    });
  }

  getWishlist(userId: string): Observable<any[]> {
    return from(
      this.supabase.client
        .from('wishlists')
        .select('*')
        .eq('user_id', userId)
        .then(({ data }) => data || [])
    );
  }

  async removeFromWishlist(userId: string, wishlistId: string): Promise<void> {
    await this.supabase.client
      .from('wishlists')
      .delete()
      .eq('id', wishlistId)
      .eq('user_id', userId);
  }

  async saveUserAddress(userId: string, address: any): Promise<void> {
    await this.supabase.client.from('user_addresses').insert({
      user_id: userId,
      address: address.address || '',
      pincode: address.pincode || '',
      state: address.state || '',
      country: address.country || 'India',
      secondary_phone: address.secondaryPhone || ''
    });
  }

  getUserAddresses(userId: string): Observable<any[]> {
    return from(
      this.supabase.client
        .from('user_addresses')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .then(({ data }) => data || [])
    );
  }
}
