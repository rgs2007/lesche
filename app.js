"use strict";
/* Lesche mock: no server, no AI. Matching and replies are scripted here. */
const KEY = "lesche-mock-1";
const PEOPLE = {
  ines: { name:"Inês", how:0, style:"Likes to go deep, replies slowly", open:"left leave stable job career country moved move immigrant immigrated abroad begin again start starting over change changed new",
    story:"I closed my shop at 48 and moved to a country where I didn't speak the language. For two years I was sure I'd been wrong." },
  tomas: { name:"Tomás", how:1, style:"Asks more than he tells", open:"father dad parent parents children child kids raise raised family son daughter divorce alone single",
    story:"I've studied how families talk for years. I still get it wrong at my own table, so I try not to lecture." },
  ruth: { name:"Ruth", how:0, style:"Direct and warm", open:"old older age aging retired sick ill care caring caregiver grief loss lost death died mother faith religion believe god church",
    story:"I looked after my mother for six years. People told me I was strong. I was mostly tired, and that taught me more." },
  deji: { name:"Deji", how:2, style:"Thinks out loud, short messages", open:"money poor rich debt work business failed fail small town city friends lonely loneliness young school technology ai",
    story:"I haven't lived this or studied it. I just can't stop asking people about it, and the answers never match." }
};
const OPEN = [
  { id:"o1", by:"ines", what:"Is it worth starting over at 50?", premises:"Money matters, but it isn't the main point.", goal:["Learn","Support"], result:"Two or three things to consider before deciding.", who:"People who left a stable life, or nearly did." },
  { id:"o2", by:"tomas", what:"Should you let your children see you struggle?", premises:"We both want them to be all right.", goal:"Debate", result:"The best argument against what I do now.", who:"Anyone who has studied this, or remembers it as a child." },
  { id:"o3", by:"ruth", what:"What do you say to someone who is grieving?", premises:"There is no perfect sentence.", goal:"Support", result:"To stop avoiding a friend.", who:"Anyone. You don't need to have lost someone." },
  { id:"o4", by:"deji", what:"How could a street become a place where neighbors talk?", premises:"No budget, and nobody in charge.", goal:["Create","Learn"], result:"One small thing to try this month.", who:"Anyone curious about why some places feel close." }
];
const GOALS = ["Learn","Debate","Create","Support"];
const WANT = {Learn:"learn",Debate:"debate",Create:"create something",Support:"find support"};
const OTHER = "Something else";
const sentence = a => new Intl.ListFormat("en").format(a);
/* A card can mix several kinds of talk; OTHER carries the person's own words. */
/* A long text is never kept; only a short theme the person approves. */
const THEMES = [[/country|abroad|moved|immigra|city/i,"Started again in a new place"],[/job|career|work|business|compan/i,"Changed direction in work"],[/child|son|daughter|kids|parent|mother|father|family/i,"Family and care"],[/lost|loss|died|death|grie/i,"Living with loss"],[/god|faith|church|relig|spirit/i,"Faith and doubt"],[/sick|ill|health|hospital/i,"Health and limits"],[/wonder|curious|why/i,"Asking why"]];
const theme = t => { const x = THEMES.find(([r]) => r.test(t)); return x ? x[1] : "Something that changed my view"; };
const kept = () => S.you.stories.map((s,i) => ({...s,i})).filter(s => s.k && s.use !== 2);
const IDENT = /[\w.+-]+@[\w-]+\.\w|(\+?\d[\s().-]?){9,}|\b(my name is|my full name|i live (in|at|on)|i work (at|for)|my address)\b/i;
const arr = g => Array.isArray(g) ? g : g ? [g] : [];
const kinds = c => arr(c.goal).map(g => g === OTHER ? (c.other || "").trim() || OTHER : g);
const HOW = ["Lived it","Studied it","Curious about it"];
const CAME = ["Has lived it","Has studied it","Is curious about it"];
const USE = ["Use for matching only","The guide may remind me of it","Don't use"];
const BELIEFS = ["Most people can change if they want to","Family comes before personal plans","Some questions are better left alone"];

const fresh = () => ({ draft:{what:"",premises:"",goal:[],other:"",result:"",who:"",how:[]}, mine:[], talks:[], ideas:[], n:1, invite:true,
  you:{ nick:"", stories:[{t:"",use:0,how:0}], beliefs:["","",""], depth:"" } });
