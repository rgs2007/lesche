"use strict";
/* Lesche mock: no server, no AI. Matching and replies are scripted here. */
const KEY = "lesche-mock-1";
const PEOPLE = {
  ines: { name:"Inês", lang:"pt", how:0, style:"Likes to go deep, replies slowly", open:"left leave stable job career country moved move immigrant immigrated abroad begin again start starting over change changed new deixou deixaram deixar emprego carreira pais mudou mudaram mudar exterior recomecar recomecou recomeco novo nova",
    story:"I closed my shop at 48 and moved to a country where I didn't speak the language. For two years I was sure I'd been wrong." },
  tomas: { name:"Tomás", lang:"es", he:true, how:1, style:"Asks more than he tells", open:"father dad parent parents children child kids raise raised family son daughter divorce alone single pai mae pais filho filha filhos crianca criancas criar familia divorcio sozinho",
    story:"I've studied how families talk for years. I still get it wrong at my own table, so I try not to lecture." },
  ruth: { name:"Ruth", lang:"en", how:0, style:"Direct and warm", open:"old older age aging retired sick ill care caring caregiver grief loss lost death died mother faith religion believe god church velho idoso doente cuidar cuidou luto perda perdeu morte fe religiao deus igreja",
    story:"I looked after my mother for six years. People told me I was strong. I was mostly tired, and that taught me more." },
  deji: { name:"Deji", lang:"en", he:true, how:2, style:"Thinks out loud, short messages", open:"money poor rich debt work business failed fail small town city friends lonely loneliness young school technology ai dinheiro pobre rico divida trabalho negocio cidade amigos solidao jovem escola tecnologia",
    story:"I haven't lived this or studied it. I just can't stop asking people about it, and the answers never match." }
};
const OPEN = [
  { id:"o1", by:"ines", what:"Is it worth starting over at 50?", premises:"Money matters, but it isn't the main point.", goal:["Learn","Support"], result:"Two or three things to consider before deciding.", who:"People who left a stable life, or nearly did." },
  { id:"o2", by:"tomas", what:"Should you let your children see you struggle?", premises:"We both want them to be all right.", goal:"Debate", result:"The best argument against what I do now.", who:"Anyone who has studied this, or remembers it as a child.", talking:["tomas","ruth"] },
  { id:"o3", by:"ruth", what:"What do you say to someone who is grieving?", premises:"There is no perfect sentence.", goal:"Support", result:"To stop avoiding a friend.", who:"Anyone. You don't need to have lost someone." },
  { id:"o4", by:"deji", what:"How could a street become a place where neighbors talk?", premises:"No budget, and nobody in charge.", goal:["Create","Learn"], result:"One small thing to try this month.", who:"Anyone curious about why some places feel close." }
];
const GOALS = ["Learn","Debate","Create","Support"];
const WANT = {Learn:"learn",Debate:"debate",Create:"create something",Support:"find support"};
const OTHER = "Something else";
const sentence = a => new Intl.ListFormat(S.lang).format(a);
/* A card can mix several kinds of talk; OTHER carries the person's own words. */
/* A long text is never kept; only a short theme the person approves. */
const THEMES = [[/country|abroad|moved|immigra|city|país|exterior|mudei|imigr|cidade/i,"Started again in a new place"],[/job|career|work|business|compan|emprego|carreira|trabalh|negóci|empresa/i,"Changed direction in work"],[/child|son|daughter|kids|parent|mother|father|family|filh|mãe|família|criança|\bpais?\b/i,"Family and care"],[/lost|loss|died|death|grie|perd|morr|morte|luto/i,"Living with loss"],[/god|faith|church|relig|spirit|deus|\bfé\b|igreja|espír/i,"Faith and doubt"],[/sick|\bill|health|hospital|doen|saúde/i,"Health and limits"],[/wonder|curious|why|curios|por qu/i,"Asking why"]];
const theme = t => { const x = THEMES.find(([r]) => r.test(t)); return L(x ? x[1] : "Something that changed my view"); };
const kept = () => S.you.stories.map((s,i) => ({...s,i})).filter(s => s.k && s.use !== 2);
const IDENT = /[\w.+-]+@[\w-]+\.\w|(\+?\d[\s().-]?){9,}|\b(my name is|my full name|i live (in|at|on)|i work (at|for)|my address|meu nome é|meu nome completo|eu? ?moro (em|na|no)|trabalho (na|no|em)|meu endereço)(?!\p{L})/iu;
const arr = g => Array.isArray(g) ? g : g ? [g] : [];
const kinds = c => arr(c.goal).map(g => g === OTHER ? (c.other || "").trim() || OTHER : g).map(L);
const HOW = ["Lived it","Studied it","Curious about it"];
const CAME = ["Has lived it","Has studied it","Is curious about it"];
const USE = [[0,"Use for matching"],[2,"Don't use"]];
const BELIEFS = ["Most people can change if they want to","Family comes before personal plans","Some questions are better left alone"];

const deviceLang = () => (navigator.language || "en").toLowerCase().startsWith("pt") ? "pt" : "en";
const fresh = () => ({ lang:deviceLang(), draft:{what:"",premises:"",goal:[],other:"",result:"",who:"",how:[]}, mine:[], talks:[], ideas:[], met:[], blocked:[], reports:[], asks:{}, n:1, invite:true,
  you:{ nick:"", stories:[{t:"",use:0,how:0}], beliefs:["","",""], depth:"" } });
let S = fresh();
/* Data saved by an older version of the mock: a card had one conversation, and the author said yes to a match. */
function upgrade(){
  S.talks.forEach(t => { if (t.from) t.card = t.from; [t.who, ...(t.more||[])].forEach(k => { if (k && !S.met.includes(k)) S.met.push(k); }); });
  S.mine.forEach(c => { if (c.talk){ const t = S.talks.find(x => x.id === c.talk); if (t) t.card = c.id; delete c.talk; } if (c.match){ c.first = c.match; delete c.match; } c.state = "open"; });
  S.you.stories.forEach(x => { if (x.use === 1) x.use = 0; });
}
try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.you){ S = Object.assign(fresh(), x); S.draft = {...fresh().draft, ...S.draft, goal:arr(S.draft.goal)}; upgrade(); } } catch(e){}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} };

const app = document.getElementById("app");
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const say = t => { document.getElementById("live").textContent = t; };
const go = h => { if (location.hash === h) render(); else location.hash = h; };
const $ = (q, el=app) => el.querySelector(q);
const on = (q, ev, f) => app.querySelectorAll(q).forEach(e => e.addEventListener(ev, f));

