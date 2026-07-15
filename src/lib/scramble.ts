import { animate } from 'animejs';

const GLYPHS = '▓▒░#@%&*<>/\\_—ABCDEFXYZ';

/**
 * Scramble-decode text into an element, driven by an anime.js tween.
 * Characters resolve left → right; unresolved slots cycle random glyphs.
 */
export function scramble(el: HTMLElement, finalText: string, duration = 900) {
  const obj = { p: 0 };
  return animate(obj, {
    p: 1,
    duration,
    ease: 'outQuad',
    onUpdate: () => {
      const n = finalText.length;
      const reveal = Math.floor(obj.p * n);
      let out = '';
      for (let i = 0; i < n; i++) {
        const c = finalText[i];
        out += i < reveal || c === ' ' ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
    },
    onComplete: () => {
      el.textContent = finalText;
    },
  });
}
