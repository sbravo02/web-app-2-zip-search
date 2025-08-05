const fs = require('fs');
const readline = require('readline');
const { MongoClient } = require('mongodb');

// Cambia esto si estás usando MongoDB Atlas
const uri = 'mongodb://localhost:27017';
const dbName = 'zipdata';
const collectionName = 'places';

async function run() {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(dbName);
  const collection = db.collection(collectionName);

  await collection.deleteMany({}); // Limpia la colección antes de cargar

  const placesMap = {};

  const fileStream = fs.createReadStream('zips.csv');
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  for await (const line of rl) {
    const [placeRaw, zip] = line.split(',');
    const place = placeRaw.trim();

    if (!placesMap[place]) {
      placesMap[place] = {
        place: place,
        zips: [zip]
      };
      console.log(`🆕 Added new place: ${place}`);
    } else {
      if (!placesMap[place].zips.includes(zip)) {
        placesMap[place].zips.push(zip);
        console.log(`🔄 Updated ${place} with new zip: ${zip}`);
      }
    }
  }

  const placesArray = Object.values(placesMap);
  await collection.insertMany(placesArray);
  console.log('✅ Data uploaded to MongoDB');

  await client.close();
}

run().catch(console.error);
