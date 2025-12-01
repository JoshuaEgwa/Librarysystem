// src/components/BookList.jsx

import React, { useEffect, useState } from 'react';
import { fetchBooks, checkoutBook, checkinBook } from '../api';

function BookList() {
  const [filter, setFilter] = useState('all'); // all | available | checkedout
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function loadBooks(currentFilter = filter) {
    try {
      setLoading(true);
      setError('');
      let avail;
      if (currentFilter === 'available') avail = true;
      if (currentFilter === 'checkedout') avail = false;
      const data = await fetchBooks(avail);
      setBooks(data);
    } catch (err) {
      setError(err.message || 'Error loading books');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBooks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  async function handleCheckout(book) {
    const who = prompt('Checked out by:');
    if (!who) return;
    const due = prompt('Due date (e.g. 2025-12-31):');
    try {
      await checkoutBook(book.id, who, due || null);
      loadBooks();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleCheckin(book) {
    try {
      await checkinBook(book.id);
      loadBooks();
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <div>
      <h1>Library Books</h1>

      <div style={{ marginBottom: '1rem' }}>
        <button
          onClick={() => setFilter('all')}
          disabled={filter === 'all'}
        >
          All
        </button>
        <button
          onClick={() => setFilter('available')}
          disabled={filter === 'available'}
        >
          Available
        </button>
        <button
          onClick={() => setFilter('checkedout')}
          disabled={filter === 'checkedout'}
        >
          Checked Out
        </button>
      </div>

      {loading && <p>Loading…</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!loading && books.length === 0 && <p>No books found.</p>}

      <table border="1" cellPadding="6">
        <thead>
          <tr>
            <th>Title</th>
            <th>Author</th>
            <th>Publisher</th>
            <th>ISBN</th>
            <th>Status</th>
            <th>Checked out by</th>
            <th>Due date</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {books.map(b => {
            const isAvailable = b.avail === true;
            return (
              <tr key={b.id}>
                <td>{b.title}</td>
                <td>{b.author}</td>
                <td>{b.publisher}</td>
                <td>{b.isbn}</td>
                <td>{isAvailable ? 'Available' : 'Checked out'}</td>
                <td>{b.who || '-'}</td>
                <td>{b.due || '-'}</td>
                <td>
                  {isAvailable ? (
                    <button onClick={() => handleCheckout(b)}>
                      Check out
                    </button>
                  ) : (
                    <button onClick={() => handleCheckin(b)}>
                      Check in
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default BookList;
