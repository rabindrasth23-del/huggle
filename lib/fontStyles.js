// ═══════════════════════════════════════════════════════════════
// HUGGLE FONT STYLES — 75 Unicode Font Transformations
// ═══════════════════════════════════════════════════════════════

// ── Helper: Unicode offset transform ──
// Maps A-Z, a-z, 0-9 to Mathematical Alphanumeric Symbols block
function trOffset(text, upper, lower, digits) {
  return [...text].map(c => {
    const cp = c.codePointAt(0);
    if (cp >= 65 && cp <= 90 && upper) return String.fromCodePoint(upper + cp - 65);
    if (cp >= 97 && cp <= 122 && lower) return String.fromCodePoint(lower + cp - 97);
    if (cp >= 48 && cp <= 57 && digits) return String.fromCodePoint(digits + cp - 48);
    return c;
  }).join('');
}

// ── Helper: Combining character transform ──
// Appends a Unicode combining character after each non-space char
function trCombine(text, combiner) {
  const cc = String.fromCodePoint(combiner);
  return [...text].map(c => (c === ' ' || c === '\n') ? c : c + cc).join('');
}

// ── Helper: Character map transform ──
function trMap(text, map) {
  return [...text].map(c => map[c] || map[c.toLowerCase()] || c).join('');
}

// ── Helper: Build symbol map from array ──
function symMap(symbols) {
  const map = {};
  const alpha = 'abcdefghijklmnopqrstuvwxyz';
  const syms = [...symbols];
  syms.forEach((s, i) => { if (i < 26) { map[alpha[i]] = s; map[alpha[i].toUpperCase()] = s; } });
  return map;
}

// ═══════════════════════════════════════════════════════════════
// CHARACTER MAPS
// ═══════════════════════════════════════════════════════════════

const SMALL_CAPS = {
  a:'ᴀ',b:'ʙ',c:'ᴄ',d:'ᴅ',e:'ᴇ',f:'ғ',g:'ɢ',h:'ʜ',i:'ɪ',j:'ᴊ',k:'ᴋ',l:'ʟ',
  m:'ᴍ',n:'ɴ',o:'ᴏ',p:'ᴘ',q:'ǫ',r:'ʀ',s:'s',t:'ᴛ',u:'ᴜ',v:'ᴠ',w:'ᴡ',x:'x',y:'ʏ',z:'ᴢ'
};

const UPSIDE_DOWN = {
  a:'ɐ',b:'q',c:'ɔ',d:'p',e:'ǝ',f:'ɟ',g:'ƃ',h:'ɥ',i:'ᴉ',j:'ɾ',k:'ʞ',l:'l',
  m:'ɯ',n:'u',o:'o',p:'d',q:'b',r:'ɹ',s:'s',t:'ʇ',u:'n',v:'ʌ',w:'ʍ',x:'x',y:'ʎ',z:'z',
  A:'∀',B:'ꓭ',C:'Ɔ',D:'ᗡ',E:'Ǝ',F:'Ⅎ',G:'⅁',H:'H',I:'I',J:'ſ',K:'ꓘ',L:'˥',
  M:'W',N:'N',O:'O',P:'Ԁ',Q:'Ό',R:'ꓤ',S:'S',T:'⊥',U:'∩',V:'Λ',W:'M',X:'X',Y:'⅄',Z:'Z',
  '.':'˙',',':'\'','!':'¡','?':'¿','(':')',')':'(',
  '1':'Ɩ','2':'ᄅ','3':'Ɛ','4':'ㄣ','5':'ϛ','6':'9','7':'ㄥ','8':'8','9':'6','0':'0'
};

const LEET_SIMPLE = {a:'4',e:'3',i:'1',o:'0',s:'5',t:'7',l:'1',g:'9',b:'8'};

