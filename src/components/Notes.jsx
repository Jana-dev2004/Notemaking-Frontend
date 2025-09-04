
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../App.css';

const categories = [
  { name: 'Personal', color: '#a5d6a7' },
  { name: 'Work', color: '#90caf9' },
  { name: 'Projects', color: '#b3e5fc' },
  { name: 'Tech', color: '#ffe0b2' },
];

const Notes = () => {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState(categories[0].name);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [selectedNote, setSelectedNote] = useState(null);
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    fetchNotes();
  }, []);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(''), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const fetchNotes = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/notes');
      setNotes(response.data);
    } catch (error) {
      console.error('Error fetching notes:', error);
    }
  };

  const saveNote = async () => {
    if (!title || !content) return;

    try {
      if (editingNoteId) {
        await axios.put(`http://localhost:8080/api/notes/${editingNoteId}`, {
          title,
          content,
          category,
        });
        setMessage('Note updated successfully!');
        setEditingNoteId(null);
      } else {
        await axios.post('http://localhost:8080/api/notes', {
          title,
          content,
          category,
        });
        setMessage('Note added successfully!');
      }

      setTitle('');
      setContent('');
      fetchNotes();
    } catch (error) {
      console.error('Error saving note:', error);
      setMessage('Failed to save note.');
    }
  };

  const deleteNote = async (id) => {
    if (editingNoteId === id) return;
    try {
      await axios.delete(`http://localhost:8080/api/notes/${id}`);
      setMessage('Note deleted successfully!');
      fetchNotes();
    } catch (error) {
      console.error('Error deleting note:', error);
      setMessage('Failed to delete note.');
    }
  };

  const startEditing = (note) => {
    setEditingNoteId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setCategory(note.category || categories[0].name);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const filteredNotes = notes.filter(note => {
    const noteCategory = (note.category || '').toLowerCase();
    const selected = (selectedCategory || '').toLowerCase();

    const matchesSearch =
      note.title.toLowerCase().includes(search.toLowerCase()) ||
      note.content.toLowerCase().includes(search.toLowerCase());

    const matchesCategory = selectedCategory ? noteCategory === selected : true;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className={`app-root ${theme}`}>
      <header className="app-header">
        <div className="header-left">
          <div className="brand">📝 MyNotes</div>
        </div>

        <div className="header-center">
          <input
            type="text"
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="header-right">
          <button className="categories-button" onClick={toggleSidebar}>☰ Categories</button>
          <button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? '🌞 Light Mode' : '🌙 Dark Mode'}
          </button>
          <div className="user-info">Login as <strong>Jana M</strong></div>
        </div>
      </header>

      {message && <div className="notification">{message}</div>}

      <div className="app-container">
        <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
          <h2>Categories</h2>
          <ul>
            {categories.map(cat => (
              <li
                key={cat.name}
                onClick={() => {
                  setSelectedCategory(cat.name);
                  setSidebarOpen(false);
                }}
                style={{
                  fontWeight: selectedCategory === cat.name ? 'bold' : 'normal',
                  color: selectedCategory === cat.name ? '#1a73e8' : '#5f6368',
                  cursor: 'pointer'
                }}
              >
                {cat.name}
              </li>
            ))}
            <li
              onClick={() => {
                setSelectedCategory(null);
                setSidebarOpen(false);
              }}
              style={{
                fontWeight: selectedCategory === null ? 'bold' : 'normal',
                color: selectedCategory === null ? '#1a73e8' : '#5f6368',
                cursor: 'pointer'
              }}
            >
              All
            </li>
          </ul>
        </aside>

        <main className="main-content">
          <section className="note-form">
            <input
              type="text"
              placeholder="Title"
              value={title}
              maxLength={1000}
              onChange={(e) => setTitle(e.target.value)}
            />
            <textarea
              placeholder="Content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={6}
              style={{ resize: 'vertical', minHeight: '100px' }}
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map(cat => (
                <option key={cat.name} value={cat.name}>{cat.name}</option>
              ))}
            </select>
            <button onClick={saveNote}>
              {editingNoteId ? 'Update Note' : 'Add Note'}
            </button>
          </section>

          <section className="notes-grid">
            {filteredNotes.map(note => {
              const cat = categories.find(c => c.name.toLowerCase() === (note.category || '').toLowerCase());

              return (
                <div
                  key={note.id}
                  className="note-card"
                  style={{ backgroundColor: cat?.color || '#fff', cursor: 'pointer' }}
                  onClick={() => setSelectedNote(note)}
                >
                  <h3>{note.title}</h3>
                  <p>{note.content.length > 100 ? note.content.slice(0, 100) + '...' : note.content}</p>
                </div>
              );
            })}
          </section>
        </main>
      </div>

      {selectedNote && (
        <div className="modal-overlay" onClick={() => setSelectedNote(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Edit Note</h2>
            <input
              type="text"
              value={selectedNote.title}
              onChange={(e) => setSelectedNote({ ...selectedNote, title: e.target.value })}
            />
            <textarea
              value={selectedNote.content}
              onChange={(e) => setSelectedNote({ ...selectedNote, content: e.target.value })}
              rows={8}
              style={{ resize: 'vertical', minHeight: '150px' }}
            />
            <select
              value={selectedNote.category}
              onChange={(e) => setSelectedNote({ ...selectedNote, category: e.target.value })}
            >
              {categories.map(cat => (
                <option key={cat.name} value={cat.name}>{cat.name}</option>
              ))}
            </select>
            <div className="modal-actions">
              <button
                onClick={async () => {
                  await axios.put(`http://localhost:8080/api/notes/${selectedNote.id}`, selectedNote);
                  setMessage('Note updated successfully!');
                  setSelectedNote(null);
                  fetchNotes();
                }}
              >
                Update
              </button>
              <button
                onClick={async () => {
                  await axios.delete(`http://localhost:8080/api/notes/${selectedNote.id}`);
                  setMessage('Note deleted successfully!');
                  setSelectedNote(null);
                  fetchNotes();
                }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notes;