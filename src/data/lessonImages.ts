import lec2Img from '../assets/images/lec2_romans_hadrian_1798403587361.jpg';
import lec3Img from '../assets/images/lec3_vikings_lindisfarne_1798403588431.jpg';
import lec4Img from '../assets/images/lec4_hastings_tapestry_1798403588733.jpg';
import lec5Img from '../assets/images/lec5_tudor_henry_vii_1798403589076.jpg';
import lec6Img from '../assets/images/lec6_reformation_abbey_1798403590183.jpg';
import lec7Img from '../assets/images/lec7_spanish_armada_1798403589578.jpg';

/**
 * Bundled Vite ES imports for all lecture illustrations so production builds
 * reliably inline/hash assets rather than relying on hardcoded string paths.
 */
export const BUNDLED_LESSON_IMAGES: Record<number, string> = {
  2: lec2Img,
  3: lec3Img,
  4: lec4Img,
  5: lec5Img,
  6: lec6Img,
  7: lec7Img,
};

export function getBundledLessonImage(lessonId: number, fallback?: string): string | undefined {
  return BUNDLED_LESSON_IMAGES[lessonId] ?? fallback;
}
