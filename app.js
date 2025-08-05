const express = require('express');
const { MongoClient } = require('mongodb');
const app = express();
const PORT = process.env.PORT || 3000;

const uri = 'mongodb://localhost:27017';
const client = new MongoClient(uri);

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

// Home page with form
app.get('/', (req, res) => {
  res.render('home');
});

// Process form input
app.post('/process', async (req, res) => {
  const input = req.body.input.trim();
  await client.connect();
  const db = client.db('zipdata');
  const collection = db.collection('places');

  let result;

  if (/^\d/.test(input)) {
    // If input starts with a number → zip
    result = await collection.findOne({ zips: input });
    console.log('User searched for ZIP:', input);
  } else {
    // Input is a place
    result = await collection.findOne({ place: input });
    console.log('User searched for place:', input);
  }

  if (result) {
    console.log('Result:', result);
    res.render('process', { result });
  } else {
    res.render('process', { result: null });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
