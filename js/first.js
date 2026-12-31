/* 별성경 — js/first.js : 첫 화면('오늘 받을 열매') + 오늘이 첫 인사 + 내 정보(2026-12-31 제이쌤 확정 시안 '다꾸 2 고친 판' + '첫 인사 1~4')
   index.html에만 있어요. 흐름: 앱 열기 → (처음 한 번) 오늘이 첫 인사 3장 → 첫 화면 #hm → [성경 읽기]·통독·암송·일정관리(js/sched.js)
   ◁ = 읽기 화면·통독·암송·일정관리 → 첫 화면 → "앱을 종료할까요?"
   차례: ① 오늘이·바꾸기 쉬운 값  ② 내 정보 저장·부르는 이름  ③ 입력 칸(첫 인사와 내 정보가 같이 씀)  ④ 첫 인사·내 정보 화면  ⑤ 첫 화면  ⑥ 열고 닫기·◁
   저장 "profile" = {name, title(성도·집사·…·학생 | "custom" | "none"), titleCustom, church, dailyChapters(4|6|8|10|12|null = 목록에서), onboardingDone}
     폰 안에만 저장하고 어디로도 보내지 않아요. church는 나중에 '교회 맞춤' 기능에서 다시 쓸 수 있게 남겨 둠. 모양은 css/first.css */

/* ── ① ── */
const ONEUL_IMG="";   // 오늘이 그림이 생기면 여기에 주소("img/oneul.webp?v=1", 바탕이 투명한 그림) + sw.js 목록에 한 줄. 비어 있으면 금빛 동그라미
const PF_TITLES=["성도","집사","권사","장로","전도사","목사","사모","청년","학생"],PF_PLAIN=["청년","학생"];   // PF_PLAIN = '님'을 안 붙이는 직분
const PF_NAME_MAX=12;
const fsBtn=(cls,fn,...kids)=>el("button",{type:"button",className:cls,onclick:fn},...kids);
const fsHtml=(cls,html)=>el("span",{className:cls,innerHTML:html});
const oneul=cls=>ONEUL_IMG?el("img",{className:"oneul "+cls,src:ONEUL_IMG,alt:"오늘이"}):el("i",{className:"oneul blank "+cls,ariaHidden:"true"});
const FS_GRAPE='<svg class="stk" viewBox="0 0 30 34" aria-hidden="true"><g stroke="#fff" stroke-width="2.2" paint-order="stroke"><path d="M15 6c2-4 6-5 9-4-1 4-5 5-9 4z" fill="#8aa05a"/><circle cx="9" cy="12" r="4.2" fill="#d9b45a"/><circle cx="17" cy="12" r="4.2" fill="#d9b45a"/><circle cx="13" cy="19" r="4.2" fill="#c9a24a"/><circle cx="21" cy="19" r="4.2" fill="#c9a24a"/><circle cx="17" cy="26" r="4.2" fill="#b88f3c"/></g></svg>';
const FS_STAR='<svg class="stk" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3l3.6 7.6 8.2.9-6.1 5.6 1.7 8.1L16 21.2l-7.4 4 1.7-8.1-6.1-5.6 8.2-.9z" fill="#f6c453" stroke="#fff" stroke-width="2.5" stroke-linejoin="round" paint-order="stroke"/></svg>';
// [−][+]: 한 번 누르면 한 칸, 길게 누르면 빨리 넘어감(일정관리의 시간·날짜가 씀)
function tapHold(b,fn){
  let t=0,n=0,held=false;const stop=()=>{clearTimeout(t);t=0};
  b.addEventListener("pointerdown",()=>{stop();held=false;n=0;const go=()=>{if(!b.isConnected||b.disabled)return;held=true;fn();n++;t=setTimeout(go,n>8?60:140)};t=setTimeout(go,450)});
  for(const k of ["pointerup","pointercancel","pointerleave"])b.addEventListener(k,stop);
  b.addEventListener("click",()=>{if(held){held=false;return}fn()});
  b.addEventListener("contextmenu",e=>e.preventDefault());return b;
}

