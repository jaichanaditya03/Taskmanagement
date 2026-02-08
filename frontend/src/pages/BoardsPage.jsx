import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import { toast } from 'react-toastify';
import { isAdmin } from '../utils/permissions';

const BoardsPage = () => {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [boardName, setBoardName] = useState('');
  const [projectKey, setProjectKey] = useState('');
  const [boardType, setBoardType] = useState('KANBAN');
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  const admin = isAdmin();

  const fetchBoards = async () => {
    console.log('=== BoardsPage: fetchBoards called ===');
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

      console.log('Making GET request to /boards');
      const response = await axios.get('/boards', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      console.log('Boards response received:', response.data);

      // If response is an array, set it; otherwise set empty array
      setBoards(Array.isArray(response.data) ? response.data : []);
      console.log('Boards set successfully');
    } catch (error) {
      console.error('=== BoardsPage Error ===');
      console.error('Error status:', error.response?.status);
      console.error('Error message:', error.response?.data?.message || error.message);
      console.error('Error details:', error);

      // If 404 or 405, it means endpoint doesn't exist or method not allowed
      if (error.response?.status === 404 || error.response?.status === 405) {
        console.log('Boards endpoint not found, showing empty state');
        setBoards([]);
        toast.info('No boards available yet. Create your first board!');
      }
      // If 401, it's an authentication error - let the interceptor handle it
      else if (error.response?.status === 401) {
        console.log('Authentication error - interceptor will handle logout');
        // Don't manually navigate here, let interceptor handle it
      }
      // If 403, it's a permission error - show message but don't logout
      else if (error.response?.status === 403) {
        console.log('Permission denied for boards');
        toast.error('You do not have permission to view boards.');
        setBoards([]);
      }
      else {
        // For other errors, just show error message but don't logout
        const errorMessage =
          error.response?.data?.message || 'Failed to fetch boards.';
        toast.error(errorMessage);
      }
    } finally {
      console.log('=== BoardsPage: fetchBoards complete ===');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    setCreating(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        '/boards/create_board',
        {
          boardName,
          projectKey,
          boardType
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success('Board created successfully!');

      // Refresh the boards list to ensure consistency
      await fetchBoards();

      setBoardName('');
      setProjectKey('');
      setBoardType('KANBAN');
      setShowModal(false);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to create board.';
      toast.error(errorMessage);
    } finally {
      setCreating(false);
    }
  };

  const handleBoardClick = (boardId) => {
    navigate(`/boards/${boardId}`);
  };

  const handleDeleteBoard = async (boardId, boardNameForMsg) => {
    if (!admin) return;
    const ok = window.confirm(`Delete board "${boardNameForMsg || boardId}"? This cannot be undone.`);
    if (!ok) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/boards/${boardId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success('Board deleted successfully');
      await fetchBoards();
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to delete board.';
      toast.error(errorMessage);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-xl text-gray-600">Loading boards...</div>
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
            <h1 className="text-2xl font-bold text-gray-800">Boards</h1>
          </div>
          {admin && (
            <button
              onClick={() => setShowModal(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              + Create Board
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {boards.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📋</div>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">No boards yet</h2>
            <p className="text-gray-600 mb-4">Create your first board to get started</p>
            {admin && (
              <button
                onClick={() => setShowModal(true)}
                className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                Create Board
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {boards.map((board) => (
              <div
                key={board.id}
                onClick={() => handleBoardClick(board.id)}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow cursor-pointer overflow-hidden relative"
              >
                {admin && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteBoard(board.id, board.name || board.boardName);
                    }}
                    className="absolute top-2 right-2 bg-white/90 hover:bg-white text-red-600 px-3 py-1 rounded-md text-xs font-semibold shadow"
                    title="Delete board"
                  >
                    Delete
                  </button>
                )}

                <div className="bg-gradient-to-r from-blue-500 to-blue-600 h-24 flex items-center justify-center">
                  <span className="text-4xl">📋</span>
                </div>
                <div className="p-4">
                  <h3 className="text-lg font-semibold text-gray-800 truncate">
                    {board.name || board.boardName}
                  </h3>
                  {board.projectKey && (
                    <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded mt-2">
                      {board.projectKey}
                    </span>
                  )}
                  <div className="mt-2 space-y-1">
                    {board.boardType && (
                      <p className={`text-sm ${board.boardType === 'SCRUM' ? 'text-green-700' : 'text-blue-700'}`}>
                        Type: <span className="font-medium">{board.boardType}</span>
                        {board.boardType === 'SCRUM' && (
                          <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs">Sprint-based</span>
                        )}
                        {board.boardType === 'KANBAN' && (
                          <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs">Continuous</span>
                        )}
                      </p>
                    )}
                    <p className="text-sm text-gray-500">
                      Created: {formatDate(board.createdDate || board.createdAt)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Create Board Modal */}
      {admin && showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-xl font-semibold text-gray-800">Create New Board</h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  setBoardName('');
                  setProjectKey('');
                  setBoardType('KANBAN');
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreateBoard} className="p-4">
              <div className="mb-4">
                <label
                  htmlFor="boardName"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Board Name *
                </label>
                <input
                  type="text"
                  id="boardName"
                  value={boardName}
                  onChange={(e) => setBoardName(e.target.value)}
                  placeholder="Enter board name"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="mb-4">
                <label
                  htmlFor="projectKey"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Project Key *
                </label>
                <input
                  type="text"
                  id="projectKey"
                  value={projectKey}
                  onChange={(e) => setProjectKey(e.target.value.toUpperCase())}
                  placeholder="e.g., PROJ, TM, APP"
                  required
                  maxLength={10}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent uppercase"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Short identifier for the project (2-10 characters)
                </p>
              </div>

              <div className="mb-4">
                <label
                  htmlFor="boardType"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Board Type *
                </label>
                <select
                  id="boardType"
                  value={boardType}
                  onChange={(e) => setBoardType(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="KANBAN">Kanban</option>
                  <option value="SCRUM">Scrum</option>
                </select>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setBoardName('');
                    setProjectKey('');
                    setBoardType('KANBAN');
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
                  {creating ? 'Creating...' : 'Create Board'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BoardsPage;

