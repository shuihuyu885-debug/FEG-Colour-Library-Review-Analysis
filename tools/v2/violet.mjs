import { readFileSync, writeFileSync } from 'node:fs';
import { hexToRgb, rgbToOklch, maxChroma, oklchToHex, contrast, tr } from './oklch.mjs';
const T = JSON.parse(readFileSync(new URL('../../data/nds-colour-tokens.json', import.meta.url), 'utf8'));
const blue = T.variables.filter((v) => /^palette\/blue\/\d+$/.test(v.name)).map((v) => ({ step: +v.name.split('/').pop(), hex: v.resolvedByMode.Base.hex })).sort((a, b) => a.step - b.step);
const ANCHORS = { 10: { hex: '#260C60', name: 'Dark Violet (official Fortuna)' }, 40: { hex: '#5507DA', name: 'Electric Violet (official Fortuna)' } };
const aE = rgbToOklch(hexToRgb('#5507DA')), aD = rgbToOklch(hexToRgb('#260C60'));
const relBoost = (aE[1] / maxChroma(aE[0], aE[2])) / 0.91; // violet anchor is more saturated than blue/40
const scale = blue.map(({ step, hex }) => {
  if (ANCHORS[step]) { const [L, C, H] = rgbToOklch(hexToRgb(ANCHORS[step].hex)); return { step, hex: ANCHORS[step].hex, L, C, H, official: ANCHORS[step].name }; }
  const [Lb, Cb, Hb] = rgbToOklch(hexToRgb(hex));
  const relB = Cb / maxChroma(Lb, Hb);
  const H = step < 40 ? aD[2] + (aE[2] - aD[2]) * ((Lb - aD[0]) / (aE[0] - aD[0])) : aE[2];
  const C = Math.min(0.98, relB * relBoost) * maxChroma(Lb, H);
  return { step, hex: oklchToHex([Lb, C, H]), L: Lb, C, H, official: null };
});
const CHECK = { white: '#FFFFFF', black: '#000000', 'surface/primary Dark #22222A': '#22222A', 'background/base Dark #0E0E11': '#0E0E11', 'surface/primary Light #FFFFFF': '#FFFFFF', 'background/base Light #EBEBEF': '#EBEBEF' };
for (const s of scale) {
  s.contrast = { onWhiteText: tr(contrast('#FFFFFF', s.hex)), onBlackText: tr(contrast('#000000', s.hex)), asTextOnDarkSurface: tr(contrast(s.hex, '#22222A')), asTextOnLightSurface: tr(contrast(s.hex, '#FFFFFF')) };
  s.uses = [s.contrast.onWhiteText >= 4.5 && 'fill with white text', s.contrast.onBlackText >= 4.5 && 'fill with black text', s.contrast.asTextOnDarkSurface >= 4.5 && 'text on dark surface', s.contrast.asTextOnLightSurface >= 4.5 && 'text on light surface', s.contrast.asTextOnDarkSurface >= 3 && s.contrast.asTextOnDarkSurface < 4.5 && 'non-text / large text on dark', s.contrast.asTextOnLightSurface >= 3 && s.contrast.asTextOnLightSurface < 4.5 && 'non-text / large text on light'].filter(Boolean);
  console.log(`violet/${s.step}`.padEnd(11), s.hex, `L${s.L.toFixed(3)} C${s.C.toFixed(3)} H${s.H.toFixed(0)}`, s.official ? '★ ' + s.official : '  generated', '| white text', s.contrast.onWhiteText, '| black text', s.contrast.onBlackText, '| on #22222A', s.contrast.asTextOnDarkSurface, '| on #FFF', s.contrast.asTextOnLightSurface);
}
writeFileSync(new URL('./violet.json', import.meta.url), JSON.stringify({ method: 'OKLCH. Lightness follows palette/blue step by step; hue interpolates between the two official anchors (287 to 285); chroma follows the blue scale\'s share of the sRGB gamut, raised to match the Electric Violet saturation. Official colours are kept exactly at their nearest lightness step.', anchors: ANCHORS, scale }, null, 1));