const details = c => `<dl>
  ${c.premises?`<dt>What should we take as given?</dt><dd>${esc(c.premises)}</dd>`:""}
  ${kinds(c).length?`<dt>What kind of talk?</dt><dd>${esc(sentence(kinds(c)))}</dd>`:""}
  ${c.result?`<dt>What would you like to leave with?</dt><dd>${esc(c.result)}</dd>`:""}
  ${c.who||(c.how||[]).length?`<dt>Who do you want to talk with?</dt><dd>${esc(c.who||"")}${(c.how||[]).length?`${c.who?"<br>":""}Ideally: ${c.how.map(i=>L(HOW[i]).toLowerCase()).join(", or ")}`:""}</dd>`:""}</dl>`;

/* "Who" is compared with profiles only, never with the subject. */
function findPerson(who, how=[], hide=[]){
  const w = who.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").match(/[a-z]{3,}/g) || [];
  let best = null, top = 0;
  for (const id in PEOPLE){
    if (hide.includes(id)) continue;
    const bag = PEOPLE[id].open.split(" ");
    const hit = w.filter(x => bag.includes(x)).length, s = hit + (how.includes(PEOPLE[id].how) ? .5 : 0);
    if (s > top){ top = s; best = id; }
  }
  return best;
}

/* ---------- screens ---------- */
function start(){
  app.innerHTML = `
  <div class="hero">
    <div class="stack">
      <h1>Bring a question. Think it through with other people.</h1>
      <p class="lead">Write one card. We look for people who have lived it, studied it or are simply curious. One is enough to start, and up to four of you can talk.</p>
      <a class="link" href="#foryou">Or answer another person's card</a>
    </div>
    <form class="paper half stack" id="f">
      <div><label for="what">What do you want to talk about?</label>
      <textarea class="big" id="what" rows="3" maxlength="200" required placeholder="Is it worth starting over at 50?">${esc(S.draft.what)}</textarea></div>
      <button class="btn">Continue the card</button>
    </form>
  </div>`;
  $("#what").oninput = e => { S.draft.what = e.target.value; save(); };
  $("#f").onsubmit = e => { e.preventDefault(); if (!S.draft.what.trim()) return $("#what").focus(); go("#card"); };
}

