const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
function landscape(){
 canvas.width=1000;canvas.height=1000
 let seed=246,rand=()=> (seed=seed*16807%2147483647)/2147483647
 let sky=ctx.createLinearGradient(0,0,0,1000)
 ;['#1a1d20','#1b2227','#203036','#49665c','#c3ef97'].forEach((v,i)=>sky.addColorStop(i*.21,v))
 ctx.fillStyle=sky;ctx.fillRect(0,0,1000,1000)
 for(let i=0;i<240;i++){
 ctx.fillStyle='rgba(233,255,225,'+rand()*.65+')'
 let r=rand()**4*3+1;ctx.fillRect(rand()*1000,165+rand()*520,r,r)}
 function ridge(points,color,trees){
 let line=[]
 function edge(a,b,c,d){
 if(c-a<3){line.push([a,b]);return}
 let x=(a+c)/2,y=(b+d)/2+(rand()-.5)*(c-a)**.78
 edge(a,b,x,y);edge(x,y,c,d)}
 points.slice(1).forEach((y,i)=>edge(i*1000/(points.length-1),points[i],(i+1)*1000/(points.length-1),y))
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-2,1000)
 for(let [x,y] of line)ctx.lineTo(x,y)
 ctx.lineTo(1001,1000);ctx.fill()
 if(trees)for(let [x,y] of line){
 let h=(rand()**3+.09)*trees*(.25+Math.abs(x-500)/500)
 for(let j=0;j<4;j++){let t=y-h+j*.18*h,w=h*(.055+.022*j);ctx.beginPath();ctx.moveTo(x,t);ctx.lineTo(x-w,t+h*.5);ctx.lineTo(x+w,t+h*.5);ctx.fill()}}
 }
 ridge([650,580,687,663,753,805,747,681,615,664,518],'#668670')
 ridge([555,672,716,789,813,845,789,731,725,629,600],'#39594f')
 ridge([679,701,800,819,863,890,838,801,750,715,658],'#273f3b',26)
 ridge([745,797,829,872,889,917,894,860,843,785,760],'#192e2d',58)
 ridge([818,840,891,916,943,948,924,908,892,840,810],'#131f20',103)
 let fade=ctx.createLinearGradient(0,805,0,995);fade.addColorStop(0,'#1a1d2000');fade.addColorStop(1,'#1a1d20')
 ctx.fillStyle=fade;ctx.fillRect(0,805,1000,195)
}
landscape()
