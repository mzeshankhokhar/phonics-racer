import { NumberPack } from '../types';
import { COLORS } from '../constants';

const C = COLORS.letterColors;

// Each number gets its own counting object emoji so visuals stay fresh
const OBJECTS = ['⭐','🍎','🌸','🚗','🏆','🌈','🐝','🦋','🍭','🌙',
                 '🐟','🍓','🐣','🌺','🎈','🍦','🐬','🌻','🎵','🦄'];

// ─── English ──────────────────────────────────────────────────────────────────
const english: NumberPack = {
  langCode: 'en',
  numbersName: 'Numbers',
  numbers: [
    { value:1,  char:'1',  name:'One',      countingObject:OBJECTS[0],  color:C[0] },
    { value:2,  char:'2',  name:'Two',      countingObject:OBJECTS[1],  color:C[1] },
    { value:3,  char:'3',  name:'Three',    countingObject:OBJECTS[2],  color:C[2] },
    { value:4,  char:'4',  name:'Four',     countingObject:OBJECTS[3],  color:C[3] },
    { value:5,  char:'5',  name:'Five',     countingObject:OBJECTS[4],  color:C[4] },
    { value:6,  char:'6',  name:'Six',      countingObject:OBJECTS[5],  color:C[5] },
    { value:7,  char:'7',  name:'Seven',    countingObject:OBJECTS[6],  color:C[6] },
    { value:8,  char:'8',  name:'Eight',    countingObject:OBJECTS[7],  color:C[7] },
    { value:9,  char:'9',  name:'Nine',     countingObject:OBJECTS[8],  color:C[0] },
    { value:10, char:'10', name:'Ten',      countingObject:OBJECTS[9],  color:C[1] },
    { value:11, char:'11', name:'Eleven',   countingObject:OBJECTS[10], color:C[2] },
    { value:12, char:'12', name:'Twelve',   countingObject:OBJECTS[11], color:C[3] },
    { value:13, char:'13', name:'Thirteen', countingObject:OBJECTS[12], color:C[4] },
    { value:14, char:'14', name:'Fourteen', countingObject:OBJECTS[13], color:C[5] },
    { value:15, char:'15', name:'Fifteen',  countingObject:OBJECTS[14], color:C[6] },
    { value:16, char:'16', name:'Sixteen',  countingObject:OBJECTS[15], color:C[7] },
    { value:17, char:'17', name:'Seventeen',countingObject:OBJECTS[16], color:C[0] },
    { value:18, char:'18', name:'Eighteen', countingObject:OBJECTS[17], color:C[1] },
    { value:19, char:'19', name:'Nineteen', countingObject:OBJECTS[18], color:C[2] },
    { value:20, char:'20', name:'Twenty',   countingObject:OBJECTS[19], color:C[3] },
  ],
};

// ─── Urdu ─────────────────────────────────────────────────────────────────────
const urdu: NumberPack = {
  langCode: 'ur',
  numbersName: 'گنتی',
  numbers: [
    { value:1,  char:'1',  name:'ایک',    countingObject:OBJECTS[0],  color:C[0] },
    { value:2,  char:'2',  name:'دو',     countingObject:OBJECTS[1],  color:C[1] },
    { value:3,  char:'3',  name:'تین',    countingObject:OBJECTS[2],  color:C[2] },
    { value:4,  char:'4',  name:'چار',    countingObject:OBJECTS[3],  color:C[3] },
    { value:5,  char:'5',  name:'پانچ',   countingObject:OBJECTS[4],  color:C[4] },
    { value:6,  char:'6',  name:'چھ',     countingObject:OBJECTS[5],  color:C[5] },
    { value:7,  char:'7',  name:'سات',    countingObject:OBJECTS[6],  color:C[6] },
    { value:8,  char:'8',  name:'آٹھ',    countingObject:OBJECTS[7],  color:C[7] },
    { value:9,  char:'9',  name:'نو',     countingObject:OBJECTS[8],  color:C[0] },
    { value:10, char:'10', name:'دس',     countingObject:OBJECTS[9],  color:C[1] },
    { value:11, char:'11', name:'گیارہ',  countingObject:OBJECTS[10], color:C[2] },
    { value:12, char:'12', name:'بارہ',   countingObject:OBJECTS[11], color:C[3] },
    { value:13, char:'13', name:'تیرہ',   countingObject:OBJECTS[12], color:C[4] },
    { value:14, char:'14', name:'چودہ',   countingObject:OBJECTS[13], color:C[5] },
    { value:15, char:'15', name:'پندرہ',  countingObject:OBJECTS[14], color:C[6] },
    { value:16, char:'16', name:'سولہ',   countingObject:OBJECTS[15], color:C[7] },
    { value:17, char:'17', name:'سترہ',   countingObject:OBJECTS[16], color:C[0] },
    { value:18, char:'18', name:'اٹھارہ', countingObject:OBJECTS[17], color:C[1] },
    { value:19, char:'19', name:'انیس',   countingObject:OBJECTS[18], color:C[2] },
    { value:20, char:'20', name:'بیس',    countingObject:OBJECTS[19], color:C[3] },
  ],
};

