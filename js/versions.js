/* 별성경 — js/versions.js : 성경 역본 표 + 받기 + [기준 | 대조] 줄 + 저작권·출처 (2026-12-30 제이쌤)
   일반읽기와 통독모드가 같이 쓰는 파일이에요(core.js보다 먼저 불려요).
   · 기준역본(st.ver) = 화면 본문·읽어주기·통독 기록이 따르는 역본 / 대조역본(st.ver2, ""=없음) = 절마다 아래 작은 글씨로
   · 개역한글(ko)만 앱에 기본. 나머지는 역본 칩을 처음 누를 때 책별 파일 66개를 받아 폰에 저장(VER_CACHE — 앱을 업데이트해도 안 지워짐)
   ■ 역본 더하기: tools/make_versions.py로 data/bible/<id>/를 만들고 VERS에 한 줄. 언어가 새로우면 LANG_INFO·BOOK_NAMES에도.
     허락이 확인된 역본만! 개역개정 = 대한성서공회 허락 뒤에. ESV = 넣지 않음(허락을 받아도 AI 음성 읽기 금지). 구역 = 예레미야·에스겔이 다 채워지면
   · 본문 글자는 원본 그대로(굵게·밑줄 같은 강조도 안 넣음). 장·절 나눔이 다른 역본은 '자리'만 개역한글에 맞춰 두고 원래 번호를 작게 보여 줘요(ref.json)
   · 口語訳: 일본에서는 저작권이 끝났지만 미국에서는 남아 있다는 의견이 있음 → 널리 공개하기 전에 확인할 것 */
const VERS=[   // mb = 받는 양(tools/make_versions.py가 알려 줌), src = 저작권·출처 화면의 한 줄
  {id:"ko",lang:"ko",chip:"개역한글",name:"개역한글",mb:0,src:"성경전서 개역한글판(1961), 대한성서공회"},
  {id:"en",lang:"en",chip:"Eng(BSB)",name:"Berean Standard Bible(BSB)",mb:1.3,src:"berean.bible · 퍼블릭 도메인"},
  {id:"kjv",lang:"en",chip:"Eng(KJV)",name:"King James Version(KJV)",mb:1.3,src:"ebible.org(eng-kjv) · 퍼블릭 도메인"},
  {id:"web",lang:"en",chip:"Eng(WEB)",name:"World English Bible(WEB)",mb:1.3,src:"ebible.org(engwebp) · 퍼블릭 도메인"},
  {id:"ja",lang:"ja",chip:"日本語(口語訳)",name:"口語訳聖書(1954·1955 초판)",mb:1.4,src:"日本聖書協会 · 글 자료 shingokmg/bible-ja-kougo-1955(CC BY 4.0, 절 자리만 앱에 맞춤)"},
  {id:"es",lang:"es",chip:"Español(RV1909)",name:"Reina-Valera 1909",mb:1.3,src:"ebible.org(spaRV1909) · 퍼블릭 도메인"},
  {id:"fr",lang:"fr",chip:"Français(LSG)",name:"Louis Segond 1910(LSG)",mb:1.4,src:"ebible.org(fraLSG) · 퍼블릭 도메인"}];
const VER=Object.fromEntries(VERS.map(v=>[v.id,v]));
// tts = 기기 목소리 언어, key = 고른 기기 목소리를 기억하는 이름, first = 미리 듣기 글
const LANG_INFO={
  ko:{name:"한글",tts:"ko-KR",key:"ttsVk",first:"태초에 하나님이 천지를 창조하시니라"},
  en:{name:"영어",tts:"en-US",key:"ttsVe",first:"In the beginning God created the heavens and the earth."},
  ja:{name:"일본어",tts:"ja-JP",key:"ttsVj",first:"はじめに神は天と地とを創造された。"},
  es:{name:"스페인어",tts:"es-ES",key:"ttsVs",first:"En el principio crió Dios los cielos y la tierra."},
  fr:{name:"프랑스어",tts:"fr-FR",key:"ttsVf",first:"Au commencement, Dieu créa les cieux et la terre."}};
