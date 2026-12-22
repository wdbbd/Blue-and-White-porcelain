/* A two-sided teaching print, drawn to share one silhouette: the ink is on
   the dragon on one side and in the sea around it on the other. Not a tracing
   of either museum object. The closed impression uses the same artwork. */
(() => {
  'use strict';
  // Keep the original hinge pitch and throw: the wider print gains two vanes,
  // not wider strips or an anamorphically stretched dragon.
  const N=11,S=28,X=11,Y=23,IW=N*S,IH=154,W=IW+2*X,H=Y+IH+31;
  // The coloured tip need not be as wide as its pointer target. Centre the
  // hit area on the part still exposed at the closed end of the slide.
  // Exit near the foot where the visible fore-edge is widest; the entire
  // blue tip stays over the paper at full draw, even on a narrow screen.
  const TAB_TIP=46,GRIP_W=50,TIP_TO_GRIP=10,TAB_H=46,PULL_Y=H-13;
  // Page-space crease, measured at the middle of the bottom rail. On the
  // default reading desk the frame faces the reader with a slight rightward dip.
  // Keep the folded top-right corner inside the fore-edge and above the text.
  const LEFT=44,FOOT=304,TURN=21;
  const cueText=back=>back?'左推看青龙':'右拉看白龙';
  const spine='M37 91C60 102 76 85 69 73C66 66 49 63 48 51C47 35 65 28 80 38C99 50 102 81 122 89C144 99 166 85 162 68C157 54 158 44 177 46';
  function print(reverse){
    const prefix=reverse?'sea':'cloud', pigment=reverse?'#f4ecda':'#244c74', rim=reverse?'#e6dcc2':'#1e4168',
      detail=reverse?'#8196a0':'#c1c9bd', wash=reverse?'#315976':'#f2eedf', minor=reverse?'#849eaa':'#9aaea9';
    const legs=['M73 37q-4 -9 -15 -10l-8 -8m3 6 -9 -2m10 3 -3 4', 'M105 75q-11 5 -14 19l-9 4m8 -4 -3 9m4 -10 3 5', 'M144 90q-1 11 -14 17l-6 1m9 -4 -1 7m0 -7 4 2','M164 61q11 5 20 -6l7 1m-8 1 3 -7m-2 7 3 3'];
    const clouds='<path id="cld" d="M-18 3q7 -3 10 -1q-4 -7 3 -9q7 -2 8 4q3 -4 7 -2q5 1 3 5q8 2 13 -3M-9 6q10 4 18 -1q5 -3 13 -1" fill="none" stroke-linecap="round"/>';
    const waves='<pattern id="tide" x="0" y="0" width="36" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(-6)"><path d="M-18 8q9 -10 18 0t18 0t18 0t18 0M-18 12q9 -10 18 0t18 0t18 0t18 0" fill="none" stroke="#adc0bc" stroke-width=".8" opacity=".66"/></pattern>';
    const scales=`<pattern id="${prefix}Scales" width="6.4" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(14)"><path d="M-3.2 0q1.6 3.3 3.2 0q1.6 3.3 3.2 0q1.6 3.3 3.2 0M0 2.5q1.6 3.3 3.2 0q1.6 3.3 3.2 0" fill="none" stroke="${detail}" stroke-width=".83"/></pattern>`;
    // Enlarge the original 252 × 140 drawing uniformly. Continue the cloud or
    // sea engraving into both new side margins, then register the print corners.
    const scale=IH/140, sceneW=IW/scale, pad=(sceneW-252)/2;
    const sky=reverse?`<rect x="${-pad}" width="${sceneW}" height="140" fill="url(#tide)"/><g fill="none" stroke="#91aeaf" stroke-width="1.15" opacity=".75"><path d="M-16 117q20 3 36 -12q14 -14 25 -12q-10 2 -12 12q8 -6 14 -4M153 128q27 1 39 -19q7 -13 22 -10q-11 1 -12 12q8 -8 15 -6M191 25q15 2 23 -9q7 -7 15 -4M238 88q16 -2 24 -13q6 -7 13 -5q-7 1 -9 9"/></g>`:
      `<g stroke="${minor}" stroke-width="1.3"><use href="#cld" transform="translate(16 32) scale(.85)"/><use href="#cld" transform="translate(121 26) scale(.66)"/><use href="#cld" transform="translate(240 91)"/><use href="#cld" transform="translate(60 114) scale(.7)"/></g><g fill="none" stroke="#c8cebd" stroke-width="1"><path d="M-17 124q21 -9 39 -2t42 1m-56 6q16 -5 28 -2M181 116q23 -7 39 -2t48 -1M-14 19q11 -3 20 0"/></g>`;
    const regX=sceneW-5;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${IW}" height="${IH}" viewBox="0 0 ${sceneW} 140"><defs>${scales}${reverse?waves:clouds}</defs><rect width="${sceneW}" height="140" fill="${wash}"/><g transform="translate(${pad} 0)">${sky}<g transform="translate(126 65) scale(${sceneW/252}) translate(-126 -65)">
      <g stroke="${pigment}" fill="none" stroke-linecap="round" stroke-linejoin="round">${legs.map(d=>`<path d="${d}" stroke-width="2.6"/>`).join('')}
      <path d="${spine}" stroke="${rim}" stroke-width="14"/><path d="${spine}" stroke-width="11.5"/><path d="${spine}" stroke="url(#${prefix}Scales)" stroke-width="9.4"/></g>
      <g fill="${pigment}"><path d="M46 91C29 96 20 87 15 75Q15 89 25 95Q16 94 10 90Q20 104 44 98Z"/><path d="M166 44q-10 1 -17 -10q1 10 8 15q-9 0 -16 -4q6 10 19 11l-5 5q12 -2 19 -10Z"/>
      <path d="M164 44q4 -8 13 -8l6 -4l5 5q4 -1 7 2l10 3l6 -1l-1 5l-5 4l-12 1l6 3l7 -2q-3 7 -13 7q-8 -1 -15 -9l-12 4Z"/></g>
      <g fill="none" stroke="${pigment}" stroke-linecap="round" stroke-linejoin="round"><path d="M174 39q-3 -10 -13 -14l-6 -8m8 10 -1 -9m1 10 -9 -2M181 36q0 -9 9 -14l3 -9m-6 12 10 -3m-15 12 1 -12" stroke-width="2.6"/><path d="M201 44q14 -8 21 -4q7 6 14 -2M198 53q11 12 21 7q7 -3 10 2M160 52q-4 8 -13 10" stroke-width="1.45"/></g>
      <path d="M183 40q4 -3 8 1q-4 3 -8 -1Z" fill="${reverse?'#264a64':'#f6efdc'}"/><circle cx="188" cy="40" r="1.1" fill="${reverse?'#efe8d5':'#1e405c'}"/><path d="M194 48q7 1 10 -1m-8 1 1 3" fill="none" stroke="${detail}" stroke-width="1.2"/>
      </g></g><g fill="none" stroke="${minor}" opacity=".65" stroke-width=".75"><path d="M5 15V5h11M${regX-11} 5h11v10M5 125v10h11M${regX-11} 135h11v-10"/></g></svg>`;
  }
  const url=svg=>`url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  // The sliding stock itself shows at each side. These narrow printed strips
  // identify the cloud and sea sides, even with the easel folded onto the leaf.
  function lining(x=0,y=0){
    const w=W-8,h=H-16;
    const border=(u,d)=>Array.from({length:5},(_,i)=>`<path transform="translate(${u} ${14+i*(h-30)/4})" d="${d}"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g fill="none" stroke="#718d89" stroke-width="1.05" stroke-linecap="round">${border(3,'M0 2q3 -2 5 -1q-2 -4 2 -5q3 0 3 3q3 -2 5 0q2 2 4 0M3 5q4 2 8 -1')}${border(w-20,'M0 1q4 -5 8 0t9 0M0 5q4 -5 8 0t9 0')}</g></svg>`;
  }
  let faces, impression, edgeURL;
  const edging=()=>edgeURL??=url(lining());
  function prints(){return faces??=( [print(false),print(true)].map(url) );}
  function plate(){
    // The pull is tucked home before this recto joins the curling mesh. Both
    // software strips and WebGL bake this one impression, never a live DOM snapshot.
    if(impression)return impression;
    const seams=Array.from({length:N-1},(_,i)=>`M${X+(i+1)*S} ${Y}v${IH}`).join(' ');
    const art=print(false).replace('<svg ',`<svg x="${X}" y="${Y}" `);
    // A folded leaf carries the same width of stock, rail labels and tucked
    // grip as the live window; nothing shrinks when the paper mesh takes over.
    const tip=W+TAB_TIP-S, mid=PULL_Y;
    return impression=`<g transform="translate(${LEFT} ${FOOT-H}) rotate(${TURN} ${W/2} ${H})">
      <rect x="2" y="3" width="${W}" height="${H}" fill="#9e9984"/><rect x="${4-S}" y="8" width="${W-8}" height="${H-16}" fill="#c6d4ca" stroke="#93a59b"/>${lining(4-S,8)}
      <path d="M${W-12} ${mid-TAB_H/2}H${tip-5}l5 7v${TAB_H-14}l-5 7H${W-12}Z" fill="#9b4230"/><path d="M${tip-17} ${mid}h11m-5-5 5 5-5 5" fill="none" stroke="#fff4d7" stroke-width="2.3"/>
      <rect width="${W}" height="${H}" fill="#d6dfd7" stroke="#677f82"/><rect x="3.5" y="3.5" width="${W-7}" height="${H-7}" fill="none" stroke="#8c9e96"/>${art}<path d="${seams}" stroke="#a3a797" fill="none" stroke-width=".65"/>
      <g fill="#294a5a" font-family="SimSun,serif"><text x="${X}" y="16" font-size="11">观 龙 笺</text><text x="${W-X}" y="16" text-anchor="end" font-size="9">青花印样 · 肆</text><text x="${X}" y="${H-11}" font-size="12">云中青龙　／　海水白龙</text><path d="M${W-121} ${H-27}h103l10 11-10 11H${W-121}Z" fill="#f5e6c8"/><text x="${W-116}" y="${H-10}" font-size="16" font-weight="bold" fill="#813d2c">${cueText(false)} →</text></g></g>`;
  }
  window.PorcelainDragonPrint={W,H,X,Y,N,S,IW,IH,LEFT,FOOT,TURN,TAB_TIP,GRIP_W,TIP_TO_GRIP,TAB_H,PULL_Y,cueText,edging,prints,plate};
})();
