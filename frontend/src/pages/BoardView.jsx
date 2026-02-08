import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import axios from '../api/axios';
import { toast } from 'react-toastify';
import { isAdmin } from '../utils/permissions';

const BoardView = () => {
  const { id: boardId } = useParams();
  const navigate = useNavigate();
  const [columns, setColumns] = useState([]);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [boardName, setBoardName] = useState('');
  const [showAddColumnModal, setShowAddColumnModal] = useState(false);
  const [newColumnName, setNewColumnName] = useState('');
  const [creating, setCreating] = useState(false);
  const [boardType, setBoardType] = useState('KANBAN');
  const [sprintName, setSprintName] = useState('');
  const [sprintActive, setSprintActive] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [sprintId, setSprintId] = useState(null);
  const [sprintState, setSprintState] = useState('');
  const admin = isAdmin();

  const fetchBoardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [boardRes, cardsRes, sprintsRes] = await Promise.all([
        axios.get(`/boards/${boardId}`, { headers }),
        axios.get(`/boardCard/board/${boardId}`, { headers }),
        axios.get(`/sprints/byBoard/${boardId}`, { headers }),
      ]);

      // Extract columns from board response if available
      let boardColumns = boardRes.data.columns || [];
      setBoardType(boardRes.data.boardType || 'KANBAN');
      setBoardName(boardRes.data.name || boardRes.data.boardName || 'Board');

      // Find the current sprint (PLANNED or ACTIVE)
      let currentSprint = null;
      if (Array.isArray(sprintsRes.data)) {
        currentSprint = sprintsRes.data.find(s => s.state === 'PLANNED' || s.state === 'ACTIVE');
      }
      if (currentSprint) {
        setSprintId(currentSprint.id);
        setSprintName(currentSprint.sprintName || currentSprint.name);
        setSprintActive(currentSprint.state === 'ACTIVE');
        setSprintState(currentSprint.state);
      } else {
        setSprintId(null);
        setSprintName('');
        setSprintActive(false);
        setSprintState('');
      }

      // If columns are empty, try fetching from the dedicated endpoint
      if (boardColumns.length === 0) {
        try {
          const columnsRes = await axios.get(`/boards/${boardId}/columns`, { headers });
          boardColumns = columnsRes.data || [];
        } catch (colError) {
          console.error('Failed to fetch columns from dedicated endpoint:', colError);
          // If columns endpoint fails, show an informative message
          if (colError.response?.status !== 404) {
            toast.info('No columns found for this board. Add columns to get started.');
          }
        }
      }

      setColumns(boardColumns);
      setCards(cardsRes.data || []);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to fetch board data.';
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
    fetchBoardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [boardId]);

  const getCardsByColumn = (columnId) => {
    return cards.filter((card) => card.columnId === columnId);
  };

  const handleCreateColumn = async (e) => {
    e.preventDefault();
    if (!newColumnName.trim()) {
      toast.error('Column name is required');
      return;
    }

    setCreating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `/boards/${boardId}/columns`,
        {
          columnName: newColumnName,
          boardName: newColumnName, // Using same name for boardName field
          position: columns.length, // Add at the end
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success('Column created successfully!');

      // Add the new column to the list
      setColumns([...columns, response.data]);

      // Reset and close modal
      setNewColumnName('');
      setShowAddColumnModal(false);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to create column.';
      toast.error(errorMessage);
    } finally {
      setCreating(false);
    }
  };

  const handleDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    // Dropped outside a droppable area
    if (!destination) return;

    // Dropped in the same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const cardId = draggableId;
    const newColumnId = destination.droppableId;

    // Optimistically update UI
    const updatedCards = cards.map((card) =>
      card.id.toString() === cardId
        ? { ...card, columnId: parseInt(newColumnId) || newColumnId }
        : card
    );
    setCards(updatedCards);

    // Call API to persist the change
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `/boardCard/${cardId}/move/${newColumnId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success('Card moved successfully!');
    } catch (error) {
      // Revert on failure
      setCards(cards);
      const errorMessage =
        error.response?.data?.message || 'Failed to move card.';
      toast.error(errorMessage);
    }
  };

  const handleStartSprint = async () => {
    if (!sprintId) {
      toast.error('No planned sprint found for this board.');
      return;
    }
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
      setSprintActive(true);
      setSprintState('ACTIVE');
      fetchBoardData();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to start sprint.';
      toast.error(errorMessage);
    }
  };

  const handleCompleteSprint = async () => {
    if (!sprintId) {
      toast.error('No active sprint found for this board.');
      return;
    }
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
      setSprintActive(false);
      setSprintState('COMPLETED');
      fetchBoardData();
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || 'Failed to complete sprint.';
      toast.error(errorMessage);
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-xl text-gray-600">Loading board...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow flex-shrink-0">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/boards')}
              className="text-gray-600 hover:text-gray-800"
            >
              ← Back to Boards
            </button>
            <h1 className="text-2xl font-bold text-gray-800">{boardName}</h1>
            {boardType === 'SCRUM' && (
              <span className="ml-4 px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">SCRUM</span>
            )}
            {boardType === 'KANBAN' && (
              <span className="ml-4 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">KANBAN</span>
            )}
            {boardType === 'SCRUM' && sprintName && (
              <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs">
                Sprint: {sprintName} {sprintState === 'ACTIVE' ? '(Active)' : sprintState === 'PLANNED' ? '(Not Started)' : sprintState === 'COMPLETED' ? '(Completed)' : ''}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2">
            {admin && (
              <button
                onClick={() => setShowAddColumnModal(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center space-x-1"
              >
                <span>+</span>
                <span>Add Column</span>
              </button>
            )}
            <button
              onClick={() => fetchBoardData()}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors"
            >
              ↻ Refresh
            </button>
          </div>
        </div>
      </header>

      {/* Board Content */}
      <main className="flex-1 overflow-x-auto p-6 bg-gradient-to-br from-gray-50 to-gray-100">
        {boardType === 'SCRUM' && (
          <div className="mb-4 flex items-center space-x-4">
            <button
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              onClick={handleStartSprint}
              disabled={sprintActive || !sprintId || sprintState !== 'PLANNED'}
            >
              Start Sprint
            </button>
            <button
              className="bg-gray-300 text-gray-700 px-4 py-2 rounded hover:bg-gray-400"
              onClick={handleCompleteSprint}
              disabled={!sprintActive || !sprintId || sprintState !== 'ACTIVE' || completing}
            >
              {completing ? 'Completing...' : 'Complete Sprint'}
            </button>
            <span className="text-sm text-gray-700">Sprint controls and velocity/burndown charts go here.</span>
          </div>
        )}
        {boardType === 'KANBAN' && (
          <div className="mb-4 flex items-center space-x-4">
            <span className="text-sm text-blue-700">WIP limits and flow controls for Kanban go here.</span>
          </div>
        )}
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex space-x-6 min-w-max pb-4">
            {columns.length === 0 ? (
              <div className="flex items-center justify-center w-full py-12">
                <div className="text-center">
                  <div className="text-6xl mb-4">📊</div>
                  <h2 className="text-xl font-semibold text-gray-800 mb-2">
                    No columns yet
                  </h2>
                  <p className="text-gray-600 mb-4">
                    Add columns to organize your cards
                  </p>
                  {admin && (
                    <button
                      onClick={() => setShowAddColumnModal(true)}
                      className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition-colors"
                    >
                      + Add Your First Column
                    </button>
                  )}
                </div>
              </div>
            ) : (
              columns.map((column) => (
                <Droppable key={column.id} droppableId={column.id.toString()}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`w-80 flex-shrink-0 rounded-lg shadow-md transition-all duration-200 ${
                        snapshot.isDraggingOver 
                          ? 'bg-blue-50 ring-2 ring-blue-400 shadow-lg' 
                          : 'bg-white border border-gray-300'
                      }`}
                    >
                      {/* Column Header */}
                      <div className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-300 rounded-t-lg">
                        <div className="flex justify-between items-center mb-2">
                          <h3 className="font-bold text-gray-800 text-lg uppercase tracking-wide">
                            {column.name || column.columnName || column.boardName}
                          </h3>
                          <span className="bg-blue-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
                            {getCardsByColumn(column.id).length}
                          </span>
                        </div>
                        <div className="h-1 w-12 bg-blue-500 rounded-full"></div>
                      </div>

                      {/* Cards Container */}
                      <div className="p-3 min-h-[400px] max-h-[calc(100vh-280px)] overflow-y-auto bg-gray-50">
                        {getCardsByColumn(column.id).length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-12 text-center">
                            <div className="text-5xl mb-3 opacity-30">📝</div>
                            <p className="text-sm text-gray-400 mb-4">No cards yet</p>
                            <button
                              className="text-xs text-blue-600 hover:text-blue-700 font-medium flex items-center space-x-1"
                              onClick={() => {
                                toast.info('Add issues from Backlog to populate this column');
                              }}
                            >
                              <span>+</span>
                              <span>Add cards</span>
                            </button>
                          </div>
                        ) : (
                          getCardsByColumn(column.id).map((card, index) => (
                          <Draggable
                            key={card.id}
                            draggableId={card.id.toString()}
                            index={index}
                          >
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-3 cursor-grab transition-all duration-200 ${
                                  snapshot.isDragging
                                    ? 'shadow-2xl ring-2 ring-blue-500 rotate-2 scale-105'
                                    : 'hover:shadow-md hover:border-blue-300'
                                }`}
                              >
                                {/* Issue Key Badge */}
                                {card.issueKey && (
                                  <div className="text-xs text-blue-600 font-mono mb-2">
                                    {card.issueKey}
                                  </div>
                                )}

                                {/* Issue Title */}
                                <h4 className="font-semibold text-gray-900 mb-2 text-base">
                                  {card.issueTitle || card.title || 'Untitled Issue'}
                                </h4>

                                {/* Issue Description */}
                                {(card.issueDescription || card.description) && (
                                  <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                                    {card.issueDescription || card.description}
                                  </p>
                                )}

                                {/* Card Footer with Priority and Assignee */}
                                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                                  {(card.issuePriority || card.priority) && (
                                    <span
                                      className={`text-xs px-2 py-1 rounded font-medium ${
                                        (card.issuePriority || card.priority) === 'HIGH'
                                          ? 'bg-red-100 text-red-700'
                                          : (card.issuePriority || card.priority) === 'MEDIUM'
                                          ? 'bg-yellow-100 text-yellow-700'
                                          : 'bg-green-100 text-green-700'
                                      }`}
                                    >
                                      {card.issuePriority || card.priority}
                                    </span>
                                  )}

                                  {card.assignedEmail && (
                                    <div className="text-xs text-gray-500 flex items-center">
                                      <span className="mr-1">👤</span>
                                      {card.assignedEmail.split('@')[0]}
                                    </div>
                                  )}
                                </div>
                              </div>
                            )}
                          </Draggable>
                        ))
                        )}
                        {provided.placeholder}
                      </div>
                    </div>
                  )}
                </Droppable>
              ))
            )}

            {/* Add Column Card */}
            {admin && columns.length > 0 && (
              <div className="w-80 flex-shrink-0">
                <button
                  onClick={() => setShowAddColumnModal(true)}
                  className="w-full h-full min-h-[120px] bg-white hover:bg-gray-50 border-2 border-dashed border-gray-300 hover:border-blue-400 rounded-lg transition-all duration-200 flex flex-col items-center justify-center space-y-2 group"
                >
                  <div className="text-4xl text-gray-300 group-hover:text-blue-400 transition-colors">
                    +
                  </div>
                  <span className="text-sm font-medium text-gray-500 group-hover:text-blue-600 transition-colors">
                    Add Column
                  </span>
                </button>
              </div>
            )}
          </div>
        </DragDropContext>
      </main>

      {/* Add Column Modal */}
      {admin && showAddColumnModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md mx-4">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-xl font-semibold text-gray-800">Add New Column</h2>
              <button
                onClick={() => {
                  setShowAddColumnModal(false);
                  setNewColumnName('');
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreateColumn} className="p-4">
              <div className="mb-4">
                <label
                  htmlFor="columnName"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Column Name *
                </label>
                <input
                  type="text"
                  id="columnName"
                  value={newColumnName}
                  onChange={(e) => setNewColumnName(e.target.value)}
                  placeholder="e.g., TODO, IN PROGRESS, DONE"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  autoFocus
                />
                <p className="text-xs text-gray-500 mt-1">
                  Or choose a preset:
                </p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {['TODO', 'IN PROGRESS', 'IN REVIEW', 'TESTING', 'DONE'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setNewColumnName(preset)}
                      className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddColumnModal(false);
                    setNewColumnName('');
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
                  {creating ? 'Creating...' : 'Create Column'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default BoardView;

