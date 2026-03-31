// ============================================
// PREDICTION ENGINE
// Client-side next-word prediction + autocorrect
// ============================================

// ── Common English bigrams (word → likely next words) ──
const BIGRAMS = {
  'i': ['am', 'was', 'have', 'will', 'can', 'don\'t', 'think', 'need', 'want', 'love'],
  'you': ['are', 'can', 'should', 'will', 'have', 'need', 'want', 'know', 'think', 'too'],
  'the': ['best', 'way', 'first', 'same', 'other', 'most', 'new', 'last', 'next', 'world'],
  'it': ['is', 'was', 'would', 'will', 'can', 'looks', 'seems', 'doesn\'t', 'should'],
  'is': ['a', 'the', 'not', 'it', 'so', 'very', 'really', 'that', 'this', 'good'],
  'to': ['be', 'do', 'get', 'go', 'see', 'have', 'make', 'know', 'say', 'the'],
  'in': ['the', 'a', 'my', 'this', 'that', 'your', 'our', 'it', 'some', 'one'],
  'and': ['I', 'the', 'it', 'you', 'we', 'that', 'this', 'then', 'also', 'so'],
  'that': ['is', 'was', 'would', 'I', 'you', 'it', 'the', 'we', 'they', 'he'],
  'for': ['the', 'a', 'you', 'me', 'this', 'your', 'it', 'my', 'our', 'that'],
  'have': ['a', 'to', 'been', 'any', 'no', 'some', 'the', 'it', 'you', 'not'],
  'do': ['you', 'it', 'not', 'that', 'this', 'the', 'we', 'they', 'I', 'so'],
  'not': ['be', 'have', 'know', 'want', 'sure', 'a', 'the', 'only', 'yet', 'just'],
  'this': ['is', 'was', 'will', 'would', 'one', 'time', 'morning', 'week', 'year'],
  'but': ['I', 'it', 'the', 'you', 'we', 'that', 'this', 'not', 'also', 'still'],
  'what': ['is', 'are', 'was', 'do', 'did', 'would', 'about', 'happened', 'if', 'a'],
  'can': ['I', 'you', 'we', 'be', 'do', 'help', 'see', 'get', 'have', 'make'],
  'will': ['be', 'have', 'do', 'you', 'get', 'come', 'take', 'make', 'let', 'see'],
  'my': ['name', 'phone', 'friend', 'way', 'life', 'heart', 'love', 'bad', 'god', 'best'],
  'are': ['you', 'we', 'the', 'not', 'there', 'they', 'so', 'going', 'all', 'very'],
  'so': ['much', 'many', 'sorry', 'glad', 'happy', 'good', 'that', 'I', 'what', 'far'],
  'how': ['are', 'do', 'is', 'about', 'many', 'much', 'was', 'can', 'long', 'come'],
  'we': ['can', 'are', 'have', 'will', 'should', 'need', 'could', 'were', 'do', 'all'],
  'would': ['be', 'you', 'like', 'have', 'love', 'rather', 'say', 'want', 'prefer', 'do'],
  'just': ['a', 'the', 'like', 'in', 'to', 'got', 'want', 'need', 'had', 'saw'],
  'like': ['a', 'the', 'this', 'that', 'it', 'to', 'you', 'me', 'we', 'I'],
  'with': ['a', 'the', 'you', 'me', 'my', 'this', 'that', 'it', 'your', 'our'],
  'he': ['is', 'was', 'has', 'will', 'said', 'can', 'would', 'did', 'had', 'doesn\'t'],
  'she': ['is', 'was', 'has', 'will', 'said', 'can', 'would', 'did', 'had', 'doesn\'t'],
  'they': ['are', 'have', 'will', 'were', 'can', 'do', 'would', 'don\'t', 'should', 'said'],
  'was': ['a', 'the', 'not', 'so', 'very', 'just', 'really', 'like', 'it', 'going'],
  'if': ['you', 'I', 'it', 'the', 'we', 'they', 'that', 'this', 'he', 'she'],
  'at': ['the', 'a', 'all', 'least', 'home', 'work', 'school', 'night', 'first', 'this'],
  'on': ['the', 'my', 'a', 'your', 'it', 'this', 'that', 'time', 'top', 'point'],
  'from': ['the', 'a', 'my', 'your', 'here', 'there', 'now', 'home', 'work', 'this'],
  'about': ['it', 'the', 'this', 'that', 'you', 'what', 'a', 'my', 'your', 'time'],
  'know': ['that', 'what', 'how', 'if', 'about', 'you', 'I', 'the', 'it', 'why'],
  'going': ['to', 'on', 'out', 'home', 'back', 'well', 'there', 'through', 'forward', 'up'],
  'get': ['a', 'the', 'it', 'some', 'back', 'out', 'up', 'in', 'to', 'ready'],
  'good': ['morning', 'night', 'luck', 'job', 'idea', 'point', 'time', 'news', 'day', 'one'],
  'thank': ['you', 'god', 'goodness', 'heavens'],
  'thanks': ['for', 'so', 'a', 'man', 'bro', 'dude'],
  'see': ['you', 'the', 'if', 'what', 'how', 'it', 'that', 'a', 'my', 'this'],
  'hey': ['there', 'man', 'buddy', 'what\'s', 'how', 'everyone', 'guys', 'bro'],
  'hi': ['there', 'everyone', 'guys', 'how', 'what\'s'],
  'hello': ['there', 'everyone', 'world', 'how'],
  'sorry': ['for', 'about', 'I', 'to', 'but', 'if'],
  'please': ['let', 'don\'t', 'help', 'send', 'call', 'come', 'tell', 'give', 'check', 'wait'],
  'don\'t': ['know', 'want', 'think', 'have', 'worry', 'be', 'need', 'like', 'care', 'forget'],
  'want': ['to', 'me', 'it', 'you', 'the', 'a', 'that', 'this', 'some', 'any'],
  'need': ['to', 'a', 'the', 'some', 'it', 'your', 'help', 'more', 'this', 'that'],
  'think': ['about', 'that', 'it', 'so', 'of', 'the', 'I', 'we', 'you', 'this'],
  'come': ['on', 'back', 'here', 'over', 'in', 'to', 'with', 'home', 'out', 'up'],
  'let': ['me', 'us', 'it', 'them', 'him', 'her', 'the'],
  'make': ['a', 'it', 'the', 'sure', 'me', 'some', 'up', 'sense', 'this', 'that'],
  'love': ['you', 'it', 'this', 'that', 'the', 'your', 'my', 'to', 'how', 'is'],
  'miss': ['you', 'it', 'the', 'him', 'her', 'my', 'this', 'that'],
  'feel': ['like', 'free', 'good', 'bad', 'better', 'sorry', 'the', 'so', 'great', 'that'],
  'really': ['good', 'sorry', 'like', 'want', 'need', 'appreciate', 'enjoy', 'love', 'hope', 'think'],
  'no': ['one', 'problem', 'way', 'worries', 'thanks', 'doubt', 'need', 'more', 'idea', 'I'],
  'yes': ['I', 'please', 'of', 'sir', 'sure', 'absolutely', 'definitely', 'exactly', 'indeed', 'that\'s'],
  'lol': ['yeah', 'that\'s', 'true', 'right', 'same', 'ikr', 'fr', 'okay', 'haha'],
  'okay': ['cool', 'thanks', 'sure', 'got', 'I\'ll', 'sounds', 'great', 'then', 'fine', 'no'],
  'ok': ['cool', 'thanks', 'sure', 'got', 'I\'ll', 'sounds', 'great', 'then', 'fine', 'no'],
};