/* ── ② 내 정보 ── */
const pfClean=o=>{
  o=o&&typeof o==="object"&&!Array.isArray(o)?o:{};const s=(x,n)=>typeof x==="string"?x.trim().slice(0,n):"";
  return {...o,name:s(o.name,PF_NAME_MAX),title:PF_TITLES.includes(o.title)||o.title==="custom"?o.title:"none",titleCustom:s(o.titleCustom,PF_NAME_MAX),church:s(o.church,40),
    dailyChapters:TONG_PACE.some(x=>x[2]===o.dailyChapters)?o.dailyChapters:null,onboardingDone:o.onboardingDone===true};
};
const pfRead=()=>pfClean(load("profile",null)),pfSave=p=>stash("profile",pfClean(p));
// 부르는 이름: 정우 집사님 / 정우 청년 / 정우 님 / (이름 없음) 친구 님
function callName(p=pfRead()){
  const n=(p.name||"").trim()||"친구",t=p.title==="custom"?(p.titleCustom||"").trim():PF_TITLES.includes(p.title)?p.title:"";
  return !t?n+" 님":n+" "+t+(PF_PLAIN.includes(t)||/님$/.test(t)?"":"님");
}
// 기록 가져오기(js/backup.js): 파일에 적힌 것이 먼저, 파일에서 빈칸이면 지금 것
function pfMerge(mine,file){
  const a=pfClean(mine),b=pfClean(file),named=!!b.name||b.title!=="none";
  return {...a,...b,name:b.name||a.name,...(named?{}:{title:a.title,titleCustom:a.titleCustom}),church:b.church||a.church,dailyChapters:b.onboardingDone?b.dailyChapters:a.dailyChapters,onboardingDone:a.onboardingDone||b.onboardingDone};
}

/* ── ③ 입력 칸 ── d = 고치는 중인 내 정보, 바뀔 때마다 d에 바로 담김 */
const pfInput=(id,o)=>{const i=el("input",{id,type:"text",autocomplete:"off",enterKeyHint:"done",...o});i.addEventListener("keydown",e=>{if(e.key==="Enter")i.blur()});return i};
function pfNameBox(d){
  const call=el("b",{className:"pf-call"}),cust=pfInput("pf-custom",{value:d.titleCustom,placeholder:"예) 선교사, 교사",maxLength:PF_NAME_MAX,oninput:()=>{d.titleCustom=cust.value;paint()}});
  cust.setAttribute("aria-label","직분 직접 입력");
  const nm=pfInput("pf-name",{value:d.name,placeholder:"예) 정우",maxLength:PF_NAME_MAX,oninput:()=>{d.name=nm.value;paint()}});
  const chip=(k,t)=>{const b=fsBtn("fs-chip",()=>{d.title=k;paint();if(k==="custom")cust.focus()},t);b.dataset.k=k;return b};
  const chips=[...PF_TITLES.map(t=>chip(t,t)),chip("custom","직접 입력"),chip("none","이름만 불러 주세요")];
  const paint=()=>{for(const b of chips){const on=b.dataset.k===d.title;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))}cust.hidden=d.title!=="custom";call.textContent=callName(d)};
  const say=el("div",{className:"pf-say"},el("span",{textContent:"오늘이가 이렇게 불러요"}),call);say.setAttribute("aria-live","polite");
  paint();
  return [el("label",{htmlFor:"pf-name",textContent:"이름이나 닉네임"}),nm,
    el("div",{className:"pf-lab"},el("b",{textContent:"괜찮으시면 직분도요"}),el("span",{textContent:"안 골라도 괜찮아요"})),
    el("div",{className:"pf-3"},...chips.slice(0,9)),el("div",{className:"pf-2"},...chips.slice(9)),cust,say];
}
function pfChurchBox(d){
  const ch=pfInput("pf-church",{value:d.church,placeholder:"예) 동탄 ○○교회",maxLength:40,oninput:()=>d.church=ch.value});
  return [el("label",{htmlFor:"pf-church",textContent:"출석 교회"}),ch,el("div",{className:"fs-note"},
    fsHtml("ic",'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2v6M9 5h6"/><path d="M5 22V12l7-4 7 4v10"/><path d="M10 22v-5h4v5"/></svg>'),
    el("p",{textContent:"예배 일정을 챙겨 드릴 때 참고만 할게요. 교회 이름은 이 폰 안에만 저장되고, 어디로도 보내지 않아요."}))];
}
/* 하루 분량([내 정보]에서만, 첫 인사에서는 뺌 — 2026-12-31 제이쌤): 4·6·8·10·12장 = '태초부터 계시까지'(성경 순서 통독)의 하루 분량(js/programs.js TONG_PACE), 목록 = 통독 첫 화면.
   이미 다른 통독을 읽는 중이면 '지금 그대로'가 맨 위에 하나 더(모르고 통독이 하나 더 시작되지 않게) */