// ─── Hindi ────────────────────────────────────────────────────────────────────
const hindi: NumberPack = {
  langCode: 'hi',
  numbersName: 'गिनती',
  numbers: [
    { value:1,  char:'1',  name:'एक',       countingObject:OBJECTS[0],  color:C[0] },
    { value:2,  char:'2',  name:'दो',        countingObject:OBJECTS[1],  color:C[1] },
    { value:3,  char:'3',  name:'तीन',       countingObject:OBJECTS[2],  color:C[2] },
    { value:4,  char:'4',  name:'चार',       countingObject:OBJECTS[3],  color:C[3] },
    { value:5,  char:'5',  name:'पाँच',      countingObject:OBJECTS[4],  color:C[4] },
    { value:6,  char:'6',  name:'छह',        countingObject:OBJECTS[5],  color:C[5] },
    { value:7,  char:'7',  name:'सात',       countingObject:OBJECTS[6],  color:C[6] },
    { value:8,  char:'8',  name:'आठ',        countingObject:OBJECTS[7],  color:C[7] },
    { value:9,  char:'9',  name:'नौ',        countingObject:OBJECTS[8],  color:C[0] },
    { value:10, char:'10', name:'दस',        countingObject:OBJECTS[9],  color:C[1] },
    { value:11, char:'11', name:'ग्यारह',     countingObject:OBJECTS[10], color:C[2] },
    { value:12, char:'12', name:'बारह',      countingObject:OBJECTS[11], color:C[3] },
    { value:13, char:'13', name:'तेरह',      countingObject:OBJECTS[12], color:C[4] },
    { value:14, char:'14', name:'चौदह',      countingObject:OBJECTS[13], color:C[5] },
    { value:15, char:'15', name:'पंद्रह',     countingObject:OBJECTS[14], color:C[6] },
    { value:16, char:'16', name:'सोलह',      countingObject:OBJECTS[15], color:C[7] },
    { value:17, char:'17', name:'सत्रह',      countingObject:OBJECTS[16], color:C[0] },
    { value:18, char:'18', name:'अठारह',     countingObject:OBJECTS[17], color:C[1] },
    { value:19, char:'19', name:'उन्नीस',     countingObject:OBJECTS[18], color:C[2] },
    { value:20, char:'20', name:'बीस',       countingObject:OBJECTS[19], color:C[3] },
  ],
};

// ─── Arabic ───────────────────────────────────────────────────────────────────
const arabic: NumberPack = {
  langCode: 'ar',
  numbersName: 'أرقام',
  numbers: [
    { value:1,  char:'١',  name:'واحد',      countingObject:OBJECTS[0],  color:C[0] },
    { value:2,  char:'٢',  name:'اثنان',     countingObject:OBJECTS[1],  color:C[1] },
    { value:3,  char:'٣',  name:'ثلاثة',     countingObject:OBJECTS[2],  color:C[2] },
    { value:4,  char:'٤',  name:'أربعة',     countingObject:OBJECTS[3],  color:C[3] },
    { value:5,  char:'٥',  name:'خمسة',      countingObject:OBJECTS[4],  color:C[4] },
    { value:6,  char:'٦',  name:'ستة',       countingObject:OBJECTS[5],  color:C[5] },
    { value:7,  char:'٧',  name:'سبعة',      countingObject:OBJECTS[6],  color:C[6] },
    { value:8,  char:'٨',  name:'ثمانية',    countingObject:OBJECTS[7],  color:C[7] },
    { value:9,  char:'٩',  name:'تسعة',      countingObject:OBJECTS[8],  color:C[0] },
    { value:10, char:'١٠', name:'عشرة',      countingObject:OBJECTS[9],  color:C[1] },
    { value:11, char:'١١', name:'أحد عشر',   countingObject:OBJECTS[10], color:C[2] },
    { value:12, char:'١٢', name:'اثنا عشر',  countingObject:OBJECTS[11], color:C[3] },
    { value:13, char:'١٣', name:'ثلاثة عشر', countingObject:OBJECTS[12], color:C[4] },
    { value:14, char:'١٤', name:'أربعة عشر', countingObject:OBJECTS[13], color:C[5] },
    { value:15, char:'١٥', name:'خمسة عشر',  countingObject:OBJECTS[14], color:C[6] },
    { value:16, char:'١٦', name:'ستة عشر',   countingObject:OBJECTS[15], color:C[7] },
    { value:17, char:'١٧', name:'سبعة عشر',  countingObject:OBJECTS[16], color:C[0] },
    { value:18, char:'١٨', name:'ثمانية عشر', countingObject:OBJECTS[17], color:C[1] },
    { value:19, char:'١٩', name:'تسعة عشر',  countingObject:OBJECTS[18], color:C[2] },
    { value:20, char:'٢٠', name:'عشرون',     countingObject:OBJECTS[19], color:C[3] },
  ],
};

// ─── Registry ─────────────────────────────────────────────────────────────────

const NUMBER_PACKS: Record<string, NumberPack> = { en: english, ur: urdu, hi: hindi, ar: arabic };

export function getNumberPack(langCode: string): NumberPack {
  return NUMBER_PACKS[langCode] ?? english;
}
