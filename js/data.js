export const files=['total_2016','total_principal','flujo','perfiles','hotel_perfil','mensual','calendario','diario_economico','tramos','hitos','sensibilidad','altos']
export const profiles=['Un adulto','Dos adultos','Tres o mas adultos','Adultos con menores']
export const labels=['Un adulto','Dos adultos','Tres o más adultos','Adultos con menores']
export const colors=['#59697E','#2462A4','#AF4718','#00796B']
export const marks=['●','■','▲','◆']
export const hotels=['Ambos hoteles','City Hotel','Resort Hotel']
export const ranges=['0-7','8-30','31-60','61-90','91-120','121-180','>180']
export const cuts=[365,180,120,90,60,30,15,7,0]
export const months='Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ')
export const fmt=(v,k=0)=>Number.isFinite(v)?v.toLocaleString('es-ES',{useGrouping:'always',minimumFractionDigits:k,maximumFractionDigits:k}):'—'
export const eur=x=>fmt(x,2)+' €',pct=x=>fmt(x,2)+' %'
export const sum=(a,k)=>a.reduce((s,x)=>s+x[k],0)
export function combine(rows,key='n'){
 const n=sum(rows,key), out={n}
 for(const k of ['estancias','canceladas','no_show']) out[k]=sum(rows,k)
 return out
}
export function check(d){
 const ok=(x,msg)=>{if(!x)throw Error(msg)}
 for(const a of [d.total_principal,d.perfiles,d.hotel_perfil,d.mensual.filter(x=>x.mes.startsWith('2016-')),d.tramos]){
  for(const [k,v] of Object.entries({n:55626,estancias:35428,canceladas:19548,no_show:650,total:11641872.59}))ok(Math.abs(sum(a,k)-v)<.001,k)
  for(const x of a)ok(x.n===x.estancias+x.canceladas+x.no_show&&Math.abs(x.por_estancia*x.estancias-x.total)<.001&&Math.abs(x.por_registro*x.n-x.total)<.001,'cohorte')
 }
 for(const x of d.hotel_perfil){
  const a=d.diario_economico.filter(y=>y.hotel===x.hotel&&y.perfil===x.perfil)
  ok(a.length===710&&a[0].registradas===x.n&&a.every((y,i)=>i===y.dias&&y.registradas===y.estancias+y.canceladas+y.no_show&&(!i||y.registradas<=a[i-1].registradas)),'curvas')
 }
 const a=d.altos.filter(x=>x.hotel===hotels[2]&&x.perfil===profiles[3]&&x.variable==='valor')
 ok(a.find(x=>x.grupo==='superior').dia_50===108&&a.find(x=>x.grupo==='resto').dia_50===28,'cuartiles')
 return d
}
export async function load(){
 const rows=await Promise.all(files.map(async k=>{
 const res=await fetch('./data/'+k+'.json')
 if(!res.ok)throw Error(k)
 return [k,await res.json()]
 }))
 return check(Object.fromEntries(rows))
}