const PF_AMOUNT=[[4,"하루 4장","성경 한 번에 약 10달 · 말씀의 열매 하루 1알"],[6,"하루 6장","성경 한 번에 약 6달 반 · 하루 1~2알"],[8,"하루 8장","성경 한 번에 약 5달 · 하루 2알"],[10,"하루 10장","성경 한 번에 약 4달 · 하루 2~3알"],[12,"하루 12장","성경 한 번에 약 3달 · 하루 3알"],["list","통독 목록에서 고를게요","바울 전도여행, 1년 신·구·신 같은 통독"]];
function pfAmountNow(p){   // 지금 고른 것으로 보여 줄 값
  tongAll=tongLoad();const all=tongAll.active.find(e=>e.pid==="all"),m=all&&TONG_PACE.find(x=>x[0]===all.days);
  return m?m[2]:tongAll.active.length?"keep":p.dailyChapters||"list";
}
function pfAmountBox(d){
  const now=d.amount,list=[...(now==="keep"?[["keep","지금 읽는 통독 그대로",tongAll.active.map(e=>tongProg(e.pid).title).join(" · ")]]:[]),...PF_AMOUNT];
  const bs=list.map(([k,t,s])=>{const b=fsBtn("pf-amt",()=>{d.amount=k;paint()},el("i"),el("span",{},el("b",{textContent:t}),el("small",{textContent:s})));b.dataset.k=k;return b});
  const paint=()=>bs.forEach(b=>{const on=b.dataset.k===String(d.amount);b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))});
  paint();return bs;
}
// 고른 분량을 통독에 넣기. 통독 목록으로 가야 하면 true
function pfAmountApply(d){
  if(d.amount==="keep")return false;
  if(d.amount==="list"){d.dailyChapters=null;return true}
  tongAll=tongLoad();const r=tongSetPace(d.amount);
  if(r==="full"){toast("지금 통독 두 개를 읽고 있어요. 하나를 마치면 새 분량으로 시작할 수 있어요",4500);return false}
  d.dailyChapters=d.amount;if(r==="changed")toast(`하루 분량을 ${d.amount}장으로 바꿨어요. 읽던 자리는 그대로예요`,3500);
  return false;
}