// ── Common trigrams (last 2 words → predicted next words) ──
const TRIGRAMS = {
  'i am': ['going', 'not', 'so', 'very', 'happy', 'sorry', 'fine', 'good', 'here', 'coming'],
  'i was': ['just', 'thinking', 'going', 'wondering', 'like', 'about', 'so', 'not', 'there'],
  'i will': ['be', 'do', 'try', 'get', 'come', 'send', 'call', 'let', 'check', 'make'],
  'i have': ['a', 'to', 'been', 'no', 'some', 'the', 'already', 'never', 'not', 'just'],
  'i don\'t': ['know', 'think', 'want', 'have', 'care', 'need', 'like', 'understand', 'mind', 'remember'],
  'i can\'t': ['wait', 'believe', 'do', 'make', 'come', 'find', 'stop', 'help', 'see', 'even'],
  'do you': ['want', 'have', 'know', 'think', 'like', 'need', 'remember', 'mind', 'mean', 'see'],
  'can you': ['please', 'help', 'send', 'come', 'do', 'tell', 'check', 'give', 'call', 'see'],
  'how are': ['you', 'things', 'we', 'they', 'the'],
  'what is': ['the', 'your', 'this', 'that', 'it', 'going', 'happening', 'wrong', 'up', 'a'],
  'what are': ['you', 'we', 'the', 'your', 'they', 'those', 'these'],
  'it is': ['a', 'the', 'not', 'so', 'very', 'really', 'going', 'just', 'what', 'good'],
  'that is': ['a', 'the', 'so', 'why', 'not', 'great', 'good', 'true', 'right', 'what'],
  'there is': ['a', 'no', 'nothing', 'something', 'one', 'always', 'still', 'no', 'the', 'an'],
  'you are': ['the', 'so', 'a', 'not', 'very', 'welcome', 'right', 'amazing', 'going', 'my'],
  'we are': ['going', 'not', 'all', 'here', 'the', 'so', 'looking', 'happy', 'still', 'ready'],
  'they are': ['not', 'going', 'the', 'all', 'so', 'very', 'just', 'still', 'really', 'coming'],
  'would you': ['like', 'be', 'mind', 'rather', 'want', 'please', 'prefer', 'consider', 'say', 'know'],
  'let me': ['know', 'check', 'see', 'think', 'get', 'try', 'help', 'ask', 'find', 'do'],
  'going to': ['be', 'do', 'get', 'have', 'make', 'come', 'the', 'a', 'try', 'say'],
  'want to': ['be', 'do', 'get', 'go', 'see', 'make', 'know', 'say', 'have', 'come'],
  'need to': ['be', 'do', 'get', 'go', 'talk', 'find', 'make', 'know', 'have', 'check'],
  'have to': ['be', 'do', 'go', 'get', 'say', 'make', 'come', 'tell', 'ask', 'work'],
  'thank you': ['so', 'for', 'very', 'sir', 'ma\'am', 'everyone', 'all'],
  'thanks for': ['the', 'your', 'letting', 'sharing', 'coming', 'helping', 'everything', 'being', 'that'],
  'how about': ['you', 'we', 'this', 'that', 'tomorrow', 'tonight', 'later', 'next', 'the', 'a'],
  'looking forward': ['to', 'for'],
  'nice to': ['meet', 'see', 'hear', 'know', 'have', 'be', 'talk'],
  'i think': ['it', 'that', 'we', 'so', 'the', 'you', 'I', 'about', 'this', 'maybe'],
  'i need': ['to', 'a', 'some', 'your', 'help', 'the', 'more', 'it', 'this', 'that'],
  'i want': ['to', 'a', 'you', 'the', 'it', 'my', 'some', 'this', 'that', 'more'],
  'i love': ['you', 'it', 'this', 'that', 'the', 'how', 'your', 'my'],
  'i know': ['that', 'what', 'how', 'you', 'it', 'right', 'but', 'I', 'the', 'about'],
  'i feel': ['like', 'so', 'bad', 'good', 'the', 'that', 'great', 'better', 'sorry'],
};

