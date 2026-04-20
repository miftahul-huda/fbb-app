const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { Poster, Package, User, sequelize } = require('../models');
const { Op } = require('sequelize');
const { Storage } = require('@google-cloud/storage');
const { extractPosterInfo } = require('../utils/gemini');

// Initialize GCS
const storageClient = new Storage();
const bucketName = 'fbb-bucket';
const bucket = storageClient.bucket(bucketName);

// Multer storage in memory
const upload = multer({ storage: multer.memoryStorage() });

// Helper to upload to GCS
const uploadToGCS = (file) => new Promise((resolve, reject) => {
  const gcsFileName = `${Date.now()}-${file.originalname}`;
  const blob = bucket.file(gcsFileName);
  const blobStream = blob.createWriteStream({
    resumable: false,
    contentType: file.mimetype
  });

  blobStream.on('error', (err) => reject(err));
  blobStream.on('finish', async () => {
    try {
      const publicUrl = `https://storage.googleapis.com/${bucketName}/${encodeURIComponent(gcsFileName)}`;
      resolve(publicUrl);
    } catch (err) {
      reject(err);
    }
  });

  blobStream.end(file.buffer);
});

// Helper to download from GCS
const downloadFromGCS = async (filePath) => {
  let gcsFileName;
  if (filePath.startsWith('http')) {
    const parts = filePath.split('/');
    gcsFileName = decodeURIComponent(parts[parts.length - 1]);
  } else {
    gcsFileName = filePath.split('/uploads/')[1];
  }

  if (!gcsFileName) throw new Error('Invalid file path');
  const [buffer] = await bucket.file(gcsFileName).download();
  return buffer;
};

// Upload multiple files
router.post('/upload', upload.array('files'), async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  try {
    const files = req.files;
    const posters = await Promise.all(
      files.map(async (file) => {
        const filePath = await uploadToGCS(file);
        return Poster.create({
          userId: req.session.userId,
          filePath: filePath,
          uploadDate: new Date().toISOString().split('T')[0]
        });
      })
    );
    res.json(posters);
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ message: 'Upload failed', error });
  }
});

// Retrieve information from poster
router.post('/retrieve/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const poster = await Poster.findByPk(id);
    if (!poster) return res.status(404).json({ message: 'Poster not found' });

    // Download from GCS for analysis
    const buffer = await downloadFromGCS(poster.filePath);
    const info = await extractPosterInfo(buffer);

    if (!info) return res.status(500).json({ message: 'AI extraction failed' });

    res.json(info);
  } catch (error) {
    console.error('Retrieval Error:', error);
    res.status(500).json({ message: 'Retrieval failed', error });
  }
});

// Bulk retrieve information
router.post('/retrieve-bulk', async (req, res) => {
  const { ids } = req.body;
  try {
    const results = await Promise.all(
      ids.map(async (id) => {
        const poster = await Poster.findByPk(id);
        if (!poster) return { id, error: 'Not found' };

        try {
          const buffer = await downloadFromGCS(poster.filePath);
          const extracted = await extractPosterInfo(buffer);
          return { id, extracted };
        } catch (e) {
          return { id, error: e.message };
        }
      })
    );
    res.json(results);
  } catch (error) {
    console.error('Bulk Retrieval Error:', error);
    res.status(500).json({ message: 'Bulk retrieval failed', error });
  }
});

// Save information (unchanged but transaction logic is same)
router.post('/save/:id', async (req, res) => {
  const { id } = req.params;
  const { provider, title, regional, city, longlat, ott, psbFee, includeTax, coverage, promo, promoStartDate, promoEndDate, remarks, packages } = req.body;
  const transaction = await sequelize.transaction();
  try {
    const poster = await Poster.findByPk(id);
    if (!poster) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Poster not found' });
    }

    poster.provider = provider;
    poster.title = title;
    poster.regional = regional;
    poster.city = city;
    poster.longlat = longlat;
    poster.ott = ott;
    poster.psbFee = psbFee;
    poster.includeTax = includeTax;
    poster.coverage = coverage;
    poster.promo = promo;
    poster.promoStartDate = promoStartDate;
    poster.promoEndDate = promoEndDate;
    poster.remarks = remarks;

    await poster.save({ transaction });

    await Package.destroy({ where: { posterId: id }, transaction });
    await Promise.all(
      packages.map(pkg => Package.create({
        posterId: id,
        packageName: pkg.packageName,
        speed: pkg.speed,
        price: pkg.price
      }, { transaction }))
    );

    await transaction.commit();
    res.json({ message: 'Information saved successfully' });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ message: 'Save failed', error });
  }
});