/* ── ④ 첫 인사 3장 · 내 정보 ── 같은 덮는 화면 #oi */
const oi=el("div",{id:"oi",className:"ol"});oi.setAttribute("role","dialog");document.body.append(oi);
let oiStep=0,oiD=null;   // oiStep 1~3 = 첫 인사, 0 = 내 정보
const oiOn=()=>oi.classList.contains("on");
const oiDots=n=>{const d=el("div",{className:"oi-dots"},...[1,2,3].map(i=>el("i",{className:i===n?"on":""})));d.setAttribute("role","img");d.setAttribute("aria-label",`3단계 중 ${n}단계`);return d};
const oiSay=(...t)=>el("div",{className:"oi-say"},oneul("s"),el("p",{},...t));
const oiPaper=(...kids)=>el("div",{className:"ol-paper"},...kids);
function oiShow(n){
  oiStep=n;const go=(t,fn)=>fsBtn("go",fn,t),who=()=>el("b",{textContent:callName(oiD)}),done=()=>{pfSave({...oiD,onboardingDone:true});oiEnd()};
  oi.setAttribute("aria-label",n?"오늘이 첫 인사":"내 정보");
  let top=[],foot=[];
  if(n===1){
    top=[el("div",{className:"oi-logo",textContent:"별성경"}),oneul("walk"),oiPaper(el("div",{className:"ol-tape"}),el("div",{className:"oi-name",textContent:"오늘이"}),
      el("p",{className:"big"},"안녕하세요! 저는 별성경 속 친구 ",el("mark",{textContent:"오늘이"}),"예요."),
      el("p",{textContent:"앞으로 매일 같이 말씀 읽는 친구가 되고 싶어요. 몇 가지만 여쭤봐도 될까요?"}))];
    foot=[go("반가워요, 오늘이!",()=>oiShow(2)),fsBtn("oi-later",done,"나중에 할게요")];
  }else if(n===2){   // ('미래 미리 보기 애니메이션'을 넣게 되면 이 화면 다음, 3번 앞자리)
    top=[oiSay("제가 뭐라고 불러 드리면 좋을까요?"),oiPaper(...pfNameBox(oiD))];
    foot=[go("이렇게 불러 줘요",()=>oiShow(3)),el("p",{textContent:"직분은 설정에서 언제든 바꿀 수 있어요"})];
  }else if(n===3){
    top=[oiSay(who(),", 다니시는 교회도 여쭤봐도 될까요?"),oiPaper(...pfChurchBox(oiD))];
    foot=[go("알려 드릴게요",done),fsBtn("oi-line",()=>{oiD.church="";done()},"다음에 알려 드릴게요")];
  }else{
    const was=oiD.amount;
    top=[el("div",{className:"oi-head"},el("h1",{textContent:"내 정보"}),xBox(oiClose,"내 정보 닫기")),oiPaper(...pfNameBox(oiD)),oiPaper(...pfChurchBox(oiD)),oiPaper(el("b",{className:"oi-lab",textContent:"하루 분량"}),...pfAmountBox(oiD))];
    foot=[go("저장하기",()=>{const list=oiD.amount!==was&&pfAmountApply(oiD);pfSave({...oiD,onboardingDone:true});oiClose();pfPaintRow();if(list)tongVisit();else if($("#toast").hidden)toast("내 정보를 저장했어요")})];
  }
  if(n)foot.push(oiDots(n));
  oi.replaceChildren(el("div",{className:"ol-body oi-"+n},...top,el("div",{className:"oi-foot"},...foot)));
  oi.classList.add("on");oi.scrollTop=0;setThemeColor(FS_NIGHT);
}
function oiEnd(){oi.classList.remove("on");oi.replaceChildren();hmShow()}   // 첫 인사 끝 → 첫 화면
function oiClose(){oi.classList.remove("on");oi.replaceChildren();if(hmOn())setThemeColor(FS_NIGHT);else applyLook()}
function pfOpen(){const p=pfRead();oiD={...p,amount:pfAmountNow(p)};oiShow(0)}
// 설정창의 [내 정보] 줄(js/top.js)
const pfRowBtn=fsBtn("pf-open",()=>{setPanel.close();pfOpen()});
function pfPaintRow(){pfRowBtn.textContent=callName()+" ›"}
const pfRow=()=>{pfPaintRow();return el("div",{className:"sp-lang sp-pf"},el("b",{textContent:"내 정보"}),pfRowBtn)};