// ── Common autocorrect mappings ──
const AUTOCORRECT_MAP = {
  'teh': 'the', 'thier': 'their', 'recieve': 'receive', 'wierd': 'weird',
  'acheive': 'achieve', 'beleive': 'believe', 'calender': 'calendar',
  'definately': 'definitely', 'embarass': 'embarrass', 'goverment': 'government',
  'happend': 'happened', 'immediatly': 'immediately', 'knowlege': 'knowledge',
  'occured': 'occurred', 'seperate': 'separate', 'untill': 'until',
  'wether': 'whether', 'writting': 'writing', 'wich': 'which',
  'becuase': 'because', 'becasue': 'because', 'beacuse': 'because',
  'doesnt': 'doesn\'t', 'dont': 'don\'t', 'cant': 'can\'t', 'wont': 'won\'t',
  'didnt': 'didn\'t', 'isnt': 'isn\'t', 'wasnt': 'wasn\'t', 'hasnt': 'hasn\'t',
  'havent': 'haven\'t', 'wouldnt': 'wouldn\'t', 'shouldnt': 'shouldn\'t',
  'couldnt': 'couldn\'t', 'arent': 'aren\'t', 'werent': 'weren\'t',
  'im': 'I\'m', 'ive': 'I\'ve', 'id': 'I\'d', 'ill': 'I\'ll',
  'youre': 'you\'re', 'youve': 'you\'ve', 'youd': 'you\'d', 'youll': 'you\'ll',
  'hes': 'he\'s', 'shes': 'she\'s', 'theyre': 'they\'re', 'theyve': 'they\'ve',
  'weve': 'we\'ve', 'were': 'we\'re', 'whats': 'what\'s', 'thats': 'that\'s',
  'heres': 'here\'s', 'theres': 'there\'s', 'wheres': 'where\'s',
  'lets': 'let\'s', 'its': 'it\'s', 'whos': 'who\'s',
  'ur': 'your', 'u': 'you', 'r': 'are', 'b': 'be', 'c': 'see',
  'pls': 'please', 'plz': 'please', 'thx': 'thanks', 'ty': 'thank you',
  'nvm': 'never mind', 'idk': 'I don\'t know', 'imo': 'in my opinion',
  'tbh': 'to be honest', 'ngl': 'not gonna lie', 'smh': 'shaking my head',
  'brb': 'be right back', 'btw': 'by the way', 'omg': 'oh my god',
  'rn': 'right now', 'irl': 'in real life', 'dm': 'direct message',
  'tmr': 'tomorrow', 'tmrw': 'tomorrow', 'tn': 'tonight', 'tdy': 'today',
  'msg': 'message', 'pic': 'picture', 'ppl': 'people', 'abt': 'about',
  'bc': 'because', 'tho': 'though', 'coz': 'because', 'cos': 'because',
  'gn': 'good night', 'gm': 'good morning', 'wb': 'welcome back',
  'np': 'no problem', 'yw': 'you\'re welcome', 'ofc': 'of course',
};

