import { LanguageCode } from '../types';
import { PHRASES, randomPhrase } from '../data/phrases';
import { speakText } from './audio';

function speak(lang: LanguageCode, category: keyof typeof PHRASES[typeof lang] & string) {
  const text = randomPhrase(lang, category as any);
  if (text) speakText(text, lang);
}

export function speakCorrect(lang: LanguageCode):       void { speak(lang, 'correct'); }
export function speakWrong(lang: LanguageCode):         void { speak(lang, 'wrong'); }
export function speakEncouragementPhrase(lang: LanguageCode): void { speak(lang, 'encouragement'); }
export function speakLevelUp(lang: LanguageCode):       void { speak(lang, 'levelUp'); }
export function speakWorldComplete(lang: LanguageCode): void { speak(lang, 'worldComplete'); }
export function speakTryAgain(lang: LanguageCode):      void { speak(lang, 'tryAgain'); }
