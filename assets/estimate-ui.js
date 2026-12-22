(()=>{
'use strict';
const d=document.querySelector('#quick-estimate');
if(!d)return;
const $=s=>d.querySelector(s), panel=$('.qe-panel'), progress=$('.qe-progress'), title=$('h2'), body=$('.qe-body'), footer=$('.qe-footer'), msg=$('.qe-error'), close=$('.qe-close');
const E=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
const btn=(txt,fn,main=false)=>{const b=E('button',txt,'btn '+(main?'btn--main':'qe-secondary'));b.type='button';b.addEventListener('click',fn);return b};
let cat,a,i,catalogPromise,extras,mode,requestId,sourceButton,contactDraft,runId=0;
function reset(){a={round:'down',eco:'nova',mode:'async',ctrl:'auto'};extras=null;i=0;mode='form';contactDraft={};requestId=crypto.randomUUID();}
function clean(h,c=''){title.textContent=h;progress.textContent=c;body.replaceChildren();footer.replaceChildren();msg.textContent='';}
function focusTitle(){title.focus({preventScroll:true});panel.scrollTop=0;}
async function json(url,data){
 const r=await fetch('https://ekransnab-quote.grownmetal2048.chatgpt.site'+url,data?{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{credentials:'omit'});
 const j=await r.json();if(!r.ok)throw Error(j.error||'Не удалось выполнить запрос.');return j;
}
function choose(options,value,fn,dropdown=false,automatic){
 const grid=E('div','','qe-options');body.append(grid);
 let selected=options.some(o=>o[0]===value)?value:undefined;
 const buttons=new Map();
 let select;
 const next=btn('Далее',()=>fn(selected),true);
 const set=v=>{
  selected=v; next.disabled=selected===undefined;
  if(select){const n=options.findIndex(o=>o[0]===v);select.value=n<0?'':String(n);}
  for(const [key,b] of buttons){b.classList.toggle('qe-selected',key===v);b.setAttribute('aria-pressed',String(key===v));}
  msg.textContent='';
 };
 if(dropdown){
  select=E('select');select.setAttribute('aria-label',title.textContent);
  const placeholder=E('option','Выберите вариант');placeholder.value='';placeholder.disabled=true;select.append(placeholder);
  options.forEach(([v,label],n)=>{const o=E('option',label);o.value=String(n);select.append(o);});
  select.addEventListener('change',()=>set(options[+select.value]?.[0]));grid.append(select);
 }else for(const [v,label] of options){
  const b=btn(label,()=>set(v));b.classList.add('qe-option');buttons.set(v,b);grid.append(b);
 }
 const recommended=options.find(o=>o[0]===automatic);
 if(recommended){const b=btn('Подобрать автоматически',()=>{set(recommended[0]);note.textContent='Выбрано: '+recommended[1]+'. Нажмите «Далее», чтобы подтвердить.';});const note=E('p','','qe-muted');note.setAttribute('aria-live','polite');grid.append(b,note);}
 set(selected);footer.append(next);
}
function defaultChoice(key,options){
 const has=v=>options.some(x=>x[0]===v);
 if(!options.length)return undefined;
 if(key==='pitch'){const x=a.env==='out'?5:2.5;return has(x)?x:options[0][0];}
 if(key==='module')return options[0][0];
 if(key==='cab')return options[0][0];
 if(key==='round')return 'down';
 if(key==='eco')return has('nova')?'nova':options[0][0];
 if(key==='ctrl')return 'auto';
 if(key==='spare')return cat.spare;
 return undefined;
}
function inputNumber(value,min,max,suffix,fn){
 const form=E('form'), w=E('label','','qe-number'), input=E('input');input.type='text';input.inputMode='decimal';input.value=value??'';input.setAttribute('aria-label',title.textContent);w.append(input,E('span',suffix));form.append(w);
 const go=E('button','Далее','btn btn--main');go.type='submit';form.append(go);
 form.addEventListener('submit',e=>{e.preventDefault();const raw=input.value.trim().replace(',','.');const n=Number(raw);if(!raw||!Number.isFinite(n)||n<min||n>max){msg.textContent='Введите число от '+min+' до '+max+'.';input.focus();return;}fn(n);});body.append(form);
}
function inputDimensions(fn){
 const form=E('form'), grid=E('div','','qe-options');
 grid.style.gridTemplateColumns='repeat(auto-fit,minmax(min(156px,100%),1fr))';
 const inputs={};
 for(const [key,name] of [['w','Ширина, м'],['h','Высота, м']]){
  const label=E('label'), input=E('input');
  input.name=key;input.type='text';input.inputMode='decimal';input.value=String(a[key]??'');input.placeholder=key==='w'?'Например, 3':'Например, 2';
  label.append(E('span',name),input);grid.append(label);inputs[key]=input;
 }
 const next=E('button','Далее','btn btn--main');next.type='submit';next.style.marginTop='12px';
 form.append(grid,next);body.append(form);
 form.addEventListener('submit',e=>{
  e.preventDefault();const sizes={};
  for(const [k,name] of [['w','ширину'],['h','высоту']]){
   const raw=inputs[k].value.trim().replace(',','.'), n=Number(raw);
   if(!raw||!Number.isFinite(n)||n<.2||n>60){msg.textContent='Укажите '+name+' от 0,2 до 60 м.';inputs[k].focus();return;}
   sizes[k]=n;
  }
  fn(sizes);
 });
}

function currentModule(){return cat.modules.find(m=>m.i===a.module);}
function selections(){
 const list=cat.modules.filter(m=>m.env===a.env&&m.p===a.pitch);
 const control=cat.brands[a.eco]?.[a.mode]??[];
 return [
  ['env','Где будет установлен экран?', [['in','В помещении'],['out','На улице']],null,v=>{if(a.env!==v){delete a.pitch;delete a.module;delete a.cab}} ],
  ['size','Размер экрана'],
  ['pitch','Какой шаг пикселя нужен?', [...new Set(cat.modules.filter(m=>m.env===a.env).map(m=>m.p))].sort((a,b)=>a-b).map(p=>[p,'P'+p+' · '+p+' мм']),null,v=>{if(a.pitch!==v){delete a.module;delete a.cab}},true],
  ['round','Как подогнать размер под сетку модулей?', [['down','Не превышать заданный габарит, если возможно'],['up','Не меньше заданного размера']]],
  ['module','Какие LED-модули нужны?',list.map(m=>[m.i,[m.n,m.w+'×'+m.h+' мм',m.hz?m.hz+' Гц':'',m.cd?m.cd+' кд/м²':''].filter(Boolean).join(' · ')]),null,v=>{if(a.module!==v)delete a.cab},true],
  ['cab','Какую конструкцию предпочитаете?',cat.cabinets.filter(c=>currentModule()?.cab.includes(c.id)).map(c=>[c.id,c.n]),null,null,true],
  ['eco','Какую систему управления предпочитаете?',Object.entries(cat.brands).map(([k,v])=>[k,v.n]),null,v=>{if(a.eco!==v)a.ctrl='auto'}],
  ['mode','Как будете включать контент?', [['async','По расписанию или с USB'],['sync','Напрямую с компьютера или видеопульта']],null,v=>{if(a.mode!==v)a.ctrl='auto'}],
  ['ctrl','Какой контроллер использовать?', [['auto','Подобрать автоматически'],...control.map((c,i)=>[i,c])],null,null,true],
  ['spare','Нужен ли запас деталей?', [[cat.spare,'Стандартный запас · '+cat.spare+'%'],[0,'Без запаса'],['custom','Указать свой процент']]],
  ['sparePct','Какой запас заложить?',null,[1,50,'%']],
  ['extras','Что ещё включить в расчёт?'],
  ['power','Сколько метров кабеля до щита?',null,[1,1000,'м']]
 ];
}
function show(){
 mode='form';
 const steps=selections();
 const row=steps[i];if(!row){quote();return;}
 const [key,h,options,range,changed,dropdown]=row;
 if(key==='sparePct'&&!a.customSpare){i++;show();return;}
 if(key==='power'&&!a.extras?.includes('power')){quote();return;}
 clean(h,'РАСЧЁТ · ШАГ '+(i+1));
 const accept=v=>{
  const before=key==='size'?String(a.w)+'x'+String(a.h):key==='spare'&&a.customSpare?'custom':a[key];
  if(changed)changed(v);
  if(key==='spare'){a.customSpare=v==='custom';if(v!=='custom')a.spare=v;}
  else if(key==='sparePct'){a.spare=v;a.sparePct=v;}
  else if(key==='size'){a.w=v.w;a.h=v.h;v=String(a.w)+'x'+String(a.h);}
  else a[key]=v;
  if(before!==v&&['env','pitch','size','round','module','cab','eco','mode','ctrl','spare','sparePct'].includes(key)){extras=null;delete a.extras;delete a.power;}
  i++;show();
 };
 if(options)choose(options,key==='spare'&&a.customSpare?'custom':a[key],accept,!!dropdown,defaultChoice(key,options));
 if(key==='size')inputDimensions(accept);
 if(range)inputNumber(a[key]??(key==='power'?(extras?.find(e=>e.id==='power')?.length??30):undefined),...range,accept);
 if(key==='extras'){
  function draw(){
   body.replaceChildren();const group=E('fieldset','','qe-extras');
   const legend=E('legend','Отметьте нужные позиции');group.append(legend);
   for(const e of extras){const l=E('label'), c=E('input');c.type='checkbox';c.value=e.id;c.checked=a.extras?a.extras.includes(e.id):e.on;l.append(c,E('span',e.n));group.append(l);}
   body.append(group,btn('Подобрать автоматически',()=>{for(const c of group.querySelectorAll('input'))c.checked=extras.find(x=>x.id===c.value)?.on===true;}));
   footer.prepend(btn('Далее',()=>accept([...group.querySelectorAll('input:checked')].map(e=>e.value)),true));
  }
  if(extras)draw();else {body.append(E('p','Подбираем доступные опции…'));const stamp=++runId;json('/api/quick-estimate',{action:'extras',answers:a}).then(x=>{if(stamp===runId&&mode==='form'&&d.open){extras=x.extras;draw()}}).catch(e=>{if(stamp===runId){msg.textContent=e.message;body.replaceChildren();footer.prepend(btn('Повторить',show,true))}});}
 }
 footer.append(btn('Назад',()=>{runId++;if(i===0){d.close();return;}i--;if(steps[i]?.[0]==='sparePct'&&!a.customSpare)i--;show()}));
 footer.append(btn('Не знаю параметры',()=>contact('callback')));
 focusTitle();
}
function backFromQuote(){i=selections().findIndex(s=>s[0]===(a.extras?.includes('power')?'power':'extras'));show();}
async function quote(){
 mode='quote';clean('Считаем стоимость…','РАСЧЁТ');footer.append(btn('Назад',backFromQuote));focusTitle();const stamp=++runId;
 try{
  const x=await json('/api/quick-estimate',{action:'quote',answers:a});
  if(stamp!==runId||!d.open)return;
  clean('Ориентировочная стоимость','РАСЧЁТ ГОТОВ');
  body.append(E('output',new Intl.NumberFormat('ru-RU').format(x.total)+' ₽','qe-total'));
  if(x.width!==a.w||x.height!==a.h)body.append(E('p','Размер по сетке модулей: '+x.width.toLocaleString('ru-RU')+' × '+x.height.toLocaleString('ru-RU')+' м.'));
  body.append(E('p','Демонстрационная оценка, не коммерческое предложение.','qe-muted'));
  footer.append(btn('Отправить заявку',()=>previewContact(x.total),true),btn('Назад',backFromQuote));focusTitle();
 }catch(e){if(stamp!==runId||!d.open)return;clean('Нужен отдельный расчёт','РАСЧЁТ');body.append(E('p',e.message));footer.append(btn('Что уточнить',()=>contact('callback'),true),btn('Назад',backFromQuote));focusTitle();}
}
function previewContact(total){
 runId++;mode='lead';clean('Контактные данные','ЗАЯВКА');
 body.append(E('p','Заполните город, имя и номер телефона. Это демонстрация: данные не отправляются и не сохраняются.','qe-muted'));
 body.append(E('p','Ориентировочная стоимость: '+new Intl.NumberFormat('ru-RU').format(total)+' ₽.'));
 const form=E('form','','qe-contact');
 for(const [key,label,kind,complete,max] of [['city','Город','text','address-level2',110],['name','Имя','text','name',90],['phone','Номер телефона','tel','tel',30]]){
  const l=E('label'), x=E('input');x.name=key;x.type=kind;x.autocomplete=complete;x.required=true;x.maxLength=max;
  if(key==='phone')x.inputMode='tel';
  l.append(E('span',label+' *'),x);form.append(l);
 }
 const submit=E('button','Проверить форму','btn btn--main');submit.type='submit';form.append(submit);body.append(form);
 form.addEventListener('submit',e=>{e.preventDefault();
  const data=new FormData(form);const phone=String(data.get('phone')??'').trim();
  if(!String(data.get('city')??'').trim()||!String(data.get('name')??'').trim()||!/^[+0-9\s()-]+$/.test(phone)||phone.replace(/\D/g,'').length<10||phone.replace(/\D/g,'').length>15){
   msg.textContent='Укажите город, имя и действительный номер телефона.';return;
  }
  form.reset();
  clean('Форма заполнена','ДЕМОНСТРАЦИЯ');
  body.append(E('p','Заявка не отправлена. Сохранение заявок включим при запуске сайта.'));
  footer.append(btn('Готово',()=>d.close(),true));focusTitle();
 });
 footer.append(btn('Назад',quote));focusTitle();
}
function contact(){
 const previous=mode;
 runId++;mode='help';clean('Что уточнить для расчёта','ЭКРАНСНАБ');
 body.append(E('p','Для оценки нужны место установки, ширина и высота. Если размеров пока нет, можно сначала посмотреть разные варианты на ползунке.','qe-muted'));
 body.append(E('p','Партнёрское демо не собирает контакты и не отправляет заявки.','qe-muted'));
 footer.append(btn('Назад',()=>previous==='quote'?quote():(cat?show():open(sourceButton))),btn('К ползунку',()=>{d.close();document.querySelector('#podbor')?.scrollIntoView();},true));focusTitle();
}
async function open(trigger){
 reset();sourceButton=trigger;
 try{
  const v=JSON.parse(trigger?.dataset?.estimateSeed||'null');
  if(v&&['in','out'].includes(v.env)&&Number.isFinite(v.w)&&Number.isFinite(v.h)){
   for(const k of ['env','w','h','pitch','module','cab','round','eco','mode','ctrl','spare'])if(v[k]!==undefined)a[k]=v[k];
   if(trigger.id==='ls-detail')i=1;
  }
 }catch{}
 const stamp=++runId;if(!d.open)d.showModal();
 clean('Рассчитать стоимость','ЭКРАНСНАБ');body.append(E('p','Загружаем параметры…'));footer.append(btn('Назад',()=>d.close()));footer.append(btn('Не знаю параметры',()=>contact('callback')));focusTitle();
 try{catalogPromise??=json('/api/quick-estimate/options');const x=await catalogPromise;if(stamp!==runId||!d.open)return;cat=x;show();}
 catch{catalogPromise=null;if(stamp===runId&&d.open){msg.textContent='Не удалось загрузить параметры. Попробуйте обновить страницу.';}}
}
for(const b of document.querySelectorAll('[data-quick-estimate]'))b.addEventListener('click',()=>open(b));
close.addEventListener('click',()=>d.close());
d.addEventListener('close',()=>{runId++;sourceButton?.focus({preventScroll:true});});
})();

