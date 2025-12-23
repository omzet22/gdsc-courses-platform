/**
 * Notification System
 * 
 * Polls for new notifications and manages notification state
 */

import useStore from '@/store/useStore';

let notificationInterval = null;

/**
 * Start polling for notifications
 */
export function startNotificationPolling() {
  if (notificationInterval) return;

  const pollNotifications = async () => {
    const { token, user } = useStore.getState();
    if (!token || !user) return;

    try {
      const response = await fetch('/api/notifications', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        useStore.getState().setNotifications(data.notifications || []);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  // Poll every 30 seconds
  notificationInterval = setInterval(pollNotifications, 30000);
  
  // Initial fetch
  pollNotifications();
}

/**
 * Stop polling for notifications
 */
export function stopNotificationPolling() {
  if (notificationInterval) {
    clearInterval(notificationInterval);
    notificationInterval = null;
  }
}

/**
 * Create a notification
 */
export function createNotification(title, message, type = 'info', link = null) {
  const notification = {
    id: Date.now().toString(),
    title,
    message,
    type,
    link,
    read: false,
    created_at: new Date().toISOString(),
  };

  useStore.getState().addNotification(notification);
  return notification;
}





