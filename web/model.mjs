export function share(n,t){return n==null||!t?null:100*n/t}
export function metric(r,mode){return !r?null:mode==='long'?share(r.at(-1),r[1]):mode==='total'?r[1]:r[0]}
export function prev(y){return y.split('/').map(i=>+i-1).join('/')}
export function format(v,mode){return v==null?'—':mode==='long'?v.toFixed(1)+'%':v.toLocaleString('en-CA')+(mode==='days'?' days':'')}