/* ── ⑤ 첫 화면 ── */
const FS_NIGHT="#111a2e";
const hm=el("div",{id:"hm",className:"ol"}),hmIn=el("div",{className:"hm-in"});hm.setAttribute("role","region");hm.setAttribute("aria-label","첫 화면");
const HM_NAV=[
  ["성경 검색","검색",()=>openSearch(),'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'],
  ["성경통독","통독",()=>tongVisit(),'<path d="M12 2.5v3"/><path d="M12 4c1.5-1.8 4-2 5.5-1.2-.8 1.6-3 2.4-5.5 1.2z"/><circle cx="8.5" cy="8.5" r="2.6"/><circle cx="15.5" cy="8.5" r="2.6"/><circle cx="12" cy="12.8" r="2.6"/><circle cx="7.5" cy="14" r="2.3"/><circle cx="16.5" cy="14" r="2.3"/><circle cx="12" cy="18.6" r="2.4"/>'],
  ["성경 읽기","성경 읽기",()=>hmRead(),'<path d="M2 6c3-1.5 6-1.5 10 1 4-2.5 7-2.5 10-1v13c-3-1.5-6-1.5-10 1-4-2.5-7-2.5-10-1z"/><path d="M12 7v13"/><path d="M6 10.5h3M15 10.5h3"/>'],
  ["구절암송","암송",()=>rcOpen(false,hmShow),'<path d="M12 3l2.4 5 5.4.6-4 3.7 1.1 5.4L12 15l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/><path d="M5 21h14"/>'],
  ["일정관리","일정관리",()=>scOpen(),'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M8 3v4M16 3v4M4 10h16"/><path d="M8 14h3M8 17h6"/>']];
const hmNav=el("nav",{className:"hm-nav"},...HM_NAV.map(([name,t,fn,svg],i)=>{const b=fsBtn(i===2?"mid":"",fn,fsHtml("ic",`<svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg>`),el("span",{textContent:t}));b.setAttribute("aria-label",name);b.dataset.go=["find","tong","read","recite","sched"][i];return b}));
scrollHint(hmIn,{top:false});scrollHint(oi,{top:false});   // 더있어요 신호: 아래로 더 있으면 맨 아래가 흐려짐
hmNav.setAttribute("aria-label","아래 메뉴");
hm.append(el("div",{className:"ol-paper hm-paper"},el("div",{className:"ol-tape stripe"}),hmIn,hmNav));document.body.append(hm);
const hmOn=()=>hm.classList.contains("on");
const hmDate=s=>{const [y,m,d]=s.split("-").map(Number);return {y,m,d,w:(new Date(y,m-1,d).getDay()+6)%7}};   // w: 월 0 … 주일 6
const HM_W=["월","화","수","목","금","토","주일"],hmWk=w=>w===6?" sun":w===5?" sat":"";   // 주일 = 붉은색, 토요일 = 청록색(css .sun/.sat)
// 통독 화면(tong.html)으로. pid가 있으면 그 통독을 바로 펼침(tong/js/home.js tongStart)
function tongVisit(pid){try{if(pid)sessionStorage.setItem("tongGo",pid);else sessionStorage.removeItem("tongGo")}catch{}location.href="tong.html"+location.search}
const hmRow=(ic,small,text,fn,cls="")=>fsBtn("hm-row "+cls,fn,fsHtml("ic",ic),el("span",{className:"tx"},...(small?[el("small",{textContent:small})]:[]),el("span",{textContent:text})),el("i",{textContent:"›"}));
const hmNew=(D,t)=>{   // 오늘 외울 새 구절 수: 오늘 새로 받을 몫(rcGive)까지 넣어 셈. 저장은 안 함(복사본 D)
  rcGive(D,t);return D.items.filter(i=>!i.lv).length};