const pushy = t => /\b(convince|persuade|prove|make (them|him|her|people) (see|agree|admit)|i'?m right|win|convencer|persuadir|provar|ganhar|fazer (ele|ela|eles|elas) (ver|concordar))\b/i.test(t);

function card(){
  const d = S.draft;
  app.innerHTML = `<form class="narrow stack" id="f">
    <h1>Your card</h1>
    <p class="lead">Only the first question is required.</p>
    <div class="paper half stack">
      <div><label for="what">What do you want to talk about?</label>
        <textarea class="big" id="what" rows="2" maxlength="200" required>${esc(d.what)}</textarea></div>
      <button type="button" class="link" id="fill">Draft the rest for me</button>
      <div><label for="premises">What should we take as given?</label>
        <textarea id="premises" rows="2" maxlength="300" placeholder="Money matters, but it isn't the main point.">${esc(d.premises)}</textarea></div>
      <fieldset class="pick"><legend>What kind of talk?</legend><p class="hint">Choose as many as you like.</p><div class="opts">
        ${[...GOALS,OTHER].map(g=>`<label ${g===OTHER?'class="wide"':""}><input type="checkbox" name="goal" value="${g}" ${d.goal.includes(g)?"checked":""}>${g}</label>`).join("")}</div>
        <div id="otherbox" style="margin-top:.7rem" ${d.goal.includes(OTHER)?"":"hidden"}><label for="other">What kind, in your words?</label><input type="text" id="other" maxlength="60" placeholder="Tell stories" value="${esc(d.other)}"></div></fieldset>
      <div><label for="result">What would you like to leave with?</label>
        <textarea id="result" rows="2" maxlength="300" placeholder="Two or three things to consider before deciding.">${esc(d.result)}</textarea>
        <p class="warn" id="warn" hidden>This depends on changing the other person. Try something you could leave with either way, such as “understand why people disagree with me”.</p></div>
      <div><label for="who">Who do you want to talk with?</label>
        <p class="hint">They may have lived it, studied it or just be curious. Leave this empty for anyone.</p>
        <textarea id="who" rows="2" maxlength="300" placeholder="People who left a stable life, or wonder about it.">${esc(d.who)}</textarea>
        <fieldset class="pick" style="margin-top:.6rem"><legend class="sr">What should bring them to it?</legend><div class="opts three">
        ${HOW.map((h,i)=>`<label><input type="checkbox" name="how" value="${i}" ${(d.how||[]).includes(i)?"checked":""}>${h}</label>`).join("")}</div></fieldset></div>
      <button class="btn">Find people</button>
    </div></form>`;
  const warn = () => { $("#warn").hidden = !pushy(d.result); };
  ["what","premises","result","who"].forEach(k => $("#"+k).oninput = e => { d[k] = e.target.value; save(); warn(); });
  on("[name=goal]","change", e => { d.goal = [...app.querySelectorAll("[name=goal]:checked")].map(x => x.value);
    $("#otherbox").hidden = !d.goal.includes(OTHER); if (e.target.value === OTHER && e.target.checked) $("#other").focus(); save(); });
  $("#other").oninput = e => { d.other = e.target.value; save(); };
  on("[name=how]","change", () => { d.how = [...app.querySelectorAll("[name=how]:checked")].map(e => +e.value); save(); });
  $("#fill").onclick = () => {
    const q = d.what.toLowerCase();
    if (!d.goal.length) d.goal = [/\b(should|better|wrong|right|worse|deve|deveria|devo|melhor|pior|certo|errado)\b/.test(q) ? "Debate" : /\b(create|build|design|invent|make|could|criar|construir|inventar|fazer|poderia)\b/.test(q) ? "Create" : /\b(cope|grief|griev|alone|afraid|lonely|lidar|luto|sozinh|medo|solid)/.test(q) ? "Support" : "Learn"];
    d.premises = d.premises || L("We are all here to think, and nobody has to be the expert.");
    d.result = d.result || L({Learn:"Two or three things I hadn't considered.",Debate:"The strongest argument against what I think now.",Create:"One small thing to try this month.",Support:"To feel less alone with this."}[d.goal[0]] || "Something I didn't have when we started.");
    d.who = d.who || L("Anyone who has lived this, studied it or keeps wondering about it.");
    save(); card(); say("Draft added. Change anything that isn't true for you."); $("#premises").focus();
  };
  $("#f").onsubmit = e => { e.preventDefault(); if (!d.what.trim()) return $("#what").focus();
    const id = "m" + S.n++; const hide = [...S.blocked]; S.mine.push({ id, ...d, state:"open", hide, first:findPerson(d.who, d.how, hide) });
    S.draft = fresh().draft; save(); go("#wait/" + id); };
  warn();
}

let timer, knock;
const about = id => S.talks.filter(t => t.card === id);
const cardOf = id => S.mine.find(c => c.id === id) || OPEN.find(o => o.id === id);
const free = (...not) => Object.keys(PEOPLE).filter(k => !not.flat().includes(k));
function wait(id){
  const c = S.mine.find(x => x.id === id); if (!c) return go("#cards");
  const list = about(id);
  if (c.news && list.length) return accepted(c, list[0]);
  const quick = !!c.first, none = !list.length;
  app.innerHTML = `<div class="narrow stack">
    <h1>${!none ? "Your card" : quick ? "Looking for people" : "Nobody has accepted yet"}</h1>
    <p class="lead">${!none ? "It's still offered to people who fit. A card can have more than one conversation." : quick ? "The conversation opens as soon as one person accepts. Others can ask to join later." : "Your card stays open. You can leave, and we'll tell you when someone accepts. Each day we look a little wider."}</p>
    <div class="paper half"><p class="what">${esc(c.what)}</p>${details(c)}</div>
    ${none ? "" : `<h2>Conversations about this card</h2><ul class="convs one">${list.map(talkItem).join("")}</ul><p><a class="btn quiet" href="#new/${id}">Start another conversation</a></p>`}
    ${none && !quick ? `<div class="row"><button class="btn" id="skip">Skip ahead two days</button><a class="btn quiet" href="#foryou">Answer a card while you wait</a></div>` : ""}
    <button class="link" id="close">Close this card</button>${none ? "" : `<p class="hint">It stops being offered. Your conversations go on.</p>`}</div>`;
  const accept = k => { const t = newTalk(c, [k], {own:true}); c.news = true; c.first = null; save(); if (location.hash === "#wait/" + id) accepted(c, t, true); };
  if (none && quick) timer = setTimeout(() => accept(c.first), 2200);
  if ($("#skip")) $("#skip").onclick = () => { const k = free(c.hide||[]); k.length ? accept(k[S.n % k.length]) : say("Nobody new yet."); };
  $("#close").onclick = () => { S.mine = S.mine.filter(x => x !== c); save(); go("#cards"); };
}

/* Accepting is enough: the conversation is already open when the author sees this. */
function accepted(c, t, anim){
  clearTimeout(timer);
  const p = PEOPLE[t.who];
  app.innerHTML = `<div class="narrow stack">
    <h1>${p.name} accepted your card</h1>
    <p class="lead">Your conversation is open. Other people can ask to join, up to four in all.</p>
    <div class="${anim?"joining":""}">
      <div class="paper half"><p class="what">${esc(c.what)}</p>${details(c)}</div>
      <div class="other stack"><h2>${p.name}</h2><dl>
        <dt>What brings them to it</dt><dd>${CAME[p.how]}</dd>
        <dt>About what you take as given</dt><dd>${c.premises ? "Accepts it as a starting point." : "You left this open, and so do they."}</dd>
        <dt>Would like to leave with</dt><dd>A reason to look at my own answer again.</dd>
        <dt>Style</dt><dd>${p.style}</dd>
        ${p.lang === S.lang ? "" : `<dt>Language</dt><dd>Writes in ${LANGNAME[S.lang][p.lang]}. You'll read it in ${LANGNAME[S.lang][S.lang]}.</dd>`}</dl>
        <a class="btn" href="#talk/${t.id}">Go to the conversation</a></div>
    </div></div>`;
  count(); if (anim) say(p.name + " accepted your card.");
}

function cards(theirs){
  const taken = S.talks.map(t => t.card);
  const invited = S.invite && !taken.includes("o1");
  const list = OPEN.filter(o => !taken.includes(o.id) && !(invited && o.id === "o1"));
  const mine = [...S.mine].sort((x,y) => !!y.news - !!x.news);
  const mineHtml = mine.length ? `<ul class="convs">${mine.map(c => { const n = about(c.id).length, a = c.news && about(c.id)[0];
      return a ? conv("#wait/"+c.id, c.what, "", `<p class="with">${people([a.who])}<b>${PEOPLE[a.who].name} accepted your card</b></p><span class="btn">See ${PEOPLE[a.who].name}'s half</span>`)
      : conv("#wait/"+c.id, c.what, `<p class="hint">${n === 1 ? "1 conversation" : n ? n+" conversations" : "Looking for people"}</p>`); }).join("")}</ul>` : `<p>You have no open cards.</p>`;
  const fits = mine.filter(c => c.news).length, pill = (n, what) => n ? ` <span class="pill">${n}<span class="sr"> ${what}</span></span>` : "";
  app.innerHTML = `<h1>Cards</h1>
  <nav class="tabs" aria-label="Cards"><a href="#cards" ${theirs?"":'aria-current="page"'}>My cards${pill(fits,"accepted")}</a><a href="#foryou" ${theirs?'aria-current="page"':""}>For you${pill(invited?1:0,"wanting to talk with you")}</a></nav>
  ${theirs ? `${invited ? `<section class="stack invite"><h2>Someone wants to talk with you</h2>
    <p class="what">${esc(OPEN[0].what)}</p>
    <p>We never say which part of your profile made you a fit.</p>
    <div class="row"><a class="btn" href="#join/o1">Read the card</a><button class="btn quiet" id="noinv">Not now</button></div></section>`:""}
    <section><h2>Recommended cards</h2><p>${kept().length ? "Chosen from what you bring." : `<a href="#you">Tell us what you bring</a>, and these will fit you better.`} Up to four people can take part in each.</p>
    ${list.length ? `<div class="grid">${list.map(o=>`<article class="paper half stack"><h3>${esc(o.what)}</h3>
      <p class="by">${token(o.by)}${esc(PEOPLE[o.by].name)} wants to ${sentence(arr(o.goal).map(g=>L(WANT[g])))}</p>
      <dl><dt>Who they want to talk with</dt><dd>${esc(o.who)}</dd></dl>
      ${S.asks[o.id] ? `<p class="hint">You asked to join. Waiting for an answer.</p>` : o.talking ? `<p class="hint">${listed(o.talking)} are already talking about it.</p>` : ""}
      <a class="btn" href="#join/${o.id}">Read the card</a></article>`).join("")}</div>`
    : `<p style="margin-top:1.5rem">Nothing new for you right now. We'll keep looking.</p>`}</section>`
  : `${mineHtml}<p style="margin-top:1.6rem"><a class="btn quiet" href="#start">Write a card</a></p>`}`;
  const b = $("#noinv"); if (b) b.onclick = () => { S.invite = false; save(); render(); app.focus({preventScroll:true}); };
}

const listed = keys => new Intl.ListFormat(S.lang).format(keys.map(k => PEOPLE[k].name));
/* Hiding is silent: the person never learns that there was something to see. */
const hideBox = not => { const ks = S.met.filter(k => !S.blocked.includes(k) && !not.includes(k));
  return `${ks.length ? `<fieldset class="pick" id="hidebox"><legend>Hide it from someone?</legend><p class="hint">People you've talked with before. They won't see this conversation, and they won't be told.</p><div class="opts" style="color:var(--ink)">${ks.map(k => `<label><input type="checkbox" name="hide" value="${k}">${PEOPLE[k].name}</label>`).join("")}</div></fieldset>` : ""}${S.blocked.length ? `<p class="hint">People you blocked won't see it either.</p>` : ""}`; };
const hidden = () => [...app.querySelectorAll("[name=hide]:checked")].map(x => x.value);

function join(id){
  const o = OPEN.find(x => x.id === id); if (!o) return go("#foryou");
  const name = PEOPLE[o.by].name, g = o.talking, ask = S.asks[id];
  if (ask){
    app.innerHTML = `<div class="narrow stack"><h1>You asked to join</h1><p class="lead">Any one of them can accept you. You can leave this page, and we'll tell you.</p>
      <div class="paper half"><p class="what">${esc(o.what)}</p><p class="hint">${listed(g)} are talking about it.</p></div><button class="link" id="undoask">Withdraw my request</button></div>`;
    $("#undoask").onclick = () => { delete S.asks[id]; save(); join(id); };
    timer = setTimeout(() => { delete S.asks[id]; const t = newTalk(o, [...g], {joined:true}); t.myResult = ask.r; save(); say(PEOPLE[g[0]].name + " let you in."); if (location.hash === "#join/"+id) go("#talk/"+t.id); }, 2600);
    return;
  }
  app.innerHTML = `<div class="narrow stack"><h1>${name}'s card</h1>
    <div><div class="paper half"><p class="what">${esc(o.what)}</p>${details(o)}</div>
    <form class="other stack" id="f"><h2>Your half</h2>
      <fieldset class="pick"><legend>“${esc(o.premises)}” Can you start from there?</legend>
        <div class="opts" style="color:var(--ink)"><label><input type="radio" name="p" value="accept" checked>Yes</label><label><input type="radio" name="p" value="question">I'd question it</label></div></fieldset>
      <fieldset class="pick"><legend>What brings you to it?</legend><div class="opts three" style="color:var(--ink)">
        ${HOW.map((h,i)=>`<label><input type="checkbox" name="mine" value="${i}">${h}</label>`).join("")}</div></fieldset>
      <div><label for="r">What would you like to leave with?</label><input type="text" id="r" maxlength="200"></div>
      ${g ? `<fieldset class="pick"><legend>${listed(g)} are already talking about it.</legend><div class="opts" style="color:var(--ink)">
        <label><input type="radio" name="way" value="ask" checked>Ask to join them</label><label><input type="radio" name="way" value="new">Start another conversation</label></div></fieldset>
        <div id="askbox"><label for="askm">A message to them</label><p class="hint">Any one of them can accept you.</p><textarea id="askm" rows="2" maxlength="300" required></textarea></div>` : ""}
      <div id="newbox" ${g ? "hidden" : ""}>${hideBox([o.by])}</div>
      <div class="row"><button class="btn" id="goes">${g ? "Send the request" : "Accept and start talking"}</button><a class="btn quiet" href="#foryou">Not for me</a></div></form></div></div>`;
  const asking = () => g && $("[name=way]:checked").value === "ask";
  on("[name=way]","change", () => { const a = asking(); $("#askbox").hidden = !a; $("#askm").required = a; $("#newbox").hidden = a; $("#goes").textContent = a ? "Send the request" : "Start the conversation"; });
  $("#f").onsubmit = e => { e.preventDefault(); const r = $("#r").value.trim();
    S.invite = S.invite && o.id !== "o1";
    if (asking()){ if (!$("#askm").value.trim()) return $("#askm").focus(); S.asks[id] = {t:$("#askm").value.trim(), r}; save(); scrollTo(0,0); return join(id); }
    const t = newTalk(o, g ? [] : [o.by], {hide:[...S.blocked, ...hidden()]}); t.myResult = r;
    if (!g && $("[name=p]:checked").value === "question") t.msgs.push({w:"all",t:`You'd like to question what the card takes as given. ${name} is open to that.`});
    save(); go("#talk/" + t.id); };
}

