import { LanguagePack } from '../../types';
import { COLORS } from '../../constants';

const C = COLORS.letterColors;

const english: LanguagePack = {
  code: 'en',
  name: 'English',
  nativeName: 'English',
  flag: '🇬🇧',
  direction: 'ltr',
  script: 'latin',
  primerName: 'Alphabet',
  encouragements: [
    'Amazing! 🌟', 'Well done! 🎉', 'Superstar! ⭐',
    'Brilliant! 🚀', 'Perfect! 💫', 'You rock! 🎸',
    'Fantastic! 🏆', 'Keep going! 💪',
  ],
  targetPhrases: ['Catch the {letter}!', 'Find {letter}!', 'Eat the {letter}!'],
  letters: [
    { id:'A', char:'A', uppercase:'A', lowercase:'a', phonetic:'æ', letterName:'Ay', exampleWord:'Apple', exampleImage:'🍎', color:C[0], stage:1 },
    { id:'B', char:'B', uppercase:'B', lowercase:'b', phonetic:'b', letterName:'Bee', exampleWord:'Ball', exampleImage:'⚽', color:C[1], stage:1 },
    { id:'C', char:'C', uppercase:'C', lowercase:'c', phonetic:'k', letterName:'See', exampleWord:'Cat', exampleImage:'🐱', color:C[2], stage:1 },
    { id:'D', char:'D', uppercase:'D', lowercase:'d', phonetic:'d', letterName:'Dee', exampleWord:'Dog', exampleImage:'🐶', color:C[3], stage:1 },
    { id:'E', char:'E', uppercase:'E', lowercase:'e', phonetic:'ɛ', letterName:'Ee', exampleWord:'Egg', exampleImage:'🥚', color:C[4], stage:1 },
    { id:'F', char:'F', uppercase:'F', lowercase:'f', phonetic:'f', letterName:'Eff', exampleWord:'Fish', exampleImage:'🐟', color:C[5], stage:2 },
    { id:'G', char:'G', uppercase:'G', lowercase:'g', phonetic:'g', letterName:'Gee', exampleWord:'Goat', exampleImage:'🐐', color:C[6], stage:2 },
    { id:'H', char:'H', uppercase:'H', lowercase:'h', phonetic:'h', letterName:'Aitch', exampleWord:'Hat', exampleImage:'🎩', color:C[7], stage:2 },
    { id:'I', char:'I', uppercase:'I', lowercase:'i', phonetic:'ɪ', letterName:'Eye', exampleWord:'Igloo', exampleImage:'🏔️', color:C[0], stage:2 },
    { id:'J', char:'J', uppercase:'J', lowercase:'j', phonetic:'dʒ', letterName:'Jay', exampleWord:'Jam', exampleImage:'🍓', color:C[1], stage:2 },
    { id:'K', char:'K', uppercase:'K', lowercase:'k', phonetic:'k', letterName:'Kay', exampleWord:'Kite', exampleImage:'🪁', color:C[2], stage:3 },
    { id:'L', char:'L', uppercase:'L', lowercase:'l', phonetic:'l', letterName:'El', exampleWord:'Lion', exampleImage:'🦁', color:C[3], stage:3 },
    { id:'M', char:'M', uppercase:'M', lowercase:'m', phonetic:'m', letterName:'Em', exampleWord:'Moon', exampleImage:'🌙', color:C[4], stage:3 },
    { id:'N', char:'N', uppercase:'N', lowercase:'n', phonetic:'n', letterName:'En', exampleWord:'Nest', exampleImage:'🪺', color:C[5], stage:3 },
    { id:'O', char:'O', uppercase:'O', lowercase:'o', phonetic:'ɒ', letterName:'Oh', exampleWord:'Orange', exampleImage:'🍊', color:C[6], stage:3 },
    { id:'P', char:'P', uppercase:'P', lowercase:'p', phonetic:'p', letterName:'Pee', exampleWord:'Parrot', exampleImage:'🦜', color:C[7], stage:4 },
    { id:'Q', char:'Q', uppercase:'Q', lowercase:'q', phonetic:'kw', letterName:'Cue', exampleWord:'Queen', exampleImage:'👑', color:C[0], stage:4 },
    { id:'R', char:'R', uppercase:'R', lowercase:'r', phonetic:'r', letterName:'Ar', exampleWord:'Rainbow', exampleImage:'🌈', color:C[1], stage:4 },
    { id:'S', char:'S', uppercase:'S', lowercase:'s', phonetic:'s', letterName:'Ess', exampleWord:'Sun', exampleImage:'☀️', color:C[2], stage:4 },
    { id:'T', char:'T', uppercase:'T', lowercase:'t', phonetic:'t', letterName:'Tee', exampleWord:'Tiger', exampleImage:'🐯', color:C[3], stage:4 },
    { id:'U', char:'U', uppercase:'U', lowercase:'u', phonetic:'ʌ', letterName:'You', exampleWord:'Umbrella', exampleImage:'☂️', color:C[4], stage:5 },
    { id:'V', char:'V', uppercase:'V', lowercase:'v', phonetic:'v', letterName:'Vee', exampleWord:'Van', exampleImage:'🚐', color:C[5], stage:5 },
    { id:'W', char:'W', uppercase:'W', lowercase:'w', phonetic:'w', letterName:'Double-u', exampleWord:'Whale', exampleImage:'🐋', color:C[6], stage:5 },
    { id:'X', char:'X', uppercase:'X', lowercase:'x', phonetic:'ks', letterName:'Ex', exampleWord:'X-ray', exampleImage:'🩻', color:C[7], stage:5 },
    { id:'Y', char:'Y', uppercase:'Y', lowercase:'y', phonetic:'j', letterName:'Wye', exampleWord:'Yak', exampleImage:'🐃', color:C[0], stage:5 },
    { id:'Z', char:'Z', uppercase:'Z', lowercase:'z', phonetic:'z', letterName:'Zee', exampleWord:'Zebra', exampleImage:'🦓', color:C[1], stage:6 },
  ],
  worlds: [
    {
      id: 'en_w1', name: 'Beach Breeze', emoji: '🏖️',
      letters: ['A','B','C','D','E'],
      backgroundColor: '#87CEEB', roadColor: '#D4A574', theme: 'beach',
    },
    {
      id: 'en_w2', name: 'Jungle Road', emoji: '🌴',
      letters: ['F','G','H','I','J'],
      backgroundColor: '#228B22', roadColor: '#5C4033', theme: 'jungle',
    },
    {
      id: 'en_w3', name: 'Mountain Pass', emoji: '🏔️',
      letters: ['K','L','M','N','O'],
      backgroundColor: '#8B9DAE', roadColor: '#4A4A4A', theme: 'mountain',
    },
    {
      id: 'en_w4', name: 'Desert Sprint', emoji: '🏜️',
      letters: ['P','Q','R','S','T'],
      backgroundColor: '#F4A460', roadColor: '#8B7355', theme: 'desert',
    },
    {
      id: 'en_w5', name: 'City Highway', emoji: '🏙️',
      letters: ['U','V','W','X','Y','Z'],
      backgroundColor: '#708090', roadColor: '#2F4F4F', theme: 'city',
    },
  ],
};

export default english;
