// Only recorded examples use the tutor voice. Other letters retain their original audio.
export const tutorSounds = new Set(["अ", "आ", "इ", "ई", "उ", "ऊ", "ऋ", "ॠ", "ऌ", "ॡ", "ए", "ऐ", "ओ", "औ", "अं", "अः", "क", "ख", "ग", "घ", "ङ", "च", "छ", "ज", "झ", "ञ", "ट", "ठ", "ड", "ढ", "ण", "त", "थ", "द", "ध", "न", "प", "फ", "ब", "भ", "म", "य", "र", "ल", "व", "श", "ष", "स", "ह", "क्ष", "शं", "षं", "सं", "बं", "भं", "मं", "डं", "ढं", "णं", "तं", "थं", "दं", "धं", "नं", "पं", "फं", "कं", "खं", "गं", "घं", "ङं", "चं", "छं", "जं", "झं", "ञं", "टं", "ठं", "आं", "इं", "ईं", "उं", "ऊं", "ऋं", "ॠं", "ऌं", "ॡं", "एं", "ऐं", "औं", "क्षं"]);

// Lessons and meditation use the same saved choice. Use the real recording
// available for each glyph at both speeds, including the seven exceptions.
export function recording(glyph, voice = 'tutor', slow = false) {
  const tutor = voice === 'tutor' && tutorSounds.has(glyph);
  const key = Array.from(glyph, ch => ch.codePointAt(0).toString(16)).join('-');
  const src = './audio/' + (tutor ? 'tutor/' : '') + (slow ? 'slow/' : '') + key + '.wav';
  return {src, key, tutor};
}
