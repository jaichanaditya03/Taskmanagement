import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('/user/profile', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setProfile(response.data);
        // Store username for navbar
        localStorage.setItem('username', response.data.username || 'User');
      } catch (error) {
        const errorMessage =
          error.response?.data?.message || 'Failed to fetch profile.';
        toast.error(errorMessage);
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  const cards = [
    {
      title: 'Boards',
      description: 'View and manage your project boards',
      icon: '📋',
      link: '/boards',
      color: 'bg-blue-500',
    },
    {
      title: 'Backlog Items',
      description: 'Manage your backlog and prioritize tasks',
      icon: '📝',
      link: '/backlog',
      color: 'bg-purple-500',
    },
    {
      title: 'Active Sprints',
      description: 'Track progress on current sprints',
      icon: '🏃',
      link: '/sprints',
      color: 'bg-green-500',
    },
    {
      title: 'Notifications',
      description: `You have ${profile?.notificationsCount || 0} new notifications`,
      icon: '🔔',
      link: '/notifications',
      color: 'bg-orange-500',
      badge: profile?.notificationsCount || 0,
    },
  ];

  return (
    <div>
      {/* Page Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-600">Welcome back, {profile?.username || 'User'}!</p>
      </div>

      {/* Profile Summary */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Profile Summary</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center space-x-3">
            <div className="bg-blue-100 p-3 rounded-full">
              <span className="text-2xl">👤</span>
            </div>
            <div>
              <p className="text-sm text-gray-500">Username</p>
              <p className="font-medium text-gray-800">{profile?.username || 'N/A'}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="bg-green-100 p-3 rounded-full">
              <span className="text-2xl">📧</span>
            </div>
            <div>
              <p className="text-sm text-gray-500">Email</p>
              <p className="font-medium text-gray-800">{profile?.email || 'N/A'}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className="bg-purple-100 p-3 rounded-full">
              <span className="text-2xl">📌</span>
            </div>
            <div>
              <p className="text-sm text-gray-500">Assigned Issues</p>
              <p className="font-medium text-gray-800">{profile?.assignedIssuesCount || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Cards Grid */}
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Access</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, index) => (
          <Link
            key={index}
            to={card.link}
            className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow overflow-hidden"
          >
            <div className={`${card.color} p-4 flex justify-between items-center`}>
              <span className="text-3xl">{card.icon}</span>
              {card.badge > 0 && (
                <span className="bg-white text-gray-800 text-sm font-bold px-2 py-1 rounded-full">
                  {card.badge}
                </span>
              )}
            </div>
            <div className="p-4">
              <h3 className="text-lg font-semibold text-gray-800">{card.title}</h3>
              <p className="text-sm text-gray-600 mt-1">{card.description}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="mt-8 bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-4">
          <Link
            to="/boards"
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Create New Board
          </Link>
          <Link
            to="/backlog"
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
          >
            Create New Issue
          </Link>
          <Link
            to="/sprints"
            className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors"
          >
            Start New Sprint
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