let S = fresh();
try { const x = JSON.parse(localStorage.getItem(KEY)); if (x && x.you){ S = Object.assign(fresh(), x); S.draft = {...fresh().draft, ...S.draft, goal:arr(S.draft.goal)}; } } catch(e){}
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
  ${c.who||(c.how||[]).length?`<dt>Who do you want to talk with?</dt><dd>${esc(c.who||"")}${(c.how||[]).length?`${c.who?"<br>":""}Ideally: ${c.how.map(i=>HOW[i].toLowerCase()).join(", or ")}`:""}</dd>`:""}</dl>`;

/* "Who" is compared with profiles only, never with the subject. */
function findPerson(who, how=[]){
  const w = who.toLowerCase().match(/[a-z]{3,}/g) || [];
  let best = null, top = 0;
  for (const id in PEOPLE){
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
      <a class="link" href="#cards">Or answer another person's card</a>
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

const pushy = t => /\b(convince|persuade|prove|make (them|him|her|people) (see|agree|admit)|i'?m right|win)\b/i.test(t);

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
    if (!d.goal.length) d.goal = [/\b(should|better|wrong|right|worse)\b/.test(q) ? "Debate" : /\b(create|build|design|invent|make|could)\b/.test(q) ? "Create" : /\b(cope|grief|griev|alone|afraid|lonely)/.test(q) ? "Support" : "Learn"];
    d.premises = d.premises || "We are all here to think, and nobody has to be the expert.";
    d.result = d.result || {Learn:"Two or three things I hadn't considered.",Debate:"The strongest argument against what I think now.",Create:"One small thing to try this month.",Support:"To feel less alone with this."}[d.goal[0]] || "Something I didn't have when we started.";
    d.who = d.who || "Anyone who has lived this, studied it or keeps wondering about it.";
    save(); card(); say("Draft added. Change anything that isn't true for you."); $("#premises").focus();
  };
  $("#f").onsubmit = e => { e.preventDefault(); if (!d.what.trim()) return $("#what").focus();
    const id = "m" + S.n++; S.mine.push({ id, ...d, state:"open", first:findPerson(d.who, d.how) });
    S.draft = fresh().draft; save(); go("#wait/" + id); };
  warn();
}

let timer;
function wait(id){
  const c = S.mine.find(x => x.id === id); if (!c) return go("#start");
  if (c.state === "talking") return go("#talk/" + c.talk);
  if (c.match) return matched(c);
  const quick = !!c.first;
  app.innerHTML = `<div class="narrow stack">
    <h1>${quick ? "Looking for people" : "Nobody fits yet"}</h1>
    <p class="lead">${quick ? "You can start as soon as one person fits. Others can join later." : "Your card stays open. You can leave, and we'll tell you when the first person fits. Each day we look a little wider."}</p>
    <div class="paper half"><p class="what">${esc(c.what)}</p>${details(c)}</div>
    ${quick ? "" : `<div class="row"><button class="btn" id="skip">Skip ahead two days</button><a class="btn quiet" href="#cards">Answer a card while you wait</a></div>`}
    <button class="link" id="close">Close this card</button></div>`;
  const find = (p, wide) => { c.match = p; c.wide = wide; save(); if (location.hash === "#wait/" + id) matched(c, true); };
  if (quick) timer = setTimeout(() => find(c.first, false), 2200);
  else $("#skip").onclick = () => find(["ruth","deji","ines","tomas"][S.n % 4], true);
  $("#close").onclick = () => { S.mine = S.mine.filter(x => x !== c); save(); go("#cards"); };
}

function matched(c, anim){
  clearTimeout(timer);
  const p = PEOPLE[c.match];
  app.innerHTML = `<div class="narrow stack">
    <h1>${p.name} fits your card</h1>
    <p class="lead">${c.wide ? "Not an exact fit for who you described, but open to your question. You can start now, and up to two more people can join later." : "They fit who you described. You can start now, and up to two more people can join later."}</p>
    <div class="${anim?"joining":""}">
      <div class="paper half"><p class="what">${esc(c.what)}</p>${details(c)}</div>
      <div class="other stack"><h2>${p.name}</h2><dl>
        <dt>What brings them to it</dt><dd>${CAME[p.how]}</dd>
        <dt>About what you take as given</dt><dd>${c.premises ? "Accepts it as a starting point." : "You left this open, and so do they."}</dd>
        <dt>Would like to leave with</dt><dd>A reason to look at my own answer again.</dd>
        <dt>Style</dt><dd>${p.style}</dd></dl>
        <div class="row"><button class="btn" id="yes">Start talking</button><button class="btn quiet" id="no">Not this time</button></div>
        <p>If you pass, ${p.name} only sees that the card is no longer available.</p></div>
    </div></div>`;
  if (anim) say(p.name + " fits your card.");
  $("#yes").onclick = () => { const t = newTalk(c, c.match, true); c.state = "talking"; c.talk = t.id; save(); go("#talk/" + t.id); };
  $("#no").onclick = () => { c.match = null; c.first = null; save(); wait(c.id); };
}

function cards(){
  const taken = S.talks.map(t => t.from);
  const invited = S.invite && !taken.includes("o1");
  const list = OPEN.filter(o => !taken.includes(o.id) && !(invited && o.id === "o1"));
  const mine = S.mine.filter(c => c.state === "open").sort((x,y) => !!y.match - !!x.match);
  app.innerHTML = `<h1>Cards</h1>
  ${mine.length ? `<section class="first"><h2>Your cards</h2><ul class="convs">${mine.map(c => c.match
      ? conv("#wait/"+c.id, c.what, "", `<p class="with">${people([c.match])}<b>${PEOPLE[c.match].name} fits your card</b></p><span class="btn">See ${PEOPLE[c.match].name}'s half</span>`)
      : conv("#wait/"+c.id, c.what, `<p class="hint">Looking for people</p>`)).join("")}</ul></section>` : ""}
  ${invited ? `<section class="stack invite"><h2>Someone would like to talk with you</h2>
    <p class="what">${esc(OPEN[0].what)}</p>
    <p>We never say which part of your profile made you a fit.</p>
    <div class="row"><a class="btn" href="#join/o1">Read the card</a><button class="btn quiet" id="noinv">Not now</button></div></section>`:""}
  <section><h2>Cards from other people</h2><p>One person is enough to start each of these. Up to four can take part.</p>
    ${list.length ? `<div class="grid">${list.map(o=>`<article class="paper half stack"><h3>${esc(o.what)}</h3>
      <p class="by">${token(o.by)}${esc(PEOPLE[o.by].name)} wants to ${sentence(arr(o.goal).map(g=>WANT[g]))}</p>
      <dl><dt>Who they want to talk with</dt><dd>${esc(o.who)}</dd></dl>
      <a class="btn" href="#join/${o.id}">Read the card</a></article>`).join("")}</div>`
    : `<p style="margin-top:1.5rem">You've answered every card here. <a href="#start">Write your own</a>.</p>`}</section>`;
  const b = $("#noinv"); if (b) b.onclick = () => { S.invite = false; save(); cards(); };
}