const BOOK_NAMES={   // 한글·영어 이름은 core.js의 KO·EN
  ja:"創世記,出エジプト記,レビ記,民数記,申命記,ヨシュア記,士師記,ルツ記,サムエル記上,サムエル記下,列王紀上,列王紀下,歴代志上,歴代志下,エズラ記,ネヘミヤ記,エステル記,ヨブ記,詩篇,箴言,伝道の書,雅歌,イザヤ書,エレミヤ書,哀歌,エゼキエル書,ダニエル書,ホセア書,ヨエル書,アモス書,オバデヤ書,ヨナ書,ミカ書,ナホム書,ハバクク書,ゼパニヤ書,ハガイ書,ゼカリヤ書,マラキ書,マタイによる福音書,マルコによる福音書,ルカによる福音書,ヨハネによる福音書,使徒行伝,ローマ人への手紙,コリント人への第一の手紙,コリント人への第二の手紙,ガラテヤ人への手紙,エペソ人への手紙,ピリピ人への手紙,コロサイ人への手紙,テサロニケ人への第一の手紙,テサロニケ人への第二の手紙,テモテへの第一の手紙,テモテへの第二の手紙,テトスへの手紙,ピレモンへの手紙,ヘブル人への手紙,ヤコブの手紙,ペテロの第一の手紙,ペテロの第二の手紙,ヨハネの第一の手紙,ヨハネの第二の手紙,ヨハネの第三の手紙,ユダの手紙,ヨハネの黙示録".split(","),
  es:"Génesis,Éxodo,Levítico,Números,Deuteronomio,Josué,Jueces,Rut,1 Samuel,2 Samuel,1 Reyes,2 Reyes,1 Crónicas,2 Crónicas,Esdras,Nehemías,Ester,Job,Salmos,Proverbios,Eclesiastés,Cantares,Isaías,Jeremías,Lamentaciones,Ezequiel,Daniel,Oseas,Joel,Amós,Abdías,Jonás,Miqueas,Nahum,Habacuc,Sofonías,Hageo,Zacarías,Malaquías,San Mateo,San Marcos,San Lucas,San Juan,Hechos,Romanos,1 Corintios,2 Corintios,Gálatas,Efesios,Filipenses,Colosenses,1 Tesalonicenses,2 Tesalonicenses,1 Timoteo,2 Timoteo,Tito,Filemón,Hebreos,Santiago,1 Pedro,2 Pedro,1 Juan,2 Juan,3 Juan,Judas,Apocalipsis".split(","),
  fr:"Genèse,Exode,Lévitique,Nombres,Deutéronome,Josué,Juges,Ruth,1 Samuel,2 Samuel,1 Rois,2 Rois,1 Chroniques,2 Chroniques,Esdras,Néhémie,Esther,Job,Psaumes,Proverbes,Ecclésiaste,Cantique des Cantiques,Ésaïe,Jérémie,Lamentations,Ézéchiel,Daniel,Osée,Joël,Amos,Abdias,Jonas,Michée,Nahum,Habacuc,Sophonie,Aggée,Zacharie,Malachie,Matthieu,Marc,Luc,Jean,Actes,Romains,1 Corinthiens,2 Corinthiens,Galates,Éphésiens,Philippiens,Colossiens,1 Thessaloniciens,2 Thessaloniciens,1 Timothée,2 Timothée,Tite,Philémon,Hébreux,Jacques,1 Pierre,2 Pierre,1 Jean,2 Jean,3 Jean,Jude,Apocalypse".split(",")};
