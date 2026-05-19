import { LanguageCode, LanguagePack } from '../types';
import english from './languages/english';
import urdu from './languages/urdu';
import hindi from './languages/hindi';
import arabic from './languages/arabic';

export const LANGUAGE_PACKS: Record<LanguageCode, LanguagePack | null> = {
  en: english,
  ur: urdu,
  hi: hindi,
  ar: arabic,
  bn: null,
  zh: null,
  tr: null,
  fa: null,
  id: null,
  tl: null,
};

export const AVAILABLE_LANGUAGES = [english, urdu, hindi, arabic];

export function getLanguagePack(code: LanguageCode): LanguagePack {
  const pack = LANGUAGE_PACKS[code];
  if (!pack) return english;
  return pack;
}

export function getLetterById(pack: LanguagePack, id: string) {
  return pack.letters.find((l) => l.id === id) ?? null;
}

export function getStageLetters(pack: LanguagePack, stage: number) {
  return pack.letters.filter((l) => l.stage === stage);
}

export function getWorldLetters(pack: LanguagePack, worldId: string) {
  const world = pack.worlds.find((w) => w.id === worldId);
  if (!world) return [];
  return world.letters
    .map((id) => getLetterById(pack, id))
    .filter(Boolean) as typeof pack.letters;
}

export { english, urdu, hindi, arabic };
