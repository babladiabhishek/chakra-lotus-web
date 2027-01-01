import {spanishCue} from './translations.js';

const symbols = [
  '<rect x="-96" y="-96" width="192" height="192" rx="4"/>',
  '<path d="M-103 42 Q0 120 103 42 Q0 177 -103 42Z"/>',
  '<path d="M-111 -65H111L0 126Z"/>',
  '<path d="M0 -122L106 61H-106ZM0 122L106 -61H-106Z"/>',
  '<circle r="102"/>',
  '<path d="M-108 -65H108L0 124Z"/>',
  '<path d="M0 -109L20 -20L109 0L20 20L0 109L-20 20L-109 0L-20 -20Z"/>'
];
function gold(glyph,size) {
  return `<g pointer-events="none" font-family="system-ui,sans-serif" text-anchor="middle" font-size="${size}" font-weight="600" lang="sa">
    <text aria-hidden="true" y="${size*.34}" fill="#271128" stroke="#230d22" stroke-width="${size*.18}" opacity=".9" filter="url(#soft)">${glyph}</text>
    <text y="${size*.34}" fill="url(#gold)" stroke="#351612" stroke-opacity=".74" stroke-width="${size*.046}" paint-order="stroke fill" stroke-linejoin="round">${glyph}</text>
    <path class="spark" opacity="0" fill="#fff0b7" d="M0 ${size*.45} l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4Z"/>
  </g>`;
}
export function labelRing(svg,{item,entries,seed,page,labels,number}) {
  const {index}=item;
  const crown=index===6;
  const first=crown?page*10:0;
  const shown=crown?entries.slice(first,first+10):entries;
  const size=shown.length===16?64:shown.length>8?72:86;
  const ring=shown.map(([glyph,roman],i)=>{
    const angle=Math.PI*2*i/shown.length-(index===5?0:Math.PI/2);
    const x=500+358*Math.cos(angle);
    const y=500+358*Math.sin(angle);
    const cue=spanishCue(roman);
    const title=(crown?labels.letter:labels.petal)+' '+number(first+i+1)+' · '+roman+' · '+cue;
    const start=angle-Math.PI/shown.length;
    const end=angle+Math.PI/shown.length;
    const at=(r,a)=>(500-x+r*Math.cos(a))+' '+(500-y+r*Math.sin(a));
    const area=`M${at(279,start)} L${at(469,start)} A469 469 0 0 1 ${at(469,end)} L${at(279,end)} A279 279 0 0 0 ${at(279,start)}Z`;
    return `<g data-petal="${first+i}" role="button" tabindex="0" aria-label="${title}" transform="translate(${x} ${y})">
      <path d="${area}" fill="transparent" stroke="none"/>
      ${gold(glyph,size)}
    </g>`;
  }).join('');
  const [glyph,roman]=seed||['✧',''];
  svg.setAttribute('aria-label',item.name);
  svg.innerHTML=`<defs>
    <filter id="soft" x="-90%" y="-90%" width="280%" height="280%"><feGaussianBlur stdDeviation="8"/></filter>
    <linearGradient id="gold" x2="0" y2="1">
      <stop stop-color="#ffe497"/><stop offset=".38" stop-color="#fffdea"/>
      <stop offset=".72" stop-color="#ffe6a0"/><stop offset="1" stop-color="#ffbd53"/>
    </linearGradient>
  </defs>${ring}
  <g data-petal="-1" role="button" tabindex="0" aria-label="${seed?labels.seed:labels.silent} ${roman}" transform="translate(500 500)">
    <circle r="155" fill="transparent"/>
    <g fill="none" stroke="url(#gold)" stroke-width="2.1" stroke-opacity=".72">${symbols[index]}</g>
    ${gold(glyph,122)}
  </g>`;
}
export function annotationImage(svg) {
  const clone=svg.cloneNode(true);
  clone.setAttribute('width','4096');
  clone.setAttribute('height','4096');
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(clone));
}
