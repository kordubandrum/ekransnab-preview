;(()=>{
 const root=document.querySelector('.led-scale');if(!root)return;
 const $=s=>root.querySelector(s), slider=$('#ls-width'), scene=$('.ls-scene'), sizes=$('#ls-sizes'), price=$('#ls-price'), note=$('#ls-note');
 const format=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2}), rub=new Intl.NumberFormat('ru-RU');
 const cache=new Map([["in:1.6",155546],["in:1.7",155546],["in:1.8",168435],["in:1.9",168435],["in:2",195850],["in:2.1",195850],["in:2.2",195850],["in:2.3",227606],["in:2.4",227606],["in:2.5",227606],["in:2.6",266015],["in:2.7",266015],["in:2.8",266015],["in:2.9",308215],["in:3",308215],["in:3.1",308215],["in:3.2",355492],["in:3.3",355492],["in:3.4",355492],["in:3.5",394035],["in:3.6",422001],["in:3.7",445764],["in:3.8",445764],["in:3.9",475625],["in:4",540100],["in:4.1",540100],["in:4.2",572619],["in:4.3",601930],["in:4.4",601930],["in:4.5",637946],["in:4.6",669703],["in:4.7",669703],["in:4.8",707615],["in:4.9",741267],["in:5",741267],["in:5.1",741267],["in:5.2",1003290],["in:5.3",1003290],["in:5.4",1003290],["in:5.5",1084534],["in:5.6",1084534],["in:5.7",1126291],["in:5.8",1170679],["in:5.9",1170679],["in:6",1214480],["in:6.1",1260817],["in:6.2",1260817],["in:6.3",1307276],["in:6.4",1357873],["in:6.5",1357873],["in:6.6",1402261],["in:6.7",1402261],["in:6.8",1458951],["in:6.9",1506339],["in:7",1506339],["in:7.1",1564841],["in:7.2",1616774],["in:7.3",1616774],["in:7.4",1726045],["in:7.5",1726045],["in:7.6",1726045],["in:7.7",1841969],["in:7.8",1841969],["in:7.9",1841969],["in:8",1965318],["in:8.1",1965318],["in:8.2",1965318],["in:8.3",2023700],["in:8.4",2090922],["in:8.5",2090922],["in:8.6",2151750],["in:8.7",2374462],["in:8.8",2374462],["in:8.9",2446474],["in:9",2517541],["in:9.1",2517541],["in:9.2",2587396],["in:9.3",2660802],["in:9.4",2729680],["in:9.5",2729680],["in:9.6",2805034],["in:9.7",2885852],["in:9.8",2885852],["in:9.9",2885852],["in:10",3061837],["out:1.6",146600],["out:1.7",146600],["out:1.8",146600],["out:1.9",146600],["out:2",198025],["out:2.1",198025],["out:2.2",198025],["out:2.3",198025],["out:2.4",198025],["out:2.5",198025],["out:2.6",198025],["out:2.7",198025],["out:2.8",198025],["out:2.9",248115],["out:3",248115],["out:3.1",248115],["out:3.2",248115],["out:3.3",248115],["out:3.4",248115],["out:3.5",419730],["out:3.6",419730],["out:3.7",419730],["out:3.8",419730],["out:3.9",522007],["out:4",522007],["out:4.1",522007],["out:4.2",522007],["out:4.3",522007],["out:4.4",522007],["out:4.5",522007],["out:4.6",522007],["out:4.7",522007],["out:4.8",623575],["out:4.9",623575],["out:5",623575],["out:5.1",623575],["out:5.2",880741],["out:5.3",880741],["out:5.4",880741],["out:5.5",880741],["out:5.6",880741],["out:5.7",880741],["out:5.8",1035518],["out:5.9",1035518],["out:6",1035518],["out:6.1",1035518],["out:6.2",1035518],["out:6.3",1035518],["out:6.4",1035518],["out:6.5",1035518],["out:6.6",1035518],["out:6.7",1035518],["out:6.8",1189221],["out:6.9",1549905],["out:7",1549905],["out:7.1",1549905],["out:7.2",1549905],["out:7.3",1549905],["out:7.4",1549905],["out:7.5",1549905],["out:7.6",1549905],["out:7.7",1767645],["out:7.8",1767645],["out:7.9",1767645],["out:8",1767645],["out:8.1",1767645],["out:8.2",1767645],["out:8.3",1767645],["out:8.4",1767645],["out:8.5",1767645],["out:8.6",2245667],["out:8.7",2518487],["out:8.8",2518487],["out:8.9",2518487],["out:9",2518487],["out:9.1",2518487],["out:9.2",2518487],["out:9.3",2518487],["out:9.4",2518487],["out:9.5",2518487],["out:9.6",2791759],["out:9.7",2791759],["out:9.8",2791759],["out:9.9",2791759],["out:10",2791759]]);
 function environment(){return $('input[name="ls-env"]:checked').value;}
 function redraw(first=false){
  const w=Number(slider.value), h=w*9/16, env=environment(), x=360-w*28,y=358-h*56;
  for(const id of ['#ls-screen','#ls-screen-pixels']){
   const rect=$(id);for(const [k,v] of Object.entries({x,y,width:w*56,height:h*56}))rect.setAttribute(k,String(v));
  }
  $('#ls-screen-label').setAttribute('y',String(y+h*28));
  const personX=360+w*14;$('#ls-person').setAttribute('transform','translate('+personX+' 410)');$('#ls-person-label').setAttribute('x',String(personX));
  const right=x+w*56, bottom=358, hx=x-19, tx=hx-14, ty=y+h*28;
  $('#ls-width-guide').setAttribute('d','M'+x+' 365V379 M'+x+' 372H'+right+' M'+right+' 365V379');
  $('#ls-height-guide').setAttribute('d','M'+(hx-7)+' '+y+'H'+(hx+7)+' M'+hx+' '+y+'V'+bottom+' M'+(hx-7)+' '+bottom+'H'+(hx+7));
  $('#ls-width-metres').textContent=format.format(w)+' м';
  const heightLabel=$('#ls-height-metres');
  heightLabel.setAttribute('x',String(tx));
  heightLabel.setAttribute('y',String(ty));
  heightLabel.setAttribute('transform','rotate(-90 '+tx+' '+ty+')');
  heightLabel.textContent=format.format(h)+' м';
  sizes.textContent=format.format(w)+' × '+format.format(h)+' м';
  scene.setAttribute('aria-label','Экран '+sizes.textContent+' рядом с человеком ростом 1,75 м');
  slider.setAttribute('aria-valuetext',sizes.textContent);

  document.getElementById('ls-detail').dataset.estimateSeed=JSON.stringify({env,w,h:Math.round(h*1000)/1000});
 const current=cache.get(env+':'+w);
 price.textContent=Number.isFinite(current)?rub.format(current)+' ₽':'Оценка недоступна';
 note.textContent='Демонстрационная оценка, не коммерческое предложение.';
 }
 slider.addEventListener('input',()=>redraw());
 for(const e of root.querySelectorAll('input[name="ls-env"]'))e.addEventListener('change',()=>redraw());
 redraw();
})();
;(()=>{
 const text=document.querySelector('#podbor .podbor__text');
 if(!text)return;
 text.addEventListener('pointermove',ev=>{
  if(ev.pointerType==='touch')return;
  const r=text.getBoundingClientRect();
  text.style.setProperty('--led-x',(ev.clientX-r.left)+'px');
  text.style.setProperty('--led-y',(ev.clientY-r.top)+'px');
 },{passive:true});
})();