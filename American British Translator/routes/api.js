const express = require('express');
const router = express.Router();
const Translator = require('../components/translator');

const translator = new Translator();

router.post('/translate', (req, res) => {
  const { text, locale } = req.body;

  // Check for missing fields
  if (text === undefined || locale === undefined) {
    return res.json({ error: 'Required field(s) missing' });
  }

  // Check for empty text
  if (text === '') {
    return res.json({ error: 'No text to translate' });
  }

  // Check for invalid locale
  if (locale !== 'american-to-british' && locale !== 'british-to-american') {
    return res.json({ error: 'Invalid value for locale field' });
  }

  const result = translator.translate(text, locale);

  // If no translation needed, return the message
  if (!translator.needsTranslation(text, locale)) {
    return res.json({
      text: text,
      translation: 'Everything looks good to me!'
    });
  }

  return res.json({
    text: text,
    translation: result.translation
  });
});

module.exports = router;
