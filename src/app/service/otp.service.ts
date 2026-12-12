import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from, firstValueFrom } from 'rxjs';
import { timeout } from 'rxjs/operators';

interface OtpRecord {
  phoneKey: string;
  email: string;
  phone: string;
  otp: string;
  expiresAt: number;
  verified: boolean;
  attempts: number;
}

@Injectable({
  providedIn: 'root'
})
export class OtpService {
  private otpStore = new Map<string, OtpRecord>();

  constructor(private http: HttpClient) {}

  private normalizePhoneKey(phone: string): string {
    return (phone || '').replace(/\+/g, '').replace(/\s/g, '').trim();
  }

  /**
   * Generates a 6-digit OTP and sends it directly via `/api/email/send-otp`
   * (Nodemailer + Gmail App Password passkey), without using Supabase for email/OTP.
   */
  async generateAndSaveOtp(email: string, phone: string): Promise<string> {
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const phoneKey = this.normalizePhoneKey(phone);

    const record: OtpRecord = {
      phoneKey,
      email,
      phone,
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000,
      verified: false,
      attempts: 0
    };

    this.otpStore.set(phoneKey, record);
    try {
      sessionStorage.setItem(`rc_otp_${phoneKey}`, JSON.stringify(record));
    } catch {
      // Ignore storage restrictions
    }

    await firstValueFrom(
      this.http.post('/api/email/send-otp', { email, otp }).pipe(timeout(10000))
    );

    return otp;
  }

  verifyOtp(phone: string, enteredOtp: string): Observable<any> {
    return from(this.verifyOtpAsync(phone, enteredOtp));
  }

  private async verifyOtpAsync(phone: string, enteredOtp: string): Promise<any> {
    const phoneKey = this.normalizePhoneKey(phone);
    let record: OtpRecord | null = this.otpStore.get(phoneKey) || null;

    if (!record) {
      try {
        const raw = sessionStorage.getItem(`rc_otp_${phoneKey}`);
        if (raw) {
          record = JSON.parse(raw) as OtpRecord;
        }
      } catch {
        record = null;
      }
    }

    if (!record) {
      throw { message: 'OTP not found. Please request a new OTP.' };
    }

    if (Date.now() > record.expiresAt) {
      await this.clearOtp(phone);
      throw { message: 'OTP has expired. Please request a new OTP.' };
    }

    if (record.attempts >= 5) {
      await this.clearOtp(phone);
      throw { message: 'Too many failed attempts. Please request a new OTP.' };
    }

    if (enteredOtp.trim() === record.otp) {
      record.verified = true;
      this.otpStore.set(phoneKey, record);
      return { success: true, message: 'OTP verified successfully!' };
    }

    record.attempts += 1;
    this.otpStore.set(phoneKey, record);
    try {
      sessionStorage.setItem(`rc_otp_${phoneKey}`, JSON.stringify(record));
    } catch {
      // Ignore
    }

    throw {
      message: `Invalid OTP. ${5 - record.attempts} attempts remaining.`
    };
  }

  async clearOtp(phone: string): Promise<void> {
    const phoneKey = this.normalizePhoneKey(phone);
    this.otpStore.delete(phoneKey);
    try {
      sessionStorage.removeItem(`rc_otp_${phoneKey}`);
    } catch {
      // Ignore
    }
  }
}