function join(id){
  const o = OPEN.find(x => x.id === id); if (!o) return go("#cards");
  const name = PEOPLE[o.by].name;
  app.innerHTML = `<div class="narrow stack"><h1>${name}'s card</h1>
    <div><div class="paper half"><p class="what">${esc(o.what)}</p>${details(o)}</div>
    <form class="other stack" id="f"><h2>Your half</h2>
      <fieldset class="pick"><legend>“${esc(o.premises)}” Can you start from there?</legend>
        <div class="opts" style="color:var(--ink)"><label><input type="radio" name="p" value="accept" checked>Yes</label><label><input type="radio" name="p" value="question">I'd question it</label></div></fieldset>
      <fieldset class="pick"><legend>What brings you to it?</legend><div class="opts three" style="color:var(--ink)">
        ${HOW.map((h,i)=>`<label><input type="checkbox" name="mine" value="${i}">${h}</label>`).join("")}</div></fieldset>
      <div><label for="r">What would you like to leave with?</label><input type="text" id="r" maxlength="200"></div>
      <div class="row"><button class="btn">Start talking</button><a class="btn quiet" href="#cards">Not for me</a></div></form></div></div>`;
  $("#f").onsubmit = e => { e.preventDefault();
    const t = newTalk(o, o.by, false); t.from = o.id; t.myResult = $("#r").value.trim();
    if ($("[name=p]:checked").value === "question") t.msgs.push({w:"all",t:`You'd like to question what the card takes as given. ${name} is open to that.`});
    S.invite = S.invite && o.id !== "o1"; save(); go("#talk/" + t.id); };
}

