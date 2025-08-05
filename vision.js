// server/vision.js
const vision = require('@google-cloud/vision');
const path = require('path');

const client = new vision.ImageAnnotatorClient({
  keyFilename: path.join(__dirname, 'credentials.json')
});

async function detectText(base64Image) {
  const [result] = await client.textDetection({
    image: { content: base64Image }
  });

  const detections = result.textAnnotations;
  return detections.length > 0 ? detections[0].description : '';
}

module.exports = { detectText };
