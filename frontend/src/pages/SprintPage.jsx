import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import { toast } from 'react-toastify';
import { isAdmin } from '../utils/permissions';

const SprintPage = () => {
  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('ACTIVE');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showSprintDetail, setShowSprintDetail] = useState(false);
  const [selectedSprint, setSelectedSprint] = useState(null);
  const [sprintIssues, setSprintIssues] = useState([]);
  const [loadingIssues, setLoadingIssues] = useState(false);
  const [creating, setCreating] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [boards, setBoards] = useState([]);
  const [selectedBoardId, setSelectedBoardId] = useState('');
  const navigate = useNavigate();
  const admin = isAdmin();

  // Create sprint form state
  const [sprintForm, setSprintForm] = useState({
    name: '',
    startDate: '',
    endDate: '',
    goal: '',
  });

  // Fetch boards for dropdown
  const fetchBoards = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/boards', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBoards(response.data || []);
    } catch (error) {
      setBoards([]);
    }
  }, []);

  useEffect(() => {
    fetchBoards();
  }, [fetchBoards]);

  const fetchSprints = async () => {
    try {
      const token = localStorage.getItem('token');
      let url = '/sprints';
      if (selectedBoardId && selectedBoardId !== 'none') {
        url = `/sprints/byBoard/${selectedBoardId}`;
      }
      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setSprints(response.data);
    } catch (error) {
      // If 404 or 405, backend endpoint doesn't exist yet - show empty state
      if (error.response?.status === 404 || error.response?.status === 405) {
        setSprints([]);
      } else {
        const errorMessage =
          error.response?.data?.message || 'Failed to fetch sprints.';
        toast.error(errorMessage);
        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          navigate('/login');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchSprintIssues = async (sprintId) => {
    setLoadingIssues(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/sprints/${sprintId}/issues`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setSprintIssues(response.data);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to fetch sprint issues.';
      toast.error(errorMessage);
    } finally {
      setLoadingIssues(false);
    }
  };

  useEffect(() => {
    fetchSprints();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBoardId]);

  const handleCreateSprint = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const token = localStorage.getItem('token');
      // Find the board by name (not by id) for strict matching
      let boardIdToAssign = null;
      if (selectedBoardId && selectedBoardId !== 'none') {
        // Find the board object by id
        const selectedBoard = boards.find(
          (b) => String(b.id) === String(selectedBoardId)
        );
        if (selectedBoard) {
          // Only assign if the board name matches exactly with the dropdown label
          const dropdownLabel = selectedBoard.name || selectedBoard.boardName;
          // Find a board in the boards section with the same name
          const matchedBoard = boards.find(
            (b) => (b.name || b.boardName) === dropdownLabel
          );
          if (matchedBoard) {
            boardIdToAssign = matchedBoard.id;
          }
        }
      }
      const payload = {
        sprintName: sprintForm.name,
        startDate: sprintForm.startDate
          ? `${sprintForm.startDate}T00:00:00`
          : null,
        endDate: sprintForm.endDate ? `${sprintForm.endDate}T23:59:59` : null,
        goal: sprintForm.goal,
        projectId: 1,
        boardId: boardIdToAssign,
      };
      await axios.post('/sprints/create', payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success('Sprint created successfully!');
      setSprintForm({ name: '', startDate: '', endDate: '', goal: '' });
      setShowCreateModal(false);
      fetchSprints();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to create sprint.';
      toast.error(errorMessage);
    } finally {
      setCreating(false);
    }
  };

  const handleCompleteSprint = async (sprintId) => {
    setCompleting(true);
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `/sprints/${sprintId}/close`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success('Sprint marked as complete!');
      // Update local sprints state for instant UI feedback
      setSprints((prevSprints) =>
        prevSprints.map((s) =>
          s.id === sprintId ? { ...s, state: 'COMPLETED', status: 'COMPLETED' } : s
        )
      );
      setShowSprintDetail(false);
      setSelectedSprint(null);
      // Optionally, you can still refetch for full sync
      // fetchSprints();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to complete sprint.';
      toast.error(errorMessage);
    } finally {
      setCompleting(false);
    }
  };

  const handleStartSprint = async (sprintId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `/sprints/${sprintId}/start`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success('Sprint started!');
      setShowSprintDetail(false);
      setSelectedSprint(null);
      fetchSprints();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to start sprint.';
      toast.error(errorMessage);
    }
  };

  const openSprintDetail = (sprint) => {
    setSelectedSprint(sprint);
    setShowSprintDetail(true);
    fetchSprintIssues(sprint.id);
  };

  const getSprintsByStatus = (status) => {
    // Map frontend tab names to backend SprintState enum values
    const statusMap = {
      ACTIVE: 'ACTIVE',
      UPCOMING: 'PLANNED', // PLANNED sprints are shown in Upcoming tab
      COMPLETED: 'COMPLETED',
    };

    const backendStatus = statusMap[status] || status;

    return sprints.filter(
      (sprint) => sprint.status === backendStatus || sprint.state === backendStatus
    );
  };

  const getStatusColor = (status) => {
    const colors = {
      ACTIVE: 'bg-green-100 text-green-700',
      UPCOMING: 'bg-blue-100 text-blue-700',
      COMPLETED: 'bg-gray-100 text-gray-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const getPriorityBadge = (priority) => {
    const styles = {
      HIGH: 'bg-red-100 text-red-700',
      MEDIUM: 'bg-yellow-100 text-yellow-700',
      LOW: 'bg-green-100 text-green-700',
    };
    return styles[priority] || 'bg-gray-100 text-gray-700';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const tabs = [
    {
      id: 'ACTIVE',
      label: 'Active',
      count: getSprintsByStatus('ACTIVE').length,
    },
    {
      id: 'UPCOMING',
      label: 'Upcoming',
      count: getSprintsByStatus('UPCOMING').length,
    },
    {
      id: 'COMPLETED',
      label: 'Completed',
      count: getSprintsByStatus('COMPLETED').length,
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-xl text-gray-600">Loading sprints...</div>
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
            <h1 className="text-2xl font-bold text-gray-800">Sprints</h1>
          </div>
          {admin && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              + Create Sprint
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
                <span
                  className={`ml-2 px-2 py-1 rounded-full text-xs ${
                    activeTab === tab.id
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </nav>
        </div>

        {/* Sprint List */}
        {getSprintsByStatus(activeTab).length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🏃</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">
              No {activeTab.toLowerCase()} sprints
            </h2>
            <p className="text-gray-600 mb-4">
              {activeTab === 'ACTIVE'
                ? 'Start a new sprint to begin tracking your work'
                : activeTab === 'UPCOMING'
                ? 'Plan upcoming sprints for future work'
                : 'Completed sprints will appear here'}
            </p>
            {admin && activeTab !== 'COMPLETED' && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                Create Sprint
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {getSprintsByStatus(activeTab).map((sprint) => (
              <div
                key={sprint.id}
                onClick={() => openSprintDetail(sprint)}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow cursor-pointer overflow-hidden"
              >
                <div className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-lg font-semibold text-gray-800">
                      {sprint.name || sprint.sprintName}
                    </h3>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                        sprint.status || sprint.state
                      )}`}
                    >
                      {sprint.status || sprint.state}
                    </span>
                  </div>
                  {sprint.goal && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {sprint.goal}
                    </p>
                  )}
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Start: {formatDate(sprint.startDate)}</span>
                    <span>End: {formatDate(sprint.endDate)}</span>
                  </div>
                </div>
                <div className="bg-gray-50 px-5 py-3 border-t">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">
                      {sprint.issueCount || 0} issues
                    </span>
                    <span className="text-blue-600 text-sm font-medium">
                      View Details →
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Sprint Modal */}
      {admin && showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-xl font-semibold text-gray-800">
                Create New Sprint
              </h2>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  setSprintForm({ name: '', startDate: '', endDate: '', goal: '' });
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreateSprint} className="p-4">
              <div className="mb-4">
                <label
                  htmlFor="boardSelect"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Board
                </label>
                <select
                  id="boardSelect"
                  value={selectedBoardId}
                  onChange={(e) => setSelectedBoardId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-2"
                >
                  <option value="none">None (Kanban)</option>
                  {boards
                    .filter((b) => b.boardType === 'SCRUM')
                    .map((board) => (
                      <option key={board.id} value={board.id}>
                        {board.name || board.boardName}
                      </option>
                    ))}
                </select>
              </div>
              <div className="mb-4">
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Sprint Name
                </label>
                <input
                  type="text"
                  id="name"
                  value={sprintForm.name}
                  onChange={(e) =>
                    setSprintForm({ ...sprintForm, name: e.target.value })
                  }
                  placeholder="Enter sprint name"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label
                    htmlFor="startDate"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Start Date
                  </label>
                  <input
                    type="date"
                    id="startDate"
                    value={sprintForm.startDate}
                    onChange={(e) =>
                      setSprintForm({ ...sprintForm, startDate: e.target.value })
                    }
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label
                    htmlFor="endDate"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    End Date
                  </label>
                  <input
                    type="date"
                    id="endDate"
                    value={sprintForm.endDate}
                    onChange={(e) =>
                      setSprintForm({ ...sprintForm, endDate: e.target.value })
                    }
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div className="mb-4">
                <label
                  htmlFor="goal"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Sprint Goal{' '}
                  <span className="text-gray-400">(optional)</span>
                </label>
                <textarea
                  id="goal"
                  value={sprintForm.goal}
                  onChange={(e) =>
                    setSprintForm({ ...sprintForm, goal: e.target.value })
                  }
                  placeholder="Enter sprint goal"
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setSprintForm({ name: '', startDate: '', endDate: '', goal: '' });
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
                  {creating ? 'Creating...' : 'Create Sprint'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sprint Detail Modal */}
      {showSprintDetail && selectedSprint && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex justify-between items-center p-4 border-b">
              <div>
                <h2 className="text-xl font-semibold text-gray-800">
                  {selectedSprint.name || selectedSprint.sprintName}
                </h2>
                <span
                  className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                    selectedSprint.status || selectedSprint.state
                  )}`}
                >
                  {selectedSprint.status || selectedSprint.state}
                </span>
              </div>
              <button
                onClick={() => {
                  setShowSprintDetail(false);
                  setSelectedSprint(null);
                  setSprintIssues([]);
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>

            <div className="p-4 overflow-y-auto flex-1">
              {/* Sprint Info */}
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <span className="text-sm text-gray-500">Start Date</span>
                    <p className="font-medium">
                      {formatDate(selectedSprint.startDate)}
                    </p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-500">End Date</span>
                    <p className="font-medium">
                      {formatDate(selectedSprint.endDate)}
                    </p>
                  </div>
                </div>
                {selectedSprint.goal && (
                  <div>
                    <span className="text-sm text-gray-500">Goal</span>
                    <p className="text-gray-700">{selectedSprint.goal}</p>
                  </div>
                )}
              </div>

              {/* Sprint Issues */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">
                  Issues ({sprintIssues.length})
                </h3>
                {loadingIssues ? (
                  <div className="text-center py-4 text-gray-600">
                    Loading issues...
                  </div>
                ) : sprintIssues.length === 0 ? (
                  <div className="text-center py-4 text-gray-600">
                    No issues assigned to this sprint
                  </div>
                ) : (
                  <div className="space-y-2">
                    {sprintIssues.map((issue) => (
                      <div
                        key={issue.id}
                        className="bg-white border rounded-lg p-3 flex justify-between items-center"
                      >
                        <div>
                          <h4 className="font-medium text-gray-800">
                            {issue.title || issue.name}
                          </h4>
                          {issue.description && (
                            <p className="text-sm text-gray-600 truncate max-w-md">
                              {issue.description}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center space-x-2">
                          {issue.priority && (
                            <span
                              className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityBadge(
                                issue.priority
                              )}`}
                            >
                              {issue.priority}
                            </span>
                          )}
                          {issue.status && (
                            <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-700">
                              {issue.status}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t bg-gray-50 flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowSprintDetail(false);
                  setSelectedSprint(null);
                  setSprintIssues([]);
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Close
              </button>
              {admin &&
                (selectedSprint.status === 'ACTIVE' ||
                  selectedSprint.state === 'ACTIVE') && (
                  <button
                    onClick={() => handleCompleteSprint(selectedSprint.id)}
                    disabled={completing}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:bg-green-400 disabled:cursor-not-allowed"
                  >
                    {completing ? 'Completing...' : '✓ Mark as Complete'}
                  </button>
                )}
              {admin &&
                (selectedSprint.status === 'PLANNED' ||
                  selectedSprint.state === 'PLANNED' ||
                  selectedSprint.status === 'UPCOMING' ||
                  selectedSprint.state === 'UPCOMING') && (
                  <button
                    onClick={() => handleStartSprint(selectedSprint.id)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                  >
                    ▶ Start Sprint
                  </button>
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SprintPage;

