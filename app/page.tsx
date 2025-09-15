'use client';

import { useState, useEffect } from 'react';

interface Todo {
  id: number;
  text: string;
  description: string;
  completed: boolean;
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTodo, setEditingTodo] = useState<number | null>(null);
  
  // Form states
  const [inputText, setInputText] = useState('');
  const [inputDescription, setInputDescription] = useState('');
  const [editText, setEditText] = useState('');
  const [editDescription, setEditDescription] = useState('');

  // Fetch todos on component mount
  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const response = await fetch('/api/todos');
      const data = await response.json();
      setTodos(data);
      setLoading(false);
      // Auto-select first todo if none selected
      if (data.length > 0 && !selectedTodo) {
        setSelectedTodo(data[0]);
      }
    } catch (error) {
      console.error('Error fetching todos:', error);
      setLoading(false);
    }
  };

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    try {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: inputText, 
          description: inputDescription 
        }),
      });
      
      if (response.ok) {
        const newTodo = await response.json();
        setTodos([newTodo, ...todos]);
        setInputText('');
        setInputDescription('');
        setShowAddForm(false);
        setSelectedTodo(newTodo); // Auto-select the new todo
      }
    } catch (error) {
      console.error('Error adding todo:', error);
    }
  };

  const toggleTodo = async (id: number) => {
    try {
      const todo = todos.find(t => t.id === id);
      if (!todo) return;

      const response = await fetch(`/api/todos/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !todo.completed }),
      });

      if (response.ok) {
        const updatedTodos = todos.map(t => 
          t.id === id ? { ...t, completed: !t.completed } : t
        );
        setTodos(updatedTodos);
        
        // Update selected todo if it's the one being toggled
        if (selectedTodo && selectedTodo.id === id) {
          setSelectedTodo({ ...selectedTodo, completed: !selectedTodo.completed });
        }
      }
    } catch (error) {
      console.error('Error toggling todo:', error);
    }
  };

  const deleteTodo = async (id: number) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        const newTodos = todos.filter(t => t.id !== id);
        setTodos(newTodos);
        
        // If deleted todo was selected, select another one or clear selection
        if (selectedTodo && selectedTodo.id === id) {
          if (newTodos.length > 0) {
            setSelectedTodo(newTodos[0]);
          } else {
            setSelectedTodo(null);
          }
        }
      }
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
  };

  const startEditing = () => {
    if (!selectedTodo) return;
    setEditingTodo(selectedTodo.id);
    setEditText(selectedTodo.text);
    setEditDescription(selectedTodo.description);
  };

  const cancelEditing = () => {
    setEditingTodo(null);
    setEditText('');
    setEditDescription('');
  };

  const saveEdit = async () => {
    if (!selectedTodo) return;
    
    try {
      const response = await fetch(`/api/todos/${selectedTodo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: editText, 
          description: editDescription 
        }),
      });

      if (response.ok) {
        const updatedTodo = await response.json();
        setTodos(todos.map(t => t.id === selectedTodo.id ? updatedTodo : t));
        setSelectedTodo(updatedTodo);
        setEditingTodo(null);
        setEditText('');
        setEditDescription('');
      }
    } catch (error) {
      console.error('Error updating todo:', error);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="text-xl">Loading...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Left Sidebar - Todo List */}
      <div className="w-1/3 bg-white border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Todo List</h1>
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
          >
            + Add New Item
          </button>
        </div>

        {/* Todo List */}
        <div className="flex-1 overflow-y-auto">
          {todos.length === 0 ? (
            <div className="p-6 text-center">
              <div className="text-4xl mb-3">📋</div>
              <p className="text-gray-500">No todos yet!</p>
              <p className="text-sm text-gray-400">Click "Add New Item" to get started</p>
            </div>
          ) : (
            <div className="p-2">
              {todos.map((todo) => (
                <div
                  key={todo.id}
                  onClick={() => setSelectedTodo(todo)}
                  className={`p-4 mb-2 rounded-lg cursor-pointer transition-colors ${
                    selectedTodo?.id === todo.id 
                      ? 'bg-blue-50 border-2 border-blue-200' 
                      : 'bg-gray-50 hover:bg-gray-100 border-2 border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={todo.completed}
                      onChange={(e) => {
                        e.stopPropagation();
                        toggleTodo(todo.id);
                      }}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <div className="flex-1 min-w-0">
                      <h3 
                        className={`font-medium truncate ${
                          todo.completed 
                            ? 'line-through text-gray-500' 
                            : 'text-gray-800'
                        }`}
                      >
                        {todo.text}
                      </h3>
                      {todo.description && (
                        <p className="text-sm text-gray-500 truncate">
                          📝 {todo.description}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Stats Footer */}
        {todos.length > 0 && (
          <div className="p-4 border-t border-gray-200 bg-gray-50">
            <div className="flex justify-between text-sm text-gray-600">
              <span>{todos.filter(t => !t.completed).length} remaining</span>
              <span>{todos.length} total</span>
            </div>
          </div>
        )}
      </div>

      {/* Right Panel - Todo Details */}
      <div className="flex-1 flex flex-col">
        {showAddForm ? (
          /* Add Form */
          <div className="p-8">
            <div className="max-w-2xl">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Add New Todo</h2>
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setInputText('');
                    setInputDescription('');
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>
              
              <form onSubmit={addTodo} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="What needs to be done?"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    autoFocus
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={inputDescription}
                    onChange={(e) => setInputDescription(e.target.value)}
                    placeholder="Add more details about this task..."
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  />
                </div>
                
                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  >
                    Create Todo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false);
                      setInputText('');
                      setInputDescription('');
                    }}
                    className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : selectedTodo ? (
          /* Todo Details */
          <div className="p-8">
            <div className="max-w-2xl">
              {editingTodo === selectedTodo.id ? (
                /* Edit Mode */
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">Edit Todo</h2>
                    <button
                      onClick={cancelEditing}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      ✕
                    </button>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Title
                      </label>
                      <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        rows={6}
                        placeholder="Add more details about this task..."
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      />
                    </div>
                    
                    <div className="flex gap-3 pt-4">
                      <button
                        onClick={saveEdit}
                        className="px-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 font-medium"
                      >
                        Save Changes
                      </button>
                      <button
                        onClick={cancelEditing}
                        className="px-6 py-3 bg-gray-500 text-white rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* View Mode */
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={selectedTodo.completed}
                        onChange={() => toggleTodo(selectedTodo.id)}
                        className="w-6 h-6 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <h2 
                        className={`text-2xl font-bold ${
                          selectedTodo.completed 
                            ? 'line-through text-gray-500' 
                            : 'text-gray-800'
                        }`}
                      >
                        {selectedTodo.text}
                      </h2>
                    </div>
                    
                    <div className="flex gap-2">
                      <button
                        onClick={startEditing}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteTodo(selectedTodo.id)}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-700 mb-3">Description</h3>
                    <div className="prose prose-gray max-w-none">
                      {selectedTodo.description ? (
                        <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">
                          {selectedTodo.description}
                        </p>
                      ) : (
                        <p className="text-gray-400 italic">
                          No description provided. Click "Edit" to add one.
                        </p>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <span>
                        Status: {selectedTodo.completed ? '✅ Completed' : '⏳ Pending'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          /* Empty State */
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="text-6xl mb-4">👆</div>
              <h3 className="text-xl font-medium text-gray-700 mb-2">
                Select a todo from the list
              </h3>
              <p className="text-gray-500">
                Click on any todo in the left panel to view its details
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}