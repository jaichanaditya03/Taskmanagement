import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import { toast } from 'react-toastify';

const BacklogPage = () => {
  const [backlogItems, setBacklogItems] = useState([]);
  const [boards, setBoards] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showMoveModal, setShowMoveModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedBoardId, setSelectedBoardId] = useState('');
  const [creating, setCreating] = useState(false);
  const [moving, setMoving] = useState(false);
  const [projectKeyToName, setProjectKeyToName] = useState({});
  const navigate = useNavigate();

  // Create issue form state
  const [issueForm, setIssueForm] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    type: 'TASK', // Add type field with default value
    assignedEmail: '', // Add assignee field
  });

  const [profileEmail, setProfileEmail] = useState('');

  const fetchBacklog = async () => {
    console.log('=== BacklogPage: fetchBacklog called ===');
    try {
      const token = localStorage.getItem('token');
      console.log('Token exists:', !!token);
      console.log('Token preview:', token ? token.substring(0, 20) + '...' : 'null');

      if (!token) {
        console.log('No token found, redirecting to login');
        toast.error('Session expired. Please login again.');
        navigate('/login');
        return;
      }

      // Backend expects projectId, using 1 as default project
      // TODO: Get actual projectId from user context or project selection
      const projectId = 1;
      console.log('Making GET request to /backLogs/' + projectId);

      const response = await axios.get(`/backLogs/${projectId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log('Backlog response received:', response.data);
      setBacklogItems(response.data);
      console.log('Backlog items set successfully');
    } catch (error) {
      console.error('=== BacklogPage Error ===');
      console.error('Error status:', error.response?.status);
      console.error('Error message:', error.response?.data?.message || error.message);
      console.error('Error details:', error);

      // If 401 or 403, it's handled by axios interceptor
      if (error.response?.status === 401 || error.response?.status === 403) {
        console.log('Authentication error - interceptor will handle logout');
        // Don't manually navigate here, let interceptor handle it
      } else {
        // For other errors, just show error message but don't logout
        const errorMessage =
          error.response?.data?.message || 'Failed to fetch backlog.';
        toast.error(errorMessage);
      }
    } finally {
      console.log('=== BacklogPage: fetchBacklog complete ===');
      setLoading(false);
    }
  };

  const fetchBoards = async () => {
    try {
      const token = localStorage.getItem('token');
      // Backend doesn't have userBoards endpoint, using /boards
      const response = await axios.get('/boards', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setBoards(Array.isArray(response.data) ? response.data : []);
      // Map projectKey to board name for easy lookup
      const mapping = {};
      (Array.isArray(response.data) ? response.data : []).forEach((board) => {
        if (board.projectKey) {
          mapping[board.projectKey] = board.name || board.boardName;
        }
      });
      setProjectKeyToName(mapping);
    } catch (error) {
      console.error('Failed to fetch boards:', error);
      // Silently fail for boards fetch in backlog page
      setBoards([]);
      setProjectKeyToName({});
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/user/all', {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Exclude the logged-in user's email from assignee options
      const allUsers = Array.isArray(response.data) ? response.data : [];
      const filtered = allUsers.filter((u) => u.email !== profileEmail);
      setUsers(filtered);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      setUsers([]);
    }
  };

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('/user/profile', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfileEmail(res.data.email || '');
    } catch (err) {
      console.error('Failed to fetch profile', err);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchBacklog();
    fetchBoards();
    // fetchUsers will run after profile is loaded
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // refetch users whenever profileEmail is updated
  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileEmail]);

  const handleCreateIssue = async (e) => {
    e.preventDefault();
    setCreating(true);

    // Prevent assigning to self on client-side
    if (issueForm.assignedEmail && issueForm.assignedEmail === profileEmail) {
      toast.error('You cannot assign an issue to yourself');
      setCreating(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');

      // Map form data to backend expected format
      const payload = {
        issueTitle: issueForm.title,
        issueDescription: issueForm.description,
        issuePriority: issueForm.priority,
        issueType: issueForm.type,
        issueStatus: 'TODO', // Default status for new backlog issues
        projectId: 1, // Default project ID
        assignedEmail: issueForm.assignedEmail || null, // Add assignee
        reporterEmail: profileEmail || null // include reporter (current user)
      };

      console.log('=== CREATING ISSUE ===');
      console.log('Payload:', JSON.stringify(payload, null, 2));

      console.log('API URL:', '/issues/create');
      console.log('Full URL:', 'http://localhost:8081/api/issues/create');
      console.log('Code version: 2026-01-16 v3 - WITH issueStatus');

      await axios.post('/issues/create', payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success('Issue created successfully!');
      setIssueForm({ title: '', description: '', priority: 'MEDIUM', type: 'TASK', assignedEmail: '' });
      setShowCreateModal(false);
      fetchBacklog();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to create issue.';
      toast.error(errorMessage);
    } finally {
      setCreating(false);
    }
  };

  const handleMoveToBoard = async () => {
    if (!selectedBoardId) {
      toast.error('Please select a board.');
      return;
    }

    setMoving(true);

    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `/backlog/${selectedItem.id}/moveToBoard`,
        { boardId: selectedBoardId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success('Item moved to board successfully!');
      setShowMoveModal(false);
      setSelectedItem(null);
      setSelectedBoardId('');
      fetchBacklog();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to move item to board.';
      toast.error(errorMessage);
    } finally {
      setMoving(false);
    }
  };

  const openMoveModal = (item) => {
    setSelectedItem(item);
    setShowMoveModal(true);
  };

  const getPriorityBadge = (priority) => {
    const styles = {
      HIGH: 'bg-red-100 text-red-700 border-red-200',
      MEDIUM: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      LOW: 'bg-green-100 text-green-700 border-green-200',
    };
    return styles[priority] || 'bg-gray-100 text-gray-700 border-gray-200';
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-xl text-gray-600">Loading backlog...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="text-gray-600 hover:text-gray-800"
            >
              ← Back to Dashboard
            </button>
            <h1 className="text-2xl font-bold text-gray-800">Backlog</h1>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Create
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {backlogItems.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📝</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              Backlog is empty
            </h2>
            <p className="text-gray-600 mb-4">
              Create your first issue to get started
            </p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Create Issue
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Assignee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Priority
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {backlogItems.map((item) => {
                  // Extract project key from issueKey (e.g., 'PROJ-2' => 'PROJ')
                  let projectKey = '';
                  if (item.issueKey && item.issueKey.includes('-')) {
                    projectKey = item.issueKey.split('-')[0];
                  }
                  const projectName = projectKeyToName[projectKey] || projectKey || '-';
                  return (
                    <tr key={item.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          <button
                            className="text-blue-600 hover:underline focus:outline-none"
                            onClick={() => navigate(`/issues/${item.id}`)}
                            title="View Issue Details"
                          >
                            {item.issueTitle || item.title || item.name || '-'}
                          </button>
                        </div>
                        {item.issueKey && (
                          <div className="text-xs text-gray-500">
                            {/* Show project name instead of project key/id */}
                            {projectName}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-600 max-w-xs truncate">
                          {item.issueDescription || item.description || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">
                          {item.assignedEmail ? (
                            <div className="flex items-center">
                              <span className="mr-1">👤</span>
                              {item.assignedEmail.split('@')[0]}
                            </div>
                          ) : (
                            <span className="text-gray-400">Unassigned</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-3 py-1 text-xs font-semibold rounded-full border ${getPriorityBadge(
                            item.issuePriority || item.priority
                          )}`}
                        >
                          {item.issuePriority || item.priority || 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.createdAt || item.createdDate
                          ? new Date(
                              item.createdAt || item.createdDate
                            ).toLocaleDateString()
                          : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => openMoveModal(item)}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                        >
                          Move to Board
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Create Issue Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl border-2 border-blue-400 shadow-2xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center p-4 border-b border-blue-200">
              <h2 className="text-xl font-semibold text-gray-800">
                Create New Issue Or Task
              </h2>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setIssueForm({ title: '', description: '', priority: 'MEDIUM', type: 'TASK', assignedEmail: '' });
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreateIssue} className="space-y-4 p-4">
              <div>
                <label
                  htmlFor="title"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Title
                </label>
                <input
                  type="text"
                  id="title"
                  value={issueForm.title}
                  onChange={(e) =>
                    setIssueForm({ ...issueForm, title: e.target.value })
                  }
                  placeholder="Enter title"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label
                  htmlFor="description"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Description
                </label>
                <textarea
                  id="description"
                  value={issueForm.description}
                  onChange={(e) =>
                    setIssueForm({ ...issueForm, description: e.target.value })
                  }
                  placeholder="Enter description"
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label
                  htmlFor="type"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Type
                </label>
                <select
                  id="type"
                  value={issueForm.type}
                  onChange={(e) =>
                    setIssueForm({ ...issueForm, type: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="TASK">Task</option>
                  <option value="STORY">Story</option>
                  <option value="BUG">Bug</option>
                  <option value="EPIC">Epic</option>
                  <option value="SUBTASK">Subtask</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="assignedEmail"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Assign To
                </label>
                <select
                  id="assignedEmail"
                  value={issueForm.assignedEmail}
                  onChange={(e) =>
                    setIssueForm({ ...issueForm, assignedEmail: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Unassigned</option>
                  {users.map((user) => (
                    <option key={user.email} value={user.email}>
                      {user.email} {user.role ? `(${user.role})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="priority"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Priority
                </label>
                <select
                  id="priority"
                  value={issueForm.priority}
                  onChange={(e) =>
                    setIssueForm({ ...issueForm, priority: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setIssueForm({ title: '', description: '', priority: 'MEDIUM', type: 'TASK', assignedEmail: '' });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
                >
                  {creating ? 'Creating...' : 'Create Issue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Move to Board Modal */}
      {showMoveModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-xl font-semibold text-gray-800">
                Move to Board
              </h2>
              <button
                onClick={() => {
                  setShowMoveModal(false);
                  setSelectedItem(null);
                  setSelectedBoardId('');
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            <div className="p-4">
              <p className="text-gray-600 mb-4">
                Move "<span className="font-semibold">{selectedItem?.title || selectedItem?.name}</span>" to a board:
              </p>
              <div className="mb-4">
                <label
                  htmlFor="boardSelect"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Select Board
                </label>
                <select
                  id="boardSelect"
                  value={selectedBoardId}
                  onChange={(e) => setSelectedBoardId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a board...</option>
                  {boards.map((board) => (
                    <option key={board.id} value={board.id}>
                      {board.name || board.boardName}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowMoveModal(false);
                    setSelectedItem(null);
                    setSelectedBoardId('');
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleMoveToBoard}
                  disabled={moving || !selectedBoardId}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
                >
                  {moving ? 'Moving...' : 'Move to Board'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BacklogPage;