// ── Levenshtein Distance for fuzzy autocorrect ──
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

// ── Common English words for fuzzy matching ──
const COMMON_WORDS = [
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'I',
  'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at',
  'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she',
  'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what',
  'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me',
  'when', 'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take',
  'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other',
  'than', 'then', 'now', 'look', 'only', 'come', 'its', 'over', 'think', 'also',
  'back', 'after', 'use', 'two', 'how', 'our', 'work', 'first', 'well', 'way',
  'even', 'new', 'want', 'because', 'any', 'these', 'give', 'day', 'most', 'us',
  'great', 'help', 'need', 'house', 'right', 'here', 'still', 'too', 'much', 'very',
  'should', 'call', 'world', 'been', 'where', 'feel', 'life', 'before', 'long', 'really',
  'love', 'always', 'never', 'again', 'every', 'thank', 'sorry', 'happy', 'please', 'okay',
  'sure', 'something', 'nothing', 'everything', 'everyone', 'someone', 'morning', 'night',
  'today', 'tomorrow', 'yesterday', 'friend', 'message', 'meeting', 'email', 'phone',
  'home', 'school', 'office', 'money', 'problem', 'question', 'answer', 'idea', 'place',
  'thing', 'person', 'woman', 'man', 'child', 'different', 'important', 'beautiful',
  'interesting', 'possible', 'available', 'actually', 'probably', 'already', 'together',
];

