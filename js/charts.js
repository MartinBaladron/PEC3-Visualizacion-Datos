import {labels,colors,marks,profiles,months,fmt,pct,eur} from './data.js'
const D=window.d3
export const name=i=>'<span class="key" style="color:'+colors[i]+'">'+marks[i]+' '+labels[i]+'</span>'
export function table(head,rows,caption='Ver tabla de datos',open=false){
 const tr=(r,t)=>'<tr>'+r.map((v,i)=>'<'+t+(t==='th'?' scope="col"':'')+'>'+v+'</'+t+'>').join('')+'</tr>'
 const tab='<div class="scroll" tabindex="0" role="region" aria-label="'+caption+'"><table><caption>'+caption+'</caption><thead>'+tr(head,'th')+'</thead><tbody>'+rows.map(r=>tr(r,'td')).join('')+'</tbody></table></div>'
 return open?tab:'<details><summary>'+caption+'</summary>'+tab+'</details>'
}
function svg(el,h,title){
 // Cada contenedor representa solo la selección actual.
 el.replaceChildren()
 const w=Math.max(230,el.clientWidth)
 const s=D.select(el).append('svg').attr('viewBox',[0,0,w,h]).attr('role','img').attr('aria-label',title)
 s.append('title').text(title)
 return {s,w}
}
function txt(s,x,y,t,anchor='start',color='#233c54',size=13){
 return s.append('text').attr('x',x).attr('y',y).attr('text-anchor',anchor).attr('fill',color).attr('font-size',size).text(t)
}
function bar(s,x,y,w,h,c){return s.append('rect').attr('x',x).attr('y',y).attr('width',w).attr('height',h).attr('fill',c)}
export function bars(el,rows,k,selected){
 const {s,w}=svg(el,224,k==='total'?'Total estimado por perfil en euros':'Media por estancia en euros')
 const scale=D.scaleLinear([0,D.max(rows,x=>x[k])],[0,w-2])
 rows.forEach((x,i)=>{
  const g=s.append('g').attr('data-row',i).attr('opacity',selected===-1||selected===i?1:.32)
  const y=55*i
  txt(g,0,y+15,marks[i]+' '+['Un adulto','Dos adultos','Tres o más','Con menores'][i],'start',colors[i],12)
  txt(g,w-1,y+15,eur(x[k]),'end','#081b3d',w<260?11:13).attr('font-weight',700)
  bar(g,0,y+24,w,11,'#edf2f6')
  bar(g,0,y+24,scale(x[k]),11,colors[i]).append('title').text(labels[i]+' · '+fmt(x.estancias)+' estancias')
 })
}
const glyphs=()=>[D.symbolCircle,D.symbolSquare,D.symbolTriangle,D.symbolDiamond]
function mark(s,i,x,y,size=54){
 return s.append('path').attr('d',D.symbol().type(glyphs()[i]).size(size)()).attr('transform','translate('+x+','+y+')').attr('fill',colors[i]).attr('stroke','white').attr('stroke-width',1.2)
}
export function lineChart(el,series,key,title,day,onRead){
 const monthly=day===null
 const {s,w}=svg(el,monthly?240:245,title)
 const end=monthly?213:207
 const x=D.scaleLinear(monthly?[1,12]:[365,0],[43,w-15])
 const high=monthly?D.max(series.flatMap(o=>o.rows.filter(d=>d.suficiente)),d=>d[key]):100
 const y=D.scaleLinear([0,high||1],[end,monthly?38:15]).nice(4)
 s.append('g').attr('transform','translate(40,0)').call(D.axisLeft(y).ticks(4).tickFormat(v=>fmt(v,v%1?1:0)+(monthly?'':'%')).tickSize(50-w)).call(g=>g.select('.domain').remove())
 const ticks=monthly?(w<440?[1,3,5,7,9,11]:D.range(1,13)):w<410?[365,270,180,90,0]:[365,300,240,180,120,90,60,30,0]
 for(const t of ticks)txt(s,x(t),end+19,monthly?months[t-1].slice(0,3):t,'middle','#435468',11)
 const axis=d=>monthly?Number(d.mes.slice(-2)):d.dias
 const guide=s.append('line').attr('stroke','#304c65').attr('stroke-dasharray','3 3').attr('y1',monthly?32:8).attr('y2',end)
 const focus=s.append('g')
 for(const {i,rows} of series){
  const data=rows.filter(d=>monthly||d.dias<=365)
  const valid=d=>!monthly||d.suficiente
  s.append('path').datum(data).attr('fill','none').attr('stroke',colors[i]).attr('stroke-width',2.6).attr('stroke-dasharray',['','9 3','4 3',''][i]).attr('d',D.line().defined(valid).x(d=>x(axis(d))).y(d=>y(d[key])))
  for(const d of data)if(valid(d)&&(monthly||d.dias%90===0))mark(s,i,x(axis(d)),y(d[key]),44)
 }
 if(monthly&&high){
  const best=series.find(o=>o.rows.some(d=>d.suficiente&&d[key]===high))
  const t=axis(best.rows.find(d=>d.suficiente&&d[key]===high))
  s.append('line').attr('x1',x(t)).attr('x2',x(t)).attr('y1',21).attr('y2',y(high)-7).attr('stroke',colors[best.i])
  const label='Máx. · '+months[t-1].slice(0,3)+' · '+(key==='noches'?fmt(high,2)+' noches':eur(high))
  txt(s,Math.max(92,Math.min(w-92,x(t))),15,marks[best.i]+' '+label,'middle',colors[best.i],12).attr('font-weight',700)
 }
 function show(t){
  guide.attr('x1',x(t)).attr('x2',x(t));focus.selectAll('*').remove()
  for(const {i,rows} of series){
   const d=rows[monthly?t-1:t]
   if(!monthly||d.suficiente)mark(focus,i,x(t),y(d[key]),102)
  }
  focus.raise()
  onRead(t)
 }
 if(monthly){
  const read=e=>show(Math.max(1,Math.min(12,Math.round(x.invert(D.pointer(e,s.node())[0])))))
  s.on('pointermove',e=>{if(e.pointerType==='mouse')read(e)}).on('click',read)
 }
 return show
}
export const stateNames=['Estancia','No-Show','Cancelación']
export const stateKeys=['estancias','no_show','canceladas']
export function stack(el,rows,absolute=false){
 const {s,w}=svg(el,rows.length*53+2,'Distribución de estados finales '+(absolute?'en reservas':'en porcentaje'))
 const id='rayas'+el.id
 const pat=s.append('defs').append('pattern').attr('id',id).attr('patternUnits','userSpaceOnUse').attr('width',5).attr('height',5)
 bar(pat,0,0,5,5,'#fff');pat.append('path').attr('d','M0 5L5 0').attr('stroke','#152e4e').attr('stroke-width',2)
 const max=D.max(rows,d=>d.n)
 rows.forEach((r,i)=>{
  let x=0,y=i*53
  txt(s,0,y+14,r.label,'start','#263d58',12)
  const edge=rows.length===7&&(i===0||i===6)
  txt(s,w,y+14,edge?pct(100*r.canceladas/r.n)+' canceladas':fmt(r.n)+' reservas','end',edge?'#005d72':'#435468',12)
  stateKeys.forEach((k,j)=>{
   const len=w*r[k]/(absolute?max:r.n)
   const t=absolute?fmt(r[k]):pct(100*r[k]/r.n)
   bar(s,x,y+21,len,24,['#123e62','url(#'+id+')','#8de2ef'][j]).append('title').text(stateNames[j]+' · '+fmt(r[k])+' · '+pct(100*r[k]/r.n))
   if(len>t.length*8+9&&j!==1)txt(s,x+len/2,y+38,t,'middle',j===0?'white':'#081b3d',12)
   x+=len
  })
 })
}
// Cada fila ilustra la proporción de llegadas entre cien reservas.
export function arrivals(el,rows){
 const {s,w}=svg(el,278,'Ingresos por estancia y por reserva. Cuadrados de color: estancias por cada cien reservas, redondeadas.')
 for(const [j,i] of [3,2].entries()){
  const x=rows[i],y=j*142,small=w<370
  txt(s,0,y+16,marks[i]+' '+labels[i],'start',colors[i],small?13:15).attr('font-weight',700)
  const step=Math.min(13,w/50)
  for(let n=0;n<100;n++){
   bar(s,(n%50)*step,y+28+Math.floor(n/50)*step,step-1.6,step-1.6,n<Math.round(x.pct_estancia)?colors[i]:'#dae4ec').attr('class','arrival')
  }
  const base=y+28+2*step
  txt(s,0,base+17,'De cada 100 reservas, unas '+Math.round(x.pct_estancia)+' acabaron en estancia.','start','#31465a',small?11:13)
  for(const [k,amount] of [x.por_estancia,x.por_registro].entries()){
   const pos=k?w*.52:0
   txt(s,pos,base+41,eur(amount),'start',colors[i],small?18:21).attr('font-weight',700)
   txt(s,pos,base+59,k?'por reserva recibida':'por estancia','start','#31465a',small?12:13)
  }
 }
}
export function composition(el,ratios){
 const {s,w}=svg(el,145,'Peso del Resort en las estancias de cada perfil')
 ratios.forEach(([i,v],j)=>{
 const y=j*70
 txt(s,0,y+17,marks[i]+' '+labels[i],'start',colors[i],13)
 txt(s,w,y+17,fmt(v,1)+' %','end',colors[i],14)
 bar(s,0,y+28,w,18,'#e5edf1')
 bar(s,0,y+28,w*v/100,18,colors[i])
 })
}
