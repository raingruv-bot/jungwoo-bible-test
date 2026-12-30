/* 통독모드 — tong/js/plan.js : 지금 읽는 통독의 오늘 분량 + 왼쪽 위 진행 구슬 + 황금 포도
   어떤 통독을 하는지는 첫 화면(tong/js/home.js)에서 고르고, 목록·계산·저장은 tong/js/programs.js에 있어요(2026-12-30, 예전 가짜 일정 TONG_PLAN 대신) */
let tongP=null;   // 지금 읽는 통독(tongAll.active 중 하나). 첫 화면에서 [오늘 읽기]를 누르면 정해짐
const TONG_NONE={pid:"nt",days:60,done:[],at:[39,0]};   // 아직 안 골랐을 때(꾸미기판도) 쓰는 저장 안 되는 견본
const tongNow=()=>tongP||TONG_NONE;
const tongToday=()=>tongPortion(tongNow());
const tongIdx=(b,c)=>tongToday().findIndex(x=>x[0]===b&&x[1]===c);
const tongPos=(b,c)=>tongList(tongNow().pid).findIndex(x=>x[0]===b&&x[1]===c);
// 앞·뒤 장 = 성경 순서가 아니라 이 통독의 차례(신구약 통독은 요한계시록 다음이 창세기)
nextPlace=d=>{const i=tongPos(st.b,st.c);return i<0?null:tongList(tongNow().pid)[i+d]||null};
// 장이 바뀔 때(tong/js/flow.js tfChapter): 오늘 분량 안에서 앞으로 나간 자리만 기억.
// 오늘 치를 마친 날 더 읽어 다음 분량까지 넘어가도 자리는 그 분량 마지막 장에 남음 → 다음 날 그 장을 마치면 포도알
function tongKeep(){
  if(!tongP)return;const k=tongIdx(st.b,st.c);
  if(k>=0&&(k>tongDoneToday(tongP)||tongIdx(...(tongP.at||[-1,0]))<0)){tongP.at=[st.b,st.c];tongSave()}
}

// 처음 안내 팝업(#hint)은 통독모드에선 당분간 안 띄움(2026-12-21 제이쌤 — 기능이 정해지면 다른 모습으로 다시)
showHint=()=>{};

/* 진행 구슬(js/orb.js, 2026-12-26 제이쌤 확정 시안): 띠 = 이 장을 읽은 만큼(스크롤 따라),
   금빛 물 = 오늘 분량 중 '마친 장'만큼(스크롤로는 안 움직이고, 장을 마칠 때 띠가 부어지며 한 칸씩 — 2026-12-26 제이쌤) */
const tongOrb=createOrb({label2:"오늘분량"});
// 이 장을 읽은 비율(0~1). 수동 = 장 끝 아멘 알약이 다 보일 때까지 내린 만큼 / 자동 = 금빛 줄이 지나간 절
function tongPart(){
  const rows=$$("#main .v"),n=rows.length;if(!n)return 0;
  if(typeof tfReady!=="undefined"){
    if(tfReady||tfState==="end"||tfState==="done")return 1;
    if(tfAt()){const r=rows[tfAt()-1].getBoundingClientRect();return (tfAt()-1+(tfState==="wait"?1:Math.max(0,Math.min(1,(tfLineY-r.top)/Math.max(1,r.height)))))/n}
  }
  const am=$("#main .tf-amen");if(!am)return 0;
  const need=am.getBoundingClientRect().bottom+scrollY-($("nav").getBoundingClientRect().top-8);
  return need>0?Math.min(1,scrollY/need):1;
}
// 금빛 물 높이 = 오늘 마친 장 ÷ 오늘 장 수. 오늘 분량을 지나 더 읽으면 그날 분량으로 다시 0부터(2026-12-27 황금 포도)
let tongLast=false;   // 다음 장이 없는 이 통독의 맨 끝 장을 다 읽음
function tongLevel(b=st.b,c=st.c){
  const {pid,days}=tongNow(),i=tongPos(b,c);if(i<0)return 0;
  let d=Math.floor(i*days/tongList(pid).length);while(tongFrom(pid,days,d+1)<=i)d++;while(tongFrom(pid,days,d)>i)d--;
  const s=tongFrom(pid,days,d);return (i-s+(tongLast?1:0))/(tongFrom(pid,days,d+1)-s);
}
function tongPaint(){
  if(typeof tfKey==="undefined"||tfKey!==st.b+":"+st.c)return;   // 장이 바뀌는 중(글이 아직 옛 장)
  const p=tongPart();if(!nextPlace(1)){if(p>=1)tongLast=true}else tongLast=false;
  tongOrb.ring(p);tongOrb.level(tongLevel());
}
let tongRaf=0;
const tongSoon=()=>{if(tongRaf)return;tongRaf=requestAnimationFrame(()=>{tongRaf=0;tongPaint()})};
addEventListener("scroll",tongSoon,{passive:true});addEventListener("resize",tongSoon);
new MutationObserver(tongSoon).observe($("#main"),{childList:true});
tongSoon();

/* ── 황금 포도(2026-12-27 제이쌤) ── 통독마다 따로. 포도알 수 = 마친 날짜 수(같은 날은 한 번만) */
// 이 장이 오늘 분량의 마지막 장이고, 오늘 포도알을 아직 안 받았나
const tongDayEnd=(b=st.b,c=st.c)=>!!tongP&&tongP.done.length<tongP.days&&tongIdx(b,c)===tongToday().length-1&&!tongP.done.includes(tongDate());
const grape=createGrape({orb:tongOrb,base:12,days:()=>tongNow().days,done:()=>tongNow().done.length});
/* 오늘 분량을 마침(tong/js/flow.js tfAmenSaid): 날짜부터 저장하고(축하 중에 앱을 꺼도 포도알은 남음) 축하 화면 → [아멘] 뒤 다음 날 첫 장으로.
   마지막 날이면 그 통독은 ended로 옮기고(카드에서 빠짐) [아멘] 뒤 첫 화면으로 */
async function tongFinish(){
  const e=tongP,nx=nextPlace(1),to=nx||[st.b,st.c];
  e.done.push(tongDate());
  const all=e.done.length>=e.days;
  if(all){tongAll.active=tongAll.active.filter(x=>x!==e);tongAll.ended.push(e)}
  tongSave();
  tongOrb.fill(...to,GRAPE.fill);
  await grape.finish(e.done.length);
  if(all){tongOrb.free();tongHome();return}
  tongOrb.fresh(...to,tongLevel(...to));
  try{await turn(1,true)}finally{tongOrb.free();tongSoon()}
}
