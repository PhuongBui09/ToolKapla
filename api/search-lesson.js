const { applyCors } = require('./_http');
const { getRunHistory } = require('./_autoStorage');

function normalizeSearchText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

module.exports = async (req, res) => {
  if (applyCors(req, res, ['GET', 'POST', 'OPTIONS'])) {
    return;
  }

  if (!['GET', 'POST'].includes(req.method)) {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const lessonDescription = String(
    req.method === 'POST' ? req.body?.lessonDescription : req.query?.lessonDescription || '',
  ).trim();
  if (!lessonDescription) {
    return res.status(400).json({
      ok: false,
      error: 'Thiếu lessonDescription trong query hoặc request body.',
    });
  }

  try {
    const searchText = normalizeSearchText(lessonDescription);
    const runHistory = await getRunHistory();
    const results = runHistory
      .filter((item) => normalizeSearchText(item.lessonDescription).includes(searchText))
      .map((item) => ({
        lessonPreview: item.lessonPreview,
        lessonDescription: item.lessonDescription,
        comments: item.comments,
      }));

    return res.status(200).json({
      ok: true,
      results,
      count: results.length,
    });
  } catch (error) {
    console.error('search-lesson error:', error);
    return res.status(500).json({
      ok: false,
      error: error.message || 'Không thể tìm lessonDescription.',
    });
  }
};
