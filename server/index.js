const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');

const app = express();

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

app.use('/api/auth', authRoutes);

app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ error: '伺服器錯誤' });
});

app.listen(3001, () => {
  console.log('Server running on http://localhost:3001');
});
