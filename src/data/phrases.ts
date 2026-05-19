import { LanguageCode } from '../types';

export interface PhrasePack {
  correct: string[];
  wrong: string[];
  encouragement: string[];
  levelUp: string[];
  worldComplete: string[];
  tryAgain: string[];   // gentle nudge without judgement
}

export const PHRASES: Partial<Record<LanguageCode, PhrasePack>> = {

  // ─── Urdu ──────────────────────────────────────────────────────────────────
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

  // ─── Arabic ─────────────────────────────────────────────────────────────────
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

  // ─── Hindi ──────────────────────────────────────────────────────────────────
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

  // ─── English ────────────────────────────────────────────────────────────────
  en: {
    correct: [
      'Amazing! That\'s exactly right!',
      'Wonderful! You\'re so smart!',
      'Yes! You got it!',
      'Brilliant! Keep going!',
      'Wow! You\'re doing great!',
      'Superstar! That\'s correct!',
      'Fantastic! You\'re a champ!',
    ],
    wrong: [
      'Oops! That\'s not right, try again!',
      'Not quite, but don\'t give up!',
      'Good try! Let\'s try again!',
      'Almost! Give it another shot!',
      'Don\'t worry, try once more!',
    ],
    encouragement: [
      'You\'re doing great!',
      'Keep it up!',
      'You can do it!',
      'Stay strong, you\'re nearly there!',
    ],
    levelUp: [
      'Wow! You completed the level!',
      'Amazing! On to the next level!',
      'Well done! You\'re moving forward!',
    ],
    worldComplete: [
      'Incredible! You finished the whole world! You\'re a superstar!',
      'Wow! You completed everything! You\'re a true champion!',
    ],
    tryAgain: [
      'One more try!',
      'Think carefully and try again!',
      'You\'ve got this, try again!',
    ],
  },
};

/** Pick a random phrase from a category for the given language. */
export function randomPhrase(
  lang: LanguageCode,
  category: keyof PhrasePack,
): string | undefined {
  const list = PHRASES[lang]?.[category];
  if (!list || list.length === 0) return undefined;
  return list[Math.floor(Math.random() * list.length)];
}