function newTalk(c, who, own){
  const p = PEOPLE[who];
  const t = { id:"t"+S.n++, who, own, what:c.what, premises:c.premises, goal:kinds(c), result:own?c.result:"", step:0, tip:0, msgs:[
    {w:"all",t:"You can all reply whenever it suits you."},
    {w:who,t: own ? "Hello. Your question stayed with me. What made it come up for you now?" : "Thank you for answering. "+p.story+" What comes to mind when you read my question?"}] };
  S.talks.unshift(t); return t;
}

const TIPS = [
  "Is there something you've lived, learned or wondered about that they may not know? A short example often helps more than an opinion.",
  "Before you answer, try saying back what you heard in one sentence.",
  "You've been on this for a while. Is it getting closer to what you wanted to leave with?"
];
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
   Its shape shows where it stands: half a card is waiting, two halves have found each other, a whole pale card is finished. */
const people = keys => `<span class="tokens">${keys.map(token).join("")}</span>`;
const conv = (href, what, first, second="") => `<li><a class="conv" href="${href}"><div class="paper half"><p class="what">${esc(what)}</p>${first}</div>${second?`<div class="other">${second}</div>`:""}</a></li>`;

function talks(old){
  const done = S.talks.filter(t => t.done), now = S.talks.filter(t => !t.done), waiting = S.mine.some(c => c.state === "open");
  const last = t => { const m = t.msgs[t.msgs.length-1]; return m.w === "all" ? m.t : `${m.w === "me" ? "You" : PEOPLE[m.w].name}: ${m.t}`; };
  const items = old
    ? done.map(t => `<li><a class="conv whole" href="#end/${t.id}"><p class="what">${esc(t.what)}</p><p class="with">${people(group(t))}With ${names(t)}</p>${t.line?`<p class="hint">Still open: ${esc(t.line)}</p>`:""}${t.closed?"":`<p class="go">Say how it went</p>`}</a></li>`)
    : now.map(t => conv("#talk/"+t.id, t.what, "", `<p class="with">${people(group(t))}<b>With ${names(t)}</b></p><p class="last" dir="auto">${esc(last(t))}</p>`));
  app.innerHTML = `<h1>Conversations</h1>
    <nav class="tabs" aria-label="Conversations"><a href="#talks" ${old?"":'aria-current="page"'}>Now <span>${now.length}</span></a><a href="#finished" ${old?'aria-current="page"':""}>Finished <span>${done.length}</span></a></nav>
    ${items.length ? `<ul class="convs">${items.join("")}</ul>` : old ? `<p class="lead">Nothing finished yet. Conversations come here when you finish them.</p>`
      : `<p class="lead">No conversations yet. One begins when you and someone else start talking about a card.</p><p style="margin-top:1.2rem"><a class="btn" href="${waiting?"#cards":"#start"}">${waiting?"See your cards":"Write a card"}</a></p>`}`;
}
const group = t => [t.who, ...(t.more || (t.third ? [t.third] : []))];
const names = t => new Intl.ListFormat("en").format(group(t).map(k => PEOPLE[k].name));

/* A torn token per person, so people in a group are easy to tell apart. */
const token = k => k === "me" ? "" : `<span class="token ${k}" aria-hidden="true">${PEOPLE[k].name[0]}</span>`;
const wide = matchMedia("(min-width:60rem)");
const LEAVE = own => own ? "This deletes the conversation. Your card goes back to looking for people." : "This deletes the conversation.";

