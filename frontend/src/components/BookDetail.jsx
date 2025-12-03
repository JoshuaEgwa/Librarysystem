import React, { useState } from 'react';
import { checkoutBook, checkinBook, fetchBook } from '../api';


function BookDetail({ book, onChange, onDelete }) {
  // ----- All hooks at top -----
  const [actionPending, setActionPending] = useState(false);
  const [error, setError] = useState('');
  const [addForm, setAddForm] = useState({
    title: '', author: '', publisher: '', isbn: '',
  });
  const [addPending, setAddPending] = useState(false);
  const [addError, setAddError] = useState('');

  // --- show error from parent ---
  if (book && book.error) {
    return <div className="book-detail-pane"><h2>Error</h2><p>{book.error}</p></div>;
  }
  
  const refreshBook = async () => {
    try {
      const updated = await fetchBook(book.id); // calls GET /books/:id on your Express API [file:1][file:2]
      onChange(updated); // parent updates selectedBook
    } catch (err) {
      setError('Failed to refresh book');
    }
  };

  // async function reloadBook() {
  //   if (!book?.id) return;
  //   try {
  //     const latest = await fetchBook(book.id);
  //     onChange && onChange(latest);
  //   } catch {}
  // }

  async function handleCheckout() {
    const who = prompt('Checked out by:');
    if (!who) return;
    const due = prompt('Due date (e.g. 2025-12-31):');
    setActionPending(true); setError('');
    try {
      await checkoutBook(book.id, who, due || null);
      await refreshBook();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionPending(false);
    }
  }

  async function handleCheckin() {
    setActionPending(true); setError('');
    try {
      await checkinBook(book.id);
      await refreshBook();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionPending(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm('Delete this book?')) return;
    setActionPending(true); setError('');
    try {
      const res = await fetch('http://localhost:3002/books/' + book.id, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete');
      onDelete && onDelete();
      onChange && onChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionPending(false);
    }
  }

  // Add book form handler
  async function handleAdd(e) {
    e.preventDefault();
    setAddPending(true); setAddError('');
    try {
      // Generate unique ID (use ISBN if entered, else Math.random)
      const id = addForm.isbn || Math.random().toString(36).slice(2);
      const bookObj = {
        ...addForm,
        id,
        avail: true,
        who: null,
        due: null,
      };
      const res = await fetch('http://localhost:3002/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookObj)
      });
      if (!res.ok) throw new Error('Failed to add book');
      setAddForm({ title: '', author: '', publisher: '', isbn: '' });
      onChange && onChange();
    } catch (err) {
      setAddError(err.message);
    } finally {
      setAddPending(false);
    }
  }

  // --- Main display ---
  if (!book) {
    // Add new book form and welcome
    return (
      <div>
        <h2>Welcome to the Library App!</h2>
        <p>Select a book or add a new one:</p>
        <form className="add-book-form" onSubmit={handleAdd}>
          <h3>Add New Book</h3>
          <label>Title<input required value={addForm.title} onChange={e => setAddForm(f => ({ ...f, title: e.target.value }))} /></label>
          <label>Author<input required value={addForm.author} onChange={e => setAddForm(f => ({ ...f, author: e.target.value }))} /></label>
          <label>Publisher<input value={addForm.publisher} onChange={e => setAddForm(f => ({ ...f, publisher: e.target.value }))} /></label>
          <label>ISBN<input value={addForm.isbn} onChange={e => setAddForm(f => ({ ...f, isbn: e.target.value }))} /></label>
          <button type="submit" disabled={addPending}>Add Book</button>
          {addError && <p className="error-msg">{addError}</p>}
        </form>
      </div>
    );
  }

  // Show book detail and actions, always show current status with clear indicator
  return (
    <div className="book-detail-pane">
      <h2>{book.title}</h2>
      <div className="book-field"><b>Author:</b> {book.author || '-'}</div>
      <div className="book-field"><b>Publisher:</b> {book.publisher || '-'}</div>
      <div className="book-field"><b>ISBN:</b> {book.isbn || '-'}</div>
      <div className="book-field">
        <b>Status:</b>
        {book.avail ? (
          <span style={{ color: '#29a745', fontWeight: 600, marginLeft: 6 }}>
            Available
          </span>
        ) : (
          <span style={{ color: '#ca4040', fontWeight: 600, marginLeft: 6 }}>
            Checked out
          </span>
        )}
      </div>
      {!book.avail && (
        <div className="book-field"><b>Checked out by:</b> {book.who || '-'}</div>
      )}
      {!book.avail && (
        <div className="book-field"><b>Due date:</b> {book.due || '-'}</div>
      )}
      <div style={{ margin: '1.2rem 0' }}>
        {book.avail ? (
          <button className="detail-btn checkout" disabled={actionPending} onClick={handleCheckout}>
            Check Out
          </button>
        ) : (
          <>
            <button className="detail-btn checkin" disabled={actionPending} onClick={handleCheckin}>
              Check In
            </button>
            <span style={{ marginLeft: 10, color: '#c94646' }}>
              Book is checked out until {book.due || '?'}
            </span>
          </>
        )}
        <button className="detail-btn delete" onClick={handleDelete} disabled={actionPending} style={{ marginLeft: 18 }}>
          Delete Book
        </button>
      </div>
      {error && <p className="error-msg">{error}</p>}
    </div>
  );
}

export default BookDetail;