/* Anyone the card was offered to can start another conversation about it, members of an existing one too. */
function another(id){
  const c = cardOf(id); if (!c) return go("#talks");
  app.innerHTML = `<div class="narrow stack"><h1>Another conversation</h1>
    <p class="lead">Same card, new group. People the card is offered to can ask to join, and you decide who comes in.</p>
    <form id="f"><div class="paper half"><p class="what">${esc(c.what)}</p>${details(c)}</div>
    <div class="stack" style="margin-top:1.2rem">${hideBox([])}<button class="btn">Start the conversation</button></div></form></div>`;
  $("#f").onsubmit = e => { e.preventDefault(); const t = newTalk(c, [], {own:!c.by, hide:[...S.blocked, ...hidden()]}); save(); go("#talk/" + t.id); };
}

function newTalk(c, who, {own=false, hide=[], joined=false}){
  const p = PEOPLE[who[0]];
  const t = { id:"t"+S.n++, card:c.id, who:who[0]||null, more:who.slice(1), own, by:joined ? who[0] : own && who.length ? who[0] : "me", hide:[...(c.hide||[]), ...hide], no:[], what:c.what, premises:c.premises, goal:arr(c.goal).map(g => g === OTHER ? (c.other||"").trim() || OTHER : g), result:own?c.result:"", step:0, msgs:
    joined ? [{w:"all",t:`${p.name} let you in. You see only what is written from now on.`},{w:who[0],t:"Hello, and welcome. We were asking ourselves what we would tell a friend. What would you say?"}]
    : who.length ? [{w:"all",t:"You can all reply whenever it suits you, each in your own language."},
      {w:who[0],t: own ? "Hello. Your question stayed with me. What made it come up for you now?" : "Thank you for answering. "+p.story+" What comes to mind when you read my question?"}]
    : [{w:"all",t:"You started this conversation. You'll see here when someone asks to join."}] };
  who.forEach(met); S.talks.unshift(t); return t;
}
const met = k => { if (!S.met.includes(k)) S.met.push(k); };