const langOf=id=>VER[id]?.lang||(LANG_INFO[id]?id:"ko");          // 역본 → 언어(언어를 그대로 넣어도 됨)
const verClass=id=>({ko:"ko",ja:"ja"})[langOf(id)]||"en";           // 글자 모양: ko 한글 · ja 일본어 · en 알파벳(영어·스페인어·프랑스어)
const bookOf=(id,b)=>{const l=langOf(id);return l==="ko"?KO[b]:l==="en"?EN[b]:BOOK_NAMES[l][b]};
const verTitle=(id,b,c)=>{const l=langOf(id);return l==="ko"?refKo(b,c):l==="ja"?`${bookOf(id,b)} 第${c+1}${b===18?"篇":"章"}`:`${bookOf(id,b)} ${c+1}`};
const verRefText=(id,b,c,v)=>langOf(id)==="ko"?refKo(b,c,v):`${bookOf(id,b)} ${c+1}:${v+1}`;
const verPara=(id,b,c,v,sub)=>{   // 절 글 한 문단. 원래 번호가 다르면 앞에 작게(css [data-rf]::before — 글자에는 안 섞임)
  const p=el("p",{className:verClass(id)+(sub?" sub":""),textContent:verse(id,b,c,v),lang:langOf(id)});p.dataset.ver=id;
  const r=verMap[id]?.ref?.[b]?.[`${c+1}:${v+1}`];if(r)p.dataset.rf=r.startsWith(c+1+":")?r.slice(r.indexOf(":")+1):r;
  return p;
};
/* 장·절 나눔이 다른 곳(data/bible/<id>/ref.json, tools/versions-map.json으로 만듦): ref = 원래 번호, join = 글이 앞(-1)·다음(1) 절에 붙어 있음 */
const verMap={ko:{}},verMapJob={};
const verMapGet=id=>verMap[id]?Promise.resolve():verMapJob[id]||=getJson(`data/bible/${id}/ref.json`).then(j=>{verMap[id]=j},()=>{delete verMapJob[id]});   // 못 받아도 본문은 보임
const verJoin=(id,b,c,v)=>verMap[id]?.join?.[b]?.[`${c+1}:${v+1}`]||0;
const verNone=(id,b,c,v)=>{const j=verJoin(id,b,c,v);return id==="ko"?"(본문 없음)":j<0?"(앞 절과 함께)":j>0?"(다음 절과 함께)":id==="en"?"(BSB 본문에는 없는 절)":"(이 역본에는 없는 절)"};

// ── 받기 ──
const VER_CACHE="bible-text-v1",verGot=new Set(["ko"]);   // 본문을 고쳐서 다시 받게 하려면 v1 → v2(예전 것은 지울 것)
const verAbs=u=>new URL(u,location.href).href;
const verFiles=id=>[...KO.map((_,b)=>bookUrl(id,b)),`data/bible/${id}/ref.json`].map(verAbs);
let verNow=null;   // 지금 받는 중 {id,n,all,fail}
let verPaint=()=>{};
async function verScan(){   // 폰에 다 받아 둔 역본 찾기
  if(!("caches" in window))return;
  try{
    const c=await caches.open(VER_CACHE);
    // 예전 앱은 BSB를 처음부터 받아 뒀어요 → 다시 안 받게 새 자리로 옮김
    const F=verFiles("en");
    if(await caches.match(F[0])&&!await c.match(F[0])){
      const old=[];for(const k of await caches.keys())if(k!==VER_CACHE)old.push(await caches.open(k));
      for(const u of F.filter(u=>!u.endsWith("/47.json")))for(const o of old){const r=await o.match(u);if(r){await c.put(u,r);await o.delete(u)}}   // 고린도후서(47)는 2026-12-30에 절 자리를 맞춰서 새로 받음
    }
    const have=new Set((await c.keys()).map(r=>r.url));
    for(const v of VERS)if(v.id!=="ko")verFiles(v.id).every(u=>have.has(u))?verGot.add(v.id):verGot.delete(v.id);
  }catch(e){console.warn("역본 찾기",e)}
  verPaint();
}
// 다 받으면 true. 받은 파일은 남겨 둬서 다시 시도하면 이어서 받아요
async function verGet(id){
  if(verNow&&!verNow.fail)return false;
  const files=verFiles(id),me=verNow={id,n:0,all:files.length,fail:false};verPaint();
  try{
    const c=await caches.open(VER_CACHE),have=new Set((await c.keys()).map(r=>r.url)),left=files.filter(u=>!have.has(u));
    me.n=files.length-left.length;verPaint();
    const one=async u=>{
      const stop=new AbortController(),t=setTimeout(()=>stop.abort(),25000);
      try{
        const r=await fetch(u,{signal:stop.signal,cache:"no-cache"});if(!r.ok||r.redirected)throw new Error("받기 "+r.status);
        const s=await r.text();JSON.parse(s);   // 로그인 화면·깨진 파일은 저장 안 함
        await c.put(u,new Response(s,{headers:{"content-type":"application/json"}}));
      }finally{clearTimeout(t)}
    };
    let bad=null;
    await Promise.all(Array.from({length:6},async()=>{while(left.length&&!bad){const u=left.shift();
      try{await one(u).catch(()=>one(u))}catch(e){bad=e;return}   // 한 번은 저절로 다시
      me.n++;verPaint()}}));
    if(bad)throw bad;
    verGot.add(id);verNow=null;verPaint();return true;
  }catch(e){console.warn("역본 받기",id,e);me.fail=true;verPaint();return false}
}
// 쓰고 있는 역본이 폰에 없으면(예전 설정에서 옮겨 옴, 폰이 저장소를 비움) 뒤에서 조용히 받아 둠
async function verKeep(){await verScan();for(const id of langs())if(!verGot.has(id)&&navigator.onLine!==false&&!verNow){await verGet(id);if(verNow?.fail){verNow=null;verPaint()}}}
addEventListener("load",()=>{if(typeof langs!=="function")return;verScan();setTimeout(verKeep,4000)});