const LEET_ADV = {
  a:'4',b:'8',c:'(',d:'|)',e:'3',f:'|=',g:'6',h:'|-|',i:'!',j:'_|',k:'|<',l:'1',
  m:'/\\/\\',n:'/\\/',o:'0',p:'|*',q:'0,',r:'|2',s:'5',t:'7',u:'|_|',v:'\\/',
  w:'\\/\\/',x:'><',y:'`/',z:'2'
};

const MORSE = {
  a:'.-',b:'-...',c:'-.-.',d:'-..',e:'.',f:'..-.',g:'--.',h:'....',i:'..',j:'.---',
  k:'-.-',l:'.-..',m:'--',n:'-.',o:'---',p:'.--.',q:'--.-',r:'.-.',s:'...',t:'-',
  u:'..-',v:'...-',w:'.--',x:'-..-',y:'-.--',z:'--..',
  '0':'-----','1':'.----','2':'..---','3':'...--','4':'....-','5':'.....',
  '6':'-....','7':'--...','8':'---..','9':'----.',' ':' / '
};

// ── Ninja / CJK-style letters ──
const NINJA = {
  a:'卂',b:'乃',c:'匚',d:'ᗪ',e:'乇',f:'千',g:'Ꮆ',h:'卄',i:'丨',j:'ﾌ',k:'Ҝ',l:'ㄥ',
  m:'爪',n:'几',o:'ㄖ',p:'卩',q:'Ɋ',r:'尺',s:'丂',t:'ㄒ',u:'ㄩ',v:'ᐯ',w:'山',x:'乂',y:'ㄚ',z:'乙'
};

// ── Medieval / Cherokee-style ──
const MEDIEVAL = {
  a:'Ꭿ',b:'Ᏸ',c:'Ꮳ',d:'Ꮄ',e:'Ꮛ',f:'Ꮈ',g:'Ꮆ',h:'Ꮒ',i:'Ꭵ',j:'Ꮰ',k:'Ꮶ',l:'Ꮮ',
  m:'Ꮇ',n:'Ꮑ',o:'Ꮎ',p:'Ꭾ',q:'Ꭴ',r:'Ꮢ',s:'Ꮥ',t:'Ꮦ',u:'Ꮼ',v:'Ꮙ',w:'Ꮗ',x:'ꭓ',y:'Ꭹ',z:'Ꮓ'
};

// ═══════════════════════════════════════════════════════════════
// SYMBOL KEYBOARD MAPS — 26 unique symbols each
// ═══════════════════════════════════════════════════════════════

const SYM_STARS = symMap('✦✧★☆✪✫✬✭✮✯✰✱✲✳✴✵✶✷✸✹✺✻✼✽✾✿');
const SYM_FLOWERS = symMap('❀❁❃❊❋✿❧☙⚘❦✤✥❖⚜♣♠♤♡♢♥♦☘♧✻✾❂');
const SYM_ARROWS = symMap('←↑→↓↔↕↖↗↘↙⇒⇐⇑⇓⇔⇕➤➜➡➢➣➥➦➧➨➩');
const SYM_WEATHER = symMap('☀☁☂☃❄☄⛅⛈☾☼♨⊙☇☈⚡☰☱☲☳☴☵☶☷⛆⛇⛄');
const SYM_MUSIC = symMap('♩♪♫♬♭♮♯𝄞♩♪♫♬♩♪♫♬♩♪♫♬♩♪♫♬♩♪');
const SYM_MATH = symMap('∀∂∃∅∇∈∉∋∏∑∓∔∕∖∘∙√∛∜∝∞∟∠∡∢∣');
const SYM_CHESS = symMap('♔♕♖♗♘♙♚♛♜♝♞♟♠♡♢♣♤♥♦♧⚀⚁⚂⚃⚄⚅');
const SYM_CURRENCY = symMap('¢£¤¥₠₡₢₣₤₥₦₧₨₩₪₫€₭₮₯₰₱₲₳₴₿');
const SYM_ZODIAC = symMap('♈♉♊♋♌♍♎♏♐♑♒♓⛎☉☽☿♀♁♂♃♄♅♆♇⚳⚴');
const SYM_MISC = symMap('☠♨✈☎✉✌✍✎☮☯⚛♻⚓⚔⚕⚖⚗⚙⚚⚜⛏⛓☢☣⚠♾');

