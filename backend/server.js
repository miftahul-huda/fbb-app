const express = require('express');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const { sequelize } = require('./models');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 8080;

// Middleware
const { Storage } = require('@google-cloud/storage');
const storageClient = new Storage();
const bucketName = 'fbb-bucket';
const bucket = storageClient.bucket(bucketName);

app.use(cors({
  origin: true, // Allow production origins
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// GCS Proxy Route for Images
app.get('/uploads/:filename', async (req, res) => {
  try {
    const filename = decodeURIComponent(req.params.filename);
    console.log(`Proxying GCS file: ${filename}`);
    const file = bucket.file(filename);
    const [exists] = await file.exists();
    if (!exists) {
      console.warn(`File not found in GCS: ${filename}`);
      return res.status(404).send('File not found');
    }
    
    // Set content type and stream
    const [metadata] = await file.getMetadata();
    res.setHeader('Content-Type', metadata.contentType || 'image/png');
    file.createReadStream().pipe(res);
  } catch (err) {
    console.error(`GCS Proxy Error: ${err.message}`);
    res.status(500).send('Error fetching file');
  }
});

app.set('trust proxy', 1);

app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback-secret',
  resave: false,
  saveUninitialized: false,
  proxy: true,
  cookie: {
    secure: process.env.NODE_ENV === 'production', 
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', // 'none' for cross-site in production if needed, or 'lax'
    maxAge: 24 * 60 * 60 * 1000 
  }
}));

app.get('/ping', (req, res) => res.json({ message: 'pong' }));

// Routes
const authRoutes = require('./routes/auth');
const posterRoutes = require('./routes/poster');

app.use('/api/auth', authRoutes);
app.use('/api/posters', posterRoutes);

// Serve Frontend in Production
if (process.env.NODE_ENV === 'production') {
  const frontendPath = path.join(__dirname, '../frontend/dist');
  app.use(express.static(frontendPath));
  // Catch-all route for SPA
  app.use((req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
  });
}

// Sync Database and Start Server
sequelize.sync({ alter: true }).then(() => {
  console.log('Database synced');
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}).catch(err => {
  console.error('Failed to sync database:', err);
});
