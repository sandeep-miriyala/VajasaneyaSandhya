// Quick reproduction of RITU calculation from src/components/PanchangaCard.tsx
const toRad = d => d * Math.PI / 180;
const mod360 = x => ((x % 360) + 360) % 360;
function julianDay(dt){
  const Y=dt.getFullYear(), M=dt.getMonth()+1;
  const D=dt.getDate()+dt.getHours()/24+dt.getMinutes()/1440+dt.getSeconds()/86400;
  const A=Math.floor(Y/100), B=2-A+Math.floor(A/4);
  return Math.floor(365.25*(Y+4716))+Math.floor(30.6001*(M+1))+D+B-1524.5;
}
function sunLon(jd){
  const T=(jd-2451545)/36525;
  const L0=mod360(280.46646+36000.76983*T);
  const M=mod360(357.52911+35999.05029*T), Mr=toRad(M);
  return mod360(L0+(1.914602-0.004817*T)*Math.sin(Mr)+0.019993*Math.sin(2*Mr)+0.000289*Math.sin(3*Mr));
}
function ayanamsa(jd){
  return 23.85022+0.013643*((jd-2451545)/36525);
}
const RITU_TE   = ["వసంత","వసంత","గ్రీష్మ","గ్రీష్మ","వర్ష","వర్ష","శరద్","శరద్","హేమంత","హేమంత","శిశిర","శిశిర"];

function getTeluguMasaIdx(dt){
  const noon=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate(),12,0,0);
  const jd=julianDay(noon), ay=ayanamsa(jd);
  return Math.floor(mod360(sunLon(jd)-ay)/30)%12;
}

function show(dt){
  const mIdx=getTeluguMasaIdx(dt);
  const noon=new Date(dt.getFullYear(),dt.getMonth(),dt.getDate(),12,0,0);
  const solarMIdx=Math.floor(mod360(sunLon(julianDay(noon))-ayanamsa(julianDay(noon)))/30)%12;
  console.log('Date:', dt.toISOString().slice(0,10));
  console.log('mIdx:', mIdx, 'MASA (solar month index)');
  console.log('solarMIdx (noon):', solarMIdx);
  console.log('Ritu:', RITU_TE[mIdx]);
}

// Run for today and a few nearby dates
const today = new Date();
const dates=[today, new Date(today.getFullYear(),today.getMonth(),today.getDate()-1), new Date(2026,6,13), new Date(2026,6,24)];
for(const d of dates) show(d);
