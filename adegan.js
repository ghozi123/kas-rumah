// Pemandangan: rumah limasan di tepi danau. Semua warna dari variabel CSS (data-waktu).
{
  const daun = (x, y, p, sudut) => sudut.map(d => {
    const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), f = v => v.toFixed(1);
    const ux = x + c * p, uy = y + s * p * .7 + p * .42 * Math.abs(c), mx = x + c * p * .55, my = y + s * p * .85 - p * .16;
    return `M${x} ${y}Q${f(mx)} ${f(my)} ${f(ux)} ${f(uy)}Q${f(mx)} ${f(my + p * .24)} ${x} ${y}`;
  }).join('');
  const kelapa = (x, y, t, m, p) => `
    <path d="M${x} ${y}Q${x + m * .15} ${y - t * .55} ${x + m} ${y - t}l4 1Q${x + m * .15 + 7} ${y - t * .5} ${x + 8} ${y}z" fill="var(--kayu)"/>
    <path d="${daun(x + m + 2, y - t, p, [-172, -148, -118, -84, -52, -24, 6])}" fill="var(--k3)"/>
    <path d="${daun(x + m + 2, y - t + 2, p * .86, [-190, -160, -100, -66, -10])}" fill="var(--tanah)"/>`;
  const bintang = [[648, 60], [702, 22], [788, 48], [690, 112], [766, 74], [672, 146], [350, 80], [262, 40], [390, 130], [890, 70], [980, 34], [1060, 96], [150, 90], [840, 24], [930, 130], [60, 50]];

  document.getElementById('adegan').innerHTML = `
  <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
    <defs>
      <radialGradient id="g-surya"><stop offset="0" stop-color="var(--cahaya)" stop-opacity=".85"/><stop offset="1" stop-color="var(--cahaya)" stop-opacity="0"/></radialGradient>
      <linearGradient id="g-pantul" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--a1)" stop-opacity=".25"/><stop offset="1" stop-color="var(--a1)"/></linearGradient>
      <g id="darat">
        <path d="M0 330V262Q90 214 190 236T380 226Q470 196 560 232T760 214Q850 178 950 222T1200 216V330Z" fill="var(--k1)"/>
        <path d="M0 330V286Q120 250 250 274T470 262Q560 250 660 272T900 258Q1010 236 1200 274V330Z" fill="var(--k2)"/>
        <path d="M0 330V306Q140 284 300 300T560 300L880 296Q1040 276 1200 304V330Z" fill="var(--k3)"/>
        ${kelapa(790, 312, 118, 16, 50)}${kelapa(818, 314, 84, 22, 40)}${kelapa(452, 318, 74, -14, 36)}
        <path d="M400 331Q470 308 580 309H850Q940 312 990 331Z" fill="var(--tanah)"/>
        <g id="rumah">
          <path d="M612 304h5v13h-5zm42 0h5v13h-5zm45 0h5v13h-5zm45 0h5v13h-5zm28 0h5v13h-5z" fill="var(--kayu)"/>
          <path d="M600 298H788V305H600Z" fill="var(--dinding2)"/>
          <path d="M622 250H766V298H622Z" fill="var(--dinding)"/><path d="M722 250H766V298H722Z" fill="var(--dinding2)"/>
          <path d="M622 250H766V257H622Z" fill="var(--kayu)" opacity=".35"/>
          <path d="M635 264h13v22h-13zm16 0h13v22h-13zm80 0h11v22h-11zm14 0h11v22h-11z" fill="var(--jendela)"/>
          <path d="M680 261H704V298H680Z" fill="var(--kayu)"/><path d="M684 265H700V298H684Z" fill="var(--jendela)" opacity=".85"/>
          <path d="M604 249h4v50h-4zm62 0h4v50h-4zm52 0h4v50h-4zm62 0h4v50h-4z" fill="var(--kayu)"/>
          <path d="M600 284H666V287H600ZM722 284H788V287H722Z" fill="var(--kayu)"/>
          <path d="M584 252Q606 238 624 216H764Q782 238 804 252Z" fill="var(--atap)"/><path d="M730 216H764Q782 238 804 252H752Z" fill="var(--atap2)"/>
          <path d="M636 218Q652 200 660 174H728Q736 200 752 218Z" fill="var(--atap)"/><path d="M706 174H728Q736 200 752 218H722Z" fill="var(--atap2)"/>
          <path d="M652 168Q656 175 664 172H724Q732 175 736 168Q735 178 728 178H660Q653 178 652 168Z" fill="var(--atap2)"/>
          <path d="M584 252H804V255H584Z" fill="var(--kayu)"/><path d="M624 216H764V218H624Z" fill="var(--dinding)" opacity=".5"/>
        </g>
        <path d="M556 312H606V316H556ZM560 316h4v14h-4zm20 0h4v14h-4z" fill="var(--kayu)"/>
      </g>
    </defs>
    <g class="malam">${bintang.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1 : 1.7}" fill="#fff" opacity="${i % 2 ? .75 : .45}"/>`).join('')}</g>
    <circle class="siang" cx="530" cy="206" r="120" fill="url(#g-surya)"/><circle class="siang" cx="530" cy="206" r="30" fill="var(--cahaya)"/>
    <circle class="malam" cx="742" cy="132" r="80" fill="url(#g-surya)" opacity=".28"/>
    <path class="malam" d="M748 110a23 23 0 1 0 17 38a27 27 0 0 1 -17 -38z" fill="var(--cahaya)"/>
    <use href="#darat"/>
    <g opacity=".5"><use href="#darat" transform="matrix(1 0 0 -1 0 660)"/></g>
    <rect y="330" width="1200" height="130" fill="url(#g-pantul)"/>
    <g fill="var(--cahaya)" opacity=".5">${[[470, 340, 90], [505, 352, 60], [488, 366, 82], [640, 344, 70], [690, 358, 46], [330, 350, 70], [880, 346, 90], [120, 356, 110], [1010, 362, 80]].map(([x, y, l]) => `<rect x="${x}" y="${y}" width="${l}" height="2" rx="1"/>`).join('')}</g>
    <g class="malam" fill="var(--jendela)" opacity=".55"><rect x="634" y="372" width="32" height="3" rx="1.5"/><rect x="640" y="382" width="22" height="3" rx="1.5"/><rect x="678" y="366" width="28" height="3" rx="1.5"/><rect x="682" y="378" width="20" height="3" rx="1.5"/><rect x="729" y="374" width="30" height="3" rx="1.5"/></g>
  </svg>`;
}