function replies(t){
  const last = [...t.msgs].reverse().find(m => m.w === "me").t.replace(/\s+/g," ");
  const cut = last.length > 90 ? last.slice(0, 90).replace(/\s\S*$/,"") + "…" : last;
  const p = PEOPLE[t.who];
  return [
    `Let me say it back, and correct me if I'm wrong: “${cut}”\n\n` + (t.own ? p.story : "I hadn't looked at it from there."),
    "I don't fully agree, and I like that. For me it was the opposite: I only understood what I wanted after I stopped trying to be sure. What would have to be true for you to change your mind?",
    "That's a better question than the one we started with. I need to think about it.",
    "I'm still thinking about this one. I'm glad you answered."
  ][Math.min(t.step, 3)];
}

/* A card is a question waiting for people. It becomes a conversation only when people start talking.
   Its shape shows where it stands: half a card is waiting, two halves have found each other. */
const people = keys => `<span class="tokens">${keys.map(token).join("")}</span>`;
const conv = (href, what, first, second="") => `<li><a class="conv" href="${href}"><div class="paper half"><p class="what">${esc(what)}</p>${first}</div>${second?`<div class="other">${second}</div>`:""}</a></li>`;

function talks(){
  const waiting = S.mine.length;
  app.innerHTML = `<h1>Conversations</h1>
    ${S.talks.length ? `<ul class="convs" style="margin-top:1.6rem">${S.talks.map(talkItem).join("")}</ul>`
      : `<p class="lead" style="margin-top:1rem">No conversations yet. One opens when someone accepts a card.</p><p style="margin-top:1.2rem"><a class="btn" href="${waiting?"#cards":"#start"}">${waiting?"See your cards":"Write a card"}</a></p>`}`;
}
const bump = t => { S.talks = [t, ...S.talks.filter(x => x !== t)]; }; // latest activity first
const last = t => { const m = t.msgs[t.msgs.length-1]; return m.w === "all" ? L(m.t) : `${m.w === "me" ? L("You") : PEOPLE[m.w].name}: ${m.del ? L("Message deleted") : reading(m)}`; };
const talkItem = t => conv("#talk/"+t.id, t.what, group(t).length ? "" : `<p class="hint">Waiting for people to ask to join</p>`, group(t).length ? `<p class="with">${people(group(t))}<b>With ${names(t)}</b></p><p class="last" dir="auto" data-raw>${esc(last(t))}</p>` : "");
const group = t => [t.who, ...(t.more || (t.third ? [t.third] : []))].filter(Boolean);
const names = t => new Intl.ListFormat(S.lang).format(group(t).map(k => PEOPLE[k].name));

/* A torn token per person, so people in a group are easy to tell apart. */
/* Each person writes in their own language and reads in theirs. The original is always one tap away. */
const reading = m => m.w === "me" || m.w === "all" ? m.t : said(m.t, S.lang, PEOPLE[m.w].he);
const writing = m => said(m.t, PEOPLE[m.w].lang, PEOPLE[m.w].he);
const token = k => k === "me" ? "" : `<span class="token ${k}" aria-hidden="true">${PEOPLE[k].name[0]}</span>`;
function bubble(m, i){
  if (m.del) return `<p class="gone">Message deleted</p>`;
  if (m.w === "me") return `<p dir="auto" data-raw>${esc(m.t)}</p>${asked === i ? `<div class="from"><span>Delete it for everyone?</span> <button type="button" class="link danger" data-del="${i}">Delete</button> <button type="button" class="link" data-keep="${i}">Keep</button></div>` : `<div class="from"><button type="button" class="link" data-ask="${i}">Delete</button></div>`}`;
  const from = PEOPLE[m.w].lang, orig = writing(m), mine = reading(m);
  if (from === S.lang || orig === mine) return `<p dir="auto" data-raw>${esc(mine)}</p>`;
  return `<p dir="auto" data-raw lang="${m.o ? from : S.lang}">${esc(m.o ? orig : mine)}</p><div class="from"><span>Translated from ${LANGNAME[S.lang][from]}.</span> <button type="button" class="link" data-orig="${i}">${m.o ? "See translation" : "See original"}</button></div>`;
}
let asked = null; // my message waiting for a yes before it is deleted
const wide = matchMedia("(min-width:60rem)");
const LEAVE = t => group(t).length > 1 ? "The others can keep talking. You won't see this conversation anymore." : "You won't see this conversation anymore." + (t.own && cardOf(t.card) ? " Your card stays open for other people." : "");

