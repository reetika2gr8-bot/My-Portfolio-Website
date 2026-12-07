export const steamArtwork = `
  <svg class="illustrated-steam" viewBox="0 0 90 130" aria-hidden="true">
    <defs>
      <linearGradient id="illustrated-vapour" x2="0" y2="1">
        <stop stop-color="#ffddba" stop-opacity="0"/>
        <stop offset=".44" stop-color="#ffe2bd" stop-opacity=".45"/>
        <stop offset="1" stop-color="#ffd5a0" stop-opacity=".72"/>
      </linearGradient>
    </defs>
    <g fill="none" stroke="url(#illustrated-vapour)" stroke-linecap="round">
      <path class="vapour vapour--one" d="M42 118Q27 107 43 95T48 72Q35 61 44 50" stroke-width="5"/>
      <path class="vapour vapour--two" d="M47 117Q60 108 47 96T48 69Q62 58 55 47" stroke-width="3.5"/>
      <path class="vapour vapour--three" d="M43 118Q37 105 49 91T52 65" stroke-width="3"/>
    </g>
  </svg>`;

const leaves = import.meta.glob('../assets/plant/*.webp', { eager: true, import: 'default', query: '?url' });
const leafOrigins = [[105,31], [52,62], [80,83], [123,80], [57,132], [112,131], [139,132]];

export const plantArtwork = `
  <div class="illustrated-plant" aria-hidden="true">
    <svg width="180" height="267" viewBox="0 0 180 267">
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M84 173Q91 120 105 31 M82 171Q73 97 52 62 M82 171Q74 116 80 83 M88 171Q103 96 123 80 M81 174Q74 148 57 132 M87 171Q97 145 112 131 M91 172Q112 140 139 132" stroke="#1c2518" stroke-width="4.4"/>
        <path d="M84 170Q90 117 105 32 M82 168Q73 98 53 64 M88 168Q105 96 123 81 M81 171Q74 147 58 131 M89 168Q109 142 139 132" stroke="#6c783a" stroke-width="1.5"/>
      </g>
    </svg>
    ${leafOrigins.map(([x, y], i) => `<img class="plant-leaf" alt="" src="${leaves[`../assets/plant/leaf-${i+1}.webp`]}" style="--leaf-x:${x}px;--leaf-y:${y}px;--leaf-period:${4.6 + i * .53}s;--leaf-delay:${-i * 1.17}s;--leaf-direction:${i % 2 ? -1 : 1}">`).join('')}
  </div>`;