function talk(id){
  const t = S.talks.find(x => x.id === id); if (!t) return go("#talks");
  if (t.done) return end(id);
  const p = PEOPLE[t.who], tip = t.tip < t.step + 1 && TIPS[t.step], full = group(t).length > 2;
  const want = t.own ? t.result : t.myResult;
  document.body.classList.add("intalk"); // sizes the message list before it scrolls to the end
  app.innerHTML = `<div class="paper talk">
    <div class="talktop">
      <div class="bar"><a class="back" href="#talks"><svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M12.5 4 6.5 10l6 6" fill="none" stroke="currentColor" stroke-width="2"/></svg>Conversations</a>
        <button type="button" class="link" id="fin">Finish</button></div>
      <h1 class="what">${esc(t.what)}</h1>
      <div class="who"><span class="tokens">${group(t).map(token).join("")}</span><p class="hint">With ${names(t)}. ${group(t).length+1} of up to 4 people.</p>
        ${t.step>=1 && !full ? `<button type="button" class="link" id="third">Let another person join</button>`:""}</div>
    </div>
    <details class="about" ${wide.matches?"open":""}><summary>The card</summary><div class="aboutin"><dl>
      ${t.premises?`<dt>What we take as given</dt><dd>${esc(t.premises)}</dd>`:""}
      ${arr(t.goal).length?`<dt>Kind of talk</dt><dd>${esc(sentence(arr(t.goal)))}</dd>`:""}
      ${want?`<dt>What you'd like to leave with</dt><dd>${esc(want)}</dd>`:""}</dl>
      <div id="leavebox"><button type="button" class="link" id="leave">Leave this conversation</button></div></div></details>
    <div class="log" id="log" tabindex="0" role="region" aria-label="Messages">
      <ul class="msgs">${t.msgs.map((m,i) => { const again = i && t.msgs[i-1].w === m.w;
        return m.w==="all" ? `<li class="all">${esc(m.t)}</li>` :
        `<li class="${m.w==="me"?"me":""} ${again?"again":""}">${again?`<span class="sr">${m.w==="me"?"You":PEOPLE[m.w].name}</span>`:`<b>${token(m.w)}${m.w==="me"?esc(S.you.nick||"You"):PEOPLE[m.w].name}</b>`}<p dir="auto">${esc(m.t)}</p></li>`; }).join("")}</ul>
      ${tip ? `<div class="tip"><b>The guide, only to you</b><p>${tip}</p><button type="button" class="link" id="hide">Hide this</button></div>`:""}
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
    t.msgs.push({w:"me",t:v}); const r = replies(t), from = group(t)[t.step % group(t).length]; t.step++; save(); redraw(id, true); $("#m").focus({preventScroll:true});
    setTimeout(() => { if (!S.talks.includes(t) || t.done) return; t.msgs.push({w:from,t:r}); save();
      if (location.hash === "#talk/"+id){ redraw(id, false); say(PEOPLE[from].name+": "+r); } }, 1500); };
  if (tip) $("#hide").onclick = () => { t.tip = t.step + 1; save(); redraw(id, false); $("#m").focus({preventScroll:true}); };
  $("#fin").onclick = () => { t.done = true; save(); go("#end/"+id); };
  const leave = () => { S.talks = S.talks.filter(x => x !== t);
    const c = S.mine.find(x => x.talk === t.id); if (c){ c.state="open"; c.match=null; c.first=null; c.talk=null; }
    save(); go(c ? "#wait/"+c.id : "#talks"); };
  const askLeave = () => { $("#leave").onclick = () => { $("#leavebox").innerHTML = `<p>${LEAVE(t.own)}</p><div class="row"><button type="button" class="btn" id="stay">Stay</button><button type="button" class="link danger" id="really">Leave and delete</button></div>`;
    $("#stay").focus(); $("#really").onclick = leave;
    $("#stay").onclick = () => { $("#leavebox").innerHTML = `<button type="button" class="link" id="leave">Leave this conversation</button>`; askLeave(); $("#leave").focus(); }; }; };
  askLeave();
  if ($("#third")) $("#third").onclick = () => { const g = group(t), who = names(t), k = Object.keys(PEOPLE).find(x => !g.includes(x)), n = PEOPLE[k].name;
    t.more = [...g.slice(1), k];
    t.msgs.push({w:"all",t:`${who} agreed too, so ${n} joined.`},{w:k,t: g.length === 1 ? "Hello, both. I've read the card. I'll listen first, and come in when I have something to add." : "Hello, everyone. I'm glad there was room for one more. Which part are you stuck on?"}); save(); redraw(id, true); say(n + " joined."); $("#log").focus({preventScroll:true}); };
}
const atEnd = () => { const l = $("#log"); return l.scrollHeight - l.scrollTop - l.clientHeight < 60; };
/* Redraw without losing what the person is typing, reading or has open. */
function redraw(id, toEnd){
  const end = toEnd || atEnd(), top = $("#log").scrollTop, open = $(".about").open, v = toEnd ? "" : $("#m").value;
  const f = document.activeElement === $("#m"), a = $("#m").selectionStart, z = $("#m").selectionEnd, leaving = !!$("#really");
  talk(id); $(".about").open = open; $("#m").value = toEnd && !v ? $("#m").value : v;
  if (f){ $("#m").focus({preventScroll:true}); if (!toEnd) $("#m").setSelectionRange(a, z); }
  if (leaving) $("#leave").click();
  if (!end){ $("#log").scrollTop = top; $("#jump").hidden = false; }
}

