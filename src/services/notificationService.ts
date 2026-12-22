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

  /**
   * Lightweight periodic check for due reminders & medication windows while the app is open.
   * Returns a cleanup function suitable for React useEffect.
   */
  public static startReminderScheduler(
    getReminders: () => { id: string; title: string; dueDate?: string; dueTime?: string; completed: boolean }[]
  ): () => void {
    const sentIds = new Set<string>();

    const checkDue = () => {
      if (!this.isEnabled()) return;
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const reminders = getReminders();

      for (const rem of reminders) {
        if (rem.completed || sentIds.has(rem.id)) continue;
        if (rem.dueDate && rem.dueDate !== todayStr) continue;
        if (!rem.dueTime) continue;

        const match = rem.dueTime.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
        if (!match) continue;
        let hour = parseInt(match[1], 10);
        const minute = parseInt(match[2], 10);
        const ampm = match[3]?.toUpperCase();
        if (ampm === 'PM' && hour < 12) hour += 12;
        if (ampm === 'AM' && hour === 12) hour = 0;

        if (now.getHours() === hour && Math.abs(now.getMinutes() - minute) <= 1) {
          sentIds.add(rem.id);
          this.sendNotification('MyHealthSafe Reminder', rem.title);
        }
      }
    };

    checkDue();
    const timer = window.setInterval(checkDue, 60 * 1000);
    return () => window.clearInterval(timer);
  }
}
