import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import axios from '../api/axios';
import { toast } from 'react-toastify';

const WorkflowSettings = () => {
  // eslint-disable-next-line no-unused-vars
  const [workflows, setWorkflows] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [transitions, setTransitions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showTransitionModal, setShowTransitionModal] = useState(false);
  const [showWorkflowModal, setShowWorkflowModal] = useState(false);
  const [editingStatus, setEditingStatus] = useState(null);
  const [editingTransition, setEditingTransition] = useState(null);
  const [saving, setSaving] = useState(false);
  const [workflowForm, setWorkflowForm] = useState({ name: '' });
  const [selectedWorkflowId, setSelectedWorkflowId] = useState('');
  const navigate = useNavigate();

  // Status form state
  const [statusForm, setStatusForm] = useState({
    name: '',
    description: '',
    color: '#3B82F6',
    order: 0,
  });

  // Transition form state
  const [transitionForm, setTransitionForm] = useState({
    name: '',
    fromStatusId: '',
    toStatusId: '',
  });

  const fetchWorkflows = async () => {
    try {
      const token = localStorage.getItem('token');
      // Backend endpoint is /workflows/all (lowercase)
      const response = await axios.get('/workflows/all', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = response.data;
      setWorkflows(data);

      // Extract statuses and transitions from workflow data
      if (Array.isArray(data)) {
        // If it's an array of workflows with statuses
        const allStatuses = data.flatMap((w) => w.statuses || []);
        // Use 'transactions' instead of 'transitions'
        const allTransitions = data.flatMap((w) => w.transactions || []);
        setStatuses(allStatuses.length > 0 ? allStatuses : data.filter((item) => item.name));
        setTransitions(allTransitions);
      } else if (data.statuses) {
        setStatuses(data.statuses);
        setTransitions(data.transactions || []);
      } else {
        setStatuses([]);
        setTransitions([]);
      }
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to fetch workflows.';
      toast.error(errorMessage);
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  // Fetch statuses directly from backend
  const fetchStatuses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/workflows/status', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setStatuses(response.data);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to fetch statuses.';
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
    fetchStatuses();
    // fetchWorkflows(); // Optionally keep this if workflows are needed elsewhere
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    const items = Array.from(statuses);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update order
    const updatedItems = items.map((item, index) => ({
      ...item,
      order: index,
    }));

    setStatuses(updatedItems);

    // Save new order to backend
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        '/workflows/reorder',
        { statuses: updatedItems.map((s) => ({ id: s.id, order: s.order })) },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success('Status order updated!');
    } catch (error) {
      console.error('Failed to update order:', error);
      // Revert on failure
      fetchWorkflows();
    }
  };

  const handleCreateStatus = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const token = localStorage.getItem('token');
      const payload = {
        ...statusForm,
        order: statuses.length,
      };

      if (editingStatus) {
        await axios.put(`/workflows/status/${editingStatus.id}`, payload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        toast.success('Status updated successfully!');
      } else {
        await axios.post('/workflows/status', payload, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        toast.success('Status created successfully!');
      }

      resetStatusForm();
      fetchStatuses(); // Refresh statuses after create/update
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to save status.';
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const openTransitionModal = () => {
    setShowTransitionModal(true);
    fetchWorkflows(); // Ensure workflows are loaded when modal opens
  };

  const handleCreateTransition = async (e) => {
    e.preventDefault();
    setSaving(true);

    // Validation
    if (!selectedWorkflowId) {
      toast.error('Please select a workflow first.');
      setSaving(false);
      return;
    }
    if (!transitionForm.name.trim()) {
      toast.error('Transition name is required.');
      setSaving(false);
      return;
    }
    if (!transitionForm.fromStatusId) {
      toast.error('From Status is required.');
      setSaving(false);
      return;
    }
    if (!transitionForm.toStatusId) {
      toast.error('To Status is required.');
      setSaving(false);
      return;
    }
    if (transitionForm.fromStatusId === transitionForm.toStatusId) {
      toast.error('From Status and To Status cannot be the same.');
      setSaving(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const fromStatusObj = statuses.find(s => s.id === Number(transitionForm.fromStatusId));
      const toStatusObj = statuses.find(s => s.id === Number(transitionForm.toStatusId));
      if (!fromStatusObj || !toStatusObj) {
        toast.error('Invalid status selection.');
        setSaving(false);
        return;
      }
      const payload = {
        actionName: transitionForm.name,
        role: null,
      };
      const workFlowId = selectedWorkflowId;
      if (!workFlowId) {
        toast.error('No workflow found.');
        setSaving(false);
        return;
      }
      if (editingTransition) {
        await axios.put(
          `/workflows/transition/${editingTransition.id}?fromStatusId=${fromStatusObj.id}&toStatusId=${toStatusObj.id}&workFlowId=${workFlowId}`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        toast.success('Transition updated successfully!');
      } else {
        await axios.post(
          `/workflows/transition?fromStatusId=${fromStatusObj.id}&toStatusId=${toStatusObj.id}&workFlowId=${workFlowId}`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        toast.success('Transition created successfully!');
      }
      resetTransitionForm();
      setSelectedWorkflowId('');
      fetchWorkflows();
      fetchStatuses();
    } catch (error) {
      let errorMessage = 'Failed to save transition.';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data) {
        errorMessage = JSON.stringify(error.response.data);
      }
      toast.error(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleCreateWorkflow = async (e) => {
    e.preventDefault();
    if (!workflowForm.name.trim()) {
      toast.error('Workflow name is required.');
      return;
    }
    try {
      const token = localStorage.getItem('token');
      await axios.post('/workflows/create', { name: workflowForm.name, transactions: [] }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Workflow created successfully!');
      setShowWorkflowModal(false);
      setWorkflowForm({ name: '' });
      fetchWorkflows();
    } catch (error) {
      toast.error('Failed to create workflow.');
    }
  };

  const handleDeleteStatus = async (statusId) => {
    if (!window.confirm('Are you sure you want to delete this status?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/workflows/status/${statusId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success('Status deleted successfully!');
      fetchWorkflows();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to delete status.';
      toast.error(errorMessage);
    }
  };

  const handleDeleteTransition = async (transitionId) => {
    if (!window.confirm('Are you sure you want to delete this transition?'))
      return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`/workflows/transition/${transitionId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      toast.success('Transition deleted successfully!');
      fetchWorkflows();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to delete transition.';
      toast.error(errorMessage);
    }
  };

  const openEditStatusModal = (status) => {
    setEditingStatus(status);
    setStatusForm({
      name: status.name || '',
      description: status.description || '',
      color: status.color || '#3B82F6',
      order: status.order || 0,
    });
    setShowStatusModal(true);
  };

  const openEditTransitionModal = (transition) => {
    setEditingTransition(transition);
    setTransitionForm({
      name: transition.name || '',
      fromStatusId: transition.fromStatusId || transition.fromStatus?.id || '',
      toStatusId: transition.toStatusId || transition.toStatus?.id || '',
    });
    setShowTransitionModal(true);
  };

  const resetStatusForm = () => {
    setShowStatusModal(false);
    setEditingStatus(null);
    setStatusForm({
      name: '',
      description: '',
      color: '#3B82F6',
      order: 0,
    });
  };

  const resetTransitionForm = () => {
    setShowTransitionModal(false);
    setEditingTransition(null);
    setTransitionForm({
      name: '',
      fromStatusId: '',
      toStatusId: '',
    });
  };

  const getStatusName = (statusId) => {
    const status = statuses.find((s) => s.id === statusId || s.id === parseInt(statusId));
    return status?.name || 'Unknown';
  };

  const colorOptions = [
    { value: '#3B82F6', label: 'Blue' },
    { value: '#10B981', label: 'Green' },
    { value: '#F59E0B', label: 'Yellow' },
    { value: '#EF4444', label: 'Red' },
    { value: '#8B5CF6', label: 'Purple' },
    { value: '#EC4899', label: 'Pink' },
    { value: '#6B7280', label: 'Gray' },
    { value: '#14B8A6', label: 'Teal' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-xl text-gray-600">Loading workflows...</div>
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
            <h1 className="text-2xl font-bold text-gray-800">Workflow Settings</h1>
          </div>
          <button
            onClick={() => setShowWorkflowModal(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors text-sm"
          >
            + Add Workflow
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Statuses Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-800">Statuses</h2>
              <button
                onClick={() => setShowStatusModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors text-sm"
              >
                + Add Status
              </button>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              Drag and drop to reorder statuses
            </p>

            {statuses.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <span className="text-4xl block mb-2">📋</span>
                No statuses defined yet
              </div>
            ) : (
              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="statuses">
                  {(provided) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className="space-y-2"
                    >
                      {statuses.map((status, index) => (
                        <Draggable
                          key={status.id}
                          draggableId={status.id.toString()}
                          index={index}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`flex items-center justify-between p-3 rounded-md border ${
                                snapshot.isDragging
                                  ? 'shadow-lg bg-blue-50 border-blue-300'
                                  : 'bg-gray-50 border-gray-200'
                              }`}
                            >
                              <div className="flex items-center space-x-3">
                                <span className="text-gray-400 cursor-grab">
                                  ⋮⋮
                                </span>
                                <span
                                  className="w-4 h-4 rounded-full"
                                  style={{
                                    backgroundColor: status.color || '#6B7280',
                                  }}
                                ></span>
                                <div>
                                  <p className="font-medium text-gray-800">
                                    {status.name}
                                  </p>
                                  {status.description && (
                                    <p className="text-xs text-gray-500">
                                      {status.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => openEditStatusModal(status)}
                                  className="text-blue-600 hover:text-blue-800 p-1"
                                  title="Edit"
                                >
                                  ✏️
                                </button>
                                <button
                                  onClick={() => handleDeleteStatus(status.id)}
                                  className="text-red-600 hover:text-red-800 p-1 flex items-center"
                                  title="Delete"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            )}
          </div>

          {/* Transitions Section */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-800">Transitions</h2>
              <button
                onClick={openTransitionModal}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors text-sm"
              >
                + Add Transition
              </button>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              Define allowed status transitions
            </p>

            {transitions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <span className="text-4xl block mb-2">🔄</span>
                No transitions defined yet
              </div>
            ) : (
              <div className="space-y-2">
                {transitions.map((transition) => (
                  <div
                    key={transition.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-md border border-gray-200"
                  >
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium text-gray-800">
                        {transition.name || 'Transition'}
                      </span>
                      <span className="text-gray-400">:</span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                        {getStatusName(
                          transition.fromStatusId || transition.fromStatus?.id
                        )}
                      </span>
                      <span className="text-gray-400">→</span>
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                        {getStatusName(
                          transition.toStatusId || transition.toStatus?.id
                        )}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => openEditTransitionModal(transition)}
                        className="text-blue-600 hover:text-blue-800 p-1"
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDeleteTransition(transition.id)}
                        className="text-red-600 hover:text-red-800 p-1 flex items-center"
                        title="Delete"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Workflow Diagram Preview */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Workflow Preview
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-4 py-6">
            {statuses.map((status, index) => (
              <React.Fragment key={status.id}>
                <div
                  className="px-4 py-2 rounded-lg text-white font-medium shadow"
                  style={{ backgroundColor: status.color || '#6B7280' }}
                >
                  {status.name}
                </div>
                {index < statuses.length - 1 && (
                  <span className="text-2xl text-gray-400">→</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </main>

      {/* Create/Edit Status Modal */}
      {showStatusModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-xl font-semibold text-gray-800">
                {editingStatus ? 'Edit Status' : 'Create New Status'}
              </h2>
              <button
                onClick={resetStatusForm}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreateStatus} className="p-4">
              <div className="mb-4">
                <label
                  htmlFor="statusName"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Status Name
                </label>
                <input
                  type="text"
                  id="statusName"
                  value={statusForm.name}
                  onChange={(e) =>
                    setStatusForm({ ...statusForm, name: e.target.value })
                  }
                  placeholder="e.g., In Progress"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="mb-4">
                <label
                  htmlFor="statusDescription"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Description{' '}
                  <span className="text-gray-400">(optional)</span>
                </label>
                <input
                  type="text"
                  id="statusDescription"
                  value={statusForm.description}
                  onChange={(e) =>
                    setStatusForm({ ...statusForm, description: e.target.value })
                  }
                  placeholder="Brief description of this status"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Color
                </label>
                <div className="flex flex-wrap gap-2">
                  {colorOptions.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() =>
                        setStatusForm({ ...statusForm, color: color.value })
                      }
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        statusForm.color === color.value
                          ? 'border-gray-800 scale-110'
                          : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.label}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={resetStatusForm}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
                >
                  {saving
                    ? 'Saving...'
                    : editingStatus
                    ? 'Update Status'
                    : 'Create Status'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create/Edit Transition Modal */}
      {showTransitionModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-xl font-semibold text-gray-800">
                {editingTransition ? 'Edit Transition' : 'Create New Transition'}
              </h2>
              <button
                onClick={resetTransitionForm}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreateTransition} className="p-4">
              <div className="mb-4">
                <label
                  htmlFor="workflow-select"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Select Workflow
                </label>
                <select
                  id="workflow-select"
                  value={selectedWorkflowId}
                  onChange={e => setSelectedWorkflowId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">-- Select Workflow --</option>
                  {workflows.map(wf => (
                    <option key={wf.id} value={wf.id}>{wf.name}</option>
                  ))}
                </select>
              </div>
              {selectedWorkflowId && (
                <>
                  <div className="mb-4">
                    <label
                      htmlFor="transitionName"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Transition Name
                    </label>
                    <input
                      type="text"
                      id="transitionName"
                      value={transitionForm.name}
                      onChange={(e) =>
                        setTransitionForm({ ...transitionForm, name: e.target.value })
                      }
                      placeholder="e.g., Start Work"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div className="mb-4">
                    <label
                      htmlFor="fromStatus"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      From Status
                    </label>
                    <select
                      id="fromStatus"
                      value={transitionForm.fromStatusId}
                      onChange={(e) =>
                        setTransitionForm({
                          ...transitionForm,
                          fromStatusId: e.target.value,
                        })
                      }
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select source status...</option>
                      {statuses.map((status) => (
                        <option key={status.id} value={status.id}>
                          {status.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-4">
                    <label
                      htmlFor="toStatus"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      To Status
                    </label>
                    <select
                      id="toStatus"
                      value={transitionForm.toStatusId}
                      onChange={(e) =>
                        setTransitionForm({
                          ...transitionForm,
                          toStatusId: e.target.value,
                        })
                      }
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="">Select target status...</option>
                      {statuses.map((status) => (
                        <option key={status.id} value={status.id}>
                          {status.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={resetTransitionForm}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:bg-green-400 disabled:cursor-not-allowed"
                >
                  {saving
                    ? 'Saving...'
                    : editingTransition
                    ? 'Update Transition'
                    : 'Create Transition'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Workflow Modal */}
      {showWorkflowModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-xl font-semibold text-gray-800">
                Create New Workflow
              </h2>
              <button
                onClick={() => setShowWorkflowModal(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreateWorkflow} className="p-4">
              <div className="mb-4">
                <label
                  htmlFor="workflowName"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Workflow Name
                </label>
                <input
                  type="text"
                  id="workflowName"
                  value={workflowForm.name}
                  onChange={e => setWorkflowForm({ name: e.target.value })}
                  placeholder="e.g., Default Workflow"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowWorkflowModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
                >
                  Create Workflow
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkflowSettings;

