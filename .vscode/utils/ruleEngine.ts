// // /utils/ruleEngine.ts
// export type Item = {
//   id: string;
//   image_url: string;
//   category: 'top' | 'bottom' | 'shoes' | 'outerwear';
//   color: string | null;
//   warmth_score: number | null;
//   waterproof: boolean | null;
//   style_tags: string[] | null;
//   created_at: string;
// };

// export function suggestOutfit(
//   items: Item[],
//   { tMaxC, precipPct, stylePrefs = [] as string[] }
// ) {
//   const fit = (cat: Item['category']) =>
//     items
//       .filter(i => i.category === cat)
//       .filter(i => {
//         const tags = Array.isArray(i.style_tags) ? i.style_tags : [];
//         return stylePrefs.length ? tags.some(t => stylePrefs.includes(t)) : true;
//       });

//   const tops = fit('top');
//   const bottoms = fit('bottom');
//   const shoes = fit('shoes');
//   const outers = fit('outerwear');

//   const needOuter = tMaxC < 12 || precipPct >= 50; // cold or likely rain
//   const wantWaterproof = precipPct >= 40;

//   const pickAny = <T,>(arr: T[]) => (arr.length ? arr[0] : null);
//   const pickWarm = (arr: Item[]) =>
//     arr.sort((a, b) => (b.warmth_score ?? 0) - (a.warmth_score ?? 0))[0] ?? null;

//   const pickShoes = (arr: Item[]) => {
//     if (!arr.length) return null;
//     const wps = arr.filter(i => i.waterproof);
//     if (wantWaterproof && wps.length) return pickAny(wps);
//     return pickAny(arr);
//   };

//   return {
//     top: pickAny(tops),
//     bottom: pickAny(bottoms),
//     shoes: pickShoes(shoes),
//     outerwear: needOuter ? pickWarm(outers) : null
//   };
// }
