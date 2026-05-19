const express = require('express');
const multer = require('multer');
const { removeBackground } = require('@imgly/background-removal-node');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const upload = multer({ dest: 'uploads/' });

// Add request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Serve the s.html file
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 's.html'));
});

app.post('/remove-bg', upload.single('image'), async (req, res) => {
  if (!req.file) {
    return res.status(400).send('No image uploaded.');
  }

  try {
    const imagePath = req.file.path;
    const imageBuffer = await fs.readFile(imagePath);
    const blob = new Blob([imageBuffer], { type: req.file.mimetype });

    // The library returns a Blob, which needs to be converted to a Buffer
    const resultBlob = await removeBackground(blob);
    const resultArrayBuffer = await resultBlob.arrayBuffer();
    const resultBuffer = Buffer.from(resultArrayBuffer);

    res.set('Content-Type', 'image/png');
    res.send(resultBuffer);
  } catch (error) {
    console.error('Error removing background:', error);
    res.status(500).send('Error removing background.');
  } finally {
    // Clean up the uploaded file
    if (req.file) {
      await fs.unlink(req.file.path);
    }
  }
});

const port = 3000;
app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
