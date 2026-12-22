/**
 * Local Browser Push Notification Service for gentle senior reminders
 * (medication adherence, hydration nudges, and optimal walking windows).
 */

const NOTIF_PREF_KEY = 'health_app_notifications_enabled_v1';

export class NotificationService {
  public static isSupported(): boolean {
    return typeof window !== 'undefined' && 'Notification' in window;
  }

  public static getPermission(): NotificationPermission | 'unsupported' {
    if (!this.isSupported()) return 'unsupported';
    return Notification.permission;
  }

  public static isEnabled(): boolean {
    try {
      return localStorage.getItem(NOTIF_PREF_KEY) === 'true' && this.getPermission() === 'granted';
    } catch {
      return false;
    }
  }

  public static async requestPermissionAndEnable(): Promise<boolean> {
    if (!this.isSupported()) return false;
    const perm = await Notification.requestPermission();
    const granted = perm === 'granted';
    try {
      localStorage.setItem(NOTIF_PREF_KEY, granted ? 'true' : 'false');
    } catch {}
    if (granted) {
      this.sendNotification(
        'MyHealthSafe Reminders Active',
        'You will receive gentle local reminders for medications, hydration, and daily walks.'
      );
    }
    return granted;
  }

  public static disable(): void {
    try {
      localStorage.setItem(NOTIF_PREF_KEY, 'false');
    } catch {}
  }

  public static sendNotification(title: string, body: string): void {
    if (!this.isSupported() || Notification.permission !== 'granted') return;
    try {
      new Notification(title, {
        body,
        icon: '/icon.svg',
        badge: '/icon.svg',
      });
    } catch (err) {
      console.warn('Notification send failed:', err);
    }
  }
}
