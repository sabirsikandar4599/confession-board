const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Confession Schema
const confessionSchema = new mongoose.Schema({
  message: { type: String, required: true },
  teacherReply: { type: String, default: '' },
  likes: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const Confession = mongoose.model('Confession', confessionSchema);

// ---- ROUTES ----

// Sari confessions lao
app.get('/api/confessions', async (req, res) => {
  const confessions = await Confession.find().sort({ createdAt: -1 });
  res.json(confessions);
});

// Nai confession post karo
app.post('/api/confessions', async (req, res) => {
  const confession = new Confession({ message: req.body.message });
  await confession.save();
  res.json(confession);
});

// Like karo
app.put('/api/confessions/:id/like', async (req, res) => {
  const confession = await Confession.findByIdAndUpdate(
    req.params.id,
    { $inc: { likes: 1 } },
    { new: true }
  );
  res.json(confession);
});

// Teacher reply
app.put('/api/confessions/:id/reply', async (req, res) => {
  const confession = await Confession.findByIdAndUpdate(
    req.params.id,
    { teacherReply: req.body.reply },
    { new: true }
  );
  res.json(confession);
});

// Delete karo
app.delete('/api/confessions/:id', async (req, res) => {
  await Confession.findByIdAndDelete(req.params.id);
  res.json({ message: 'Deleted' });
});

// MongoDB connect + server start
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected!');
    app.listen(process.env.PORT, () => {
      console.log(`🚀 Server running on http://localhost:${process.env.PORT}`);
    });
  })
  .catch(err => console.log('❌ Error:', err));