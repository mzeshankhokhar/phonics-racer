import { LanguagePack } from '../../types';
import { COLORS } from '../../constants';

const C = COLORS.letterColors;

const hindi: LanguagePack = {
  code: 'hi',
  name: 'Hindi',
  nativeName: 'हिंदी',
  flag: '🇮🇳',
  direction: 'ltr',
  script: 'devanagari',
  primerName: 'वर्णमाला',
  encouragements: [
    'शाबाश! 🌟', 'बहुत अच्छा! 🎉', 'वाह! ⭐',
    'कमाल! 🚀', 'बढ़िया! 💫', 'जादू! 🏆',
    'आगे बढ़ो! 💪', 'तुम बहुत अच्छे हो! 🌈',
  ],
  targetPhrases: ['{letter} पकड़ो!', '{letter} खाओ!', '{letter} ढूंढो!'],
  letters: [
    // Swar (Vowels)
    { id:'A',   char:'अ', phonetic:'ə',  letterName:'अ',  exampleWord:'अनार', exampleImage:'🍎', color:C[0], stage:1 },
    { id:'AA',  char:'आ', phonetic:'aː', letterName:'आ',  exampleWord:'आम',   exampleImage:'🥭', color:C[1], stage:1 },
    { id:'I',   char:'इ', phonetic:'ɪ',  letterName:'इ',  exampleWord:'इमली', exampleImage:'🌿', color:C[2], stage:1 },
    { id:'II',  char:'ई', phonetic:'iː', letterName:'ई',  exampleWord:'ईंट',  exampleImage:'🧱', color:C[3], stage:1 },
    { id:'U',   char:'उ', phonetic:'ʊ',  letterName:'उ',  exampleWord:'उल्लू', exampleImage:'🦉', color:C[4], stage:1 },
    { id:'UU',  char:'ऊ', phonetic:'uː', letterName:'ऊ',  exampleWord:'ऊंट',  exampleImage:'🐪', color:C[5], stage:1 },
    { id:'E',   char:'ए', phonetic:'eː', letterName:'ए',  exampleWord:'एड़ी', exampleImage:'👣', color:C[6], stage:2 },
    { id:'AI',  char:'ऐ', phonetic:'ɛː', letterName:'ऐ',  exampleWord:'ऐनक',  exampleImage:'👓', color:C[7], stage:2 },
    { id:'O',   char:'ओ', phonetic:'oː', letterName:'ओ',  exampleWord:'ओखली', exampleImage:'🥣', color:C[0], stage:2 },
    { id:'AU',  char:'औ', phonetic:'ɔː', letterName:'औ',  exampleWord:'औजार', exampleImage:'🔧', color:C[1], stage:2 },
    // Vyanjan (Consonants)
    { id:'KA',  char:'क', phonetic:'k',  letterName:'क',  exampleWord:'कमल',  exampleImage:'🌸', color:C[2], stage:3 },
    { id:'KHA', char:'ख', phonetic:'kh', letterName:'ख',  exampleWord:'खरगोश', exampleImage:'🐰', color:C[3], stage:3 },
    { id:'GA',  char:'ग', phonetic:'g',  letterName:'ग',  exampleWord:'गाय',  exampleImage:'🐄', color:C[4], stage:3 },
    { id:'GHA', char:'घ', phonetic:'gh', letterName:'घ',  exampleWord:'घर',   exampleImage:'🏠', color:C[5], stage:3 },
    { id:'CHA', char:'च', phonetic:'ch', letterName:'च',  exampleWord:'चाँद',  exampleImage:'🌙', color:C[6], stage:3 },
    { id:'CHHA',char:'छ', phonetic:'chh',letterName:'छ',  exampleWord:'छाता', exampleImage:'☂️', color:C[7], stage:3 },
    { id:'JA',  char:'ज', phonetic:'j',  letterName:'ज',  exampleWord:'जहाज', exampleImage:'✈️', color:C[0], stage:4 },
    { id:'JHA', char:'झ', phonetic:'jh', letterName:'झ',  exampleWord:'झंडा', exampleImage:'🚩', color:C[1], stage:4 },
    { id:'TA_',  char:'ट', phonetic:'ṭ', letterName:'ट',  exampleWord:'टमाटर', exampleImage:'🍅', color:C[2], stage:4 },
    { id:'THA_', char:'ठ', phonetic:'ṭh',letterName:'ठ',  exampleWord:'ठंड',  exampleImage:'❄️', color:C[3], stage:4 },
    { id:'DA_',  char:'ड', phonetic:'ḍ', letterName:'ड',  exampleWord:'डमरू', exampleImage:'🥁', color:C[4], stage:4 },
    { id:'DHA_', char:'ढ', phonetic:'ḍh',letterName:'ढ',  exampleWord:'ढोल',  exampleImage:'🥁', color:C[5], stage:5 },
    { id:'TA',  char:'त', phonetic:'t',  letterName:'त',  exampleWord:'तरबूज', exampleImage:'🍉', color:C[6], stage:5 },
    { id:'THA', char:'थ', phonetic:'th', letterName:'थ',  exampleWord:'थाली',  exampleImage:'🍽️', color:C[7], stage:5 },
    { id:'DA',  char:'द', phonetic:'d',  letterName:'द',  exampleWord:'दिल',  exampleImage:'❤️', color:C[0], stage:5 },
    { id:'DHA', char:'ध', phonetic:'dh', letterName:'ध',  exampleWord:'धनुष', exampleImage:'🏹', color:C[1], stage:5 },
    { id:'NA',  char:'न', phonetic:'n',  letterName:'न',  exampleWord:'नारियल', exampleImage:'🥥', color:C[2], stage:6 },
    { id:'PA',  char:'प', phonetic:'p',  letterName:'प',  exampleWord:'पतंग', exampleImage:'🪁', color:C[3], stage:6 },
    { id:'PHA', char:'फ', phonetic:'f',  letterName:'फ',  exampleWord:'फल',   exampleImage:'🍎', color:C[4], stage:6 },
    { id:'BA',  char:'ब', phonetic:'b',  letterName:'ब',  exampleWord:'बादल', exampleImage:'☁️', color:C[5], stage:6 },
    { id:'BHA', char:'भ', phonetic:'bh', letterName:'भ',  exampleWord:'भालू', exampleImage:'🐻', color:C[6], stage:6 },
    { id:'MA',  char:'म', phonetic:'m',  letterName:'म',  exampleWord:'मछली', exampleImage:'🐟', color:C[7], stage:6 },
    { id:'YA',  char:'य', phonetic:'y',  letterName:'य',  exampleWord:'यात्रा', exampleImage:'🗺️', color:C[0], stage:7 },
    { id:'RA',  char:'र', phonetic:'r',  letterName:'र',  exampleWord:'रंग',  exampleImage:'🌈', color:C[1], stage:7 },
    { id:'LA',  char:'ल', phonetic:'l',  letterName:'ल',  exampleWord:'लड्डू', exampleImage:'🍬', color:C[2], stage:7 },
    { id:'VA',  char:'व', phonetic:'v',  letterName:'व',  exampleWord:'वर्षा', exampleImage:'🌧️', color:C[3], stage:7 },
    { id:'SHA', char:'श', phonetic:'sh', letterName:'श',  exampleWord:'शेर',  exampleImage:'🦁', color:C[4], stage:7 },
    { id:'SSA', char:'ष', phonetic:'ṣ', letterName:'ष',   exampleWord:'षट्कोण', exampleImage:'⬡', color:C[5], stage:8 },
    { id:'SA',  char:'स', phonetic:'s',  letterName:'स',  exampleWord:'सेब',  exampleImage:'🍎', color:C[6], stage:8 },
    { id:'HA',  char:'ह', phonetic:'h',  letterName:'ह',  exampleWord:'हाथी', exampleImage:'🐘', color:C[7], stage:8 },
  ],
  worlds: [
    {
      id: 'hi_w1', name: 'ताज महल मार्ग', emoji: '🕌',
      letters: ['A','AA','I','II','U','UU'],
      backgroundColor: '#87CEEB', roadColor: '#C4A35A', theme: 'tajmahal',
    },
    {
      id: 'hi_w2', name: 'हिमालय हाईवे', emoji: '🏔️',
      letters: ['E','AI','O','AU'],
      backgroundColor: '#8B9DAE', roadColor: '#4A4A4A', theme: 'himalaya',
    },
    {
      id: 'hi_w3', name: 'गंगा रोड', emoji: '🌊',
      letters: ['KA','KHA','GA','GHA','CHA','CHHA'],
      backgroundColor: '#4682B4', roadColor: '#1C5276', theme: 'ganga',
    },
    {
      id: 'hi_w4', name: 'केरल तट', emoji: '🌴',
      letters: ['JA','JHA','TA_','THA_','DA_','DHA_'],
      backgroundColor: '#228B22', roadColor: '#145214', theme: 'kerala',
    },
    {
      id: 'hi_w5', name: 'राजस्थान रेगिस्तान', emoji: '🏜️',
      letters: ['TA','THA','DA','DHA','NA'],
      backgroundColor: '#F4A460', roadColor: '#8B7355', theme: 'rajasthan',
    },
    {
      id: 'hi_w6', name: 'दिल्ली शहर', emoji: '🏙️',
      letters: ['PA','PHA','BA','BHA','MA'],
      backgroundColor: '#708090', roadColor: '#2F4F4F', theme: 'delhi',
    },
    {
      id: 'hi_w7', name: 'उत्सव मार्ग', emoji: '🎡',
      letters: ['YA','RA','LA','VA','SHA'],
      backgroundColor: '#FF6347', roadColor: '#8B2500', theme: 'festival',
    },
    {
      id: 'hi_w8', name: 'अंतरिक्ष भारत', emoji: '🚀',
      letters: ['SSA','SA','HA'],
      backgroundColor: '#0D0D2B', roadColor: '#1A1A40', theme: 'space',
    },
  ],
};

export default hindi;
