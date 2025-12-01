// src/components/BookList.jsx

import React, { useEffect, useState } from 'react';
import { fetchBooks } from '../api';

function BookList({ onSelectBook, selectedBook, booksRefresh }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function loadBooks() {
    try {
      setLoading(true);
      setError('');
      const data = await fetchBooks();
      setBooks(data);
    } catch (err) {
      setError(err.message || 'Error loading books');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBooks();
  }, [booksRefresh]);

  // Fetch full info for a book id and pass it as select
  async function handleSelectBook(meta) {
    try {
      const res = await fetch(`http://localhost:3002/books/${meta.id}`);
      if (!res.ok) throw new Error('Details not found.');
      const data = await res.json();
      onSelectBook && onSelectBook(data);
    } catch (err) {
      onSelectBook && onSelectBook({ ...meta, error: err.message });
    }
  }

  return (
    <nav className="booklist-sidebar">
      <h2>Books</h2>
      {loading && <p>Loading…</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      <ul className="book-list-ul">
        {books.map(b => (
          <li
            key={b.id}
            className={selectedBook && selectedBook.id === b.id ? 'selected' : ''}
            onClick={() => handleSelectBook(b)}
          >
            {b.title}
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default BookList;