// ── Katakana map ──
const SYM_KATA = symMap('アイウエオカキクケコサシスセソタチツテトナニヌネノハ');

// ── Greek map ──
const GREEK = {
  a:'α',b:'β',c:'γ',d:'δ',e:'ε',f:'ζ',g:'η',h:'θ',i:'ι',j:'κ',k:'λ',l:'μ',
  m:'ν',n:'ξ',o:'ο',p:'π',q:'ρ',r:'σ',s:'τ',t:'υ',u:'φ',v:'χ',w:'ψ',x:'ω',y:'ς',z:'ϑ',
  A:'Α',B:'Β',C:'Γ',D:'Δ',E:'Ε',F:'Ζ',G:'Η',H:'Θ',I:'Ι',J:'Κ',K:'Λ',L:'Μ',
  M:'Ν',N:'Ξ',O:'Ο',P:'Π',Q:'Ρ',R:'Σ',S:'Τ',T:'Υ',U:'Φ',V:'Χ',W:'Ψ',X:'Ω',Y:'Ϛ',Z:'Ϡ'
};


// ═══════════════════════════════════════════════════════════════
// FONT STYLES ARRAY — 75 styles total
// ═══════════════════════════════════════════════════════════════

export const FONT_CATEGORIES = [
  { key: 'all', label: 'All', icon: '✦' },
  { key: 'unicode', label: 'Unicode', icon: '𝐀' },
  { key: 'special', label: 'Special', icon: 'Ⓐ' },
  { key: 'marks', label: 'Marks', icon: 'A̶' },
  { key: 'symbols', label: 'Symbols', icon: '★' },
  { key: 'decorative', label: 'Decor', icon: '«»' },
  { key: 'fun', label: 'Fun', icon: '🎮' },
];