function hmFruitText(e){
  const k=tongDoneToday(e),n=tongPortion(e).length,f=tongFruit(e);
  return k?`${n}${tongProg(e.pid).parts?"곳":"장"} 중 ${k} 읽었어요`:`다 읽으면\n${f?`말씀의 열매 ${f}알`:"말씀의 열매가 차올라요"}`;
}
/* 오늘의 말씀(QT): 암송 프로그램 구절(data/recite.json)을 날마다 하나씩 차례로(2026-12-31 제이쌤) */
function hmQt(t){
  const V=(rcProgs||[]).flatMap(p=>p.verses);return V.length?V[((rcDays("2026-01-01",t)%V.length)+V.length)%V.length]:null;
}
// 그날(k일 뒤)의 넣은 일정 줄: 예배·봉사는 k 3까지, 생일·약속 등은 previewDays까지(그날 = 0). 디데이는 위에 알약이 있어 뺌. 누르면 일정관리의 그날로
const hmSched=(s,k,D)=>scDay(s,D,"set").filter(i=>i.k!=="dday"&&k<=(i.pre??3)).map(i=>scItem({...i,go:()=>scOpen(false,s)}));
// 오늘의 말씀은 카드 화면으로(2026-12-31 제이쌤). 닫으면(js/cards.js closeCards) 첫 화면으로 돌아오고, 성경 읽기에서 보던 자리는 그대로
let hmCardKeep=null;
async function hmCard(v){
  const keep={b:st.b,c:st.c,spot:readSpot()};
  await go(v.b,v.c,v.v1);sel=new Set([v.v1]);openCards();sel.clear();
  if(cardV===null)return;hmCardKeep=keep;
}
async function hmCardBack(){
  const k=hmCardKeep;hmCardKeep=null;hmShow();st.b=k.b;st.c=k.c;await render();readRestore(k.spot);
}
let hmRun=0;
async function hmPaint(){
  const run=++hmRun,t=rcDate(),{y,m,d}=hmDate(t),plans=(tongAll=tongLoad()).active,D=rcRead(),due=rcDue(D).length,out=[];
  // 앗, 아직 못 한 것: 어제 쉰 통독 · 날이 지난 암송 복습(없으면 칸도 없음)
  const y1=rcPlus(t,-1),md=s=>{const x=hmDate(s);return `${x.m}/${x.d}`},late=[],sch=scRead();
  // 맨 윗줄: "양정우 선교사님의 / ★ 오늘        2026년(줄 바꿈)12월 31일 (목)"(날짜는 오른쪽 끝, 2026-12-31 제이쌤)
  out.push(el("div",{className:"hm-top"},el("p",{textContent:callName()+"의"}),el("h1",{},fsHtml("ic",FS_STAR),el("span",{textContent:"오늘"}),el("small",{},`${y}년`,el("br"),`${m}월 ${d}일 (${HM_W[hmDate(t).w]})`))));
  for(const e of plans)if(e.start<=y1&&!e.done.includes(y1)&&!e.done.includes(t))late.push([md(y1)+" 통독",`${tongProg(e.pid).title}, 오늘 이어서`,"읽기 ›",()=>tongVisit(e.pid)]);
  const over=rcOver(D,t).filter(i=>i.due<t);
  if(over.length)late.push([md(over[0].due)+" 암송",`복습 ${rcRef(over[0])}${over.length>1?` 외 ${over.length-1}`:""}`,"복습 ›",()=>rcOpen(true,hmShow)]);
  if(late.length)out.push(el("section",{className:"hm-late",ariaLabel:"아직 못 한 것"},el("div",{className:"ol-tape blue"}),el("div",{className:"torn"},el("h2",{textContent:`앗, 아직 못 한 것 ${late.length}`}),
    ...late.map(([a,b,c,fn])=>fsBtn("",fn,el("span",{},el("b",{textContent:a}),` · ${b}`),el("i",{textContent:c}))))));
  // 오늘 일정: 예배·봉사·모임·약속·생일(2026-12-31 제이쌤 — 넣은 일정이 첫 화면에도 바로 보이게). 통독·암송은 아래 카드로
  const today=hmSched(t,0,sch);if(today.length)out.push(el("section",{className:"hm-sched",ariaLabel:"오늘 일정"},el("h2",{textContent:"오늘 일정"}),...today));
  const dd=ddRow({home:true});if(dd)out.push(dd);   // 디데이 한 줄(js/sched.js)
  // 오늘 받을 열매
  const [e,...more]=plans,card=!e?fsBtn("hm-card invite",()=>tongVisit(),el("small",{textContent:"오늘 통독"}),el("strong",{textContent:"통독을 시작해 볼까요?"}),el("em",{textContent:"통독 고르기 ›"}))
    :fsBtn("hm-card"+(e.done.includes(t)?" done":" glow"),()=>tongVisit(e.pid),el("small",{textContent:e.done.includes(t)?"오늘 통독 ✓":"오늘 통독"}),el("strong",{textContent:tongRange(tongPortion(e))}),el("em",{textContent:e.done.includes(t)?"오늘 분량을 마쳤어요.\n더 읽어도 좋아요 ›":hmFruitText(e)}));
  card.dataset.pid=e?.pid||"";
  const qText=el("q",{textContent:"…"}),qRef=el("em",{textContent:"묵상하기 ›"}),qt=fsBtn("hm-qt",()=>{},el("span",{className:"ol-tape"}),el("small",{textContent:"오늘의 말씀 · QT"}),qText,qRef);
  const rec=el("div",{className:"hm-rec"});
  out.push(el("section",{className:"hm-today",ariaLabel:"오늘 받을 열매"},el("div",{className:"hm-h"},fsHtml("ic",FS_GRAPE),el("h2",{},el("mark",{textContent:"오늘 받을 열매"}))),
    el("div",{className:"hm-2"},card,qt),
    ...more.map(x=>hmRow(FS_GRAPE,(x.done.includes(t)?"오늘 통독 ✓ · ":"오늘 통독 · ")+tongProg(x.pid).title,tongRange(tongPortion(x)),()=>tongVisit(x.pid))),rec));
  // 다가오는 일정: 예배·봉사·통독·암송은 사흘 앞까지, 넣은 일정은 '미리 보여 주기'에서 고른 날부터(길게는 이레 앞)
  const soon=[1,2,3,4,5,6,7].map(k=>{
    const s=rcPlus(t,k),x=hmDate(s),its=hmSched(s,k,sch);
    if(k<=3){   // 앞날 통독·암송은 누르면 그 첫 화면으로(뒤 분량을 건너뛰어 읽지 않게, 2026-12-31 제이쌤)
    for(const p of plans){const q=tongAhead(p,k);if(q)its.push(hmRow(FS_GRAPE,"","통독 · "+tongRange(q),()=>tongVisit(),"s"))}
    const r=D.items.filter(i=>i.lv>0&&i.due===s);if(r.length)its.push(hmRow(FS_STAR,"",`암송 복습 · ${rcRef(r[0])}${r.length>1?` 외 ${r.length-1}`:""}`,()=>rcOpen(false,hmShow),"s"));}
    return its.length?el("div",{className:"ol-day"+hmWk(x.w)},el("div",{className:"dt"},el("b",{textContent:`${x.m}/${x.d}`}),el("span",{textContent:HM_W[x.w]})),el("div",{className:"its"},...its)):null}).filter(Boolean);
  out.push(el("section",{className:"hm-soon",ariaLabel:"다가오는 일정"},el("h2",{textContent:"다가오는 일정"}),...(soon.length?soon:[el("p",{className:"ol-empty",textContent:"통독이나 암송을 시작하거나 일정을 넣으면 여기에 보여요."})])));
  const y0=hmIn.scrollTop;hmIn.replaceChildren(...out);hmIn.scrollTop=y0;
  // 암송 목록과 말씀 글은 받아 와서 채움
  const recPaint=()=>{
    const n=hmNew(rcRead(),rcToday()),bits=[due?`복습 ${due}구절`:"",n?`새 구절 ${n}`:""].filter(Boolean),did=D.days.includes(rcToday());
    rec.replaceChildren(hmRow(FS_STAR,due?`오늘 암송 · 별 ${due}개가 떠올랐어요`:did&&!bits.length?"오늘 암송 ✓":"오늘 암송",bits.join(" · ")||(did?"오늘 암송을 마쳤어요":D.items.length?"오늘은 복습할 말씀이 없어요":"외울 말씀을 골라 볼까요?"),()=>rcOpen(due>0,hmShow)))};
  recPaint();
  if(!rcProgs?.length)await rcLoadProgs();
  if(run!==hmRun)return;
  recPaint();const v=hmQt(t);
  if(!v){qText.textContent="인터넷에 연결되면 말씀이 보여요";return}
  try{await book("ko",v.b)}catch{}
  if(run!==hmRun)return;
  const tx=data.ko?.[v.b]?.[v.c]?.[v.v1];if(!tx){qText.textContent="말씀을 불러오지 못했어요";return}
  qText.textContent=tx;qRef.textContent=rcRef(v)+" 묵상하기 ›";qt.setAttribute("aria-label",`오늘의 말씀 ${rcKo(v)}. ${tx} 묵상하기`);qt.dataset.ref=[v.b,v.c,v.v1].join();
  qt.onclick=()=>hmCard(v);
}

