import {labels,colors,marks,eur,fmt,hotels} from './data.js'
import {name} from './charts.js'

export function crossing(el,a,h){
 const w=el.clientWidth, pad=w<400?78:106, end=w-pad
 const y=d3.scaleLinear([0,d3.max(a,x=>x.por_estancia)],[238,29]).nice(4)
 const s=d3.select(el).html('').append('svg').attr('viewBox',[0,0,w,256]).attr('role','img')
   .attr('aria-label',a.map((x,i)=>labels[i]+' '+eur(x.por_estancia)+' por estancia, '+eur(x.por_registro)+' por reserva').join('. '))
 const line=(x1,y1,x2,y2,c,t=1)=>s.append('line').attr('x1',x1).attr('x2',x2).attr('y1',y1).attr('y2',y2).attr('stroke',c).attr('stroke-width',t)
 for(const v of y.ticks(4))line(pad,y(v),end,y(v),'#d0dce5')
 const attr=(x,i)=>x.attr('fill',colors[i]).attr('font-size',w<400?12:15).attr('font-weight',700)
 a.forEach((r,i)=>{
   const path=line(pad,y(r.por_estancia),end,y(r.por_registro),colors[i],i>1?3:2)
   if(i===2)path.attr('stroke-dasharray','6 3')
 })
 if(!h){
   const gap=a[3].por_estancia-a[2].por_estancia
   const t=gap/(gap+a[2].por_registro-a[3].por_registro)
   s.append('circle').attr('cx',pad+t*(end-pad)).attr('cy',y(a[3].por_estancia*(1-t)+a[3].por_registro*t))
     .attr('r',11).attr('fill','none').attr('stroke','#0a203d').attr('stroke-width',1.6)
 }
 for(const [side,key] of ['por_estancia','por_registro'].entries()){
   const x=side?end:pad,dir=side?1:-1
   let last=-10
   a.map((r,i)=>({i,v:r[key]})).sort((a,b)=>b.v-a.v).forEach(({i,v})=>{
     const cy=y(v),ty=Math.max(last+24,cy)
     last=ty
     line(x,cy,x+dir*9,ty,colors[i])
     attr(s.append('text'),i).attr('x',x).attr('y',cy+4).attr('text-anchor','middle').attr('stroke','white').attr('stroke-width',2).attr('paint-order','stroke').text(marks[i])
     attr(s.append('text'),i).attr('x',x+dir*11).attr('y',ty+4).attr('text-anchor',side?'start':'end').text(eur(v))
   })
 }
}

export function race(el,a,h,step){
 const k=['por_estancia','por_registro','total'][step]
 const unit=['por estancia','por reserva registrada','en total'][step]
 const order=a.map((r,i)=>i).sort((i,j)=>a[j][k]-a[i][k])
 const first=order[0],max=a[first][k]
 const scale=d3.scaleLinear().domain([0,max]).nice(5).domain()[1]
 const rows=d3.select(el).selectAll('.runner').data(order,i=>i).join(enter=>{
   const row=enter.append('div').attr('class','runner')
   row.append('div').attr('class','amount')
   row.append('div').attr('class','track').append('div')
   return row
 }).order()
 rows.style('transform',(_,j)=>'translateY('+100*j+'%)')
 rows.select('.amount').html((i,j)=>'<span>'+(j+1)+'. '+name(i)+'</span><b>'+eur(a[i][k])+'</b>')
 rows.select('.track div').style('background',i=>colors[i]).style('width',i=>100*a[i][k]/scale+'%')
 document.getElementById('scale6').textContent='Escala de 0 a '+fmt(scale)+' € '+unit
 const why=['Solo se cuentan las '+fmt(a[first].estancias)+' estancias realizadas de este perfil.',
 'El ingreso de sus '+fmt(a[first].estancias)+' estancias se reparte entre las '+fmt(a[first].n)+' reservas recibidas.',
 'Sus '+fmt(a[first].estancias)+' estancias explican el peso de este perfil en el total.']
 document.getElementById('winner').innerHTML=hotels[h]+' · <b>'+labels[first]+'</b> ocupa el primer puesto con <b>'+eur(max)+'</b> '+unit+'. '+why[step]
}
