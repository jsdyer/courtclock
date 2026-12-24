import {el,make,fmt,select,start,failed,exportCSV} from './common.mjs';
import {metric,prev,format,share} from './model.mjs';
const val=k=>el(k).value,pairs=a=>a.map(x=>[x,x]),labels=['1 day','2–60 days','61–120 days','121–240 days','241–365 days','Over 365 days'];
start((d,old,link,params,edition)=>{
 const data=d.data;
 select('area',pairs(Object.keys(data)),params.get('area')||d.area);
 el('metric').value=['long','total'].includes(params.get('metric'))?params.get('metric'):'days';
 function setup(offence,year){
  select('offence',pairs(Object.keys(data[val('area')])),offence);
  select('year',pairs(Object.keys(data[val('area')][val('offence')]).sort().reverse()),year);draw()
 }
 function draw(){
  const area=val('area'),year=val('year'),offence=val('offence'),mode=val('metric'),series=data[area][offence],row=series[year],total=row[1],years=Object.keys(series).sort(),tail=metric(row,'long');
  const previous=series[prev(year)],other=old?.data?.[area]?.[offence]?.[year];
  el('place').textContent=area+' · '+year+' · '+offence;
  el('answer').textContent=total==null?'No published count for this selection':total===0?'No completed cases reported':tail==null?'Case durations unavailable':fmt(row.at(-1))+' of '+fmt(total)+' cases took more than a year';
  let coverage=[];
  if((area==='Canada'||area==='Quebec')&&year>='2021/2022'&&year<='2024/2025')coverage.push('Quebec data were unavailable for this fiscal year.');
  if(['Ontario','Manitoba','Saskatchewan','Canada'].includes(area))coverage.push(area==='Canada'?'Excludes superior courts in Ontario, Manitoba and Saskatchewan.':'Superior courts are excluded.');
  if(other&&String(other)!==String(row))coverage.push('This row changed since the preceding capture.');
  el('warning').textContent=coverage.join(' ');
  el('summary').replaceChildren(...['Median days','Cases','Over a year'].map((l,i)=>{const div=make('div');div.append(make('span',l,'eyebrow'),make('b',[fmt(row[0]),fmt(total),format(tail,'long')][i],'big'));return div}));
  el('bands').replaceChildren(...row.slice(2).map((n,i)=>{const b=make('div',null,'band'),track=make('div'),fill=make('i'),v=share(n,total);fill.style.width=(v??0)+'%';track.append(fill);b.append(make('span',labels[i]),track,make('strong',fmt(n)+' · '+format(v,'long')));return b}));
  el('caption').textContent='Each bar shows its share of the published case total. Missing durations remain blank. The last band has no upper limit.';
  el('change').textContent=year+' · '+format(metric(row,mode),mode)+(previous?' compared with '+format(metric(previous,mode),mode)+' in '+prev(year):'');
  el('notes').textContent='For '+area+', read notes '+d.geoNotes[area].split(';').join(', ')+' in the median table for this edition.';
  const peak=Math.max(1,...years.map(y=>metric(series[y],mode)??0));
  const chart=el('years');chart.replaceChildren(...years.map(y=>{const v=metric(series[y],mode),b=make('button'),bar=make('i');bar.style.height=(v??0)/peak*100+'%';b.append(bar,make('span',v==null?'—':y.slice(2,4)));b.setAttribute('aria-pressed',y===year);b.title=y+' · '+format(v,mode);b.setAttribute('aria-label',b.title);b.onclick=()=>{el('year').value=y;draw();chart.querySelector('[aria-pressed=true]').focus({preventScroll:true})};return b}));
  const target=chart.querySelector('[aria-pressed=true]');chart.scrollLeft+=target.getBoundingClientRect().left-chart.getBoundingClientRect().left-chart.clientWidth/2;
  el('begin').textContent=years[0];el('end').textContent=years.at(-1);
  el('rows').replaceChildren(...years.slice().reverse().map(y=>{const tr=make('tr');tr.append(...[y,series[y][0],series[y][1],series[y].at(-1)].map(v=>make('td',fmt(v))));return tr}));
  el('csv').onclick=()=>exportCSV('adult-court-'+area,[['Jurisdiction','Offence','Year','Median days',...d.bands,'Source tables'],...years.map(y=>[area,offence,y,...series[y],d.codes.join(' and ')])]);link({area,year,offence,metric:mode})
 }
 el('area').onchange=el('offence').onchange=()=>setup(val('offence'),val('year'));
 el('year').onchange=el('metric').onchange=draw;
 for(const [id,g]of [['east','Nova Scotia'],['west','British Columbia'],['all','Canada']])el(id).onclick=()=>{el('area').value=g;setup('Total offences',val('year'))};
 setup(params.get('offence')||d.offence,params.get('year'))
}).catch(failed)
