const express = require('express');
const { spawn } = require('child_process');
const path = require('path');

const app = express();
app.use(express.json({ limit: '1mb' }));

const PORT = 3002;
const ROOT = path.join(__dirname, 'downloads');
const CONFIG = path.join(__dirname, 'config', 'aria2.conf');

app.get('/api/status', (req, res) => {
  res.json({
    service: 'MOVIES7U Torrent Engine',
    status: 'running'
  });
});

app.post('/api/add', (req, res) => {
  const { magnet } = req.body;

  if (
    typeof magnet !== 'string' ||
    !/^magnet:\?xt=urn:btih:[a-fA-F0-9]{40,}|^magnet:\?xt=urn:btih:[a-zA-Z2-7]{32}/.test(magnet)
  ) {
    return res.status(400).json({ error: 'Invalid magnet link' });
  }

  const child = spawn('aria2c', [
    '--conf-path=' + CONFIG,
    '--dir=' + ROOT,
    '--seed-time=0',
    magnet
  ], {
    detached: true,
    stdio: 'ignore'
  });

  child.once('error', (error) => {
    if (!res.headersSent) {
      res.status(500).json({
        error: 'aria2 could not start',
        details: error.message
      });
    }
  });

  child.once('spawn', () => {
    child.unref();
    if (!res.headersSent) {
      res.json({
        success: true,
        message: 'Torrent task started in background'
      });
    }
  });
});

app.listen(PORT, '127.0.0.1', () => {
  console.log(`MOVIES7U Torrent Engine: http://127.0.0.1:${PORT}`);
});
