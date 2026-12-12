import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, from, firstValueFrom } from 'rxjs';
import { timeout } from 'rxjs/operators';

const STORAGE_KEY = 'restcool_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private isLoggedIn = new BehaviorSubject<boolean>(false);
  isLoggedIn$ = this.isLoggedIn.asObservable();

  private userSubject = new BehaviorSubject<any>(null);
  user$ = this.userSubject.asObservable();

  private currentUidSubject = new BehaviorSubject<string | null>(null);
  currentUid$ = this.currentUidSubject.asObservable();

  constructor(private http: HttpClient) {
    this.restoreSession();
  }

  private restoreSession(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && (parsed.id || parsed.uid)) {
          const normalized = { ...parsed, id: parsed.id || parsed.uid, uid: parsed.uid || parsed.id };
          this.userSubject.next(normalized);
          this.currentUidSubject.next(normalized.id);
          this.isLoggedIn.next(true);
          return;
        }
      }
    } catch {
      // Ignore corrupt localStorage
    }
    this.isLoggedIn.next(false);
    this.currentUidSubject.next(null);
    this.userSubject.next(null);
  }

  private persistUser(user: any): void {
    const normalized = { ...user, id: user.id || user.uid, uid: user.uid || user.id };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch {
      // Ignore storage limits
    }
    this.userSubject.next(normalized);
    this.currentUidSubject.next(normalized.id);
    this.isLoggedIn.next(true);
  }

  async waitForAuth(): Promise<boolean> {
    if (!this.isLoggedIn.value) {
      this.restoreSession();
    }
    return this.isLoggedIn.value;
  }

  async getCurrentUser(): Promise<any> {
    if (!this.userSubject.value) {
      this.restoreSession();
    }
    return this.userSubject.value;
  }

  getCurrentUserIdSync(): string | null {
    return this.currentUidSubject.value;
  }

  register(user: { name: string; email: string; password: string; phone?: string }): Observable<any> {
    return from(this.registerAsync(user));
  }

  private async registerAsync(user: { name: string; email: string; password: string; phone?: string }): Promise<any> {
    try {
      const res: any = await firstValueFrom(
        this.http.post('/api/auth/register', user).pipe(timeout(15000))
      );
      if (!res?.ok || !res?.user) {
        throw new Error(res?.error || 'Registration failed.');
      }
      this.persistUser(res.user);
      return { ...res.user, requiresEmailConfirmation: false };
    } catch (err: any) {
      const message = err?.error?.error || err?.message || 'Registration failed.';
      throw new Error(message);
    }
  }

  login(credentials: { email: string; password: string }): Observable<any> {
    return from(this.loginAsync(credentials));
  }

  private async loginAsync(credentials: { email: string; password: string }): Promise<any> {
    try {
      const res: any = await firstValueFrom(
        this.http.post('/api/auth/login', credentials).pipe(timeout(15000))
      );
      if (!res?.ok || !res?.user) {
        throw new Error(res?.error || 'Invalid email or password.');
      }
      this.persistUser(res.user);
      return res.user;
    } catch (err: any) {
      const message = err?.error?.error || err?.message || 'Invalid email or password.';
      throw new Error(message);
    }
  }

  async logout(): Promise<void> {
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem('token');
    } catch {
      // Ignore
    }
    this.isLoggedIn.next(false);
    this.currentUidSubject.next(null);
    this.userSubject.next(null);
  }

  getProfile(): Observable<any> {
    return this.user$;
  }

  isAuthenticated(): boolean {
    return this.isLoggedIn.value;
  }
}