function talk(id){
  const t = S.talks.find(x => x.id === id); if (!t) return go("#talks");
  clearTimeout(knock);
  const g = group(t), full = g.length > 2, q = !full && !t.shut && t.req, c = S.mine.find(x => x.id === t.card);
  if (c && c.news){ delete c.news; save(); count(); }
  const want = t.own ? t.result : t.myResult;
  document.body.classList.add("intalk"); // sizes the message list before it scrolls to the end
  app.innerHTML = `<div class="paper talk">
    <div class="talktop">
      <div class="bar"><a class="back" href="#talks"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>Conversations</a></div>
      <h1 class="what">${esc(t.what)}</h1>
      <div class="who">${g.length ? `<span class="tokens">${g.map(token).join("")}</span><p class="hint">With ${names(t)}. ${g.length+1} of up to 4 people.</p>` : `<p class="hint">Only you so far. Up to 4 people.</p>`}${t.shut ? `<p class="hint">Closed to new people.</p>` : ""}</div>
    </div>
    <details class="about" ${wide.matches?"open":""}><summary>Card and options</summary><div class="aboutin"><dl>
      ${t.premises?`<dt>What we take as given</dt><dd>${esc(t.premises)}</dd>`:""}
      ${arr(t.goal).length?`<dt>Kind of talk</dt><dd>${esc(sentence(arr(t.goal).map(L)))}</dd>`:""}
      ${want?`<dt>What you'd like to leave with</dt><dd>${esc(want)}</dd>`:""}
      ${t.by === "me" && t.hide.length ? `<dt>Hidden from, and they don't know</dt><dd>${listed([...new Set(t.hide)])}</dd>`:""}</dl>
      <div class="more">
        ${full ? "" : `<button type="button" class="link" id="shut">${t.shut ? "Open to new people" : "Close to new people"}</button>`}
        ${cardOf(t.card) ? `<a class="link" href="#new/${t.card}">Start another conversation about this card</a>` : ""}
        <button type="button" class="link" data-open="qbox">Make a new card from this</button>
        <form id="qbox" hidden><label for="openq">What question is still open?</label><textarea id="openq" rows="2" maxlength="200" required></textarea><button class="btn">Continue the card</button></form>
        <button type="button" class="link" data-open="ibox">Suggest an idea to keep</button>
        <form id="ibox" hidden><label for="idea">What idea is worth keeping?</label><p class="hint">No names and no personal stories. It's kept only if everyone here agrees.</p><textarea id="idea" rows="2" maxlength="200" required></textarea><button class="btn">Ask everyone</button></form></div>
      ${g.length ? `<div class="more">${g.map(k => S.blocked.includes(k) ? `<p class="hint">You blocked ${PEOPLE[k].name}. They don't know.</p>` : `<button type="button" class="link" data-open="block-${k}">Block ${PEOPLE[k].name}</button>
        <form id="block-${k}" data-block="${k}" hidden><p>${PEOPLE[k].name} won't see your new cards or the new conversations you start. This conversation goes on, and they won't be told.</p><button class="btn">Block ${PEOPLE[k].name}</button></form>`).join("")}
        <button type="button" class="link" data-open="rbox">Report</button>
        <form id="rbox" hidden><fieldset class="pick"><legend>Which messages?</legend><p class="hint">Only the ones you choose are sent, to the people who run Lesche. Nobody here is told.</p><div class="opts rep">${t.msgs.map((m,i) => m.w === "me" || m.w === "all" || m.del ? "" : `<label><input type="checkbox" name="rep" value="${i}"><span><b>${PEOPLE[m.w].name}</b> <span data-raw>${esc(reading(m))}</span></span></label>`).join("")}</div></fieldset>
          <p class="warn" id="rnone" role="alert" hidden>Choose at least one message.</p>
          <label for="rnote" style="margin-top:.8rem">Anything to add? (optional)</label><textarea id="rnote" rows="2" maxlength="300"></textarea><button class="btn">Send the report</button></form></div>` : ""}
      <div id="leavebox"><button type="button" class="link" id="leave">Leave this conversation</button></div></div></details>
    <div class="log" id="log" tabindex="0" role="region" aria-label="Messages">
      <ul class="msgs">${t.msgs.map((m,i) => { const again = i && t.msgs[i-1].w === m.w;
        return m.w==="all" ? `<li class="all">${esc(m.t)}</li>` :
        `<li class="${m.w==="me"?"me":""} ${again?"again":""}">${again?`<span class="sr">${m.w==="me"?"You":PEOPLE[m.w].name}</span>`:`<b>${token(m.w)}${m.w==="me"?esc(S.you.nick||"You"):PEOPLE[m.w].name}</b>`}${bubble(m,i)}</li>`; }).join("")}</ul>
      ${q ? `<div class="tip"><b>${PEOPLE[q.w].name} asks to join</b>${bubble(q,"req")}<p class="hint">${CAME[PEOPLE[q.w].how]}. Any one of you can accept. They'll see only what is written from then on.</p><div class="row"><button type="button" class="btn" id="letin">Let ${PEOPLE[q.w].name} in</button><button type="button" class="btn quiet" id="notnow">Not now</button></div></div>`:""}
    </div>
    <button type="button" class="jump" id="jump" hidden>Jump to latest</button>
    <form id="f" class="reply"><label for="m">Your reply</label>
      <div id="ident" role="alert" hidden><p class="warn">This may tell people who you are or where to find you.</p><button type="button" class="link" id="anyway">Send it anyway</button></div>
      <div class="write"><textarea id="m" rows="1" maxlength="1500" required placeholder=" " autocomplete="off"></textarea><button class="btn">Send</button></div></form></div>`;
  let sure = false;
  const log = $("#log"), jump = $("#jump");
  log.scrollTop = log.scrollHeight;
  log.onscroll = () => { if (atEnd()) jump.hidden = true; };
  jump.onclick = () => { log.scrollTop = log.scrollHeight; jump.hidden = true; log.focus({preventScroll:true}); };
  $("#m").oninput = () => { $("#ident").hidden = true; };
  $("#anyway").onclick = () => { sure = true; $("#f").requestSubmit(); };
  $("#f").onsubmit = e => { e.preventDefault(); const v = $("#m").value.trim(); if (!v) return;
    if (IDENT.test(v) && !sure){ $("#ident").hidden = false; return $("#m").focus(); }
    t.msgs.push({w:"me",t:v}); const r = g.length && replies(t), from = g[t.step % g.length]; if (g.length) t.step++; bump(t); save(); redraw(id, true); $("#m").focus({preventScroll:true});
    if (!g.length) return;
    setTimeout(() => { if (!S.talks.includes(t)) return; t.msgs.push({w:from,t:r}); bump(t); save();
      if (location.hash === "#talk/"+id){ redraw(id, false); say(PEOPLE[from].name+": "+said(r, S.lang, PEOPLE[from].he)); } }, 1500); };
  /* Someone who can see this conversation asks to join. Any member can let them in. */
  const next = free(g, t.hide||[], t.no||[]).sort((a,b) => (cardOf(t.card)||{}).by === b ? 1 : (cardOf(t.card)||{}).by === a ? -1 : 0)[0];
  if (!full && !t.shut && !t.req && next && (!g.length || t.step >= g.length + 1)) knock = setTimeout(() => { t.req = {w:next,t:"I'd like to join, if there is room. This question has been with me for a while."}; save(); if (location.hash === "#talk/"+id){ redraw(id, false); say(PEOPLE[next].name+" asks to join."); } }, g.length ? 3200 : 2600);
  if (q){
    $("#letin").onclick = () => { const k = q.w; delete t.req; if (!t.who) t.who = k; else t.more = [...g.slice(1), k]; met(k);
      t.msgs.push({w:"all",t:`You let ${PEOPLE[k].name} in.`},{w:k,t:["Hello. Thank you for letting me in. Where would you like to start?","Hello, both. I've read the card. I'll listen first, and come in when I have something to add.","Hello, everyone. I'm glad there was room for one more. Which part are you stuck on?"][g.length]});
      bump(t); save(); redraw(id, true, true); say(PEOPLE[k].name+" joined."); $("#m").focus({preventScroll:true}); };
    $("#notnow").onclick = () => { t.no = [...(t.no||[]), q.w]; delete t.req; save(); redraw(id, false); say(PEOPLE[q.w].name+" only sees that this is no longer available."); $("#m").focus({preventScroll:true}); };
  }
  if ($("#shut")) $("#shut").onclick = () => { t.shut = !t.shut; delete t.req; t.msgs.push({w:"all",t:t.shut ? "You closed this conversation to new people." : "You opened this conversation to new people."}); save(); redraw(id, true, true); $("#shut").focus(); };
  on("[data-block]","submit", e => { e.preventDefault(); const k = e.target.dataset.block; S.blocked.push(k); save(); redraw(id, false, true); say("Blocked. They won't be told."); });
  if ($("#rbox")) $("#rbox").onsubmit = e => { e.preventDefault(); const picked = [...app.querySelectorAll("[name=rep]:checked")].map(x => t.msgs[x.value]);
    $("#rnone").hidden = !!picked.length; if (!picked.length) return;
    S.reports.push({what:t.what, n:picked.length, copy:picked.map(m => ({w:m.w,t:m.t})), note:$("#rnote").value.trim()}); save();
    $("#rbox").innerHTML = `<p>Report sent. Nobody here was told. In this demo it goes nowhere.</p><p class="hint">You can also leave this conversation, just below.</p>`; say("Report sent. Nobody here was told."); };
  on("[data-ask]","click", e => { asked = +e.target.dataset.ask; redraw(id, false); $("[data-keep]").focus({preventScroll:true}); });
  on("[data-keep]","click", () => { const i = asked; asked = null; redraw(id, false); $(`[data-ask="${i}"]`).focus({preventScroll:true}); });
  on("[data-del]","click", e => { const m = t.msgs[e.target.dataset.del]; m.del = true; m.t = ""; asked = null; save(); redraw(id, false); say("Message deleted"); $("#m").focus({preventScroll:true}); });
  on("[data-orig]","click", e => { const i = e.target.dataset.orig, m = i === "req" ? t.req : t.msgs[i]; m.o = !m.o; save(); redraw(id, false); const b = $(`[data-orig="${i}"]`); if (b) b.focus({preventScroll:true}); });
  on("[data-open]","click", e => { const f = $("#"+e.target.dataset.open); f.hidden = !f.hidden; e.target.setAttribute("aria-expanded", !f.hidden); if (!f.hidden) $("textarea,input,button", f).focus(); });
  $("#qbox").onsubmit = e => { e.preventDefault(); const v = $("#openq").value.trim(); if (!v) return; S.draft = {...fresh().draft, what:v}; save(); go("#card"); };
  $("#ibox").onsubmit = e => { e.preventDefault(); const v = $("#idea").value.trim(); if (!v) return; S.ideas.push(v); t.msgs.push({w:"all",t:`Everyone agreed to keep this idea: “${v}”`}); bump(t); $("#idea").value = ""; $("#ibox").hidden = true; save(); redraw(id, true); say("Everyone agreed. The idea is kept."); };
  const leave = () => { S.talks = S.talks.filter(x => x !== t);
    save(); go(t.own && !about(t.card).length && cardOf(t.card) ? "#wait/"+t.card : "#talks"); };
  const askLeave = () => { $("#leave").onclick = () => { $("#leavebox").innerHTML = `<p>${LEAVE(t)}</p><div class="row"><button type="button" class="btn" id="stay">Stay</button><button type="button" class="link danger" id="really">Leave</button></div>`;
    $("#stay").focus(); $("#really").onclick = leave;
    $("#stay").onclick = () => { $("#leavebox").innerHTML = `<button type="button" class="link" id="leave">Leave this conversation</button>`; askLeave(); $("#leave").focus(); }; }; };
  askLeave();
}
const atEnd = () => { const l = $("#log"); return l.scrollHeight - l.scrollTop - l.clientHeight < 60; };
/* Redraw without losing what the person is typing, reading or has open. */
function redraw(id, toEnd, fresh){
  const end = toEnd || atEnd(), top = $("#log").scrollTop, box = $(".about"), v = toEnd ? "" : $("#m").value;
  const at = document.activeElement, f = at === $("#m"), a = $("#m").selectionStart, z = $("#m").selectionEnd;
  talk(id);
  if (fresh) $(".about").open = box.open; else { $(".about").replaceWith(box); if (box.contains(at)) at.focus({preventScroll:true}); } // keeps half-written forms
  $("#m").value = v;
  if (f){ $("#m").focus({preventScroll:true}); if (!toEnd) $("#m").setSelectionRange(a, z); }
  if (end) $("#log").scrollTop = $("#log").scrollHeight; else { $("#log").scrollTop = top; $("#jump").hidden = false; }
}

function you(){
  const y = S.you, Q = ["What has changed how you see things?","What do you understand that others often get wrong?","What can't you stop wondering about?"];
  app.innerHTML = `<div class="narrow stack"><h1>What you bring</h1>
    <p class="lead">Things you've lived, studied or are curious about. None counts more than another, and this isn't a résumé. Only you ever tell these to anyone.</p>
    <p><a href="#known">What we know about you</a></p>
    <div class="paper half stack">
      ${y.stories.map((s,i)=>`<div class="${i?"story":""}"><label for="s${i}">${Q[Math.min(i,2)]}</label><textarea id="s${i}" data-s="${i}" rows="3" maxlength="600">${esc(s.t)}</textarea>
        <label for="k${i}" style="margin-top:.7rem">What we keep from this</label><p class="hint">Only these few words. Change them if they say too much.</p><input type="text" id="k${i}" data-k="${i}" maxlength="60" value="${esc(s.k||"")}">
        <label for="h${i}" style="margin-top:.9rem">How do you know it?</label><select id="h${i}" data-h="${i}">${HOW.map((u,k)=>`<option value="${k}" ${(s.how||0)===k?"selected":""}>${u}</option>`).join("")}</select>
        <label for="u${i}" style="margin-top:.9rem">How may we use this?</label><select id="u${i}" data-u="${i}">${USE.map(([k,u])=>`<option value="${k}" ${s.use===k?"selected":""}>${u}</option>`).join("")}</select></div>`).join("")}
      ${y.stories.length<5?`<button class="link" id="more">Add another</button>`:""}
      <div class="story stack"><h2>What you tend to believe</h2><p class="hint">Private. We look for people who differ a little, not completely.</p>
      ${BELIEFS.map((b,i)=>`<fieldset class="pick"><legend>${b}</legend><div class="opts">${["Agree","Disagree"].map(a=>`<label><input type="radio" name="b${i}" value="${a}" ${y.beliefs[i]===a?"checked":""}>${a}</label>`).join("")}</div></fieldset>`).join("")}</div>
      <p class="hint">Saved in this browser as you type.</p>
    </div></div>`;
  on("[data-s]","input",e=>{ y.stories[e.target.dataset.s].t = e.target.value; save(); });
  on("[data-s]","change",e=>{ const s = y.stories[e.target.dataset.s]; if (s.t.trim() && !s.k){ s.k = theme(s.t); $("#k"+e.target.dataset.s).value = s.k; save(); } });
  on("[data-k]","input",e=>{ y.stories[e.target.dataset.k].k = e.target.value; save(); });
  on("[data-h]","change",e=>{ y.stories[e.target.dataset.h].how = +e.target.value; save(); });
  on("[data-u]","change",e=>{ y.stories[e.target.dataset.u].use = +e.target.value; save(); });
  BELIEFS.forEach((_,i)=>on(`[name=b${i}]`,"change",e=>{ y.beliefs[i]=e.target.value; save(); }));
  if ($("#more")) $("#more").onclick = () => { y.stories.push({t:"",use:0,how:0}); save(); you(); $(`#s${y.stories.length-1}`).focus(); };
}

