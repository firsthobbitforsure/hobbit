const express = require('express');
const path = require('path');
const fs = require('fs');
const bodyParser = require('body-parser');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const DATA_FILE = path.join(__dirname, 'data.json');

function readData() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch (e) {
    return { users: [], offers: [], requests: [] };
  }
}

function writeData(d) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(d, null, 2));
}

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/state', (req, res) => {
  res.json(readData());
});

app.post('/api/register', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'name required' });
  const data = readData();
  const user = { id: uuidv4(), name, points: 0 };
  data.users.push(user);
  writeData(data);
  res.json(user);
});

app.post('/api/offer', (req, res) => {
  const { ownerId, title, description, price } = req.body;
  if (!ownerId || !title) return res.status(400).json({ error: 'ownerId and title required' });
  const data = readData();
  const owner = data.users.find(u => u.id === ownerId);
  if (!owner) return res.status(404).json({ error: 'owner not found' });
  const offer = { id: uuidv4(), ownerId, title, description: description || '', price: Number(price) || 0, createdAt: new Date().toISOString() };
  data.offers.push(offer);
  writeData(data);
  res.json(offer);
});

app.post('/api/request', (req, res) => {
  const { requesterId, offerId } = req.body;
  if (!requesterId || !offerId) return res.status(400).json({ error: 'requesterId and offerId required' });
  const data = readData();
  const requester = data.users.find(u => u.id === requesterId);
  const offer = data.offers.find(o => o.id === offerId);
  if (!requester) return res.status(404).json({ error: 'requester not found' });
  if (!offer) return res.status(404).json({ error: 'offer not found' });
  if (requester.points < offer.price) return res.status(400).json({ error: 'not enough hobbit points' });
  // deduct points at time of request (simple escrow)
  requester.points -= offer.price;
  const request = { id: uuidv4(), offerId, requesterId, providerId: offer.ownerId, price: offer.price, status: 'ongoing', createdAt: new Date().toISOString() };
  data.requests.push(request);
  writeData(data);
  res.json(request);
});

app.post('/api/complete', (req, res) => {
  const { requestId } = req.body;
  if (!requestId) return res.status(400).json({ error: 'requestId required' });
  const data = readData();
  const request = data.requests.find(r => r.id === requestId);
  if (!request) return res.status(404).json({ error: 'request not found' });
  if (request.status !== 'ongoing') return res.status(400).json({ error: 'request already completed or cancelled' });
  const provider = data.users.find(u => u.id === request.providerId);
  if (!provider) return res.status(404).json({ error: 'provider not found' });
  provider.points += request.price;
  request.status = 'completed';
  request.completedAt = new Date().toISOString();
  writeData(data);
  res.json(request);
});

// fallback to index
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Server listening on port', PORT));
