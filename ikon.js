/* gambar tombol skill, digambar tangan sebagai SVG 48 x 48 */
const T='stroke="#0b0a12" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
const sabit=t=>`<g transform="${t}"><path ${T} fill="#7a3f22" d="M15 28l6 5-9 11-6-5z"/><path ${T} fill="#d6e6ec" d="M15 32C6 22 11 7 27 5c8-1 13 4 15 11-6-6-14-7-19-2-5 4-5 11-1 16z"/><path fill="#fff" d="M14 25C12 15 19 8 29 8c-8 3-13 8-13 17z"/><path fill="#ffc64a" d="M14 30l8 6-2 2-8-6z"/></g>`;
const mata='<path '+T+' fill="#d6e6ec" d="M26 22L29 9 44 4l-5 15-13 3z"/><path fill="#fff" d="M29 19l2-9 11-4z"/>';
const petir=(c,t='')=>`<path transform="${t}" ${T} fill="${c}" d="M27 4L12 27h10l-3 17 17-25H25z"/>`;
const busur=(d,c='#ffc64a')=>`<path d="${d}" fill="none" stroke="#0b0a12" stroke-width="7" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/>`;
const G={
 arit:sabit(''),
 celurit:sabit('translate(-1 7) scale(.8)')+sabit('translate(49 7) scale(-.8 .8)'),
 tombak:`<path d="M5 43L28 20" stroke="#0b0a12" stroke-width="7.5" stroke-linecap="round"/><path d="M5 43L28 20" stroke="#9a5a30" stroke-width="3.6" stroke-linecap="round"/>${mata}<path ${T} fill="#d8261c" d="M23 19l7 7c-2 5-6 7-10 7 2-3 1-4-1-5s-3 0-5 1c1-4 4-9 9-10z"/>`,
 ' ':`<path ${T} fill="#7fe3cf" d="M20 7l22 17-22 17 6-17z"/><path fill="#fff" d="M24 13l13 10H28z"/>`+busur('M5 16h9','#7fe3cf')+busur('M3 24h15','#7fe3cf')+busur('M5 32h9','#7fe3cf'),
 k:`<path d="M5 36C11 18 18 44 25 28S35 8 41 15" fill="none" stroke="#0b0a12" stroke-width="13" stroke-linecap="round"/><path d="M5 36C11 18 18 44 25 28S35 8 41 15" fill="none" stroke="#e2281c" stroke-width="8.6" stroke-linecap="round"/><path d="M6 33C12 18 18 40 24 26S33 7 39 12" fill="none" stroke="#ff8a70" stroke-width="1.9" stroke-linecap="round"/><circle cx="40" cy="15" r="4.6" ${T} fill="#ffc64a"/>`,
 e:busur('M24 3v3')+busur('M9 9l2 2')+busur('M39 9l-2 2')+`<path ${T} fill="#f4f1e2" d="M12 43V24a12 12 0 0124 0v19l-6-5-6 5-6-5z"/><path fill="#0b0a12" d="M17 25a2.6 3.4 0 015 0 2.6 3.4 0 01-5 0zm9 0a2.6 3.4 0 015 0 2.6 3.4 0 01-5 0z"/><path d="M20 32q4 3.5 8 0" fill="none" ${T}/>`,
 r:`<path ${T} fill="#e2281c" d="M15 5C9 14 5 19 5 25a10 10 0 0020 0C25 19 21 14 15 5z"/><path fill="#ff9a86" d="M9 25c0-3 2-6 4-9-1 5-1 9 1 13-3 0-5-2-5-4z"/>${petir('#ffc64a','translate(20 15) scale(.7)')}`,
 jarit:busur('M8 32A18 18 0 0138 12')+busur('M41 18A18 18 0 0111 38')+sabit('translate(9 9) scale(.63)'),
 jcelurit:petir('#ffc64a')+busur('M5 12L16 5','#d6e6ec')+busur('M34 43L44 35','#d6e6ec'),
 jtombak:`<path d="M4 44L26 22" stroke="#0b0a12" stroke-width="7.5" stroke-linecap="round"/><path d="M4 44L26 22" stroke="#9a5a30" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="22" cy="26" rx="13" ry="6.4" transform="rotate(45 22 26)" fill="none" stroke="#0b0a12" stroke-width="7"/><ellipse cx="22" cy="26" rx="13" ry="6.4" transform="rotate(45 22 26)" fill="none" stroke="#ffc64a" stroke-width="3.2"/>${mata}`,
 gerak:`<circle cx="24" cy="24" r="19" ${T} fill="#2b3a4a"/><circle cx="24" cy="24" r="7.5" ${T} fill="#f4f1e2"/><path fill="#ffc64a" d="M24 7l4 5h-8zM24 41l4-5h-8zM7 24l5-4v8zM41 24l-5-4v8z"/>`};
/* j dan l mengikuti senjata yang dipegang */
export const ikon=(k,w)=>`<svg viewBox="0 0 48 48" aria-hidden="true">${G[k=='j'?w:k=='l'?'j'+w:k]}</svg>`;
