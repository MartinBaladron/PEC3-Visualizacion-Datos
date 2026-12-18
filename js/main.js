import {crossing,race} from './reveal.js'
import {colors} from './data.js'
import {load,files,profiles as P,labels as L,hotels as H,ranges,cuts,months,fmt,pct,eur,sum,combine} from './data.js'
import {name,table,bars,lineChart,stack,arrivals,composition,stateNames,stateKeys} from './charts.js'
const $=id=>document.getElementById(id)
const html=(id,s)=>$(id).innerHTML=s
const opt=(id,label,arr,i=0)=>'<label>'+label+'<select id="'+id+'">'+arr.map((n,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'
const hotel=(id,one=false)=>opt(id,'Hotel',one?H.slice(1):H)
const val=id=>Number($(id).value)
const buttons=(id,arr)=>'<div id="'+id+'" class="choices">'+arr.map((s,i)=>'<button type="button" value="'+i+'">'+s+'</button>').join('')+'</div>'
const reset=id=>'<button class="reset" id="reset'+id+'">Restablecer</button>'
const controls=(...s)=>'<div class="controls">'+s.join('')+'</div>'
function bind(ids,fn){for(const id of ids.split(' '))$(id).onchange=fn;fn()}
function restore(id,values,fn){$('reset'+id).onclick=()=>{for(const [k,v] of Object.entries(values))$(k).value=v;fn()}}
const order=a=>P.map(p=>a.find(x=>x.perfil===p))
const leader=(a,k)=>a.indexOf(d3.greatest(a,x=>x[k]))
const view=(d,i)=>order(i?d.hotel_perfil.filter(x=>x.hotel===H[i]):d.perfiles)
const labels=(a=L.map((_,i)=>i))=>'<div class="legend">'+a.map(name).join('')+'</div>'
const info=(a,open=false)=>table(['Perfil','Registros','Estancias','€/estancia','€/registro','Total (€)'],a.map((x,i)=>[name(i),fmt(x.n),fmt(x.estancias),fmt(x.por_estancia,2),fmt(x.por_registro,2),fmt(x.total,2)]),'Reservas, estancias e ingresos',open)
const stateLegend='<div class="legend"><span>■ Estancia</span><span>▨ No-Show</span><span>□ Cancelación</span></div>'
const statesTable=a=>table(['Plazo','Registros',...stateNames],a.map(x=>[x.label,fmt(x.n),...stateKeys.map(k=>fmt(x[k])+' · '+pct(100*x[k]/x.n))]),'Estados finales y porcentajes')
const draw=[]
function context(d){
 const [x,y]=[d.total_2016[0],d.total_principal[0]]
 const flow=d.flujo.filter(x=>x.anio===2016)
 html('poblacion','<figcaption>Del registro a la estancia</figcaption><p class="meta">Llegadas previstas en 2016 · Ambos hoteles</p>'+table(['Población','Reservas','Check-Out'],[x,y].map((r,i)=>[i?'Comparable':'Bruta',fmt(r.n),fmt(r.estancias)]),'Poblaciones de 2016',true)+'<details><summary>¿Por qué quedan fuera '+fmt(x.n-y.n)+' reservas?</summary><ul>'+Object.entries({perfil:'composición del grupo',sin_noches:'sin noches',cero:'tarifa diaria cero',alta:'tarifa extrema'}).map(([m,t])=>'<li>'+fmt(sum(flow.filter(x=>x.motivo===m),'n'))+' · '+t+'</li>').join('')+'</ul><p>Se cuenta el primer motivo aplicable, con los mismos filtros para todos los estados. Estas exclusiones metodológicas son distintas de las cancelaciones.</p></details><p class="note">Check-Out indica una estancia realizada. En adelante trabajamos con la población comparable.</p>')
}
function profiles(d){
 html('barras','<figcaption>Dos formas de medir el ingreso</figcaption>'+controls(hotel('h2'),opt('highlight','Resaltar',['Todos los perfiles',...L]),reset(2))+'<div class="duo"><div>Media por estancia<div id="avg"></div></div><div>Ingreso total<div id="tot"></div></div></div><div id="size2"></div><div id="table2"></div>')
 function render(){
 const a=view(d,val('h2')),i=val('highlight')-1
 bars($('avg'),a,'por_estancia',i);bars($('tot'),a,'total',i)
 const high=leader(a,'por_estancia'),big=leader(a,'total')
 html('lectura2','<b>'+H[val('h2')]+'</b> · La mayor media corresponde al perfil «'+L[high]+'» con '+eur(a[high].por_estancia)+'. '+(high===3?'La ventaja sobre tres o más adultos es de solo '+eur(a[3].por_estancia-a[2].por_estancia)+'. ':'')+'El perfil «'+L[big]+'» lidera el total con '+fmt(a[big].estancias)+' estancias y '+eur(a[big].total)+'.')
 const r=i<0?{n:sum(a,'n'),estancias:sum(a,'estancias')}:a[i]
 html('size2','<p class="note">'+(i<0?'Todos los perfiles':L[i])+' · '+fmt(r.n)+' registros · '+fmt(r.estancias)+' estancias</p>')
 html('table2',info(a))
 }
 bind('h2 highlight',render);restore(2,{h2:0,highlight:0},render);draw.push(render)
 for(const id of ['avg','tot']){
 $(id).onpointerover=e=>{const row=e.target.closest('[data-row]');if(row)for(const g of document.querySelectorAll('[data-row]'))g.style.opacity=g.dataset.row===row.dataset.row?1:.32}
 $(id).onpointerleave=()=>document.querySelectorAll('[data-row]').forEach(g=>g.style.opacity='')
 $(id).onclick=e=>{const row=e.target.closest('[data-row]');if(row){$('highlight').value=+row.dataset.row+1;render()}}
 }
}
function season(d){
 const a=view(d,0),m=d.mensual.filter(x=>x.mes.startsWith('2016-'))
 html('adrResumen',table(['Perfil','ADR','Noches'],[3,1].map(i=>[name(i),eur(a[i].adr),fmt(a[i].noches,2)]),'Ambos hoteles · 2016',true))
 html('agosto',table(['Con menores','ADR','Por estancia'],m.filter(x=>x.mes==='2016-08'&&x.perfil===P[3]).map(x=>[x.hotel,eur(x.adr),eur(x.por_estancia)]),'Agosto · Con menores',true))
 const keys=['adr','noches','por_estancia'],titles=['ADR (€ por noche)','Duración (noches)','Ingreso por estancia (€)']
 html('meses','<figcaption>¿Cómo varían los precios y las estancias?</figcaption>'+controls(hotel('h3',true),opt('metric','Indicador',titles),reset(3))+controls(opt('p31','Primer perfil',L,3),opt('p32','Comparar con',['Sin comparación',...L],2))+'<div id="monthLegend"></div><div id="line3"></div><p class="note">Cada punto muestra la media por estancia realizada. Los huecos indican que hay pocos datos.</p><label>Consultar mes<select id="month">'+months.map((x,i)=>'<option value="'+(i+1)+'">'+x+'</option>').join('')+'</select></label><div class="tooltip" id="read3" aria-live="polite"></div><div id="tab3"></div>')
 $('month').value=8
 const chosen=()=>[...new Set([val('p31'),val('p32')-1])].filter(i=>i>=0)
 const cell=x=>[x.hotel,months[+x.mes.slice(-2)-1],name(P.indexOf(x.perfil)),fmt(x.n),fmt(x.estancias),...(x.suficiente?[eur(x.adr),fmt(x.noches,2),eur(x.por_estancia)]:['Muestra reducida','—','—'])]
 const heads=['Hotel','Mes','Perfil','n','Estancias','ADR','Noches','€/estancia']
 function render(){
 const first=val('p31')
 Array.from($('p32').options).forEach((option,i)=>option.disabled=i===first+1)
 if(val('p32')===first+1)$('p32').value=0
 const h=H[1+val('h3')],series=chosen().map(i=>({i,rows:m.filter(x=>x.hotel===h&&x.perfil===P[i]).sort((a,b)=>a.mes.localeCompare(b.mes))}))
 html('monthLegend',labels(chosen()))
 html('line3','')
 const show=lineChart($('line3'),series,keys[val('metric')],h+' · '+titles[val('metric')],null,t=>{
 $('month').value=t
 html('read3','<b>'+h+' · '+months[t-1]+'</b>'+series.map(o=>{
 const x=o.rows[t-1]
 return '<div>'+name(o.i)+' · '+fmt(x.n)+' registros, '+fmt(x.estancias)+' estancias<br>'+(x.suficiente?'ADR '+eur(x.adr)+' · '+fmt(x.noches,2)+' noches · '+eur(x.por_estancia)+' por estancia':'Muestra reducida')+'</div>'
 }).join(''))
 })
 show(val('month'));$('month').onchange=()=>show(val('month'))
 html('tab3',table(heads,series.flatMap(o=>o.rows.map(cell))))
 }
 html('alternativa','<h3>¿En qué mes hubo más actividad?</h3><p>Una reserva de cinco noches que se cumple cuenta como <b>una reserva, una estancia y cinco noches</b>. Si se cancela, solo cuenta como reserva.</p>'+buttons('calendarHotels',H.slice(1))+'<div id="level" aria-live="polite"></div><p class="note">Se muestran los tres meses con las cifras más altas en cada caso. Aquí contamos todas las reservas de 2016 del hotel, antes de los filtros económicos y sin distinguir perfiles.</p>')
 function calendar(i){
  const a=d.calendario.filter(x=>x.hotel===H[i+1])
  const measures=[['previstas','Reservas recibidas'],['realizadas','Estancias realizadas'],['noches','Noches de alojamiento']]
  const aug=a.find(x=>x.m===8)
  const best=d3.greatest(a,x=>x.realizadas)
  const rows=measures.map(([k,label])=>{
   const top=a.slice().sort((x,y)=>y[k]-x[k]).slice(0,3)
   return '<div class="podium"><strong>'+label+'</strong>'+top.map((x,j)=>'<div class="'+(x.m===8?'august':'')+'"><small>'+(j+1)+'. '+months[x.m-1]+'</small><b>'+fmt(x[k])+'</b></div>').join('')+'</div>'
  })
  document.querySelectorAll('#calendarHotels button').forEach(b=>b.setAttribute('aria-pressed',+b.value===i))
  html('level','<p><b>'+H[i+1]+' · Agosto acumuló más noches que ningún otro mes.</b> Hubo '+fmt(aug.realizadas)+' estancias y '+fmt(aug.noches)+' noches. En '+months[best.m-1].toLowerCase()+' hubo más estancias ('+fmt(best.realizadas)+'), pero fueron más cortas de media y sumaron menos noches ('+fmt(best.noches)+').</p>'+rows.join('')+table(['Mes','Reservas','Estancias','Noches'],a.map(x=>[months[x.m-1],fmt(x.previstas),fmt(x.realizadas),fmt(x.noches)]),'Ver los doce meses'))
 }
 $('calendarHotels').onclick=e=>{if(e.target.matches('button'))calendar(+e.target.value)}
 calendar(1)
 bind('h3 metric p31 p32',render);restore(3,{h3:0,p31:3,p32:2,metric:0,month:8},()=>{render();calendar(1)});draw.push(render)
}
function anticipation(d){
 const q=d.altos.filter(x=>x.hotel===H[2]&&x.perfil===P[3]&&x.variable==='valor')
 const top=q.find(x=>x.grupo==='superior'),rest=q.find(x=>x.grupo==='resto')
 html('cuartil','En el Resort, entre los adultos con menores, la cuarta parte de estancias con más ingresos ('+top.n+') presenta una antelación mediana de <strong>'+top.dia_50+' días</strong>, frente a <strong>'+rest.dia_50+' días</strong> en las '+rest.n+' restantes.')
 html('curvas','<figcaption>¿Qué parte ya había reservado?</figcaption>'+controls(hotel('h4',true),opt('p4','Perfil de lectura',L,3),reset(4))+labels()+'<div id="line4"></div><label>Días antes de la llegada · <output id="days" for="slider">90</output><input type="range" dir="rtl" id="slider" min="0" max="365" value="90"></label>'+buttons('cuts',cuts)+'<div class="tooltip" id="read4" aria-live="polite"></div><p class="note">Altas acumuladas, incluidas las canceladas posteriormente. No equivale al inventario activo.</p><div id="tab4"></div>')
 function render(){
 const h=H[val('h4')+1],series=P.map((p,i)=>({i,rows:d.diario_economico.filter(x=>x.hotel===h&&x.perfil===p)}))
 html('line4','')
 const show=lineChart($('line4'),series,'pct_acumulado','Altas acumuladas en '+h,90,t=>{
 const x=series[val('p4')].rows[t]
 $('days').value=t
 html('read4',name(val('p4'))+' · '+h+'<br>Con al menos '+t+' días, <b>'+fmt(x.registradas)+' de '+fmt(x.total_cohorte)+' reservas ('+pct(x.pct_acumulado)+')</b>.')
 document.querySelectorAll('#cuts button').forEach(b=>b.setAttribute('aria-pressed',cuts[b.value]===t))
 const open=$('tab4').querySelector('details')?.open
 html('tab4',table(['Perfil','Altas','Cohorte','Acumulado'],series.map(o=>{const y=o.rows[t];return [name(o.i),fmt(y.registradas),fmt(y.total_cohorte),pct(y.pct_acumulado)]}),'Tabla del corte seleccionado'))
 $('tab4').querySelector('details').open=!!open
 })
 $('slider').oninput=()=>show(val('slider'))
 $('cuts').onclick=e=>{if(e.target.matches('button')){$('slider').value=cuts[e.target.value];show(val('slider'))}}
 show(val('slider'))
 }
 bind('h4 p4',render);restore(4,{h4:0,p4:3,slider:90},render);draw.push(render)
}
function prices(d){
 const keys=['adr','noches','por_estancia']
 const units=['ADR (€ por noche)','Duración (noches)','Ingreso por estancia (€)']
 html('precios','<h3>¿Cuánto pagaron según cuándo reservaron?</h3><p>Cada estancia aparece en un solo intervalo. Compara los días entre la reserva y la llegada.</p>'+controls(hotel('hp',true),opt('pp','Perfil',L,3),opt('mp','Media por estancia realizada',units),reset('P'))+'<div id="strips"></div><p class="note">Solo estancias realizadas. Las diferencias pueden reflejar la temporada o el tipo de habitación. Reservar antes no garantiza un precio mejor.</p><div id="samples"></div>')
 function render(){
  const p=val('pp'),m=val('mp'),key=keys[m],h=H[val('hp')+1]
  const a=ranges.map(t=>d.tramos.find(x=>x.hotel===h&&x.perfil===P[p]&&x.tramo===t))
  const max=d3.max(a,x=>x[key])
  html('strips',a.map(x=>'<div class="priceRow"><span>'+x.tramo+' días</span><div class="track"><div style="background:'+colors[p]+';width:'+100*x[key]/max+'%"></div></div><b>'+(m===1?fmt(x[key],2):eur(x[key]))+'</b></div>').join('')+'<div class="peak" aria-live="polite">Máximo · '+units[m]+' · '+a.filter(x=>x[key]===max).map(x=>x.tramo+' días ('+fmt(x.estancias)+' estancias)').join(', ')+'</div>')
  html('samples',table(['Días','Estancias','ADR','Noches','€/estancia'],a.map(x=>[x.tramo,fmt(x.estancias),eur(x.adr),fmt(x.noches,2),eur(x.por_estancia)])))
 }
 bind('hp pp mp',render);restore('P',{hp:0,pp:3,mp:0},render)
}
function states(d){
 html('apiladas','<figcaption>Destino de las reservas por antelación</figcaption>'+controls(hotel('h5'),opt('p5','Perfil',['Todos',...L]),opt('mode','Mostrar',['Porcentajes','Cantidades']),reset(5))+stateLegend+'<div id="extremes"></div><div id="stack"></div><div id="tab5"></div>')
 html('destino','<h3>De las altas al desenlace final</h3><p>Un solo corte acumulado. Se incluyen las reservas registradas como mínimo con esa antelación, aunque se hayan cancelado. Su desenlace se conoce retrospectivamente.</p>'+opt('cut5','Al menos estos días antes de la llegada',cuts,3)+'<div id="summary5" aria-live="polite"></div>'+stateLegend+'<div id="stack5"></div><div id="ends"></div>')
 function render(){
 const h=val('h5'),p=val('p5'),filter=x=>(!h||x.hotel===H[h])&&(!p||x.perfil===P[p-1])
 const a=ranges.map(t=>({...combine(d.tramos.filter(x=>filter(x)&&x.tramo===t)),label:t+' días'}))
 html('stack','');stack($('stack'),a,!!val('mode'));html('tab5',statesTable(a))
 const rate=x=>100*x.canceladas/x.n
 const delta=rate(a[6])-rate(a[0])
 html('extremes','<b>Cancelación explícita</b><div class="ends"><span>0–7 días<strong>'+pct(rate(a[0]))+'</strong></span><span>Más de 180 días<strong>'+pct(rate(a[6]))+'</strong></span></div><div class="peak">'+(delta>0?'+':'')+fmt(delta,2)+' puntos porcentuales</div>')
 const text=x=>fmt(x.canceladas)+' cancelaciones de '+fmt(x.n)+' reservas ('+pct(rate(x))+')'
 html('lectura5','<strong>'+H[h]+' · '+(p?L[p-1]:'Todos los perfiles')+'</strong><br>De 0 a 7 días, '+text(a[0])+'. A más de 180 días, '+text(a[6])+'.')
 const t=cuts[val('cut5')],x=combine(d.hitos.filter(x=>x.muestra==='principal'&&x.dias===t&&filter(x)),'registradas')
 html('summary5','<p>'+H[h]+' · '+(p?L[p-1]:'Todos los perfiles')+' · '+fmt(x.n)+' altas</p>')
 html('stack5',x.n?'':'<p>Sin reservas en este corte. No se pueden calcular porcentajes.</p>');if(x.n)stack($('stack5'),[{...x,label:'≥ '+t+' días'}])
 html('ends',table(['Estado','Reservas','Porcentaje'],stateKeys.map((k,i)=>[stateNames[i],fmt(x[k]),x.n?pct(100*x[k]/x.n):'—']),'Estado final de las altas',true))
 }
 bind('h5 p5 mode cut5',render);restore(5,{h5:0,p5:0,mode:0,cut5:3},render);draw.push(render)
}
function value(d){
 html('pendientes','<figcaption>De cada 100 reservas, ¿cuántas acabaron en estancia?</figcaption>'+controls(hotel('h6'),reset(6))+'<p class="note">Cada cuadrado representa una reserva. En color, las que terminaron en estancia. En gris, las canceladas o sin presentación.</p><div id="slope"></div><details id="math6"><summary>Ver el cálculo con las cifras reales</summary>'+opt('p6','Perfil',L,3)+'<div id="calc" class="tooltip" aria-live="polite"></div></details><div id="tab6"></div><h3>¿Cambia el primer puesto?</h3>'+labels()+'<div class="ends"><b>Por estancia</b><b>Por reserva</b></div><div id="cross"></div><div class="peak" id="change" aria-live="polite"></div><p class="note">Misma escala en euros. A la derecha cuentan también las reservas canceladas y las ausencias.</p>')
 html('mezcla','<figcaption>¿Qué peso tiene el Resort?</figcaption><p class="meta">Porcentaje de las estancias de cada perfil · Ambos hoteles</p><div id="composition"></div><div id="mixTable"></div>')
 let step=0
 html('ranking','<h3>¿Quién aporta más en cada caso?</h3>'+hotel('hr')+buttons('steps',['1. Por estancia','2. Por reserva registrada','3. Ingreso total'])+'<div id="winner" aria-live="polite"></div><p id="scale6" class="note"></p><div id="race"></div><div id="leaders"></div>')
 $('steps').onclick=e=>{if(e.target.matches('button')){step=+e.target.value;ranking()}}
 html('sensibilidad','<details><summary>¿Se mantiene el resultado con otros criterios?</summary><p>Ambos hoteles juntos. Cada prueba cambia un solo criterio. Una fila por combinación ensaya el efecto de las coincidencias sin asumir que sean errores. La opción de ADR cero conserva las noches positivas. La última opción excluye discrepancias entre duración y fecha de salida.</p>'+opt('scenario','Escenario',['Principal','Una fila por combinación','Incluir ADR cero','Excluir desfases de duración'])+'<div id="sensitive"></div></details>')
 function render(){
 const h=val('h6'),a=view(d,h),i=val('p6'),x=a[i]
 arrivals($('slope'),a)
 crossing($('cross'),a,h)
 html('change',h?'En '+H[h]+', tres o más adultos mantienen el primer puesto.':'El círculo marca el cruce. Con menores se ingresan '+eur(a[3].por_estancia-a[2].por_estancia)+' más por estancia. Tres o más adultos aportan '+eur(a[2].por_registro-a[3].por_registro)+' más por reserva.')
 const family=a[3],group=a[2]
 html('lectura6',!h?
  '<p>En los dos hoteles juntos, una estancia con menores generó <b>'+eur(family.por_estancia)+'</b>, un poco más que los '+eur(group.por_estancia)+' de tres o más adultos.</p><p>Pero de cada 100 reservas con menores se realizaron unas '+Math.round(family.pct_estancia)+', frente a '+Math.round(group.pct_estancia)+' de tres o más adultos. Esa diferencia bastó para que, al contar todas las reservas, <b>tres o más adultos aportaran más por reserva</b> ('+eur(group.por_registro)+' frente a '+eur(family.por_registro)+').</p>':
  'En '+H[h]+', <b>tres o más adultos lideran ambas comparaciones</b>. Cada estancia generó '+eur(group.por_estancia)+' de media. Al contar todas las reservas recibidas, la media fue de '+eur(group.por_registro)+' por reserva, frente a '+eur(family.por_registro)+' con menores.')
 html('calc',name(i)+' · '+H[h]+'<p>De '+fmt(x.n)+' reservas recibidas, '+fmt(x.estancias)+' acabaron en estancia ('+pct(x.pct_estancia)+'). Esas estancias generaron '+eur(x.total)+' de alojamiento estimado.</p><b>Por estancia</b><br>'+eur(x.total)+' ÷ '+fmt(x.estancias)+' = '+eur(x.por_estancia)+'<br><b>Por reserva recibida</b><br>'+eur(x.total)+' ÷ '+fmt(x.n)+' = '+eur(x.por_registro))
 html('tab6',info(a))
 const mix=[3,2].map(j=>[j,100*view(d,2)[j].estancias/view(d,0)[j].estancias])
 html('composition','');composition($('composition'),mix)
 html('mixTable',table(['Perfil','Estancias Resort','Ambos','Peso'],mix.map(([j,v])=>[name(j),fmt(view(d,2)[j].estancias),fmt(view(d,0)[j].estancias),fmt(v,1)+' %'])))
 }
 function ranking(){
 const a=view(d,val('hr')),keys=['por_estancia','por_registro','total']
 race($('race'),a,val('hr'),step)
 document.querySelectorAll('#steps button').forEach(b=>b.setAttribute('aria-pressed',+b.value===step))
 html('leaders',table(['Perfil','Por estancia','Por reserva','Total estimado'],a.map((x,i)=>[name(i),...keys.map(k=>i===leader(a,k)?'<strong>★ '+eur(x[k])+'</strong>':eur(x[k]))]),'Medidas de valor · '+H[val('hr')],false))
 }
 function scenario(){
 const a=order(d.sensibilidad.filter(x=>x.escenario===['principal','sin_repeticiones','con_ceros','sin_desfase'][val('scenario')]))
 html('sensitive','<p>'+fmt(sum(a,'n'))+' registros · '+L[leader(a,'por_registro')]+' lideran por reserva. La diferencia respecto a adultos con menores es de '+eur(a[2].por_registro-a[3].por_registro)+'.</p>'+info(a,true))
 }
 bind('h6 p6',render);bind('hr',ranking)
 $('hr').onchange=()=>{$('h6').value=$('hr').value;render();ranking()}
 $('h6').onchange=()=>{$('hr').value=$('h6').value;render();ranking()};bind('scenario',scenario)
 restore(6,{h6:0,p6:3,hr:0,scenario:0},()=>{step=0;render();ranking();scenario()});draw.push(render)
}
const nav=document.querySelector('nav')
function menu(on){nav.classList.toggle('open',on);$('menu').setAttribute('aria-expanded',on)}
$('menu').onclick=()=>menu(!nav.classList.contains('open'))
nav.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);$('menu').focus()}})
const sections=[...document.querySelectorAll('main section')]
const links=[...nav.querySelectorAll('a:not(.home)')]
function progress(){
 const y=window.scrollY
 nav.querySelector('progress').value=y/Math.max(1,document.documentElement.scrollHeight-innerHeight)
 const current=sections.filter(s=>s.getBoundingClientRect().top<=innerHeight*.38).at(-1)
 links.forEach(l=>{if(l.hash==='#'+current?.id)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current')})
}
addEventListener('scroll',progress,{passive:true})
progress()
try{
 const d=await load()
 for(const init of [context,profiles,season,anticipation,prices,states,value])init(d)
 html('descargas',files.map(k=>'<li><a href="data/'+k+'.json" download>'+k+'.json</a></li>').join(''))
 $('status').hidden=true
 const heightWatcher=new ResizeObserver(entries=>{
   for(const e of entries)e.target.classList.toggle('tall',e.contentRect.height>innerHeight-115)
 })
 document.querySelectorAll('figure').forEach(x=>heightWatcher.observe(x))
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');observer.unobserve(e.target)}}),{threshold:.05})
 document.querySelectorAll('figure,.extra').forEach(x=>observer.observe(x))
 const step=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting){
    e.target.classList.add('reveal-value')
    step.unobserve(e.target)
   }
 },{threshold:.45})
 step.observe($('slope'))
 let w=innerWidth,timer
 addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;clearTimeout(timer);timer=setTimeout(()=>draw.forEach(fn=>fn()),130)}})
 if(location.hash){
  await document.fonts.ready
  await new Promise(resolve=>requestAnimationFrame(resolve))
  $(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
 }
 progress()
}catch(err){
 $('status').hidden=false
 $('status').textContent='No se han podido cargar o verificar las tablas. Abre la publicación desde un servidor HTTP y vuelve a cargar la página.'
 console.error(err)
}