// ── 고르기 ──
// 바꾸기 전 화면 맨 위에 보이던 절을 기억했다가, 바꾼 뒤 그 절이 같은 높이에 오게(2026-12-17)
async function setVers(ver,ver2){
  if(ver2===ver)ver2="";
  if(st.ver===ver&&st.ver2===ver2)return;
  const headBottom=()=>$("header").getBoundingClientRect().bottom;
  const top=tab==="read"?$$("#main .v").find(r=>r.getBoundingClientRect().bottom>headBottom()+24):null;   // 헤더 밑으로 24px 이상 보이는 첫 절
  const v=top?.dataset.verse,r0=top?.getBoundingClientRect(),off=r0?r0.top-headBottom():0;
  st.ver=ver;st.ver2=ver2;verPaint();await render();
  const row=v!==undefined&&$(`#main .v[data-verse="${v}"]`);
  if(!row)return;
  const r1=row.getBoundingClientRect(),want=headBottom()+Math.max(off,24-r1.height);   // 위로 잘려 있었으면 같은 px만큼, 그래도 24px은 보이게
  window.scrollBy(0,r1.top-want);
  if(sel.size)positionSelectionBar();   // 다시 그린 줄에 선택 막대를 새로 붙여요
}
// 검색 등에서 그 역본의 절로 갈 때: 화면에 없는 역본이면 대조로 켜 줌
const verShow=id=>{if(!langs().includes(id)){st.ver2=id;verPaint()}};

