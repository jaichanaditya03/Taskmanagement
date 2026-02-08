import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import { toast } from 'react-toastify';
import IssueLinkModal from '../components/IssueLinkModal';
import AttachmentUploader from '../components/AttachmentUploader';
import DownloadButton from '../components/DownloadButton';
import IntegrationEventLog from '../components/IntegrationEventLog';
import { isAdmin } from '../utils/permissions';

const IssueDetails = () => {
  const { id: issueId } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingComments, setLoadingComments] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [addingComment, setAddingComment] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const admin = isAdmin();

  // Edit form state
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    status: '',
    assignee: '',
    labels: '',
    priority: '',
  });

  const fetchIssue = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/issues/${issueId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setIssue(response.data);
      setEditForm({
        title: response.data.issueTitle || '',
        description: response.data.issueDescription || '',
        status: response.data.issueStatus || '',
        assignee: response.data.assignedEmail || '',
        labels: Array.isArray(response.data.labels)
          ? Array.from(response.data.labels).filter(Boolean).join(', ')
          : (response.data.labels || ''),
        priority: response.data.issuePriority || '',
      });
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to fetch issue details.';
      toast.error(errorMessage);
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      } else if (error.response?.status === 404) {
        navigate('/backlog');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    setLoadingComments(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`/issues/${issueId}/comments`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setComments(response.data);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to fetch comments.';
      toast.error(errorMessage);
    } finally {
      setLoadingComments(false);
    }
  };

  useEffect(() => {
    fetchIssue();
    fetchComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [issueId]);

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = localStorage.getItem('token');
      const payload = {
        ...editForm,
        issueTitle: editForm.title,
        issueDescription: editForm.description,
        issueStatus: editForm.status,
        assignedEmail: editForm.assignee,
        issuePriority: editForm.priority,
        labels: editForm.labels
          ? Array.from(new Set(editForm.labels.split(',').map((label) => label.trim()).filter(Boolean)))
          : [],
      };
      await axios.put(`/issues/${issueId}`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success('Issue updated successfully!');
      setIsEditing(false);
      fetchIssue();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to update issue.';
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setAddingComment(true);

    try {
      const token = localStorage.getItem('token');
      const userEmail = localStorage.getItem('userEmail'); // or get from context/auth if available
      await axios.post(
        `/issues/${issueId}/comments`,
        { body: newComment, authorEmail: userEmail },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            ...(userEmail ? { 'X-User_Email': userEmail } : {}),
          },
        }
      );
      toast.success('Comment added successfully!');
      setNewComment('');
      fetchComments();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to add comment.';
      toast.error(errorMessage);
    } finally {
      setAddingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!admin) return;
    const ok = window.confirm('Delete this comment?');
    if (!ok) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/issues/${issueId}/comments/${commentId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success('Comment deleted');
      fetchComments();
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to delete comment.';
      toast.error(errorMessage);
    }
  };

  const handleDeleteIssue = async () => {
    if (!admin) return;
    const ok = window.confirm('Delete this issue? This cannot be undone.');
    if (!ok) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/issues/${issueId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success('Issue deleted');
      navigate('/backlog');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to delete issue.';
      toast.error(errorMessage);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      OPEN: 'bg-blue-100 text-blue-700',
      IN_PROGRESS: 'bg-yellow-100 text-yellow-700',
      IN_REVIEW: 'bg-purple-100 text-purple-700',
      DONE: 'bg-green-100 text-green-700',
      CLOSED: 'bg-gray-100 text-gray-700',
    };
    return colors[status] || 'bg-gray-100 text-gray-700';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      HIGH: 'bg-red-100 text-red-700',
      MEDIUM: 'bg-yellow-100 text-yellow-700',
      LOW: 'bg-green-100 text-green-700',
    };
    return colors[priority] || 'bg-gray-100 text-gray-700';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-xl text-gray-600">Loading issue...</div>
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-xl text-gray-600">Issue not found</div>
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
              onClick={() => navigate(-1)}
              className="text-gray-600 hover:text-gray-800"
            >
              ← Back
            </button>
            <h1 className="text-2xl font-bold text-gray-800">Issue Details</h1>
          </div>
          {!isEditing && (
            <div className="flex space-x-2">
              {/*
              <button
                onClick={() => setShowLinkModal(true)}
                className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors"
              >
                🔗 Link Issue
              </button>
              */}
              {/* Link Issue button is currently hidden as per requirements. To re-enable, uncomment the above block. */}
              <button
                onClick={() => setIsEditing(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                Edit Issue
              </button>
              {admin && (
                <button
                  onClick={handleDeleteIssue}
                  className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
                >
                  Delete Issue
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Issue Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Issue Details Card */}
            <div className="bg-white rounded-lg shadow p-6">
              {isEditing ? (
                <form onSubmit={handleSaveEdit} className="space-y-4">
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
                      value={editForm.title}
                      onChange={(e) =>
                        setEditForm({ ...editForm, title: e.target.value })
                      }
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
                      value={editForm.description}
                      onChange={(e) =>
                        setEditForm({ ...editForm, description: e.target.value })
                      }
                      rows={5}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="status"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Status
                      </label>
                      <select
                        id="status"
                        value={editForm.status}
                        onChange={(e) =>
                          setEditForm({ ...editForm, status: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select status</option>
                        <option value="OPEN">Open</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="IN_REVIEW">In Review</option>
                        <option value="DONE">Done</option>
                        <option value="CLOSED">Closed</option>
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
                        value={editForm.priority}
                        onChange={(e) =>
                          setEditForm({ ...editForm, priority: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Select priority</option>
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="assignee"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Assignee
                    </label>
                    <input
                      type="text"
                      id="assignee"
                      value={editForm.assignee}
                      onChange={(e) =>
                        setEditForm({ ...editForm, assignee: e.target.value })
                      }
                      placeholder="Enter assignee name or ID"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="labels"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Labels <span className="text-gray-400">(comma-separated)</span>
                    </label>
                    <input
                      type="text"
                      id="labels"
                      value={editForm.labels}
                      onChange={(e) =>
                        setEditForm({ ...editForm, labels: e.target.value })
                      }
                      placeholder="bug, feature, urgent"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setEditForm({
                          title: issue.title || '',
                          description: issue.description || '',
                          status: issue.status || '',
                          assignee: issue.assignee || issue.assigneeId || '',
                          labels: Array.isArray(issue.labels)
                            ? issue.labels.join(', ')
                            : issue.labels || '',
                          priority: issue.priority || '',
                        });
                      }}
                      className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <div className="flex flex-col md:flex-row md:items-center md:space-x-6 mb-4">
                    <div className="flex-1">
                      <h2 className="text-2xl font-bold text-gray-800">
                        {issue.title}
                      </h2>
                    </div>
                    <div className="flex flex-col md:flex-row md:items-center md:space-x-2 space-y-2 md:space-y-0">
                      <span className="text-sm text-gray-500">Assignee:</span>
                      <span className="font-medium text-gray-800 mr-4">
                        {issue.assignedEmail || 'Unassigned'}
                      </span>
                      <span
                        className={`px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(
                          issue.issueStatus
                        )}`}
                      >
                        {issue.issueStatus?.replace('_', ' ') || 'Unknown'}
                      </span>
                      <span
                        className={`px-3 py-1 text-sm font-semibold rounded-full ${getPriorityColor(
                          issue.issuePriority
                        )}`}
                      >
                        {issue.issuePriority || 'Not set'}
                      </span>
                    </div>
                  </div>
                  <div className="prose max-w-none">
                    <h3 className="text-sm font-medium text-gray-500 mb-2">
                      Description
                    </h3>
                    <p className="text-gray-700 whitespace-pre-wrap">
                      {issue.issueDescription || 'No description provided.'}
                    </p>
                  </div>
                  {/* Labels */}
                  {issue.labels && issue.labels.length > 0 && (
                    <div className="mt-4">
                      <h3 className="text-sm font-medium text-gray-500 mb-2">
                        Labels
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {(Array.isArray(issue.labels)
                          ? issue.labels
                          : [issue.labels]
                        ).map((label, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full"
                          >
                            {label}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Comments Section */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Comments ({comments.length})
              </h3>

              {/* Add Comment Form */}
              <form onSubmit={handleAddComment} className="mb-6">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Write a comment..."
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-2"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={addingComment || !newComment.trim()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
                  >
                    {addingComment ? 'Adding...' : 'Add Comment'}
                  </button>
                </div>
              </form>

              {/* Comments List */}
              {loadingComments ? (
                <div className="text-center py-4 text-gray-600">
                  Loading comments...
                </div>
              ) : comments.length === 0 ? (
                <div className="text-center py-4 text-gray-500">
                  No comments yet. Be the first to comment!
                </div>
              ) : (
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div key={comment.id} className="bg-gray-50 border rounded-lg p-4">
                      <div className="flex justify-between items-start gap-4">
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-gray-800 truncate">
                            {comment.authorEmail || 'Unknown'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {comment.createdAt ? new Date(comment.createdAt).toLocaleString() : ''}
                          </p>
                        </div>
                        {admin && (
                          <button
                            onClick={() => handleDeleteComment(comment.id)}
                            className="text-red-600 hover:text-red-700 text-sm font-medium"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                      <p className="mt-2 text-gray-700 whitespace-pre-wrap">
                        {comment.body || comment.Body || ''}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Attachments Section */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Attachments
              </h3>
              <AttachmentUploader issueId={issueId} onAttachmentChange={fetchIssue} />
            </div>

            {/* Integration Events Section */}
            <div style={{ marginTop: 32 }}>
              <h3 style={{ fontWeight: 700, fontSize: 22, color: '#1a237e', marginBottom: 12 }}>Integration Events</h3>
              <IntegrationEventLog issueKey={issue?.issueKey} />
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Issue Info Card */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Details
              </h3>
              <div className="space-y-4">
                <div>
                  <span className="text-sm text-gray-500">Assignee</span>
                  <p className="font-medium text-gray-800">
                    {issue.assignedEmail || 'Unassigned'}
                  </p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Status</span>
                  <p>
                    <span
                      className={`px-3 py-1 text-sm font-semibold rounded-full ${getStatusColor(
                        issue.issueStatus
                      )}`}
                    >
                      {issue.issueStatus?.replace('_', ' ') || 'Unknown'}
                    </span>
                  </p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Priority</span>
                  <p>
                    <span
                      className={`px-3 py-1 text-sm font-semibold rounded-full ${getPriorityColor(
                        issue.issuePriority
                      )}`}
                    >
                      {issue.issuePriority || 'Not set'}
                    </span>
                  </p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Created</span>
                  <p className="font-medium text-gray-800">
                    {formatDate(issue.createdAt || issue.createdDate)}
                  </p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">Updated</span>
                  <p className="font-medium text-gray-800">
                    {formatDate(issue.updatedAt || issue.updatedDate)}
                  </p>
                </div>
                {issue.reporter && (
                  <div>
                    <span className="text-sm text-gray-500">Reporter</span>
                    <p className="font-medium text-gray-800">{issue.reporter}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Labels Card */}
            {issue.labels && issue.labels.length > 0 && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Labels
                </h3>
                <div className="flex flex-wrap gap-2">
                  {(Array.isArray(issue.labels)
                    ? issue.labels
                    : [issue.labels]
                  ).map((label, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full"
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Issue Link Modal */}
      <IssueLinkModal
        isOpen={showLinkModal}
        onClose={() => setShowLinkModal(false)}
        issueId={issueId}
        onLinkAdded={() => fetchIssue()}
      />
    </div>
  );
};

export default IssueDetails;

