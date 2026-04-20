const { Storage } = require('@google-cloud/storage');
const { Poster, sequelize } = require('./models');
require('dotenv').config();

const storage = new Storage({ projectId: 'telkomsel-retail-intelligence' });
const bucketName = 'fbb-bucket';
const bucket = storage.bucket(bucketName);

async function migrate() {
  try {
    const posters = await Poster.findAll();
    console.log(`Found ${posters.length} posters to migrate.`);

    for (const poster of posters) {
      if (!poster.filePath.startsWith('http')) {
        let filename;
        if (poster.filePath.startsWith('/uploads/')) {
          filename = poster.filePath.split('/uploads/')[1];
        } else {
          filename = poster.filePath;
        }
        
        const publicUrl = `https://storage.googleapis.com/${bucketName}/${encodeURIComponent(filename)}`;
        console.log(`Migrating ${filename} to ${publicUrl}`);
        
        // Try to make it public just in case
        try {
          await bucket.file(filename).makePublic();
        } catch (e) {
          console.warn(`Could not make ${filename} public (maybe missing): ${e.message}`);
        }
        
        poster.filePath = publicUrl;
        await poster.save();
      }
    }
    console.log('Migration complete.');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();
