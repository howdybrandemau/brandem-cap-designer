// Issues short-lived upload tokens so the cap designer can send customer files
// (logos, underbrim photos, the finished design) straight to Vercel Blob storage.
// The files never pass through this function, so Vercel's 4.5MB request limit
// doesn't apply to them.
const { handleUpload } = require('@vercel/blob/client');

const MAX_BYTES = 50 * 1024 * 1024; // 50MB per file
const ALLOWED_TYPES = [
  'image/*',
  'application/pdf',
  'application/postscript',
  'application/illustrator',
];

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  try {
    const result = await handleUpload({
      request: req,
      body: req.body,
      onBeforeGenerateToken: async (pathname) => {
        if (!/^(logos|underbrim|designs)\//.test(pathname)) {
          throw new Error('Invalid upload path');
        }
        return {
          allowedContentTypes: ALLOWED_TYPES,
          maximumSizeInBytes: MAX_BYTES,
          addRandomSuffix: true,
        };
      },
    });
    return res.status(200).json(result);
  } catch (e) {
    console.error('Upload token error:', e.message);
    return res.status(400).json({ error: e.message });
  }
};