/* Deleting takes effect at once, but can be undone until the person leaves the page. */
const undoBar = document.getElementById("undo");
function undoable(){
  const before = JSON.stringify(S); undoBar.hidden = false;
  document.getElementById("undobtn").onclick = () => { S = JSON.parse(before); save(); undoBar.hidden = true; render(); say("Restored."); app.focus({preventScroll:true}); };
}

function known(){
  const y = S.you, rows = [];
  const group = (title, note, items) => `<section class="group"><h2>${title}</h2><p class="hint">${note}</p>${items.length ? `<ul class="known">${items.map(([text, sub, del, verb="Delete"]) => {
    rows.push(del); return `<li><div><p>${esc(text)}</p>${sub?`<p class="hint">${esc(sub)}</p>`:""}</div><button class="link" data-del="${rows.length-1}" aria-label="${verb}: ${esc(text)}">${verb}</button></li>`; }).join("")}</ul>` : `<p class="none">Nothing kept.</p>`}</section>`;
  const cut = a => x => { const i = a.indexOf(x); if (i > -1) a.splice(i, 1); };
  const dropTalk = t => cut(S.talks)(t);
  app.innerHTML = `<div class="narrow stack"><h1>What we know about you</h1>
    <p class="lead">We don't ask who you are. We keep only what you approve, this page shows all of it, and you can delete it anytime.</p>
    <div class="paper sheet">
      <section class="group"><label for="nick"><span class="h2">Nickname</span></label><p class="hint">What people see in a conversation. Please don't use your full name.</p><input type="text" id="nick" maxlength="24" value="${esc(y.nick||"")}"></section>
      ${group("Themes","Used to find people for a question. They never see why you were chosen.", kept().map(s => [s.k, HOW[s.how||0], () => { y.stories.splice(s.i,1); if (!y.stories.length) y.stories.push({t:"",use:0,how:0}); }]))}
      ${group("Beliefs","Used only for matching, and never shown to anyone.", BELIEFS.map((b,i) => [b,i]).filter(([,i]) => y.beliefs[i]).map(([b,i]) => [b, y.beliefs[i], () => { y.beliefs[i] = ""; }]))}
      ${group("Open cards","Visible to people who may want to talk about them.", S.mine.map(c => [c.what, "", () => cut(S.mine)(c)]))}
      ${group("Conversations","Kept in full, so you can come back to them. Seen only by the people in them.", S.talks.map(t => [t.what, t.who ? `With ${names(t)}` : "Only you so far", () => dropTalk(t)]))}
      ${group("Ideas you agreed to share","No names attached. Later they can help other people prepare.", S.ideas.map(x => [x, "Everyone in the talk agreed", () => cut(S.ideas)(x)]))}
      ${group("People you blocked","They don't see your new cards or the new conversations you start, and they were never told.", S.blocked.map(k => [PEOPLE[k].name, "", () => cut(S.blocked)(k), "Unblock"]))}
      ${group("Reports you sent","A copy of the messages you chose, kept until the report is closed. The other people were never told.", S.reports.map(r => [r.what, r.n === 1 ? "1 message" : r.n+" messages", () => cut(S.reports)(r), "Withdraw"]))}
      ${group("Contact","Used only to tell you when someone accepts your card. Kept apart from everything else.", [])}
    </div>
    <h2>What we never ask for</h2><p>Your real name, photo, employer, exact age or address.</p>
    <h2>What we can't promise</h2><p>People may recognize you from what you choose to tell them. We warn you before you send details that could identify you.</p>
    <p>Whoever runs the servers could technically reach what is stored. No page or tool of ours opens your conversations.</p>
    <h2>What we won't tell you</h2><p>Anyone can block or report someone. If that happens to you, we keep it from you, to protect them. A report includes a copy of the messages chosen, even if they are deleted later.</p>
    <div id="all"><button class="btn quiet" id="wipe">Delete everything</button></div></div>`;
  $("#nick").oninput = e => { y.nick = e.target.value; save(); };
  on("[data-del]","click",e => { undoable(); rows[e.target.dataset.del](); save(); render(); say("Deleted. You can undo this."); app.focus({preventScroll:true}); });
  $("#wipe").onclick = () => { $("#all").innerHTML = `<p style="margin-bottom:.8rem">This deletes your themes, cards, conversations and ideas. It can't be undone.</p><div class="row"><button class="btn" id="sure">Delete everything</button><button class="btn quiet" id="keepit">Keep it</button></div>`;
    $("#keepit").focus(); $("#keepit").onclick = () => known(); $("#sure").onclick = () => { S = {...fresh(), lang:S.lang}; save(); undoBar.hidden = true; render(); say("Everything was deleted."); scrollTo(0,0); }; };
}