// Bulk save information (unchanged)
router.post('/save-bulk', async (req, res) => {
  const { posters } = req.body;
  const transaction = await sequelize.transaction();
  try {
    for (const data of posters) {
      const { id, provider, title, packages, regional, city, longlat, ott, psbFee, includeTax, coverage, promo, promoStartDate, promoEndDate, remarks } = data;
      const poster = await Poster.findByPk(id);
      if (poster) {
        poster.provider = provider;
        poster.title = title;
        poster.regional = regional;
        poster.city = city;
        poster.longlat = longlat;
        poster.ott = ott;
        poster.psbFee = psbFee;
        poster.includeTax = includeTax;
        poster.coverage = coverage;
        poster.promo = promo;
        poster.promoStartDate = promoStartDate;
        poster.promoEndDate = promoEndDate;
        poster.remarks = remarks;
        await poster.save({ transaction });

        await Package.destroy({ where: { posterId: id }, transaction });
        await Promise.all(
          packages.map(pkg => Package.create({
            posterId: id,
            packageName: pkg.packageName,
            speed: pkg.speed,
            price: pkg.price
          }, { transaction }))
        );
      }
    }
    await transaction.commit();
    res.json({ message: 'Bulk save successful' });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ message: 'Bulk save failed', error });
  }
});

// List all posters (unchanged)
router.get('/list', async (req, res) => {
  try {
    const posters = await Poster.findAll({
      include: [
        { model: Package, as: 'packages' },
        { model: User, attributes: ['fullName'] }
      ],
      order: [['uploadDate', 'DESC'], ['createdAt', 'DESC']]
    });

    const grouped = posters.reduce((acc, poster) => {
      const date = poster.uploadDate;
      if (!acc[date]) acc[date] = [];
      acc[date].push(poster);
      return acc;
    }, {});

    res.json(grouped);
  } catch (error) {
    res.status(500).json({ message: 'Fetch failed', error });
  }
});

// Bulk delete posters from GCS and DB
router.post('/delete-bulk', async (req, res) => {
  const { ids } = req.body;
  if (!req.session.userId) return res.status(401).json({ message: 'Not authenticated' });

  const transaction = await sequelize.transaction();
  try {
    const posters = await Poster.findAll({ where: { id: ids } });

    // Delete files from GCS
    await Promise.all(posters.map(async (poster) => {
      let gcsFileName;
      if (poster.filePath.startsWith('http')) {
        const parts = poster.filePath.split('/');
        gcsFileName = decodeURIComponent(parts[parts.length - 1]);
      } else {
        gcsFileName = poster.filePath.split('/uploads/')[1];
      }

      if (gcsFileName) {
        try {
          await bucket.file(gcsFileName).delete();
        } catch (e) {
          console.warn(`GCS file ${gcsFileName} already gone or deletion failed:`, e.message);
        }
      }
    }));

    // Delete database records
    await Package.destroy({ where: { posterId: ids }, transaction });
    await Poster.destroy({ where: { id: ids }, transaction });

    await transaction.commit();
    res.json({ message: 'Posters deleted successfully' });
  } catch (error) {
    await transaction.rollback();
    console.error('Delete Error:', error);
    res.status(500).json({ message: 'Deletion failed', error });
  }
});

// Analytics Insights (unchanged)
router.get('/analytics/insights', async (req, res) => {
  try {
    const posters = await Poster.findAll({
      include: [{ model: Package, as: 'packages' }]
    });

    const parsePrice = (str) => {
      if (!str) return 0;
      const numeric = str.replace(/[^0-9]/g, '');
      return parseInt(numeric) || 0;
    };

    const parseSpeed = (str) => {
      if (!str) return 0;
      const numeric = str.replace(/[^0-9]/g, '');
      return parseInt(numeric) || 0;
    };

    const providerStats = {};
    posters.forEach(poster => {
      const provider = poster.provider || 'Unknown';
      if (!providerStats[provider]) {
        providerStats[provider] = { provider, packageCount: 0, totalSpeed: 0, totalPrice: 0, posterCount: 0 };
      }
      providerStats[provider].posterCount++;
      poster.packages.forEach(pkg => {
        const speed = parseSpeed(pkg.speed);
        const price = parsePrice(pkg.price);
        if (speed > 0 && price > 0) {
          providerStats[provider].packageCount++;
          providerStats[provider].totalSpeed += speed;
          providerStats[provider].totalPrice += price;
        }
      });
    });

    const comparisonData = Object.values(providerStats).map(stat => ({
      provider: stat.provider,
      avgSpeed: Math.round(stat.totalSpeed / stat.packageCount) || 0,
      avgPricePerMbps: Math.round(stat.totalPrice / stat.totalSpeed) || 0,
      packageCount: stat.packageCount
    }));

    const timelineMap = {};
    posters.sort((a, b) => new Date(a.uploadDate) - new Date(b.uploadDate)).forEach(poster => {
      const date = poster.uploadDate;
      const provider = poster.provider || 'Unknown';
      if (!timelineMap[date]) timelineMap[date] = { date };

      let dayTotalSpeed = 0;
      let dayTotalPrice = 0;
      let dayCount = 0;

      poster.packages.forEach(pkg => {
        const speed = parseSpeed(pkg.speed);
        const price = parsePrice(pkg.price);
        if (speed > 0 && price > 0) {
          dayTotalSpeed += speed;
          dayTotalPrice += price;
          dayCount++;
        }
      });

      if (dayCount > 0) {
        timelineMap[date][provider] = Math.round(dayTotalPrice / dayTotalSpeed);
      }
    });

    const timelineData = Object.values(timelineMap);
    res.json({ comparisonData, timelineData });
  } catch (error) {
    res.status(500).json({ message: 'Analytics failed', error });
  }
});

module.exports = router;
