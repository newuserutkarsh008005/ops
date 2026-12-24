// Sample SVG contours once. The third coordinate identifies moving parts.
function illustration(chapter, count) {
  const lines = []
  function path(d, part=0, weight=1) {
    const curve=document.createElementNS('http://www.w3.org/2000/svg','path')
    curve.setAttribute('d',d)
    const length=curve.getTotalLength()
    lines.push({curve,length,part,weight:length*weight})
  }
  function circle(x,y,r,part=0,weight=1){
    path(`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0`,part,weight)
  }
  switch(chapter){
    case 0:
      path('M0 43 Q-10 -5 0 -32 Q10 -5 0 43 M0 -27 Q-4 -47 -20 -51 M0 -27 Q4 -47 20 -51')
      path('M3 0 C38 -90 123 -92 82 -24 Q72 -6 45 0 C102 13 48 88 26 55 Q10 37 3 0Z',1,2)
      for(let k=0;k<9;k++){
        path(`M4 0 Q${18+k*4} -25 ${24+k*7} ${-38-22*Math.sin(k*.4)}`,1)
        path(`M4 0 Q28 10 ${26+k*4} ${51-k*5}`,1)
      }
      circle(64,-36,10,1)
      circle(39,28,10,1)
      break
    case 1:
      path('M0 76 C-160 -36 -46 -104 0 -42 C46 -104 160 -36 0 76Z',0,3)
      path('M-83 0 H-35 L-21 -22 L-6 26 L11 -37 L25 0 H83',1,2)
      break
    case 2:
      path('M0 48 Q-35 22 -88 38 V-45 Q-43 -60 0 -29 Z M0 48 Q-40 32 -96 47 V-36 H-88',1,3)
      for(let y=-34;y<30;y+=10)path(`M-76 ${y} q34 -6 65 12`,1)
      path('M0 43 Q-75 -27 0 -74 Q20 -21 0 43',2,2)
      break
    case 3:
      path('M-13 76 Q0 46 0 -62 M13 76 Q4 48 0 12 M-58 76 H58',0,2)
      for(let j=0;j<7;j++){
        const x=24+j*9,y=-79+j*18
        path(`M0 ${j*10+12} Q${x} ${y+43} ${x} ${y} Q4 ${y} 0 ${j*10+12}`,1)
      }
      break
    case 4:
      for(let j=1;j<=3;j++)circle(0,0,6*j)
      break
    case 5:
      circle(0,0,76);circle(0,0,81)
      for(let j=0;j<60;j++){
        const a=j*Math.PI/30,x=Math.cos(a),y=Math.sin(a),r=j%5?68:60
        path(`M${x*r} ${y*r} L${x*74} ${y*74}`)
      }
      path('M0 -59 L15 0 L0 59 L-15 0Z M0 -59V59 M-15 0H15',1,3)
      break
    case 6:
      circle(0,0,74);circle(0,0,79)
      for(let j=0;j<12;j++)circle(63*Math.cos(j*Math.PI/6),63*Math.sin(j*Math.PI/6),2)
      path('M0 0V-52',1,5);path('M0 0V-36',2,6)
      break
    case 7:
      path('M-31 64 C-120 14 -58 -86 30 -68 C112 -50 94 19 50 11 C10 2 3 27 13 49 Q16 83 -31 64Z',0,2)
      for(const [x,y] of [[-54,6],[-37,-28],[0,-44],[39,-32]])circle(x,y,10)
      path('M-23 46 Q-10 44 -9 28 L55 -67 L68 -60 L3 34 Q-1 57 -23 46Z',1,2)
      break
    case 8:
      circle(0,0,77,1,2)
      for(let j=0;j<5;j++){
        const a=j*Math.PI*.4
        path(`M${28*Math.cos(a)} ${28*Math.sin(a)} L${77*Math.cos(a)} ${77*Math.sin(a)}`,1)
      }
      path('M28 0L9 27L-23 16V-16L9 -27Z',1,2)
      break
    case 9:
      path('M-95 56L-22 -50L25 16L53 -22L97 56Z M-53 -6L-31 -14L-18 -4L-7 -19L4 -13 M-86 68H86',0,2)
      circle(45,-52,14,1)
      break
    case 12:
      path('M0 -86 L23 -28 L87 -28 L36 10 L55 73 L0 35 L-55 73 L-36 10 L-87 -28 L-23 -28Z',0,2)
      circle(0,0,15)
      break
    case 13:
      circle(0,0,79)
      circle(0,0,72)
      path('M-30 -41H31 M-30 -23H31 M-22 -41 C24 -41 23 0 -22 0 L23 46',0,4)
      break
    case 10:
      path('M-95 -20L0 -60L95 -20L0 19Z M-54 -1V36Q0 66 54 36V-1 M0 -20L79 -11V36L72 53H86L79 36',0,2)
      break
    case 11:
      path('M-91 63H91 M-81 56H81 M-90 -32L0 -80L90 -32Z M-79 -24H79 M-15 55V24A15 15 0 0 1 15 24V55',0,2)
      for(const x of [-65,-39,39,65])path(`M${x} -20v70h9v-70Z`)
      circle(0,-49,9)
  }
  const total=lines.reduce((sum,line)=>sum+line.weight,0)
  return Array.from({length:count},(_,i)=>{
    let distance=Math.random()*total
    const line=lines.find(l=>(distance-=l.weight)<=0)
    const t=Math.random()
    const point=line.curve.getPointAtLength(t*line.length)
    const mirror=[0,2,3].includes(chapter)&&i%2?-1:1
    return [mirror*point.x/100,point.y/100,line.part,t]
  })
}
function animatePoint(chapter,[x,y,part,t],time,i){
  if(chapter===4){
    const tilt=i%3*Math.PI/3
    const a=t*Math.PI*2+time*2
    const u=.9*Math.cos(a),v=.24*Math.sin(a)
    return i%9===0?[x*.49,y*.49]:[u*Math.cos(tilt)-v*Math.sin(tilt),u*Math.sin(tilt)+v*Math.cos(tilt)]
  }
  if(!part)return [x,y]
  let angle=0
  switch(chapter){
    case 0:return [x*(.77+.23*Math.cos(time*3)),y+.06*Math.abs(x)*Math.sin(time*3)]
    case 1:return [x,y*(1+.35*Math.sin(time*5))]
    case 2:if(part===2)x*=Math.cos(time*1.7);break
    case 3:x-=y*.12*Math.sin(time*1.6+y);break
    case 5:angle=.66*Math.sin(time*1.6);break
    case 6:angle=part===1?time:time/12+4.2;break
    case 7:angle=.17*Math.sin(time*2);break
    case 8:angle=time*.69;break
    case 9:y+=.13*Math.sin(time);break
  }
  return [x*Math.cos(angle)-y*Math.sin(angle),x*Math.sin(angle)+y*Math.cos(angle)]
}