export const FONT_STYLES = [

  // ═══════════════════════════════════════
  // CATEGORY 1: Normal + Mathematical Unicode (14 styles)
  // ═══════════════════════════════════════

  // #1 Normal
  { key:'normal', name:'Normal', label:'Aa', cat:'unicode', type:'char',
    transform: t => t },

  // #2 Bold Serif
  { key:'bold', name:'Bold Serif', label:'𝐀𝐚', cat:'unicode', type:'char',
    transform: t => trOffset(t, 0x1D400, 0x1D41A, 0x1D7CE) },

  // #3 Italic
  { key:'italic', name:'Italic', label:'𝐴𝑎', cat:'unicode', type:'char',
    transform: t => trOffset(t, 0x1D434, 0x1D44E) },

  // #4 Bold Italic
  { key:'bold_italic', name:'Bold Italic', label:'𝑨𝒂', cat:'unicode', type:'char',
    transform: t => trOffset(t, 0x1D468, 0x1D482) },

  // #5 Script / Cursive
  { key:'script', name:'Script', label:'𝒜𝒶', cat:'unicode', type:'char',
    transform: t => trOffset(t, 0x1D49C, 0x1D4B6) },

  // #6 Bold Script
  { key:'bold_script', name:'Bold Script', label:'𝓐𝓪', cat:'unicode', type:'char',
    transform: t => trOffset(t, 0x1D4D0, 0x1D4EA) },

  // #7 Fraktur / Gothic
  { key:'fraktur', name:'Fraktur', label:'𝔄𝔞', cat:'unicode', type:'char',
    transform: t => trOffset(t, 0x1D504, 0x1D51E) },

  // #8 Bold Fraktur
  { key:'bold_fraktur', name:'Bold Fraktur', label:'𝕬𝖆', cat:'unicode', type:'char',
    transform: t => trOffset(t, 0x1D56C, 0x1D586) },

  // #9 Double-Struck / Outline
  { key:'double_struck', name:'Outline', label:'𝔸𝕒', cat:'unicode', type:'char',
    transform: t => trOffset(t, 0x1D538, 0x1D552, 0x1D7D8) },

  // #10 Sans-Serif
  { key:'sans', name:'Sans-Serif', label:'𝖠𝖺', cat:'unicode', type:'char',
    transform: t => trOffset(t, 0x1D5A0, 0x1D5BA, 0x1D7E2) },

  // #11 Sans Bold
  { key:'sans_bold', name:'Sans Bold', label:'𝗔𝗮', cat:'unicode', type:'char',
    transform: t => trOffset(t, 0x1D5D4, 0x1D5EE, 0x1D7EC) },

  // #12 Sans Italic
  { key:'sans_italic', name:'Sans Italic', label:'𝘈𝘢', cat:'unicode', type:'char',
    transform: t => trOffset(t, 0x1D608, 0x1D622) },

  // #13 Sans Bold Italic
  { key:'sans_bold_italic', name:'Sans Bold Italic', label:'𝘼𝙖', cat:'unicode', type:'char',
    transform: t => trOffset(t, 0x1D63C, 0x1D656) },

  // #14 Monospace / Typewriter
  { key:'monospace', name:'Typewriter', label:'𝙰𝚊', cat:'unicode', type:'char',
    transform: t => trOffset(t, 0x1D670, 0x1D68A, 0x1D7F6) },


  // ═══════════════════════════════════════
  // CATEGORY 2: Special Unicode Alphabets (9 styles)
  // ═══════════════════════════════════════

  // #15 Circled
  { key:'circled', name:'Circled', label:'Ⓐⓐ', cat:'special', type:'char',
    transform: t => trOffset(t, 0x24B6, 0x24D0) },

  // #16 Negative Circled (filled dark circles)
  { key:'neg_circled', name:'Dark Circle', label:'🅐', cat:'special', type:'char',
    transform: t => [...t].map(c => {
      const cp = c.codePointAt(0);
      if (cp >= 65 && cp <= 90) return String.fromCodePoint(0x1F150 + cp - 65);
      if (cp >= 97 && cp <= 122) return String.fromCodePoint(0x1F150 + cp - 97);
      return c;
    }).join('') },

  // #17 Squared
  { key:'squared', name:'Squared', label:'🄰', cat:'special', type:'char',
    transform: t => [...t].map(c => {
      const cp = c.codePointAt(0);
      if (cp >= 65 && cp <= 90) return String.fromCodePoint(0x1F130 + cp - 65);
      if (cp >= 97 && cp <= 122) return String.fromCodePoint(0x1F130 + cp - 97);
      return c;
    }).join('') },

  // #18 Negative Squared (filled dark squares)
  { key:'neg_squared', name:'Dark Square', label:'🅰', cat:'special', type:'char',
    transform: t => [...t].map(c => {
      const cp = c.codePointAt(0);
      if (cp >= 65 && cp <= 90) return String.fromCodePoint(0x1F170 + cp - 65);
      if (cp >= 97 && cp <= 122) return String.fromCodePoint(0x1F170 + cp - 97);
      return c;
    }).join('') },

  // #19 Parenthesized
  { key:'parenthesized', name:'Parenthesized', label:'⒜', cat:'special', type:'char',
    transform: t => [...t].map(c => {
      const cp = c.codePointAt(0);
      if (cp >= 97 && cp <= 122) return String.fromCodePoint(0x249C + cp - 97);
      if (cp >= 65 && cp <= 90) return String.fromCodePoint(0x249C + cp - 65);
      return c;
    }).join('') },

  // #20 Small Caps
  { key:'small_caps', name:'Small Caps', label:'ᴀʙ', cat:'special', type:'char',
    transform: t => trMap(t, SMALL_CAPS) },

  // #21 Upside Down
  { key:'upside_down', name:'Upside Down', label:'ɐq', cat:'special', type:'char',
    transform: t => [...t].reverse().map(c => UPSIDE_DOWN[c] || c).join('') },

  // #22 Fullwidth
  { key:'fullwidth', name:'Fullwidth', label:'Ａａ', cat:'special', type:'char',
    transform: t => [...t].map(c => {
      const cp = c.charCodeAt(0);
      if (cp >= 33 && cp <= 126) return String.fromCodePoint(0xFF01 + cp - 33);
      if (cp === 32) return '\u3000'; // fullwidth space
      return c;
    }).join('') },

  // #23 Regional Indicator (flag-like letters)
  { key:'regional', name:'Flag Letters', label:'🇦🇧', cat:'special', type:'char',
    transform: t => [...t].map(c => {
      const cp = c.codePointAt(0);
      if (cp >= 65 && cp <= 90) return String.fromCodePoint(0x1F1E6 + cp - 65);
      if (cp >= 97 && cp <= 122) return String.fromCodePoint(0x1F1E6 + cp - 97);
      return c;
    }).join('') },


  // ═══════════════════════════════════════
  // CATEGORY 3: Combining Diacritical Marks (16 styles)
  // ═══════════════════════════════════════

  // #24 Strikethrough
  { key:'strikethrough', name:'Strikethrough', label:'A̶a̶', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x0336) },

  // #25 Underline
  { key:'underline', name:'Underline', label:'A̲a̲', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x0332) },

  // #26 Double Underline
  { key:'double_underline', name:'Double Underline', label:'A̳a̳', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x0333) },

  // #27 Overline
  { key:'overline', name:'Overline', label:'A̅a̅', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x0305) },

  // #28 Slash Through
  { key:'slash_through', name:'Slash Through', label:'A̸a̸', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x0338) },

  // #29 Dot Above
  { key:'dot_above', name:'Dot Above', label:'Ȧȧ', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x0307) },

  // #30 Dot Below
  { key:'dot_below', name:'Dot Below', label:'Ạạ', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x0323) },

  // #31 Umlaut / Diaeresis
  { key:'umlaut', name:'Umlaut', label:'Ää', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x0308) },

  // #32 Tilde Above
  { key:'tilde', name:'Tilde', label:'Ãã', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x0303) },

  // #33 Ring Above
  { key:'ring', name:'Ring Above', label:'Åå', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x030A) },

  // #34 Circumflex / Caret
  { key:'circumflex', name:'Circumflex', label:'Ââ', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x0302) },

  // #35 Macron / Bar Above
  { key:'macron', name:'Macron', label:'Āā', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x0304) },

  // #36 Breve
  { key:'breve', name:'Breve', label:'Ăă', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x0306) },

  // #37 Hook Above
  { key:'hook', name:'Hook Above', label:'Ảả', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x0309) },

  // #38 X Below
  { key:'x_below', name:'X Below', label:'A͓a͓', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x0353) },

  // #39 Bridge Below
  { key:'bridge', name:'Bridge Below', label:'A̪a̪', cat:'marks', type:'char',
    transform: t => trCombine(t, 0x032A) },


  // ═══════════════════════════════════════
  // CATEGORY 4: Symbol Keyboards (12 styles)
  // ═══════════════════════════════════════

  // #40 Stars & Asterisks
  { key:'stars', name:'Stars', label:'✦✧', cat:'symbols', type:'char',
    transform: t => trMap(t, SYM_STARS) },

  // #41 Flowers & Nature
  { key:'flowers', name:'Flowers', label:'❀❁', cat:'symbols', type:'char',
    transform: t => trMap(t, SYM_FLOWERS) },

  // #42 Arrows
  { key:'arrows', name:'Arrows', label:'←→', cat:'symbols', type:'char',
    transform: t => trMap(t, SYM_ARROWS) },

  // #43 Weather
  { key:'weather', name:'Weather', label:'☀☁', cat:'symbols', type:'char',
    transform: t => trMap(t, SYM_WEATHER) },

  // #44 Music Notes
  { key:'music', name:'Music', label:'♩♪', cat:'symbols', type:'char',
    transform: t => trMap(t, SYM_MUSIC) },

  // #45 Math Symbols
  { key:'math_sym', name:'Math', label:'∑√', cat:'symbols', type:'char',
    transform: t => trMap(t, SYM_MATH) },

  // #46 Greek Letters
  { key:'greek', name:'Greek', label:'αβ', cat:'symbols', type:'char',
    transform: t => trMap(t, GREEK) },

  // #47 Chess & Games
  { key:'chess', name:'Chess', label:'♔♛', cat:'symbols', type:'char',
    transform: t => trMap(t, SYM_CHESS) },

  // #48 Currency
  { key:'currency', name:'Currency', label:'€₿', cat:'symbols', type:'char',
    transform: t => trMap(t, SYM_CURRENCY) },

  // #49 Zodiac
  { key:'zodiac', name:'Zodiac', label:'♈♏', cat:'symbols', type:'char',
    transform: t => trMap(t, SYM_ZODIAC) },

  // #50 Misc Symbols
  { key:'misc_sym', name:'Symbols', label:'☮⚛', cat:'symbols', type:'char',
    transform: t => trMap(t, SYM_MISC) },

  // #51 Japanese Katakana
  { key:'katakana', name:'Katakana', label:'アイ', cat:'symbols', type:'char',
    transform: t => trMap(t, SYM_KATA) },


  // ═══════════════════════════════════════
  // CATEGORY 5: Decorative Wrappers (12 styles)
  // ═══════════════════════════════════════

  // #52 Sparkle
  { key:'sparkle', name:'Sparkle', label:'»A«', cat:'decorative', type:'text',
    transform: t => '»»——  ' + t + '  ——««' },

  // #53 Aesthetic Dots
  { key:'aesthetic_dots', name:'Aesthetic', label:'A.a', cat:'decorative', type:'text',
    transform: t => [...t].join('.') },

  // #54 Wave
  { key:'wave', name:'Wave', label:'~A~', cat:'decorative', type:'text',
    transform: t => '~' + [...t].join('~') + '~' },

  // #55 Brackets
  { key:'brackets', name:'Brackets', label:'【A】', cat:'decorative', type:'text',
    transform: t => '【' + t + '】' },

  // #56 Stars Wrap
  { key:'stars_wrap', name:'Star Frame', label:'★A★', cat:'decorative', type:'text',
    transform: t => '★彡 ' + t + ' 彡★' },

  // #57 Hearts
  { key:'hearts_wrap', name:'Hearts', label:'♡A♡', cat:'decorative', type:'text',
    transform: t => '♡ ' + t + ' ♡' },

  // #58 Fire
  { key:'fire_wrap', name:'Fire', label:'🔥A', cat:'decorative', type:'text',
    transform: t => '🔥 ' + t + ' 🔥' },

  // #59 Crown
  { key:'crown_wrap', name:'Crown', label:'👑A', cat:'decorative', type:'text',
    transform: t => '👑 ' + t + ' 👑' },

  // #60 Lightning
  { key:'lightning_wrap', name:'Lightning', label:'⚡A', cat:'decorative', type:'text',
    transform: t => '⚡ ' + t + ' ⚡' },

  // #61 Diamond
  { key:'diamond_wrap', name:'Diamond', label:'◈A◈', cat:'decorative', type:'text',
    transform: t => '◈ ' + t + ' ◈' },

  // #62 Swords
  { key:'swords_wrap', name:'Swords', label:'⚔A⚔', cat:'decorative', type:'text',
    transform: t => '⚔️ ' + t + ' ⚔️' },

  // #63 Dark / Skull
  { key:'dark_wrap', name:'Dark', label:'☠A☠', cat:'decorative', type:'text',
    transform: t => '☠️ ' + t + ' ☠️' },


  // ═══════════════════════════════════════
  // CATEGORY 6: Fun & Gaming Transforms (12 styles)
  // ═══════════════════════════════════════

  // #64 Leet Speak (simple)
  { key:'leet', name:'Leet Speak', label:'1337', cat:'fun', type:'char',
    transform: t => [...t].map(c => LEET_SIMPLE[c.toLowerCase()] || c).join('') },

  // #65 Advanced Leet
  { key:'leet_adv', name:'Hacker', label:'|-|4X', cat:'fun', type:'char',
    transform: t => [...t].map(c => LEET_ADV[c.toLowerCase()] || c).join('') },

  // #66 Reverse
  { key:'reverse', name:'Reverse', label:'CBA', cat:'fun', type:'text',
    transform: t => [...t].reverse().join('') },

  // #67 S p a c e d
  { key:'spaced', name:'S p a c e d', label:'A B', cat:'fun', type:'text',
    transform: t => [...t].join(' ') },

  // #68 Clap
  { key:'clap', name:'Clap', label:'A👏B', cat:'fun', type:'text',
    transform: t => t.split(' ').join(' 👏 ') },

  // #69 Vaporwave (fullwidth + spaces)
  { key:'vaporwave', name:'Vaporwave', label:'Ａ ｅ', cat:'fun', type:'text',
    transform: t => [...t].map(c => {
      const cp = c.charCodeAt(0);
      if (cp >= 33 && cp <= 126) return String.fromCodePoint(0xFF01 + cp - 33);
      return c;
    }).join(' ') },

  // #70 Morse Code
  { key:'morse', name:'Morse Code', label:'·—·', cat:'fun', type:'text',
    transform: t => [...t.toLowerCase()].map(c => MORSE[c] || c).join(' ') },

  // #71 Binary
  { key:'binary', name:'Binary', label:'0101', cat:'fun', type:'text',
    transform: t => [...t].map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ') },

  // #72 Medieval / Ancient
  { key:'medieval', name:'Medieval', label:'ꭿᏸ', cat:'fun', type:'char',
    transform: t => trMap(t, MEDIEVAL) },

  // #73 Ninja / CJK
  { key:'ninja', name:'Ninja', label:'卄乇', cat:'fun', type:'char',
    transform: t => trMap(t, NINJA) },

  // #74 Glitch (light zalgo — adds 1-2 random combiner marks)
  { key:'glitch', name:'Glitch', label:'G̷l̸', cat:'fun', type:'text',
    transform: t => {
      const combiners = [0x0336, 0x0337, 0x0338, 0x034F, 0x0489, 0x0353, 0x0332, 0x0333, 0x030D, 0x030E, 0x0312, 0x0313];
      return [...t].map(c => {
        if (c === ' ' || c === '\n') return c;
        const n = 1 + Math.floor(Math.random() * 2);
        let r = c;
        for (let i = 0; i < n; i++) r += String.fromCodePoint(combiners[Math.floor(Math.random() * combiners.length)]);
        return r;
      }).join('');
    }},

  // #75 Mirror (upside down + reversed)
  { key:'mirror', name:'Mirror', label:'ɹoɹ', cat:'fun', type:'text',
    transform: t => [...t].reverse().map(c => UPSIDE_DOWN[c] || c).join('') },
];

// ── Export total count ──
export const FONT_COUNT = FONT_STYLES.length;

// ── Get styles filtered by category ──
export function getStylesByCategory(cat) {
  if (cat === 'all') return FONT_STYLES;
  return FONT_STYLES.filter(s => s.cat === cat);
}

// ── Transform a single character for key label display ──
export function transformKeyLabel(char, style) {
  if (!style || style.key === 'normal') return char;
  // Text-level transforms can't meaningfully transform single chars for key labels
  if (style.type === 'text') return char;
  // Character-level transforms work on single chars
  try {
    return style.transform(char);
  } catch {
    return char;
  }
}
