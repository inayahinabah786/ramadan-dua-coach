// Waqf (stopping) for the audio voice only. The displayed Arabic keeps its full vowels.
//
// Rule (YOQ Tajweed Study Guide 06, Module 3; Mawsūʿat ʿUlūm al-Qurʾān 1/131): Arabic never
// stops on a voweled letter. At each stopping point:
//   - tāʾ marbūṭah (ة) is read as a silent hāʾ (ـهْ);
//   - tanwīn fatḥah before an alif is read as a 2-count alif (خَيْرًا → خَيْرَا, "khayrā");
//   - any other final short vowel or tanwīn becomes a sukūn (أَكْبَرُ → أَكْبَرْ, "akbar");
//   - a final madd letter (ا و ي ى) stays as it is.
// A stopping point is the end of the text or a pause mark (، , . ؛ ؟ !).

const FATHA = "َ";
const SUKUN = "ْ";
const FATHATAN = "ً";
const SHORT_VOWELS = /[ً-ِ]/g; // fathatan, dammatan, kasratan, fatha, damma, kasra
const MARKS = "[ً-ْٰٕٓٔ]*";
const LETTER = "[ء-يٱ]";

/** @param {string} word */
function stopWord(word) {
  // tāʾ marbūṭah → silent hāʾ
  const taMarbuta = word.match(new RegExp(`ة${MARKS}$`));
  if (taMarbuta) return word.slice(0, taMarbuta.index) + "ه" + SUKUN;

  // tanwīn fatḥah carried by the letter before a final alif (ـًا) or alif maqṣūrah (ـًى)
  const beforeAlif = word.match(new RegExp(`(${LETTER})(${MARKS})([اى])$`));
  if (beforeAlif && beforeAlif[2].includes(FATHATAN)) {
    const marks = beforeAlif[2].replace(FATHATAN, FATHA);
    return word.slice(0, beforeAlif.index) + beforeAlif[1] + marks + beforeAlif[3];
  }

  const last = word.match(new RegExp(`(${LETTER})(${MARKS})$`));
  if (!last) return word;
  const [, letter, marks] = last;
  if (!/[ً-ِ]/.test(marks)) return word; // already sākin, or a madd letter
  const kept = marks.replace(SHORT_VOWELS, "").replace(SUKUN, "");
  return word.slice(0, last.index) + letter + kept + SUKUN;
}

/**
 * Returns the text as it should be voiced when the speaker stops at each pause.
 * @param {string} text fully voweled Arabic
 * @returns {string}
 */
export function toWaqf(text) {
  return text.replace(/(\S+?)(\s*(?:[،,.؛;؟?!]|$))/gu, (match, word, tail, offset, all) => {
    // Only the word right before a pause mark or the very end is a stopping point.
    const isStop = /[،,.؛;؟?!]/.test(tail) || offset + match.length === all.length;
    return isStop ? stopWord(word) + tail : match;
  });
}
