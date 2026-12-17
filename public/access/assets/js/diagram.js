function diagram(route,num) {
  const near=route==='A';
  const points=near?[[54,77],[103,77],[143,33],[168,33],[202,33],[272,33],[310,33],[352,33]]:[[54,77],[103,77],[202,77],[247,77],[287,33],[302,33],[324,33],[352,33]];
  const track=code=>code==='A'?'M54 77H103L143 33H352':'M54 77H247L287 33H352'
  const highlight = num==null ? '' : '<g transform="translate('+points[num].join(' ')+')"><circle r="13" fill="var(--ink)" opacity=".18"/><circle r="7.7" fill="var(--ink)" stroke="white" stroke-width="2.6"/></g>';
  const label=near?'正面玄関から手前の階段で2階へ。2階の渡り廊下を通ってカフェへ。':'正面玄関から1階の渡り廊下を通り、奥の階段で2階のカフェへ。'
  return '<svg class="diagram" viewBox="0 0 390 112" role="img" aria-label="'+label+'">'+
    '<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+
    '<path d="M33 33H375M33 77H375" stroke="#dbe5ea" stroke-width="1"/>'+
    '<path d="'+track(near?'B':'A')+'" stroke="#bdccd6" stroke-width="3" stroke-dasharray="4 6"/>'+
    '<path d="'+track(route)+'" stroke="var(--ink)" stroke-width="4.6"/>'+
    '<path d="M81 71l6 6-6 6M315 27l6 6-6 6" stroke="var(--ink)" stroke-width="3.5"/>'+
    '<path d="M99 66h9V56h9V46h9 M243 66h9V56h9V46h9" stroke-width="1.9" stroke="#8ca2b3"/>'+
    '<path d="'+(near?'M99 66h9V56h9V46h9':'M243 66h9V56h9V46h9')+'" stroke-width="2.5" stroke="var(--ink)"/>'+
    '<circle cx="54" cy="77" r="5.1" stroke="var(--ink)" stroke-width="3.2" fill="white"/>'+
    '<circle cx="352" cy="33" r="6.2" stroke="var(--ink)" stroke-width="1.8" fill="var(--ink)"/>'+
    '<g stroke="#9aafbd" stroke-width="2"><path d="M180 32V27L190 24H212L222 27V32M190 24V32M212 24V32M201 24V32M180 77V72L190 69H212L222 72V77M190 69V77M212 69V77M201 69V77"/></g>'+
    '</g><g fill="#4d6477" font-size="14.5" font-weight="650" text-anchor="middle">'+
    '<text x="13" y="38">2F</text><text x="13" y="82">1F</text><text x="41" y="103" fill="#12354d">正面玄関</text>'+
    '<text x="127" y="103" fill="'+(near?'var(--ink)':'#617687')+'">手前の階段</text>'+
    '<text x="201" y="57">渡り廊下</text><text x="266" y="103" fill="'+(!near?'var(--ink)':'#617687')+'">奥の階段</text>'+
    '<text x="352" y="18" fill="#12354d">カフェ</text></g>'+highlight+'</svg>'
}
