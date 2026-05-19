/**
 * Phonics Racer — Google Translate TTS Audio Generator
 *
 * Generates MP3s for every number and phrase in the app using Google
 * Translate's free TTS endpoint — no API key or account required.
 *
 * Usage
 * ─────
 *   node scripts/generate-audio.mjs
 *
 * Re-running is safe — already-downloaded files are skipped.
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const ASSETS_DIR = path.join(ROOT, 'assets', 'audio');

// Google language codes — must match GOOGLE_LANG in audio.ts
const GOOGLE_LANG = { ur: 'ur', ar: 'ar', hi: 'hi', en: 'en' };

// ─── Vocabulary ───────────────────────────────────────────────────────────────

const NUMBERS = {
  ur: [
    ['ایک',    '1'],  ['دو',     '2'],  ['تین',    '3'],  ['چار',   '4'],
    ['پانچ',   '5'],  ['چھ',     '6'],  ['سات',    '7'],  ['آٹھ',   '8'],
    ['نو',     '9'],  ['دس',     '10'], ['گیارہ',  '11'], ['بارہ',  '12'],
    ['تیرہ',   '13'], ['چودہ',   '14'], ['پندرہ',  '15'], ['سولہ',  '16'],
    ['سترہ',   '17'], ['اٹھارہ', '18'], ['انیس',   '19'], ['بیس',   '20'],
  ],
  ar: [
    ['واحد',      'واحد'],      ['اثنان',     'اثنان'],     ['ثلاثة',     'ثلاثة'],     ['أربعة',    'أربعة'],
    ['خمسة',      'خمسة'],      ['ستة',        'ستة'],       ['سبعة',      'سبعة'],       ['ثمانية',   'ثمانية'],
    ['تسعة',      'تسعة'],      ['عشرة',       'عشرة'],      ['أحد عشر',   'أحد عشر'],   ['اثنا عشر', 'اثنا عشر'],
    ['ثلاثة عشر', 'ثلاثة عشر'], ['أربعة عشر',  'أربعة عشر'], ['خمسة عشر',  'خمسة عشر'],  ['ستة عشر',  'ستة عشر'],
    ['سبعة عشر',  'سبعة عشر'],  ['ثمانية عشر', 'ثمانية عشر'], ['تسعة عشر',  'تسعة عشر'],  ['عشرون',    'عشرون'],
  ],
  hi: [
    ['एक',      '1'],  ['दो',      '2'],  ['तीन',     '3'],  ['चार',    '4'],
    ['पाँच',    '5'],  ['छह',      '6'],  ['सात',     '7'],  ['आठ',     '8'],
    ['नौ',      '9'],  ['दस',      '10'], ['ग्यारह',  '11'], ['बारह',   '12'],
    ['तेरह',    '13'], ['चौदह',    '14'], ['पंद्रह',  '15'], ['सोलह',   '16'],
    ['सत्रह',   '17'], ['अठारह',   '18'], ['उन्नीस',  '19'], ['बीस',    '20'],
  ],
  en: [
    ['One',     'One'],     ['Two',      'Two'],      ['Three',    'Three'],
    ['Four',    'Four'],    ['Five',     'Five'],     ['Six',      'Six'],
    ['Seven',   'Seven'],   ['Eight',    'Eight'],    ['Nine',     'Nine'],
    ['Ten',     'Ten'],     ['Eleven',   'Eleven'],   ['Twelve',   'Twelve'],
    ['Thirteen','Thirteen'],['Fourteen', 'Fourteen'], ['Fifteen',  'Fifteen'],
    ['Sixteen', 'Sixteen'], ['Seventeen','Seventeen'],['Eighteen', 'Eighteen'],
    ['Nineteen','Nineteen'],['Twenty',   'Twenty'],
  ],
};

const PHRASES = {
  ur: {
    correct: [
      'شاباش! بالکل صحیح!',
      'واہ! تم نے صحیح جواب دیا!',
      'بہت اچھا! تم بہت ہوشیار ہو!',
      'ہاں! بالکل ٹھیک ہے!',
      'واہ واہ! کیا بات ہے!',
      'مرحبا! بہت خوب!',
      'تم بہت ذہین ہو!',
      'اللہ! کیا ذہین بچے ہو تم!',
    ],
    wrong: [
      'کوئی بات نہیں، دوبارہ کوشش کرو!',
      'تم نے غلط جواب دیا، چلو ہم دوبارہ کوشش کرتے ہیں!',
      'اوہو! یہ نہیں تھا، ایک بار اور کوشش کرو!',
      'غلط! لیکن کوئی بات نہیں، پھر کوشش کرو!',
      'ارے! غلط ہو گیا، لیکن ہمت مت ہارو!',
    ],
    encouragement: [
      'بہت اچھا جا رہے ہو!',
      'جاری رکھو!',
      'تم کر سکتے ہو!',
      'ہمت رکھو، تم کامیاب ہو گے!',
      'آگے بڑھتے رہو!',
    ],
    levelUp: [
      'واہ! تم نے مرحلہ مکمل کر لیا!',
      'بہت اچھا! اگلے مرحلے پر چلتے ہیں!',
      'شاباش! تم آگے بڑھ رہے ہو!',
    ],
    worldComplete: [
      'واہ! تم نے یہ پوری دنیا مکمل کر لی! تم بہت اچھے ہو!',
      'کیا بات ہے! پوری دنیا ختم کر لی! تم چیمپئن ہو!',
    ],
    tryAgain: [
      'ایک اور کوشش کرو!',
      'سوچو اور دوبارہ کوشش کرو!',
      'ہمت کرو، تم کر سکتے ہو!',
    ],
  },
  ar: {
    correct: [
      'أحسنت! إجابة صحيحة!',
      'رائع! أنت ذكي جداً!',
      'ممتاز! هكذا!',
      'واو! أجبت بشكل صحيح!',
      'بركة! أداء رائع!',
      'عظيم! أنت نجم!',
      'إجابة صحيحة! ما شاء الله!',
    ],
    wrong: [
      'لا بأس، حاول مرة أخرى!',
      'إجابة خاطئة، لكن لا تستسلم!',
      'آوه! هذه ليست الإجابة، جرب مرة أخرى!',
      'خطأ، لكن لا بأس، جرب مرة أخرى!',
      'حاول مرة أخرى، أنت تستطيع!',
    ],
    encouragement: [
      'استمر هكذا!',
      'يمكنك فعل ذلك!',
      'أنت رائع!',
      'اجتهد، أنت في الطريق الصحيح!',
    ],
    levelUp: [
      'واو! أكملت المستوى!',
      'ممتاز! إلى المستوى التالي!',
      'أحسنت! تتقدم بشكل رائع!',
    ],
    worldComplete: [
      'واو! أكملت هذا العالم بالكامل! أنت بطل!',
      'ممتاز! أنهيت العالم! أنت نجم حقيقي!',
    ],
    tryAgain: [
      'جرب مرة أخرى!',
      'فكر وجرب مرة أخرى!',
      'لا تستسلم، حاول مجدداً!',
    ],
  },
  hi: {
    correct: [
      'शाबाश! बिल्कुल सही!',
      'वाह! तुमने सही जवाब दिया!',
      'बहुत अच्छा! तुम बहुत होशियार हो!',
      'हाँ! एकदम सही!',
      'वाह वाह! क्या बात है!',
      'बहुत खूब! तुम तो चैंपियन हो!',
      'शानदार! एकदम परफेक्ट!',
    ],
    wrong: [
      'कोई बात नहीं, फिर कोशिश करो!',
      'तुमने गलत जवाब दिया, चलो हम दोबारा कोशिश करते हैं!',
      'ओहो! यह नहीं था, एक बार और कोशिश करो!',
      'गलत! लेकिन कोई बात नहीं, फिर कोशिश करो!',
      'अरे! गलत हो गया, लेकिन हिम्मत मत हारो!',
    ],
    encouragement: [
      'बहुत अच्छा जा रहे हो!',
      'जारी रखो!',
      'तुम कर सकते हो!',
      'हिम्मत रखो, तुम कामयाब होगे!',
    ],
    levelUp: [
      'वाह! तुमने लेवल पूरा कर लिया!',
      'बहुत अच्छा! अगले लेवल पर चलते हैं!',
      'शाबाश! तुम आगे बढ़ रहे हो!',
    ],
    worldComplete: [
      'वाह! तुमने पूरी दुनिया खत्म कर ली! तुम बहुत अच्छे हो!',
      'क्या बात है! पूरी दुनिया खत्म! तुम चैंपियन हो!',
    ],
    tryAgain: [
      'एक और कोशिश करो!',
      'सोचो और दोबारा कोशिश करो!',
      'हिम्मत करो, तुम कर सकते हो!',
    ],
  },
  en: {
    correct: [
      "Amazing! That's exactly right!",
      "Wonderful! You're so smart!",
      'Yes! You got it!',
      'Brilliant! Keep going!',
      "Wow! You're doing great!",
      "Superstar! That's correct!",
      "Fantastic! You're a champ!",
    ],
    wrong: [
      "Oops! That's not right, try again!",
      "Not quite, but don't give up!",
      "Good try! Let's try again!",
      'Almost! Give it another shot!',
      "Don't worry, try once more!",
    ],
    encouragement: [
      "You're doing great!",
      'Keep it up!',
      'You can do it!',
      "Stay strong, you're nearly there!",
    ],
    levelUp: [
      'Wow! You completed the level!',
      'Amazing! On to the next level!',
      "Well done! You're moving forward!",
    ],
    worldComplete: [
      "Incredible! You finished the whole world! You're a superstar!",
      "Wow! You completed everything! You're a true champion!",
    ],
    tryAgain: [
      'One more try!',
      'Think carefully and try again!',
      "You've got this, try again!",
    ],
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function cleanText(text) {
  return text.replace(/\p{Extended_Pictographic}/gu, '').replace(/\s+/g, ' ').trim();
}

function toFilename(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) {
    h = (((h << 5) + h) + text.charCodeAt(i)) >>> 0;
  }
  return h.toString(36);
}

async function fileExists(p) {
  try { await fs.access(p); return true; } catch { return false; }
}

// ─── Google Translate TTS ─────────────────────────────────────────────────────

async function generateMp3(text, langCode) {
  const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(text)}&tl=${langCode}&client=tw-ob&slow=false`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36',
      'Referer': 'https://translate.google.com/',
    },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status}: ${body.slice(0, 200)}`);
  }

  return Buffer.from(await res.arrayBuffer());
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🎙️  Phonics Racer — Google Translate TTS Generator\n');

  const indexEntries = [];

  for (const langCode of Object.keys(NUMBERS)) {
    const googleLang = GOOGLE_LANG[langCode];

    const langDir = path.join(ASSETS_DIR, langCode);
    await fs.mkdir(langDir, { recursive: true });

    const pack = PHRASES[langCode] ?? {};
    const phraseItems = Object.values(pack).flat().map(p => ({ key: p, tts: p, ttsLang: null }));
    const items = [
      ...NUMBERS[langCode].map(([key, tts, ttsLang = null]) => ({ key, tts, ttsLang })),
      ...phraseItems,
    ];
    const seen = new Set();
    const uniqueItems = items.filter(({ key }) => seen.has(key) ? false : seen.add(key));

    console.log(`\n🌐  ${langCode.toUpperCase()} — ${uniqueItems.length} clips (numbers + phrases)`);

    for (const { key, tts, ttsLang } of uniqueItems) {
      const registryKey = `${googleLang}:${cleanText(key)}`;
      const filename    = `${toFilename(key)}.mp3`;
      const filePath    = path.join(langDir, filename);
      const requirePath = `./${langCode}/${filename}`;

      if (await fileExists(filePath)) {
        process.stdout.write(`  ✓  ${key}\n`);
      } else {
        process.stdout.write(`  ⬇  "${key}"  …`);
        try {
          const audio = await generateMp3(tts, ttsLang ?? googleLang);
          await fs.writeFile(filePath, audio);
          process.stdout.write(`  saved (${(audio.length / 1024).toFixed(0)} KB)\n`);
        } catch (err) {
          process.stdout.write(`  ❌ ${err.message}\n`);
        }
        // Polite delay to avoid rate-limiting
        await new Promise(r => setTimeout(r, 300));
      }

      indexEntries.push({ registryKey, requirePath });
    }
  }

  // Write assets/audio/index.ts
  const indexTs = [
    '// AUTO-GENERATED by scripts/generate-audio.mjs — do not edit manually',
    `// Generated: ${new Date().toISOString()}`,
    'export const BUNDLED_AUDIO: Record<string, any> = {',
    ...indexEntries.map(
      ({ registryKey, requirePath }) =>
        `  ${JSON.stringify(registryKey)}: require(${JSON.stringify(requirePath)}),`,
    ),
    '};',
    '',
  ].join('\n');

  await fs.writeFile(path.join(ASSETS_DIR, 'index.ts'), indexTs);

  console.log(`\n✅  Done — ${indexEntries.length} clips`);
  console.log('    assets/audio/index.ts updated');
  console.log('    Restart your Expo app to load the new voices.\n');
}

main().catch(err => {
  console.error('\n❌  Fatal:', err.message);
  process.exit(1);
});
