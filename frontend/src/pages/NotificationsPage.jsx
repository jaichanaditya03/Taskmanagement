import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { toast } from 'react-toastify';
import NotificationBell from '../components/NotificationBell';

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, unread, read
  const [refreshBell, setRefreshBell] = useState(0);
  const [markingReadId, setMarkingReadId] = useState(null);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await api.get('/notifications', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setNotifications(response.data);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to fetch notifications.';
      toast.error(errorMessage);
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markAsRead = async (notificationId) => {
    setMarkingReadId(notificationId);
    // Optimistically update read status, do not remove from UI
    setNotifications((prev) => prev.map((n) =>
      n.id === notificationId ? { ...n, read: true, isRead: true } : n
    ));
    window.dispatchEvent(new Event('refresh-bell'));
    try {
      await api.put(`/notifications/${notificationId}/read`);
      // Optionally refetch notifications for robustness
      // await fetchNotifications(); // Uncomment if you want to always sync
    } catch (error) {
      // Restore notification if failed
      setNotifications((prev) => prev.map((n) =>
        n.id === notificationId ? { ...n, read: false, isRead: false } : n
      ));
      toast.error('Failed to mark notification as read.');
    } finally {
      setMarkingReadId(null);
    }
  };

  const markAllAsRead = async () => {
    try {
      const token = localStorage.getItem('token');
      // Optimistically update state
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true, isRead: true })));
      setRefreshBell((r) => r + 1); // trigger bell refresh
      window.dispatchEvent(new Event('refresh-bell'));
      await api.put(
        '/notifications/read-all',
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      // Optionally refetch notifications for robustness
      fetchNotifications();
      toast.success('All notifications marked as read!');
    } catch (error) {
      toast.error('Failed to mark all as read.');
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      const token = localStorage.getItem('token');
      await api.delete(`/notifications/${notificationId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
      // Instantly update bell count
      window.dispatchEvent(new Event('refresh-bell'));
      toast.success('Notification deleted!');
    } catch (error) {
      toast.error('Failed to delete notification.');
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return !n.read && !n.isRead;
    if (filter === 'read') return n.read || n.isRead;
    return true;
  });

  const formatTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getNotificationIcon = (type) => {
    const icons = {
      ISSUE: '📋',
      COMMENT: '💬',
      MENTION: '@',
      ASSIGNMENT: '👤',
      SPRINT: '🏃',
      BOARD: '📊',
      DEFAULT: '⦿',
    };
    return icons[type] || icons.DEFAULT;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl text-gray-600">Loading notifications...</div>
      </div>
    );
  }
  return (
    <div>
      {/* NotificationBell for demonstration, remove if already in Navbar */}
      {/* <NotificationBell refreshTrigger={refreshBell} /> */}
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Notifications</h1>
        <button
          onClick={markAllAsRead}
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          Mark All as Read
        </button>
      </div>

      {/* Filters */}
      <div className="flex space-x-2 mb-6">
        {['all', 'unread', 'read'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-md capitalize transition-colors ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Notification List */}
      <div className="space-y-4">
        {filteredNotifications.length === 0 ? (
          <div className="text-center text-gray-500 py-12">
            <span className="text-3xl block mb-2">🔔</span>
            No notifications found
          </div>
        ) : (
          filteredNotifications.map((notification) => {
            // Robust message rendering: try all possible fields
            const mainMessage =
              notification.message ||
              notification.title ||
              notification.content ||
              notification.description ||
              <span className="italic text-gray-400">(No message)</span>;
            return (
              <div
                key={notification.id}
                className={`flex items-center ${(!notification.read && !notification.isRead) ? 'bg-blue-50' : 'bg-white'} rounded-lg shadow-sm px-6 py-4 mb-2`}
              >
                <span className="text-2xl mr-4">
                  {getNotificationIcon(notification.type)}
                </span>
                <div className="flex-1 min-w-0">
                  <div className={`text-base font-medium ${(!notification.read && !notification.isRead) ? 'text-gray-900' : 'text-gray-700'}`}>{mainMessage}</div>
                  {notification.description && (
                    <div className="text-xs text-gray-500 mt-1 truncate">{notification.description}</div>
                  )}
                  <div className="text-xs text-gray-400 mt-1">{formatTime(notification.createdAt || notification.timestamp)}</div>
                </div>
                {/* Only show Mark read if unread */}
                {(!notification.read && !notification.isRead) && (
                  <button
                    onClick={() => markAsRead(notification.id)}
                    className={`ml-4 text-blue-600 hover:text-blue-800 text-sm font-medium ${markingReadId === notification.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                    disabled={markingReadId === notification.id}
                  >
                    {markingReadId === notification.id ? 'Marking...' : 'Mark read'}
                  </button>
                )}
                <button
                  onClick={() => deleteNotification(notification.id)}
                  className="ml-4 text-red-600 hover:text-red-800 text-sm font-medium flex items-center"
                >
                  Delete
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;

