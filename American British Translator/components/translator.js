const americanToBritishSpelling = require('./american-to-british-spelling');
const britishToAmericanSpelling = require('./british-to-american-spelling');
const americanToBritishTitles = require('./american-to-british-titles');
const britishToAmericanTitles = require('./british-to-american-titles');

class Translator {
  constructor() {
    this.americanToBritishSpelling = americanToBritishSpelling;
    this.britishToAmericanSpelling = britishToAmericanSpelling;
    this.americanToBritishTitles = americanToBritishTitles;
    this.britishToAmericanTitles = britishToAmericanTitles;
  }

  translate(text, locale) {
    if (locale === 'american-to-british') {
      return this.americanToBritish(text);
    } else if (locale === 'british-to-american') {
      return this.britishToAmerican(text);
    }
    return { translation: text, translatedWords: [] };
  }

  // Find all matches in the original text, then build result without re-scanning replacements
  americanToBritish(text) {
    const matches = [];

    // Handle time format: 10:30 -> 10.30
    let timeRegex = /(\d{1,2}):(\d{2})/g;
    let match;
    while ((match = timeRegex.exec(text)) !== null) {
      matches.push({
        start: match.index,
        end: match.index + match[0].length,
        replacement: `<span class="highlight">${match[1]}.${match[2]}</span>`,
        original: match[0]
      });
    }

    // Handle titles: Dr. -> Dr, Mr. -> Mr, etc.
    const titleKeys = Object.keys(this.americanToBritishTitles).sort((a, b) => b.length - a.length);
    titleKeys.forEach(title => {
      const regex = new RegExp(title.replace('.', '\\.') + '(?=\\s|$)', 'g');
      while ((match = regex.exec(text)) !== null) {
        matches.push({
          start: match.index,
          end: match.index + match[0].length,
          replacement: `<span class="highlight">${this.americanToBritishTitles[match[0]]}</span>`,
          original: match[0]
        });
      }
    });

    // Handle spelling/terms - sort by length descending
    const spellingKeys = Object.keys(this.americanToBritishSpelling).sort((a, b) => b.length - a.length);
    spellingKeys.forEach(key => {
      const regex = new RegExp('\\b' + key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
      while ((match = regex.exec(text)) !== null) {
        const replacement = this.americanToBritishSpelling[key.toLowerCase()];
        matches.push({
          start: match.index,
          end: match.index + match[0].length,
          replacement: `<span class="highlight">${replacement}</span>`,
          original: match[0]
        });
      }
    });

    return this.buildResult(text, matches);
  }

  britishToAmerican(text) {
    const matches = [];

    // Handle time format: 10.30 -> 10:30
    let timeRegex = /(\d{1,2})\.(\d{2})/g;
    let match;
    while ((match = timeRegex.exec(text)) !== null) {
      matches.push({
        start: match.index,
        end: match.index + match[0].length,
        replacement: `<span class="highlight">${match[1]}:${match[2]}</span>`,
        original: match[0]
      });
    }

    // Handle titles: Dr -> Dr., Mr -> Mr., etc.
    const titleKeys = Object.keys(this.britishToAmericanTitles).sort((a, b) => b.length - a.length);
    titleKeys.forEach(title => {
      const regex = new RegExp(title + '(?=\\s|$)', 'g');
      while ((match = regex.exec(text)) !== null) {
        matches.push({
          start: match.index,
          end: match.index + match[0].length,
          replacement: `<span class="highlight">${this.britishToAmericanTitles[match[0]]}</span>`,
          original: match[0]
        });
      }
    });

    // Handle spelling/terms - sort by length descending
    const spellingKeys = Object.keys(this.britishToAmericanSpelling).sort((a, b) => b.length - a.length);
    spellingKeys.forEach(key => {
      const regex = new RegExp('\\b' + key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
      while ((match = regex.exec(text)) !== null) {
        const replacement = this.britishToAmericanSpelling[key.toLowerCase()];
        matches.push({
          start: match.index,
          end: match.index + match[0].length,
          replacement: `<span class="highlight">${replacement}</span>`,
          original: match[0]
        });
      }
    });

    return this.buildResult(text, matches);
  }

  buildResult(text, matches) {
    // Filter out overlapping matches (keep the longest/earliest)
    matches.sort((a, b) => a.start - b.start || b.end - a.end);

    const filtered = [];
    let lastEnd = -1;
    for (const m of matches) {
      if (m.start >= lastEnd) {
        filtered.push(m);
        lastEnd = m.end;
      }
    }

    // Build result string
    let result = '';
    let pos = 0;
    for (const m of filtered) {
      result += text.slice(pos, m.start);
      result += m.replacement;
      pos = m.end;
    }
    result += text.slice(pos);

    return {
      translation: result,
      translatedWords: filtered.map(m => m.original)
    };
  }

  needsTranslation(text, locale) {
    const result = this.translate(text, locale);
    return result.translation !== text;
  }
}

module.exports = Translator;
