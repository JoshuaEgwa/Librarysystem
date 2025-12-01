const express = require('express');
const { MongoClient } = require('mongodb');
require('dotenv').config();


const app = express();
const PORT = 3002;

app.use(express.json());

// CORS
app.use(function (req, res, next) {
  res.header('Access-Control-Allow-Origin', '*');
  res.header(
    'Access-Control-Allow-Methods',
    'GET,PUT,POST,PATCH,DELETE,OPTIONS'
  );
  res.header(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, Content-Length, X-Requested-With'
  );
  if (req.method === 'OPTIONS') res.sendStatus(200);
  else next();
});

// MongoDB (same as mongoclient.js)
const MONGODB_URI =  process.env.uri
const client = new MongoClient(MONGODB_URI);

let libraryCollection;

async function initDb() {
  await client.connect();
  console.log('Connected to MongoDB Atlas from Express');

  const database = client.db('librarysys');
  libraryCollection = database.collection('Library');
}

// call initDb, then start server
initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Library API server running on http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('Failed to initialize DB:', err);
    process.exit(1);
  });

// ROUTES

// GET /books?avail=true|false
app.get('/books', async (req, res) => {
  try {
    const { avail } = req.query;
    const query = {};
    if (avail !== undefined) {
      query.avail = avail === 'true';
    }

    const books = await libraryCollection
      .find(query, { projection: { title: 1, id: 1, _id: 0 } })
      .toArray();

    return res.status(200).json(books);
  } catch (err) {
    console.error('GET /books error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// GET /books/:id
app.get('/books/:id', async (req, res) => {
  try {
    const book = await libraryCollection.findOne({ id: req.params.id });
    if (!book) return res.status(404).json({ error: 'Book not found' });
    return res.status(200).json(book);
  } catch (err) {
    console.error('GET /books/:id error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// POST /books
app.post('/books', async (req, res) => {
  try {
    const newBook = req.body;
    const exists = await libraryCollection.findOne({ id: newBook.id });
    if (exists) return res.status(403).json({ error: 'Book already exists' });

    const result = await libraryCollection.insertOne(newBook);
    return res.status(201).json({ ...newBook, _id: result.insertedId });
  } catch (err) {
    console.error('POST /books error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// PUT /books/:id
app.put('/books/:id', async (req, res) => {
  try {
    const result = await libraryCollection.findOneAndUpdate(
      { id: req.params.id },
      { $set: req.body },
      { returnDocument: 'after' }
    );
    if (!result.value) return res.status(404).json({ error: 'Book not found' });
    return res.status(200).json(result.value);
  } catch (err) {
    console.error('PUT /books/:id error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /books/:id
app.delete('/books/:id', async (req, res) => {
  try {
    const result = await libraryCollection.deleteOne({ id: req.params.id });
    if (result.deletedCount === 0) return res.status(204).send();
    return res.status(200).json({ message: 'Book deleted' });
  } catch (err) {
    console.error('DELETE /books/:id error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});