/* ── ⑥ 열고 닫기 ── */
function hmShow(){hm.classList.add("on");hmIn.scrollTop=0;setThemeColor(FS_NIGHT);hmPaint()}
function hmOff(){   // 읽기 화면이 보이게(js/read.js go가 어디서든 부름)
  if(!hmOn()&&!oiOn()&&!scOn())return;
  for(const x of [hm,oi,sc])x.classList.remove("on");scShut();applyLook();topStart();
}
// [성경 읽기]: 보던 자리 그대로. 읽기 안내(#hint)는 앱을 켠 뒤 처음 한 번만
function hmRead(){
  hmOff();
  let seen=false;try{seen=!!sessionStorage.getItem("hintSeen");sessionStorage.setItem("hintSeen","1")}catch{}
  if(!seen){hideHint();showHint()}
}
// 앱을 열었을 때(js/main.js)
function hmStart(){
  try{sessionStorage.removeItem("hmGo")}catch{}
  const p=pfRead();if(p.onboardingDone)return hmShow();oiD={...p,amount:pfAmountNow(p)};oiShow(1)}
// 폰 ◁·Esc(js/nav.js closeTopLayer): 닫은 게 있으면 true. 첫 화면·첫 인사 첫 장이면 false → 종료 물음
function hmBack(){
  if(oiOn()){if(!oiStep){oiClose();return true}if(oiStep>1){oiShow(oiStep-1);return true}return false}
  if(scOn()){scBack();return true}
  return false;
}
const hmAny=()=>hmOn()||oiOn()||scOn();
addEventListener("keydown",e=>{if(hmAny()&&/^Arrow/.test(e.key)&&$("#search").hidden&&!rcOn())e.stopPropagation()},true);   // 밑에 깔린 읽기 화면이 화살표로 넘어가지 않게
function hmFresh(){   // 통독에 다녀왔거나 날짜가 바뀌었을 수 있음
  let from=false;try{from=!!sessionStorage.getItem("hmGo");sessionStorage.removeItem("hmGo")}catch{}
  if(from&&!hmOn()){scShut();sc.classList.remove("on");return hmShow()}   // 통독에서 ◁로 돌아옴 = 늘 첫 화면
  if(rcOn())return;if(hmOn())hmPaint();if(scOn())scPaint();
}
addEventListener("pageshow",e=>{if(e.persisted)hmFresh()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)hmFresh()});
topExtra.insertBefore(pfRow(),topExtra.children[1]);   // 설정창: 역본 줄 다음, 내 기록 줄 앞
