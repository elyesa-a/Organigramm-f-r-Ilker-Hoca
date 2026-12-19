/**
 * Authentifizierung (vorbereitet).
 *
 * Version 1 kennt zwei Nutzer ohne Passwort; die Auswahl wird lokal gemerkt.
 * Für die Produktivversion wird `LocalAuthService` durch einen echten Anbieter
 * (z. B. Supabase Auth, Auth0 oder eigener Server) ersetzt, der dasselbe
 * Interface erfüllt.
 */
export interface AuthService {
  getCurrentUserId(): string | null;
  signIn(userId: string): Promise<void>;
  signOut(): Promise<void>;
  /** Zugriffstoken für die API (in V1 immer null). */
  getToken(): string | null;
}

const KEY = 'hayat:auth:user';

export class LocalAuthService implements AuthService {
  getCurrentUserId(): string | null {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  }
  async signIn(userId: string): Promise<void> {
    try {
      localStorage.setItem(KEY, userId);
    } catch {
      /* ignorieren */
    }
  }
  async signOut(): Promise<void> {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignorieren */
    }
  }
  getToken(): string | null {
    return null;
  }
}
