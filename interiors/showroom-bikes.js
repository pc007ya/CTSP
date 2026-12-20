// Display bicycles reused from our original Giant gallery, with shared instancing.
export function showroomBikes(T,studio){
 const {rod,box:unit,ball,ink:dark,metal:silver,inst,mat}=studio;
 const pi=Math.PI,black=mat('#141923'),cached=new Map(),hoops=new Map();
 function M(key,c,props){if(!cached.has(key))cached.set(key,mat(c,props));return cached.get(key)}
 const box=(p,d,m,a)=>unit(m,...p,...d,a),pipe=(p,q,r,m)=>rod(m,p,q,r);
 const ellipse=(p,d,m,a)=>ball(m,...p,...d,a);
 function ring(p,R,r,m,type,yaw){
  const key=R+'/'+r;
  if(!hoops.has(key))hoops.set(key,new T.TorusGeometry(R,r,6,type==='wheel'?46:22));
  inst(hoops.get(key),m,...p,1,1,1,yaw)
 }
  function bicycle(px,py,pz,paint,style,angle=0){
    const r=style==='MTB'?.345:.331;
    const rr=style==='MTB'?.026:.015;
    const tr=(x)=>x*(style==='MTB'?1.05:1);
    const vert=([x,y,z=0])=>[px+x*Math.cos(angle)+z*Math.sin(angle),py+y,pz-x*Math.sin(angle)+z*Math.cos(angle)];
    const P=(a,b,d,m)=>pipe(vert(a),vert(b),d,m);
    const B=(p,d,m)=>box(vert(p),d,m,angle);
    const f=M('frame '+paint,paint,{roughness:.42,metalness:.25}), trim=M('frame highlight','#dbe1df',{roughness:.48,metalness:.34});
    const hoop=M('carbon rim','#242629',{roughness:.51});
    const z0=0;
    const wRear=[tr(-.535),r+rr,z0],wFront=[tr(.535),r+rr,z0];
    const headHigh=[tr(.280),style==='MTB'?.936:.900,0];
    const headLow=[tr(.342),style==='MTB'?.757:.768,0];
    const seat=[tr(-.260),style==='MTB'?.811:.842,0], bb=[tr(-.098),.301,0];
    for(const wh of [wRear,wFront]){
      const [xx,yy]=wh;
      ring(vert(wh),r,rr,black,'wheel',angle);
      ring(vert([xx,yy,.011]),r-rr-.007,.012,hoop,'wheel',angle);
      ring(vert([xx,yy,-.011]),r-rr-.007,.012,hoop,'wheel',angle);
      P([xx,yy,-.055],[xx,yy,.062],.012,silver);
      for(let j=0;j<24;j++){
        const a=j*2*pi/24,sign=j%2?1:-1,t=a+sign*.19;
        P([xx+Math.cos(t)*.019,yy+Math.sin(t)*.019,sign*.037],[xx+Math.cos(a)*(r-rr-.009),yy+Math.sin(a)*(r-rr-.009),sign*.006],.0013,silver);
      }
      ring(vert([xx,yy,-.036]),.051,.0044,silver,'rotor',angle);
      ring(vert([xx,yy,-.036]),.031,.0028,dark,'rotor',angle);
      for(let j=0;j<6;j++){
        const a=j*pi/3;P([xx+.048*Math.cos(a),yy+.048*Math.sin(a),-.04],[xx+.016*Math.cos(a+.14),yy+.016*Math.sin(a+.14),-.04],.0038,silver);
      }
    }
    const mt=style==='MTB';
    P(seat,headHigh,mt?.025:.023,f);
    P(bb,headLow,mt?.036:.031,f);
    P(bb,seat,.022,f);
    P(headLow,headHigh,.036,f);
    const seatTop=[seat[0]-.028,seat[1]+(mt?.102:.14),0];
    P(seat,seatTop,.014,black);
    B([seatTop[0]+.024,seatTop[1]+.012,0],[.205,.027,.103],black);
    ellipse(vert([seatTop[0]-.037,seatTop[1]+.021,0]),[.15,.039,.143],black,angle);
    for(const side of [-1,1]){
      const tail=[wRear[0],wRear[1],side*.053],toe=[wFront[0],wFront[1],side*.046];
      P([bb[0],bb[1],side*.036],tail,.015,f);
      P([seat[0],seat[1]-(mt?.182:.10),side*.032],tail,.012,f);
      const crown=[headLow[0]+.008,headLow[1]-.066,side*.040];
      if(mt){
        const lower=[toe[0]-.077,toe[1]+.235,side*.047];
        P(crown,lower,.018,silver);P(lower,toe,.025,f);
        P([lower[0]-.020,lower[1]+.047,-side*.04],[lower[0]-.020,lower[1]+.047,side*.04],.016,f);
      }else{
        const blade=[toe[0]-.064,toe[1]+.178,side*.046];
        P(crown,blade,.018,f);P(blade,toe,.0135,f);
      }
      P([headHigh[0]-.013,headHigh[1]+.075,0],[headHigh[0]+.106,headHigh[1]+.063,0],.014,dark);
      const bar=[headHigh[0]+.116,headHigh[1]+.065,side*(mt?.31:.184)];
      P([headHigh[0]+.106,headHigh[1]+.065,0],bar,.010,dark);
      if(mt)P([bar[0]-.006,bar[1],side*.236],bar,.017,black);
      else{
        const run=[bar,[bar[0]+.071,bar[1]-.011,bar[2]],[bar[0]+.105,bar[1]-.058,bar[2]],[bar[0]+.089,bar[1]-.101,bar[2]],[bar[0]+.026,bar[1]-.125,bar[2]]];
        for(let j=0;j<run.length-1;j++)P(run[j],run[j+1],.015,black);
        B([bar[0]+.050,bar[1]+.005,bar[2]],[.052,.023,.028],black);
        P([bar[0]+.078,bar[1]-.018,bar[2]],[bar[0]+.086,bar[1]-.082,bar[2]],.006,silver);
      }
      const crank=[bb[0]+side*.131,bb[1]+side*.066,side*.075];
      P([bb[0],bb[1],side*.071],crank,.011,dark);
      B([crank[0],crank[1],crank[2]+side*.029],[.063,.014,.061],dark);
    }
    P([bb[0],bb[1],-.060],[bb[0],bb[1],.080],.021,dark);
    ring(vert([bb[0],bb[1],.053]),mt?.059:.074,.0049,trim,'drive',angle);
    ring(vert([bb[0],bb[1],.060]),mt?.052:.066,.0036,dark,'drive',angle);
    ring(vert([wRear[0],wRear[1],.051]),.033,.0047,silver,'drive',angle);
    P([wRear[0]-.001,wRear[1]+.031,.052],[bb[0],bb[1]+(mt?.056:.071),.055],.0034,dark);
    P([wRear[0]+.030,wRear[1]-.058,.052],[bb[0],bb[1]-(mt?.057:.072),.055],.0034,dark);
    B([wRear[0]+.025,wRear[1]-.050,.054],[.045,.074,.025],black);
    // Two discreet support pylons visually ground the tires to their display plinth.
    for(const wh of [wRear,wFront]){
      B([wh[0],.035,0],[.178,.071,.091],dark);
      P([wh[0]-.064,.018,-.047],[wh[0]-.032,.075,-.030],.007,silver);
      P([wh[0]-.064,.018,.047],[wh[0]-.032,.075,.030],.007,silver);
    }
  }
 return bicycle
}