function end(id){
  const t = S.talks.find(x => x.id === id); if (!t) return go("#talks");
  if (!Array.isArray(t.again)) t.again = t.again === "Yes" ? [t.who] : [];
  const want = t.own ? t.result : t.myResult;
  if (t.closed){
    app.innerHTML = `<div class="narrow stack"><h1>${t.again.length ? `You and ${new Intl.ListFormat("en").format(t.again.map(k=>PEOPLE[k].name))} want to talk again` : "This conversation is closed"}</h1>
      <p class="lead">${t.again.length ? "Bring a new question, or invite someone new along." : "Your answers stay private."}</p>
      ${t.line?`<div class="paper half stack"><p class="hint">Still open</p><p class="what">${esc(t.line)}</p><button class="btn" id="next">Make this a new card</button></div>`:""}
      <a class="btn ${t.line?"quiet":""}" href="#start">Write a card</a>
      <p><a href="#known">See what we know about you</a></p></div>`;
    if (t.line) $("#next").onclick = () => { S.draft = {...fresh().draft, what:t.line}; save(); go("#card"); };
    return;
  }
  app.innerHTML = `<form class="narrow stack" id="f"><h1>Before you go</h1><p class="lead">You can skip any of these.</p>
    <div class="paper half stack">
      <fieldset class="pick"><legend>${want?`You wanted: “${esc(want)}” Did you get it?`:"Did you get what you came for?"}</legend><div class="opts">
        ${["Yes","Partly","No","Something else"].map(x=>`<label><input type="radio" name="got" value="${x}">${x}</label>`).join("")}</div></fieldset>
      <div><label for="line">What question is still open?</label><p class="hint">It can become your next card.</p><textarea id="line" rows="2" maxlength="200"></textarea></div>
      <fieldset class="pick"><legend>Who would you talk with again?</legend><p class="hint">They only find out if they choose you too.</p><div class="opts">
        ${group(t).map(k=>`<label><input type="checkbox" name="again" value="${k}">${PEOPLE[k].name}</label>`).join("")}</div></fieldset>
      ${t.step > 1 ? `<fieldset class="pick"><legend>May we keep one idea from this talk?</legend><p class="hint">No names and no personal stories. It's kept only if everyone agrees, and no answer means no.</p>
        <label for="idea" class="sr">The idea</label><textarea id="idea" rows="2" maxlength="200">Trying something small can teach more than waiting to be sure.</textarea><div class="opts">
        ${["Yes","No"].map(x=>`<label><input type="radio" name="keep" value="${x}">${x}</label>`).join("")}</div></fieldset>`:""}
      <button class="btn">Close the conversation</button></div></form>`;
  $("#f").onsubmit = e => { e.preventDefault(); const v = n => ($(`[name=${n}]:checked`)||{}).value || "";
    t.got = v("got"); t.again = [...app.querySelectorAll("[name=again]:checked")].map(e => e.value); t.line = $("#line").value.trim(); t.closed = true;
    if (v("keep") === "Yes" && $("#idea").value.trim()) S.ideas.push($("#idea").value.trim());
    save(); render(); };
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
        <label for="u${i}" style="margin-top:.9rem">How may we use this?</label><select id="u${i}" data-u="${i}">${USE.map((u,k)=>`<option value="${k}" ${s.use===k?"selected":""}>${u}</option>`).join("")}</select></div>`).join("")}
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
  const group = (title, note, items) => `<section class="group"><h2>${title}</h2><p class="hint">${note}</p>${items.length ? `<ul class="known">${items.map(([text, sub, del]) => {
    rows.push(del); return `<li><div><p>${esc(text)}</p>${sub?`<p class="hint">${esc(sub)}</p>`:""}</div><button class="link" data-del="${rows.length-1}" aria-label="Delete: ${esc(text)}">Delete</button></li>`; }).join("")}</ul>` : `<p class="none">Nothing kept.</p>`}</section>`;
  const cut = a => x => { const i = a.indexOf(x); if (i > -1) a.splice(i, 1); };
  const dropTalk = t => { cut(S.talks)(t); S.mine = S.mine.filter(c => c.talk !== t.id); };
  app.innerHTML = `<div class="narrow stack"><h1>What we know about you</h1>
    <p class="lead">We don't ask who you are. We keep only what you approve, this page shows all of it, and you can delete it anytime.</p>
    <div class="paper sheet">
      <section class="group"><label for="nick"><span class="h2">Nickname</span></label><p class="hint">What people see in a conversation. Please don't use your full name.</p><input type="text" id="nick" maxlength="24" value="${esc(y.nick||"")}"></section>
      ${group("Themes","Used to find people for a question. They never see why you were chosen.", kept().map(s => [s.k, HOW[s.how||0], () => { y.stories.splice(s.i,1); if (!y.stories.length) y.stories.push({t:"",use:0,how:0}); }]))}
      ${group("Beliefs","Used only for matching, and never shown to anyone.", BELIEFS.map((b,i) => [b,i]).filter(([,i]) => y.beliefs[i]).map(([b,i]) => [b, y.beliefs[i], () => { y.beliefs[i] = ""; }]))}
      ${group("Open cards","Visible to people who may want to talk about them.", S.mine.filter(c => c.state === "open").map(c => [c.what, "", () => cut(S.mine)(c)]))}
      ${group("Conversations","Kept in full, so you can come back to them. Seen only by the people in them.", S.talks.map(t => [t.what, `With ${names(t)}`, () => dropTalk(t)]))}
      ${group("Ideas you agreed to share","No names attached. Our guide can use them to help other people prepare.", S.ideas.map(x => [x, "Everyone in the talk agreed", () => cut(S.ideas)(x)]))}
      ${group("Contact","Used only to tell you when people fit your card. Kept apart from everything else.", [])}
    </div>
    <h2>What we never ask for</h2><p>Your real name, photo, employer, exact age or address.</p>
    <h2>What we can't promise</h2><p>People may recognize you from what you choose to tell them. We warn you before you send details that could identify you.</p>
    <div id="all"><button class="btn quiet" id="wipe">Delete everything</button></div></div>`;
  $("#nick").oninput = e => { y.nick = e.target.value; save(); };
  on("[data-del]","click",e => { undoable(); rows[e.target.dataset.del](); save(); render(); say("Deleted. You can undo this."); app.focus({preventScroll:true}); });
  $("#wipe").onclick = () => { $("#all").innerHTML = `<p style="margin-bottom:.8rem">This deletes your themes, cards, conversations and ideas. It can't be undone.</p><div class="row"><button class="btn" id="sure">Delete everything</button><button class="btn quiet" id="keepit">Keep it</button></div>`;
    $("#keepit").focus(); $("#keepit").onclick = () => known(); $("#sure").onclick = () => { S = fresh(); save(); undoBar.hidden = true; render(); say("Everything was deleted."); scrollTo(0,0); }; };
}

/* ---------- routing ---------- */
const finished = () => talks(true);
const R = {finished,known,start,card,wait,cards,join,talks,talk,end,you};
function render(){
  clearTimeout(timer);
  const [name,id] = (location.hash.slice(1) || "start").split("/");
  name === "talks" ? talks() : (R[name] || start)(id);
  document.body.classList.toggle("intalk", !!$(".talk"));
  const tab = {finished:"talks",cards:"cards",card:"cards",join:"cards",wait:"cards",talks:"talks",talk:"talks",end:"talks",you:"you",known:"you"}[name];
  document.querySelectorAll("header nav a").forEach(a => a.hash === "#"+tab ? a.setAttribute("aria-current","page") : a.removeAttribute("aria-current"));
  const n = S.mine.filter(c => c.state === "open" && c.match).length; // cards that someone fits
  document.getElementById("count").textContent = n || "";
}
addEventListener("hashchange", () => { if (location.hash === "#app") return app.focus(); undoBar.hidden = true; render(); scrollTo(0,0); app.focus({preventScroll:true}); });
document.getElementById("reset").onclick = () => { S = fresh(); save(); go("#start"); };
render();
