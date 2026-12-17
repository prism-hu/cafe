/* Each strip follows the visible floor in the source frame. The white
   chevrons have two projected basis vectors, across and along the path. */
function routeArrow(step,layer='both'){
  const g=step.ground;
  if(!g)return '';
  const r=n=>Math.round(n*10)/10;
  const poly=pts=>'<path d="M'+pts.map(p=>p.map(r).join(' ')).join(' L')+' Z"/>';
  const vee=([x,y,hx,hy,fx,fy],n)=>{
    const at=(u,v)=>[x+hx*u+fx*v,y+hy*u+fy*v];
    const m=.55;
    return '<g class="floor-vee" style="--i:'+n+'">'+poly([at(-1,0),at(0,1),at(1,0),at(1,-m),at(0,1-m),at(-1,-m)])+'</g>';
  }
  let band=g.band,marks=g.vees;
  if(g.straight){
    const [x0,w0,x1,y1,w1,roll=0]=g.straight,dy=720-y1;
    band='M'+(x0-w0/2)+' 720 L'+(x1-w1/2)+' '+y1+' L'+(x1+w1/2)+' '+y1+' L'+(x0+w0/2)+' 720Z';
    marks=[.18,.48,.69,.84,.94].map(u=>{
      const w=(w0*(1-u)+w1*u),l=w*.195;
      return [x0+(x1-x0)*u,720-dy*u,w*.31,roll*(w/w0),l*(x1-x0)/dy,-l];
    });
  }
  const track='<path d="'+band+'" stroke="white" stroke-opacity=".63" stroke-width="2.6" stroke-linejoin="round" fill="var(--trail)" fill-opacity=".56"/>';
  let stairs='';
  if(g.riser){
    stairs=g.riser.map(([l,h,b,t,tilt],i)=>{
      const next=g.riser[i+1]||[l,h],dx=(next[0]-l)*.38;
      const corners=[[l,b],[h,b+tilt],[h+dx,t+tilt],[l+dx,t]];
      return '<g fill="var(--trail)" opacity="'+Math.max(.09,.56-Math.max(0,i-4)*.09).toFixed(2)+'">'+poly(corners)+'</g>';
    }).join('');
  }
  return '<svg class="route-arrow" aria-hidden="true" viewBox="0 0 1280 720" style="--trail:var(--floor-color,#007ee8)" fill="none">'+(layer!=='marks'?track+stairs:'')+(layer!=='path'?'<g fill="white">'+marks.map(vee).join('')+'</g>':'')+'</svg>';
}
