// src/App.jsx
import React, { useState } from 'react';
import BookList from './components/BookList';
import BookDetail from './components/BookDetail';
import './App.css';

function App() {
  const [selectedBook, setSelectedBook] = useState(null);
  const [booksRefresh, setBooksRefresh] = useState(0); // For reload trigger

  // When a book action triggers, update selectedBook if new data provided
  function handleBookChange(newBook) {
    setBooksRefresh(r => r + 1);
    if (newBook && newBook.id) setSelectedBook(newBook);
    else setSelectedBook(null);
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <BookList
          onSelectBook={setSelectedBook}
          selectedBook={selectedBook}
          booksRefresh={booksRefresh}
        />
      </aside>
      <main className="main-detail">
        <BookDetail
          book={selectedBook}
          onChange={handleBookChange}
          onDelete={() => setSelectedBook(null)}
        />
      </main>
    </div>
  );
}

export default App;