/* ---------- routing ---------- */
const foryou = () => cards(true);
const R = {foryou,known,start,card,wait,cards,join,new:another,talks,talk,you};
function render(){
  clearTimeout(timer); clearTimeout(knock); asked = null;
  const [name,id] = (location.hash.slice(1) || "start").split("/");
  name === "cards" ? cards() : (R[name] || start)(id);
  document.body.classList.toggle("intalk", !!$(".talk"));
  const tab = {foryou:"cards",cards:"cards",card:"cards",join:"cards",wait:"cards",new:"talks",talks:"talks",talk:"talks",you:"you",known:"you"}[name];
  document.querySelectorAll("header nav a").forEach(a => a.hash === "#"+tab ? a.setAttribute("aria-current","page") : a.removeAttribute("aria-current"));
  count();
}
/* accepted cards you haven't opened yet, and invitations */
function count(){
  document.getElementById("count").textContent = S.mine.filter(c => c.news).length + (S.invite && !S.talks.some(t => t.card === "o1") ? 1 : 0) || "";
}
addEventListener("hashchange", () => { if (location.hash === "#app") return app.focus(); undoBar.hidden = true; render(); scrollTo(0,0); app.focus({preventScroll:true}); });
document.getElementById("reset").onclick = () => { S = {...fresh(), lang:S.lang}; save(); go("#start"); };
/* language */
const pick = document.getElementById("lang");
pick.innerHTML = Object.entries(LANGS).map(([k,v]) => `<option value="${k}" lang="${k}">${v}</option>`).join("");
pick.value = S.lang;
pick.onchange = () => { S.lang = pick.value; save(); setLang(); render(); };
new MutationObserver(list => { for (const m of list) for (const n of m.addedNodes) localize(n); }).observe(document.body, {childList:true, subtree:true});
setLang();
render();