/**
 * Get next-word predictions based on context
 * @param {string} text - The current text typed so far
 * @param {number} count - Number of predictions to return
 * @returns {string[]} Array of predicted next words
 */
export function getPredictions(text, count = 3) {
  if (!text || !text.trim()) return [];

  const words = text.trim().toLowerCase().split(/\s+/);
  const lastWord = words[words.length - 1];
  const lastTwoWords = words.length >= 2 ? `${words[words.length - 2]} ${lastWord}` : '';

  let predictions = [];

  // 1. Try trigram prediction first (most accurate)
  if (lastTwoWords && TRIGRAMS[lastTwoWords]) {
    predictions = [...TRIGRAMS[lastTwoWords]];
  }

  // 2. Fall back to bigram prediction
  if (predictions.length < count && BIGRAMS[lastWord]) {
    const bigramPreds = BIGRAMS[lastWord].filter((w) => !predictions.includes(w));
    predictions.push(...bigramPreds);
  }

  // 3. If still not enough, add common follow-ups
  if (predictions.length < count) {
    const fillers = ['the', 'a', 'to', 'and', 'is', 'it', 'in', 'for', 'that', 'you'];
    const extras = fillers.filter((w) => !predictions.includes(w) && w !== lastWord);
    predictions.push(...extras);
  }

  return predictions.slice(0, count);
}

/**
 * Get word completion suggestions while typing a word
 * @param {string} partial - Partial word being typed
 * @param {number} count - Number of suggestions
 * @returns {string[]} Array of word completions
 */
export function getCompletions(partial, count = 3) {
  if (!partial || partial.length < 2) return [];

  const lower = partial.toLowerCase();
  const matches = COMMON_WORDS
    .filter((w) => w.startsWith(lower) && w !== lower)
    .slice(0, count);

  return matches;
}

/**
 * Autocorrect a word
 * @param {string} word - Word to check
 * @returns {{ corrected: string, changed: boolean }}
 */
export function autocorrect(word) {
  if (!word) return { corrected: word, changed: false };

  const lower = word.toLowerCase();

  // 1. Direct mapping
  if (AUTOCORRECT_MAP[lower]) {
    // Preserve original capitalization pattern
    const corrected = AUTOCORRECT_MAP[lower];
    if (word[0] === word[0].toUpperCase() && word[0] !== word[0].toLowerCase()) {
      return {
        corrected: corrected[0].toUpperCase() + corrected.slice(1),
        changed: true,
      };
    }
    return { corrected, changed: true };
  }

  // 2. Fuzzy matching for longer words (only if word looks like a typo)
  if (lower.length >= 4) {
    let bestMatch = null;
    let bestDist = Infinity;

    for (const candidate of COMMON_WORDS) {
      if (Math.abs(candidate.length - lower.length) > 2) continue;
      const dist = levenshtein(lower, candidate);
      if (dist <= 1 && dist < bestDist) {
        bestDist = dist;
        bestMatch = candidate;
      }
    }

    if (bestMatch && bestMatch !== lower) {
      if (word[0] === word[0].toUpperCase()) {
        return {
          corrected: bestMatch[0].toUpperCase() + bestMatch.slice(1),
          changed: true,
        };
      }
      return { corrected: bestMatch, changed: true };
    }
  }

  return { corrected: word, changed: false };
}

/**
 * Auto-capitalize based on context
 * @param {string} text - Full text
 * @param {string} newChar - Character being added
 * @returns {string} Possibly capitalized character
 */
export function autoCapitalize(text, newChar) {
  if (!newChar || newChar === ' ') return newChar;

  // Capitalize first character of text
  if (!text || text.trim().length === 0) {
    return newChar.toUpperCase();
  }

  // Capitalize after sentence-ending punctuation
  const trimmed = text.trimEnd();
  if (trimmed.endsWith('.') || trimmed.endsWith('!') || trimmed.endsWith('?')) {
    if (text.endsWith(' ') || text.endsWith('\n')) {
      return newChar.toUpperCase();
    }
  }

  // Capitalize after newline
  if (text.endsWith('\n')) {
    return newChar.toUpperCase();
  }

  // Capitalize 'i' when standalone
  if (newChar === ' ') {
    const words = text.split(/\s+/);
    const lastWord = words[words.length - 1];
    if (lastWord === 'i') {
      // Will be handled by autocorrect
    }
  }

  return newChar;
}

