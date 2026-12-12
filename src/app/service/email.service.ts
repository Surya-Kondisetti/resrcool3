import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, of } from 'rxjs';
import { catchError, timeout } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class EmailService {
  constructor(private http: HttpClient) {}

  /**
   * Sends order confirmation emails directly via `/api/email/send-order`
   * (Nodemailer + Gmail App Password passkey on Vercel / local server).
   */
  async sendOrderNotification(orderData: any): Promise<boolean> {
    const ownerEmail = environment.email?.user || 'restcool634@gmail.com';
    const customer = orderData.customer || {};
    const items = Array.isArray(orderData.items) ? orderData.items : [];
    const orderRef = orderData.orderId || orderData.order_id || 'NEW-ORDER';

    const itemLines = items.map((item: any, idx: number) => {
      const name = item.name || item.product?.name || 'Product';
      const category = item.category || item.product?.category || 'Item';
      const size = item.selectedSize || 'Standard';
      const qty = item.quantity || 1;
      const unitPrice = item.unitPrice ?? item.selectedPrice ?? item.product?.price ?? item.price ?? 0;
      const lineTotal = item.totalPrice ?? (unitPrice * qty);
      return `${idx + 1}. ${name} (${category} | ${size}) x ${qty} = ₹${lineTotal}`;
    });

    const addressParts = [
      customer.address,
      customer.state,
      customer.pincode,
      customer.country
    ].filter(Boolean);

    const textBody = [
      `New Order Received on RestCool!`,
      ``,
      `Order ID: ${orderRef}`,
      `Payment ID: ${orderData.paymentId || 'N/A'}`,
      `Status: ${orderData.status || 'confirmed'}`,
      `Total Amount: ₹${orderData.totalPrice}`,
      `Order Date: ${orderData.createdAt}`,
      ``,
      `Customer Details:`,
      `Name: ${customer.name || 'N/A'}`,
      `Email: ${customer.email || 'N/A'}`,
      `Phone: ${customer.phone || 'N/A'}`,
      customer.secondaryPhone ? `Secondary Phone: ${customer.secondaryPhone}` : null,
      `Delivery Address: ${addressParts.join(', ') || orderData.deliveryAddress || 'N/A'}`,
      ``,
      `Ordered Items:`,
      ...itemLines
    ].filter(line => line !== null).join('\n');

    const itemRowsHtml = items.map((item: any) => {
      const name = item.name || item.product?.name || 'Product';
      const category = item.category || item.product?.category || 'Item';
      const size = item.selectedSize || 'Standard';
      const qty = item.quantity || 1;
      const unitPrice = item.unitPrice ?? item.selectedPrice ?? item.product?.price ?? item.price ?? 0;
      const lineTotal = item.totalPrice ?? (unitPrice * qty);
      return `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;">
            <strong>${name}</strong><br/>
            <span style="font-size:12px;color:#4b5563;">${category} • ${size}</span>
          </td>
          <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;text-align:center;">${qty}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;text-align:right;">₹${unitPrice}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:600;">₹${lineTotal}</td>
        </tr>
      `;
    }).join('');

    const htmlBody = `
      <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:640px;margin:0 auto;background:#f8fafc;padding:24px;border-radius:12px;">
        <div style="background:linear-gradient(135deg,#092A5E,#166BDB);color:#ffffff;padding:20px 24px;border-radius:10px 10px 0 0;">
          <h2 style="margin:0;font-size:20px;">RestCool — New Order Received</h2>
          <p style="margin:6px 0 0;opacity:0.9;font-size:13px;">Order #${orderRef}</p>
        </div>
        <div style="background:#ffffff;padding:20px 24px;border-radius:0 0 10px 10px;border:1px solid #e2e8f0;">
          <p style="margin:0 0 12px;"><strong>Total Paid:</strong> ₹${orderData.totalPrice} &nbsp;|&nbsp; <strong>Status:</strong> ${orderData.status || 'confirmed'}</p>
          <p style="margin:0 0 16px;font-size:13px;color:#475569;"><strong>Payment ID:</strong> ${orderData.paymentId || 'N/A'}<br/><strong>Order Date:</strong> ${orderData.createdAt}</p>
          <div style="background:#f1f5f9;padding:12px 16px;border-radius:8px;margin-bottom:16px;font-size:13px;">
            <strong>Customer Details</strong><br/>
            ${customer.name || 'N/A'} (${customer.email || 'N/A'})<br/>
            Phone: ${customer.phone || 'N/A'}${customer.secondaryPhone ? ' / ' + customer.secondaryPhone : ''}<br/>
            Address: ${addressParts.join(', ') || orderData.deliveryAddress || 'N/A'}
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:13px;">
            <thead>
              <tr style="background:#f8fafc;color:#1e293b;">
                <th style="padding:10px 12px;text-align:left;border-bottom:2px solid #cbd5e1;">Product</th>
                <th style="padding:10px 12px;text-align:center;border-bottom:2px solid #cbd5e1;">Qty</th>
                <th style="padding:10px 12px;text-align:right;border-bottom:2px solid #cbd5e1;">Unit</th>
                <th style="padding:10px 12px;text-align:right;border-bottom:2px solid #cbd5e1;">Total</th>
              </tr>
            </thead>
            <tbody>${itemRowsHtml}</tbody>
          </table>
        </div>
      </div>
    `;

    const emailPayload = {
      to: ownerEmail,
      customerEmail: customer.email || '',
      from: ownerEmail,
      replyTo: customer.email || ownerEmail,
      subject: `New Order #${orderRef} - ₹${orderData.totalPrice}`,
      orderId: orderRef,
      paymentId: orderData.paymentId || '',
      totalPrice: orderData.totalPrice,
      customer,
      items: items.map((item: any) => ({
        name: item.name || item.product?.name || 'Product',
        category: item.category || item.product?.category || 'Item',
        selectedSize: item.selectedSize || 'Standard',
        imageUrl: item.imageUrl || item.product?.images?.[0] || item.product?.imageUrl || '',
        quantity: item.quantity || 1,
        unitPrice: item.unitPrice ?? item.selectedPrice ?? item.product?.price ?? item.price ?? 0,
        totalPrice: item.totalPrice ?? ((item.unitPrice ?? item.selectedPrice ?? item.product?.price ?? item.price ?? 0) * (item.quantity || 1))
      })),
      text: textBody,
      html: htmlBody
    };

    try {
      if (typeof fetch !== 'undefined') {
        const res = await fetch('/api/email/send-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(emailPayload),
          keepalive: true
        });
        return res.ok;
      }
    } catch (fetchErr) {
      console.warn('Fetch send-order fallback to HttpClient:', fetchErr);
    }

    const result = await firstValueFrom(
      this.http.post('/api/email/send-order', emailPayload).pipe(
        timeout(10000),
        catchError(err => {
          console.error('Mail API (/api/email/send-order) error:', err?.error || err?.message || err);
          return of(null);
        })
      )
    );
    return !!result;
  }

  async sendWelcomeEmail(name: string, email: string): Promise<void> {
    await firstValueFrom(
      this.http.post('/api/email/send-welcome', { name, email }).pipe(
        timeout(8000),
        catchError(err => {
          console.warn('Welcome mail API (/api/email/send-welcome) error:', err?.error || err?.message || err);
          return of(null);
        })
      )
    );
  }
}
