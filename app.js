"use strict";
const $=id=>document.getElementById(id);
const form=$("player-form"), draw=$("draw"), custom=$("custom-size"), result=$("result");
const key="mesa-mezclada-lista-v1",activeKey="frikiland-partida-v1",colors=["#d6f1e4","#ffe0cc","#ebdeff","#dbeafd","#f7d8eb","#fff0bc"];
const {capacities,partition,signature}=Reparto;
const uid=()=>globalThis.crypto?.randomUUID?.()||`p${Date.now()}-${Math.random().toString(36).slice(2)}`;
const choice=name=>document.querySelector(`input[name=${name}]:checked`).value;
function clean(p){return p&&typeof p.id==="string"&&typeof p.name==="string"&&p.name.trim().length>0;}
let people=[],active=new Set();
try{const a=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(a))people=a.filter(clean).slice(0,100);const x=JSON.parse(localStorage.getItem(activeKey)||"null");active=new Set(Array.isArray(x)?x:people.map(p=>p.id));}catch{active=new Set(people.map(p=>p.id));}
let teamCount=2,edit=null,previous="",teams=[];
const playing=()=>people.filter(p=>active.has(p.id));
const text=(tag,copy,cls)=>{const x=document.createElement(tag);x.textContent=copy;if(cls)x.className=cls;return x;};
const say=s=>{$("status").textContent=s;};
const save=()=>{try{localStorage.setItem(key,JSON.stringify(people));localStorage.setItem(activeKey,JSON.stringify([...active]));}catch{$("status").classList.remove("visually-hidden");say("Este navegador no permite guardar la lista.");}};
function clearPick(){$("picked").hidden=true;$("picked").dataset.player="";$("pick").textContent="Elegir al azar";}
function clearResult(){clearPick();result.hidden=true;teams=[];previous="";draw.lastChild.textContent=" Sortear equipos";}
const hasCustom=()=>custom.value!=="";
const validCustom=()=>!hasCustom()||Number.isInteger(custom.valueAsNumber)&&custom.valueAsNumber>=2&&custom.valueAsNumber<=100;
const requestedTeams=()=>hasCustom()?custom.valueAsNumber:teamCount;
function currentCaps(){const n=playing().length,k=requestedTeams();return validCustom()&&k<=n?capacities(n,2,k):[];}
function controls(){
  const n=playing().length;
  for(const b of $("sizes").querySelectorAll("button"))b.setAttribute("aria-pressed",String(!hasCustom()&&Number(b.dataset.size)===teamCount));
  custom.classList.toggle("custom-active",hasCustom());
  const c=currentCaps(),distinct=[...new Set(c)],note=c.length===0?"":c.length===1?"1 equipo de "+c[0]:distinct.length===1?c.length+" equipos de "+c[0]:distinct.map(k=>{const amount=c.filter(x=>x===k).length;return amount+" "+(amount===1?"equipo":"equipos")+" de "+k;}).join(" y ");
  $("layout").textContent=!validCustom()?"Elige un número de equipos entre 2 y 100.":n>=2&&requestedTeams()>n?"Solo hay "+n+" jugadores seleccionados.":note;draw.disabled=n<2||!c.length;
  for(const key of rosterPanels){
   $(key+"-bulk").hidden=people.length<2;
   $(key+"-all").disabled=n===people.length;$(key+"-none").disabled=n===0;
   $(key+"-roster-empty").hidden=people.length!==0;
   $(key+"-roster-help").hidden=people.length===0||n>=(key==="pick"?1:2);
  }
  $("pick").disabled=n===0;
  if($("picked").dataset.player&&!active.has($("picked").dataset.player))clearPick();
  $("saved-heading").hidden=people.length===0;$("reset-list").hidden=people.length===0;
}
function icon(symbol,label,handler){const b=text("button",symbol,"iconbtn");b.type="button";b.setAttribute("aria-label",label);b.title=label;b.addEventListener("click",handler);return b;}
const HAIR={black:"#272336",brown:"#704a45",blond:"#e3ac48",ginger:"#b1542b",gray:"#9a9daf"};
const SHIRTS={red:"#c33c5f",orange:"#da7637",yellow:"#e4b93b",green:"#27836b",blue:"#427eaa",purple:"#8962a8",pink:"#ce608e"};
const STYLES={
 short:{front:"M10.5 18.5c-1.6-2.2-1.2-5.8.7-8.6C13 7 16 6.2 20.5 6.2c4.4 0 7.6 1.7 9.1 4.7 1.1 2.2 1.3 5.2.3 7.4l-.9.4-1.2-3.1c-2.7.2-5.6-.8-7.7-3.1-1.7 2-4.2 3.2-7.3 3.2l-1.4 3.2Z"},
 fade:{front:"M10 19v-5q0-5 4-6l3 .2q6-5 11 0 4 2 3 8l-1 3-2-5q-5 1-10-2l-5 3-1 4Z"},
 fluffy:{front:"M9 19q-4-1-3-5-2-3 1-6 0-5 5-5 3-4 8-2 5-2 8 2 5-1 6 4 4 2 3 6 1 4-5 6l-2-4q-3 3-6 0-3 3-6 0-4 3-7 0Z"},
 fringe:{back:"M8 16q0-9 12-10 13 0 13 11l-1 11-4 3-4-3-9 1-4-1-3-3Z",front:"M9 20Q5 13 11 8Q16 3 24 6Q31 7 33 14L30 20Q27 14 24 15L22 18Q19 17 18 13Q16 18 12 16L11 21Z"},
 curlyShort:{front:"M10 18Q6 16 9 12Q8 8 13 8Q14 4 19 6Q23 3 27 7Q33 6 33 12Q36 16 30 19L27 15Q24 19 21 15Q16 19 13 15Z"},
 bob:{back:"M8 28V18Q8 7 20 7Q32 7 32 18V28L26 30H14Z",front:"M9 19Q7 7 20 7Q33 7 32 19Q25 18 22 13Q16 17 9 19Z"},
 wavy:{back:"M8 17Q7 7 20 6Q33 6 32 17Q30 21 34 24Q35 28 31 30Q28 33 23 30H17Q11 33 7 29Q4 26 8 22Z",front:"M8 18Q8 7 20 6Q31 6 32 17Q25 19 22 12Q17 17 8 18Z"},
 long:{back:"M9 34V19A11 11 0 0 1 31 19V34Q27 35 24 33H16Q12 35 9 34Z",front:"M10 19q1-12 10-12 8 0 11 12-6 0-11-6-3 5-10 6Z"},
 curlyLong:{back:"M8 17Q4 15 8 11Q7 6 13 7Q17 3 21 6Q27 3 30 8Q35 7 34 13Q38 16 34 20Q38 24 34 27Q38 30 34 34Q31 37 26 34H14Q7 37 5 33Q3 30 6 27Q2 24 6 21Z",front:"M9 18Q5 16 9 12Q9 8 14 8Q16 4 21 7Q25 4 29 8Q34 7 33 13Q36 17 31 19L27 15Q23 19 20 15Q16 18 13 15Z"}
};
const MARKS={
 star:'<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffda74"/>',
 dice:'<rect x="3" y="3" width="18" height="18" rx="4" fill="#fff5df"/><path d="M7.5 7.5h.02M12 12h.02m4.5 4.5h.02" stroke-width="2.8" stroke-linecap="round"/>',
 pad:'<path d="M6 7h12q4 1 4 8t-6 2l-2-2h-4l-2 2q-6 5-6-2t4-8Z" fill="#bce9e2"/><path d="M6 12h5m-2.5-2.5v5m8-3h.1m3 2h.1" stroke-linecap="round"/>',
 pixel:'<path d="M3 8V5h6v3h6V5h6v7h-3v3h-3v3h-3v3H9v-3H6v-3H3v-3H0V8Z" transform="translate(1 0) scale(.96)" fill="#ff99b8"/>',
 planet:'<circle cx="12" cy="12" r="7" fill="#efb6fb"/><path d="M5 10c-3 3-4 6-2 7 3 2 14-1 18-6 3-4 0-5-4-4" fill="none" stroke="#573362" stroke-width="2.7"/><path d="M5 10c-3 3-4 6-2 7 3 2 14-1 18-6 3-4 0-5-4-4" fill="none" stroke="#ffdf91" stroke-width="1.4"/>',
 bolt:'<path d="M13 1 4 14h7l-1 9L21 9h-8l3-8z" fill="#fee18a"/>',
 cat:'<path d="M4 13V4l5 4h6l5-4v9q3 8-8 9Q1 21 4 13Z" fill="#ffe1b4"/><path d="M8 13h.1m7.9 0h.1m-5.1 4 1 1 1-1" stroke-width="2"/>',
 robot:'<path d="M12 2v3M5 10H2v6h3m14-6h3v6h-3" stroke-width="1.8"/><rect x="4" y="5" width="16" height="15" rx="3" fill="#b9ddff"/><path d="M8 11h.1m7.9 0h.1m-5.9 5h4" stroke-width="2.1"/>',
 alien:'<path d="M3 10a9 8 0 1 1 18 0c0 6-7 11-9 11S3 16 3 10Z" fill="#bdedab"/><path d="M7 10q5 1 4 5-4 0-4-5Zm10 0q-5 1-4 5 4 0 4-5Z" fill="#57345f"/>',
 mushroom:'<path d="M9 13h6l1 7q-4 3-8 0z" fill="#ffefc9"/><path d="M2 12a10 10 0 1 1 20 0q1 3-10 3T2 12Z" fill="#f3a5bb"/><circle cx="8" cy="8" r="2" fill="#fff3cd"/><circle cx="15" cy="6" r="1.5" fill="#fff3cd"/>',
 puzzle:'<path d="M5 4h5a2.5 2.5 0 1 1 4 0h6v5a2.5 2.5 0 1 0 0 4v7h-5a2.5 2.5 0 1 0-4 0H5v-6a2.5 2.5 0 1 1 0-4z" fill="#c6a9f3"/>',
 rocket:'<path d="M14 16q7-4 7-13-9 0-13 7L4 11l-1 4 5-1 2 2-1 5 4-1z" fill="#c8e8fd"/><circle cx="15" cy="9" r="2" fill="#f8a6bb"/><path d="M7 17 2 22l1-5 4-2z" fill="#ffe08b"/>',
 ghost:'<path d="M4 20v-9a8 8 0 0 1 16 0v9l-4-2-4 3-4-3z" fill="#fdf2d8"/><path d="M9 11h.1m5.9 0h.1m-3 5h.1" stroke-width="2.3"/>'
};
const plainShirt='<path d="m8 4 4 2 4-2 6 4-3 5-3-1v8H8v-8l-3 1-3-5z" fill="#f3e8fa"/>';
const avatarFields=["hairStyle","hairColor","shirtColor","shirtMark"];
function markSvg(key,mini=false){
 const drawing=MARKS[key]||(!mini?plainShirt:"");
 if(!drawing)return "";
 return '<svg '+(mini?'x="14.5" y="33" width="11" height="11" ':"")+'viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="#402848" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">'+drawing+'</g></svg>';
}
function safeAvatar(p){
 const x=p?.appearance||{};
 return {
  hairStyle:Object.hasOwn(STYLES,x.hairStyle)?x.hairStyle:"",
  hairColor:Object.hasOwn(HAIR,x.hairColor)?x.hairColor:"",
  shirtColor:Object.hasOwn(SHIRTS,x.shirtColor)?x.shirtColor:"",
  shirtMark:Object.hasOwn(MARKS,x.shirtMark)?x.shirtMark:""
 };
}
function appearanceFromForm(){return safeAvatar({appearance:Object.fromEntries(avatarFields.map(k=>[k,form.elements[k].value]))});}
function previewAvatar(){
 const p={age:form.elements.age.value===""?null:form.elements.age.valueAsNumber,gender:form.elements.gender.value,appearance:appearanceFromForm()};
 $("avatar-preview").innerHTML=avatar(p);
 for(const hairStyle of Object.keys(STYLES))$("hair-"+hairStyle+"-icon").innerHTML=avatar({...p,appearance:{...p.appearance,hairStyle}});
 for(const mark of ["",...Object.keys(MARKS)])$("mark-"+(mark||"plain")+"-icon").innerHTML=markSvg(mark);
 $("avatar-editor").querySelectorAll("[data-avatar]").forEach(b=>b.setAttribute("aria-pressed",String(p.appearance[b.dataset.avatar]===b.dataset.value)));
}
function chooseAppearance(key,value){
 if(!avatarFields.includes(key)||safeAvatar({appearance:{[key]:value}})[key]!==value)return;
 const field=form.elements[key];field.value=field.value===value?"":value;previewAvatar();
}
$("avatar-editor").addEventListener("click",e=>{
 const b=e.target.closest("[data-avatar]");if(b)chooseAppearance(b.dataset.avatar,b.dataset.value);
});
function avatar(p){
  const female=p.gender==="f",male=p.gender==="m",child=Number.isInteger(p.age)&&p.age<18,look=safeAvatar(p);
  const hairColor=HAIR[look.hairColor]||(female?"#633e50":male?"#473f4e":"#625574"),shirt=SHIRTS[look.shirtColor]||(female?"#8962a8":male?"#427e89":"#697699");
  const path=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>';
  const style=STYLES[look.hairStyle||(female?"long":"short")];
  const hair=style.back?path(child&&!look.hairStyle&&female?"M12 19q-6-4-7 6l6-1m16-5q6-4 7 6l-6-1":style.back,hairColor):"";
  const front=path(style.front,hairColor);
  const scale=child?'translate(4 7) scale(.8)':'';
  return '<svg viewBox="0 0 40 47" focusable="false" aria-hidden="true"><g transform="'+scale+'">'+hair+path("M4 45v-6q1-8 10-11h12q9 3 10 11v6Z",shirt)+'<path d="M16.5 29q3.5 4 7 0" fill="none" stroke="#fff4e6" stroke-width="1.3"/><rect x="17" y="23" width="6" height="6" rx="3" fill="#d9a080"/><circle cx="20" cy="19" r="9.5" fill="#f3c3a0"/>'+front+'<path d="M16 20h.1m7.9 0h.1" stroke="#382c43" stroke-width="2.3" stroke-linecap="round"/><path d="M18 24q2 1.5 4 0" fill="none" stroke="#9e5863" stroke-linecap="round"/>'+markSvg(look.shirtMark,true)+'</g></svg>';
}
const rosterPanels=["team","pick"];
const rosterButtons=new Map();
function syncRosters(){
 for(const [id,buttons] of rosterButtons)for(const b of buttons)b.setAttribute("aria-pressed",String(active.has(id)));
}
function changeRoster(){
 save();clearResult();syncRosters();controls();
}
function renderRosters(){
 rosterButtons.clear();
 for(const key of rosterPanels){
  const list=$(key+"-roster");list.replaceChildren();
  for(const p of people){
   const item=document.createElement("li"),button=text("button","","team-player"),token=text("span","","token"),tick=text("span","","team-player-check");
   button.type="button";token.setAttribute("aria-hidden","true");tick.setAttribute("aria-hidden","true");
   token.innerHTML=avatar(p);button.append(token,text("strong",p.name),tick);
   button.addEventListener("click",()=>{if(active.has(p.id))active.delete(p.id);else active.add(p.id);changeRoster();});
   if(!rosterButtons.has(p.id))rosterButtons.set(p.id,[]);
   rosterButtons.get(p.id).push(button);item.append(button);list.append(item);
  }
 }
 syncRosters();
}
for(const key of rosterPanels){
 $(key+"-all").addEventListener("click",()=>{active=new Set(people.map(p=>p.id));changeRoster();$(key+"-none").focus({preventScroll:true});});
 $(key+"-none").addEventListener("click",()=>{active.clear();changeRoster();$(key+"-all").focus({preventScroll:true});});
}
function render(){
 const list=$("players");list.replaceChildren();
 people.forEach((p,i)=>{
  const row=text("li","","person"),token=text("span","","token"),detail=document.createElement("span");
  token.style.setProperty("--tile",colors[i%colors.length]);token.setAttribute("aria-hidden","true");token.innerHTML=avatar(p);detail.append(text("strong",p.name));
  if(Number.isInteger(p.age))detail.append(text("small",p.age+" años"));
  row.append(token,detail,icon("✎","Editar a "+p.name,()=>startEdit(p)));
  list.append(row);
 });
 renderRosters();controls();
}
function resetForm(){form.reset();edit=null;$("add").lastChild.textContent=" Añadir";$("cancel").hidden=true;$("delete-player").hidden=true;previewAvatar();}
function startEdit(p){edit=p.id;form.elements.name.value=p.name;form.elements.age.value=p.age??"";if(["f","m"].includes(p.gender))form.elements.gender.value=p.gender;else for(const radio of $("gender-field").querySelectorAll("input"))radio.checked=false;const look=safeAvatar(p);for(const k of avatarFields)form.elements[k].value=look[k];previewAvatar();$("add").lastChild.textContent=" Guardar";$("cancel").hidden=false;$("delete-player").hidden=false;form.elements.name.focus();}
form.addEventListener("submit",e=>{
  e.preventDefault();const n=form.elements.name, name=n.value.trim();if(!name){n.setCustomValidity("Escribe un nombre.");n.reportValidity();return;}
  if(people.length>=100&&!edit){say("El máximo es de 100 jugadores.");return;}
  const age=form.elements.age.valueAsNumber,gender=form.elements.gender.value;if(!Number.isInteger(age)||age<0||age>120||!["f","m"].includes(gender))return;
  const p={id:edit||uid(),name,age,gender,appearance:appearanceFromForm()};if(edit)people=people.map(x=>x.id===p.id?p:x);else{people.push(p);active.add(p.id);}
  say(edit?name+" actualizado.":name+" añadido.");save();resetForm();clearResult();render();form.elements.name.focus();
});
for(const k of ["age",...avatarFields])form.elements[k].addEventListener("input",previewAvatar);
$("gender-field").addEventListener("change",previewAvatar);
form.elements.name.addEventListener("input",()=>form.elements.name.setCustomValidity(""));
$("cancel").addEventListener("click",()=>{resetForm();form.elements.name.focus();});
$("sizes").addEventListener("click",e=>{const b=e.target.closest("[data-size]");if(!b)return;teamCount=Number(b.dataset.size);custom.value="";clearResult();controls();});
custom.addEventListener("input",()=>{clearResult();controls();});
document.querySelectorAll("input[name=mode]").forEach(b=>b.addEventListener("change",clearResult));
draw.addEventListener("click",()=>{
  const roster=playing(),cap=currentCaps();if(roster.length<2||!cap.length)return;
  teams=partition(roster,cap,{mode:choice("mode"),previous});const same=previous!==""&&previous===signature(teams);previous=signature(teams);
  $("teams").replaceChildren();
  teams.forEach((g,i)=>{const c=text("article","","team"),list=document.createElement("ul");c.style.setProperty("--tile",colors[i%colors.length]);c.append(text("h3","Equipo "+(i+1)));g.forEach(p=>list.append(text("li",p.name)));c.append(list);$("teams").append(c);});
  const note=$("balance-note");
  note.textContent=same?(choice("mode")==="balance"?"No hay otra combinación igual de compensada. Puedes elegir «Al azar» para variar.":"Con esta configuración puede repetirse el reparto."):choice("mode")==="balance"&&roster.filter(p=>Number.isInteger(p.age)).length<2?"Sin dos edades, el reparto es al azar.":"";
  note.hidden=!note.textContent;result.hidden=false;draw.lastChild.textContent=" Volver a sortear";$("result-title").focus();say(teams.length+" equipos listos.");
});
const screens={inicio:["screen-home","home-title"],jugadores:["screen-players","people"],equipos:["screen-teams","setup"],elegir:["screen-pick","pick-title"],jugar:["screen-game","game-title"]};
function showScreen(key,focus=false){
  if(!Object.hasOwn(screens,key))key="inicio";
  for(const [name,[id]] of Object.entries(screens))$(id).hidden=name!==key;
  if(focus){$(screens[key][1]).focus({preventScroll:true});if(typeof window!=="undefined")window.scrollTo(0,0);}
}
$("pick").addEventListener("click",()=>{
  const roster=playing();if(!roster.length)return;
  const p=roster[Math.floor(Math.random()*roster.length)],card=$("picked");
  card.dataset.player=p.id;$("picked-avatar").innerHTML=avatar(p);$("picked-name").textContent=p.name;
  card.hidden=false;if(typeof card.animate==="function"&&typeof matchMedia==="function"&&!matchMedia("(prefers-reduced-motion: reduce)").matches)card.animate([{transform:"scale(.92)",opacity:.4},{transform:"scale(1.025)",opacity:1},{transform:"scale(1)",opacity:1}],{duration:420,easing:"ease-out"});
  $("pick").textContent="Volver a elegir";say("Sale "+p.name+".");
});
const gameCountPicker=$("game-count-picker"),gameOptions=$("game-options"),gameDraw=$("game-draw"),gameWinner=$("game-winner");
const gameFields=[];
let gameOptionCount=3;
function proposedGames(){
  const names=gameFields.slice(0,gameOptionCount).map(({input})=>input.value.trim()).filter(Boolean);
  return [...new Map(names.map(name=>[name.toLocaleLowerCase("es"),name])).values()];
}
function updateGameDraw(){
  gameWinner.hidden=true;
  gameDraw.textContent="Al azar";
  gameDraw.disabled=proposedGames().length<2;
}
function renderGameOptions(n){
  while(gameFields.length<n){
    const i=gameFields.length,label=text("label","", "game-option"),input=document.createElement("input"),letter=i<26?String.fromCharCode(65+i):String(i+1);
    const title=text("span","","game-option-title"),symbol=text("span",["🎲","🃏","♟","🧩","🏆","⭐"][i%6],"game-option-symbol");
    symbol.setAttribute("aria-hidden","true");title.append(symbol,text("span","Opción "+letter));label.append(title);input.type="text";input.maxLength=80;
    label.append(input);input.addEventListener("input",updateGameDraw);gameFields.push({label,input});
  }
  gameOptionCount=n;
  for(const button of gameCountPicker.querySelectorAll("[data-game-count]"))button.setAttribute("aria-pressed",String(Number(button.dataset.gameCount)===n));
  gameOptions.replaceChildren(...gameFields.slice(0,n).map(({label})=>label));
  updateGameDraw();
}
gameCountPicker.addEventListener("click",e=>{
  const button=e.target.closest("[data-game-count]");
  if(button)renderGameOptions(Number(button.dataset.gameCount));
});
$("game-form").addEventListener("submit",e=>{
  e.preventDefault();
  const names=proposedGames();
  if(names.length<2)return;
  const winner=names[Math.floor(Math.random()*names.length)];
  $("game-name").textContent=winner;gameWinner.hidden=false;
  gameDraw.textContent="Volver a sortear";say("Jugamos a "+winner+".");
});
renderGameOptions(3);
const resetDialog=$("reset-dialog");
let deletingPlayer=null;
function askReset(){
  if(!people.length){say("No hay jugadores guardados en este navegador.");form.elements.name.focus();return;}
  deletingPlayer=null;
  $("reset-heading").textContent="¿Empezar de cero?";
  $("reset-copy").textContent="Se borrarán todos los jugadores de Frikiland guardados en este navegador.";
  $("reset-confirm").textContent="Borrar jugadores";
  if(!resetDialog.open)resetDialog.showModal();
}
$("reset-list").addEventListener("click",askReset);
$("delete-player").addEventListener("click",()=>{
  const p=people.find(x=>x.id===edit);if(!p)return;
  deletingPlayer=p.id;
  $("reset-heading").textContent="¿Eliminar a "+p.name+"?";
  $("reset-copy").textContent="Se quitará de la partida y de los jugadores guardados en este navegador.";
  $("reset-confirm").textContent="Eliminar";
  if(!resetDialog.open)resetDialog.showModal();
});
$("reset-cancel").addEventListener("click",()=>resetDialog.close());
$("reset-confirm").addEventListener("click",()=>{
  const p=people.find(x=>x.id===deletingPlayer);
  if(deletingPlayer){
    if(!p){resetDialog.close();return;}
    people=people.filter(x=>x.id!==deletingPlayer);active.delete(deletingPlayer);
  }else{people=[];active.clear();}
  deletingPlayer=null;save();clearResult();resetForm();resetDialog.close();render();
  say(p?p.name+" ya no está en la lista.":"Jugadores borrados de este navegador.");form.elements.name.focus();
});

render();
previewAvatar();
if(typeof location!=="undefined"){
  const url=new URL(location.href);
  if(url.searchParams.get("reiniciar")==="1"){
    url.searchParams.delete("reiniciar");
    url.hash="jugadores";history.replaceState(null,"",url);showScreen("jugadores");
    askReset();
  }else showScreen(url.hash.slice(1));
  window.addEventListener("hashchange",()=>showScreen(location.hash.slice(1),true));
}
