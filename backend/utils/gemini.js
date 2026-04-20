const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');

async function extractPosterInfo(imageSource) {
  let imageData;
  if (Buffer.isBuffer(imageSource)) {
    imageData = imageSource;
  } else if (typeof imageSource === 'string') {
    imageData = fs.readFileSync(imageSource);
  } else {
    throw new Error('Invalid image source provided to extractPosterInfo');
  }

  if (!process.env.GEMINI_API_KEY) {
    console.warn("GEMINI_API_KEY not found. Returning mock data.");
    return {
      provider: "Telkomsel (Mock)",
      title: "Sepaket Hemat! September Pake Internet Meroket",
      packages: [
        { packageName: "Paket 12 bulan", speed: "500 Mbps", price: "Rp 3.500.000/tahun" },
        { packageName: "Paket 18 bulan", speed: "600 Mbps", price: "Rp 5.200.000" }
      ]
    };
  }

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const base64Image = imageData.toString('base64');

  const prompt = `
    Analyze this internet provider poster image and extract:
    1. Provider Name (choose from: Telkomsel, Biznet, FirstMedia, MyRepublic, or Others)
    2. Poster Title
    3. List of packages with their name, speed, and price.
    Return the result in JSON format:
    {
      "provider": "Provider Name",
      "title": "Poster Title",
      "packages": [
        { "packageName": "Name", "speed": "Speed", "price": "Price" }
      ]
    }
  `;

  const result = await model.generateContent([
    prompt,
    {
      inlineData: {
        data: base64Image,
        mimeType: "image/png" // Adjust based on file extension
      }
    }
  ]);

  const response = await result.response;
  const text = response.text();
  try {
    // Extract JSON from the response text
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    return JSON.parse(jsonMatch[0]);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return null;
  }
}

module.exports = { extractPosterInfo };