/* 설정창 줄: 왼쪽 [기준 | 대조](지금 고르는 대상) + 지금 고른 이름, 오른쪽 역본 칩, 왼쪽 아래 [저작권·출처]. onSet = 바꾸기 직전(통독모드가 읽던 것을 정리) */
function bibleRow({onSet=()=>{},close=()=>{}}={}){
  let role="ver",want="";
  const seg=el("div",{className:"vr-seg"}),now=el("small",{className:"vr-now"}),chips=el("div",{className:"vr-chips"}),prog=el("div",{className:"vr-prog",hidden:true});
  seg.setAttribute("role","group");seg.setAttribute("aria-label","고를 대상");prog.setAttribute("role","status");
  const R=[["ver","기준"],["ver2","대조"]].map(([k,t])=>{const b=el("button",{type:"button",textContent:t,onclick:()=>{role=k;paint()}});b.dataset.role=k;return b});
  seg.append(...R);
  const apply=async(k,id)=>{onSet();await(k==="ver"?setVers(id,st.ver2):setVers(st.ver,id))};
  const get=async(k,id)=>{
    want=k+id;const done=await verGet(id);
    if(!done||want!==k+id)return;
    toast(`${VER[id].chip} 받기 완료! 이제 인터넷 없이도 읽어요`);
    if(id!==(k==="ver"?st.ver2:st.ver))await apply(k,id);
  };
  const pick=id=>{
    if(id&&!verGot.has(id)){if(verNow&&!verNow.fail){toast("먼저 받던 역본을 다 받은 뒤에 눌러 주세요");return}get(role,id);return}
    want="";if(verNow?.fail)verNow=null;apply(role,id);paint();
  };
  const chip=(id,label)=>{const b=el("button",{type:"button",className:"vr-c",onclick:()=>pick(id)},el("span",{textContent:label}));b.dataset.ver=id;return b};
  const C=[chip("","없음"),...VERS.map(v=>{const b=chip(v.id,v.chip);b.lang=v.lang;b.append(el("small"));return b})];
  chips.append(...C);
  function paint(){
    const cur=st[role]||"",other=(role==="ver"?st.ver2:st.ver)||"";
    R.forEach(b=>{const on=b.dataset.role===role;b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on))});
    const nm=(id,h="")=>{const [a,z]=VER[id].chip.split("(");return z?[h+a,el("wbr"),"("+z]:[h+a]};   // 길면 괄호 앞에서 줄바꿈
    now.replaceChildren(...nm(st.ver),el("br"),...(st.ver2?nm(st.ver2,"+ "):["+ 대조 없음"]));
    C.forEach(b=>{const id=b.dataset.ver,v=VER[id],on=id===cur,got=!id||verGot.has(id);
      b.hidden=!id&&role==="ver";b.classList.toggle("on",on);b.setAttribute("aria-pressed",String(on));
      b.disabled=!!id&&id===other;   // 기준과 대조에 같은 역본은 못 고름(d/t)
      if(v)b.lastChild.textContent=got?"":`↓${v.mb}MB`;
      b.setAttribute("aria-label",(v?v.name:"대조 없음")+(got?"":`, 받기 ${v.mb}메가바이트`)+(b.disabled?`, ${role==="ver"?"대조":"기준"}역본으로 쓰는 중`:""))});
    prog.hidden=!verNow;
    if(verNow){const {id,n,all,fail}=verNow,pc=Math.floor(n/all*100);
      if(fail)prog.replaceChildren(el("span",{textContent:`${VER[id].chip} 받기가 멈췄어요. 인터넷을 확인해 주세요.`}),el("button",{type:"button",className:"vr-again",textContent:"다시 시도",onclick:()=>{const k=want.endsWith(id)?want.slice(0,-id.length):role;get(k||role,id)}}));
      else{let i=prog.querySelector("i");if(!i){prog.replaceChildren(el("span"),el("div",{className:"vr-bar"},el("i")));i=prog.querySelector("i")}
        prog.firstChild.textContent=`${VER[id].chip} 받는 중 ${pc}%`;i.style.width=pc+"%"}}
  }
  verPaint=paint;paint();
  return el("div",{className:"sp-vers"},el("div",{className:"vr-l"},seg,now,el("button",{type:"button",className:"vr-src",textContent:"저작권·출처",onclick:()=>{close();openSources()}})),chips,prog);
}
// 저작권·출처: 받아 둔 역본마다 이름과 출처 한 줄
function openSources(){
  popup(el("div",{className:"x-head"},el("b",{className:"icon-heading"},el("span",{textContent:"저작권·출처"})),xBox(closePop)),
    el("div",{className:"src-list"},...VERS.filter(v=>verGot.has(v.id)).map(v=>el("p",{lang:v.lang},el("b",{textContent:v.name}),el("small",{textContent:v.src})))));
}