/**
 * Get emoji suggestions based on text
 * @param {string} text - Text to analyze
 * @returns {string[]} Suggested emojis
 */
export function getContextEmojis(text) {
  if (!text) return [];

  const lower = text.toLowerCase();
  const emojiMap = {
    'happy': ['😊', '😄', '🥰', '✨'],
    'sad': ['😢', '😔', '💔', '🥺'],
    'angry': ['😡', '🤬', '💢', '😤'],
    'love': ['❤️', '😍', '🥰', '💕'],
    'miss': ['🥺', '💔', '😢', '💭'],
    'tired': ['😩', '😴', '🛌', '💤'],
    'hungry': ['🍕', '🍔', '😋', '🤤'],
    'laugh': ['😂', '🤣', '😆', '💀'],
    'lol': ['😂', '🤣', '💀', '😭'],
    'haha': ['😂', '🤣', '😆', '😁'],
    'good': ['👍', '✅', '👏', '🙌'],
    'bad': ['👎', '😬', '💀', '😵'],
    'wow': ['😮', '🤯', '😱', '🫢'],
    'cool': ['😎', '🆒', '🔥', '💯'],
    'fire': ['🔥', '💯', '🫡', '😤'],
    'thank': ['🙏', '❤️', '🥰', '✨'],
    'sorry': ['🙏', '😢', '💔', '🥺'],
    'congratulations': ['🎉', '🥳', '🎊', '👏'],
    'congrats': ['🎉', '🥳', '🎊', '👏'],
    'birthday': ['🎂', '🎁', '🎈', '🥳'],
    'morning': ['☀️', '🌅', '☕', '🌞'],
    'night': ['🌙', '⭐', '🌃', '💤'],
    'food': ['🍽️', '😋', '🤤', '🍕'],
    'sleep': ['😴', '💤', '🛌', '🌙'],
    'work': ['💼', '💻', '📊', '⚡'],
    'study': ['📚', '📖', '✍️', '🎓'],
    'party': ['🎉', '🥳', '🎊', '🍾'],
    'music': ['🎵', '🎶', '🎧', '🎤'],
    'run': ['🏃', '💨', '👟', '🏅'],
    'money': ['💰', '💵', '🤑', '💸'],
    'weather': ['☀️', '🌧️', '⛈️', '🌤️'],
    'rain': ['🌧️', '☔', '💧', '🌈'],
    'sun': ['☀️', '🌞', '😎', '🌅'],
    'cold': ['🥶', '❄️', '🧊', '🌨️'],
    'hot': ['🥵', '🔥', '☀️', '🌡️'],
    'sick': ['🤒', '😷', '🤧', '💊'],
    'yes': ['✅', '👍', '🙌', '💯'],
    'no': ['❌', '🚫', '👎', '🙅'],
    'idea': ['💡', '🧠', '✨', '🤔'],
    'think': ['🤔', '💭', '🧠', '💡'],
    'heart': ['❤️', '💖', '💕', '💗'],
    'cry': ['😭', '😢', '💧', '🥺'],
    'scared': ['😨', '😱', '🫣', '😰'],
    'excited': ['🤩', '🎉', '⚡', '🥳'],
    'bored': ['😐', '😑', '🥱', '💤'],
    'confused': ['😕', '🤔', '❓', '🫤'],
    'pray': ['🙏', '🤲', '✝️', '🕊️'],
  };

  const found = [];
  for (const [keyword, emojis] of Object.entries(emojiMap)) {
    if (lower.includes(keyword)) {
      found.push(...emojis);
    }
  }

  // Deduplicate
  return [...new Set(found)].slice(0, 6);
}
