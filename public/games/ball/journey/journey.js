"use strict";
const {state,save} = window.ballJourney;
const world = document.getElementById("world");
const view = document.getElementById("view");
const travelers = document.getElementById("travelers");
const encounter = document.getElementById("encounter");
const depart = document.getElementById("depart");
const announcement = document.getElementById("announcement");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
const artWidth = 1536, artHeight = 1024;
// Ground contact points along the painted trail, in the original illustration.
const trail = [
  [496,808],[544,792],[610,769],[680,746],[748,724],[791,704],[801,691],[773,672],
  [728,653],[690,633],[688,618],[708,596],[742,574],[790,555],[840,538],
  [895,524],[947,513],[983,516],[1005,516],[980,498],[978,485],[998,472],
  [1048,454],[1085,436],[1080,426],[1044,413],[989,401],[950,391],[939,381],
  [954,371],[987,361],[1025,352],[1039,344],[1026,334],[1004,326],[994,319],
  [1005,313],[1026,306],[1038,301]
];
const distances = [0];
for (let i=1; i<trail.length; i++) {
  distances.push(distances[i-1]+Math.hypot(trail[i][0]-trail[i-1][0],trail[i][1]-trail[i-1][1]));
}
const stops = {camp:distances[2], bridge:distances[14], cleared:distances[14], gate:distances.at(-1)};
const actions = {camp:"숲 다리로 출발",bridge:"전투 준비",cleared:"마왕성으로 출발",gate:"야영지로 돌아가기"};
const notices = {camp:"숲속 야영지", bridge:"숲 다리에 도착했습니다. 전투를 준비할 수 있습니다.",cleared:"숲 다리를 통과했습니다. 마왕성으로 출발할 수 있습니다.",gate:"마왕성 성문에 도착했습니다."};
let distance = stops[state.at];
let moving = false;
let mapScale = 1;
let portraitView = false;
let worldWidth = 0;
let viewWidth = 0;
function ground(d) {
  const i = distances.findIndex(v => v >= d);
  if (i <= 0) return i === 0 ? trail[0] : trail.at(-1);
  const t = (d-distances[i-1])/(distances[i]-distances[i-1]);
  return trail[i-1].map((v,n) => v + (trail[i][n]-v)*t);
}
travelers.setAttribute("aria-label",state.party.map(p=>p.name).join(", "));
const balls = state.party.map((ball,i) => {
  const node = document.createElement("span");
  node.className = "traveler";
  node.style.setProperty("--ball",ball.color);
  node.style.setProperty("--delay",(-i*.11)+"s");
  const orb = document.createElement("span");
  orb.className = "orb";
  const icon = document.createElement("i");
  icon.style.backgroundPosition = (ball.cell%8/7*100)+"% "+(Math.floor(ball.cell/8)/5*100)+"%";
  Object.assign(icon.style,{left:(50+ball.x/39.2*100)+"%",top:(50+ball.y/39.2*100)+"%",
    width:ball.w/39.2*100+"%",height:ball.h/39.2*100+"%"});
  orb.append(icon); node.append(orb); travelers.append(node);
  return node;
});
function drawParty() {
  const [headX,headY] = ground(distance);
  if (portraitView) {
    const centerX = (770 + (headX-610)*.12) / artWidth;
    world.style.left = Math.min(0,Math.max(viewWidth-worldWidth,viewWidth/2-centerX*worldWidth))+"px";
  }
  const depth = Math.max(.25,(headY-155)/620);
  balls.forEach((node,i) => {
    const [x,y] = ground(Math.max(0,distance-i*43*depth));
    node.style.left = (x/artWidth*100)+"%";
    node.style.top = ((y+(i===1?-13:i===2?6:0)*depth)/artHeight*100)+"%";
    node.style.zIndex = String(Math.round(y));
    node.style.setProperty("--size",Math.max(12,(i===0?58:47)*depth*Math.min(1.4,Math.max(.8,mapScale)))+"px");
  });
}
function layout() {
  const {width,height} = view.getBoundingClientRect();
  mapScale = Math.min(height*2.22/artWidth,Math.max(width/artWidth,height/artHeight));
  portraitView = width < height;
  viewWidth = width;
  const fullWidth = mapScale*artWidth;
  // A narrower field of view still needs to frame the fire, the party and the castle.
  const w = portraitView ? Math.max(fullWidth*.82,Math.min(fullWidth,width*2.12)) : fullWidth;
  const h = mapScale*artHeight;
  worldWidth = w;
  world.style.width = w+"px"; world.style.height = h+"px";
  world.style.left = ((width-w)*.50)+"px";
  world.style.top = ((height-h)*.48)+"px";
  drawParty();
}
new ResizeObserver(layout).observe(view);
function render() {
  const current = state.at==="cleared"?"bridge":state.at;
  let passed = true;
  document.querySelectorAll("[data-stop]").forEach(stop => {
    const here = stop.dataset.stop === current;
    if (here) passed = false;
    stop.classList.toggle("visited",passed);
    if (here) stop.setAttribute("aria-current","step"); else stop.removeAttribute("aria-current");
  });
  encounter.hidden = moving || !["camp","bridge"].includes(state.at);
  encounter.setAttribute("aria-label",actions[state.at]);
  depart.disabled = moving;
  depart.firstElementChild.textContent = moving ? "이동 중…" : actions[state.at];
  document.querySelector(".castle-label").textContent = state.at === "gate" ? "성문 도착" : "마왕성";
  if (!moving) announcement.textContent = notices[state.at];
  world.classList.toggle("walking",moving);
  drawParty();
}
function travel(to) {
  const from = distance, end = stops[to], start = performance.now();
  const duration = reduceMotion.matches ? 0 : (to==="bridge"?2900:4100);
  moving = true; render();
  function frame(now) {
    const t = duration ? Math.min(1,(now-start)/duration) : 1;
    distance = from+(end-from)*(t*t*(3-2*t));
    drawParty();
    if (t<1) { requestAnimationFrame(frame); return; }
    moving=false; state.at=to; save(); render();
    if (!encounter.matches(":focus-visible")) depart.focus({preventScroll:true});
  }
  requestAnimationFrame(frame);
}
function advance() {
  if (moving) return;
  if (state.at==="bridge") { location.assign("../?mode=journey"); return; }
  if (state.at==="gate") {
    state.at="camp"; distance=stops.camp; save(); render(); return;
  }
  travel(state.at==="cleared"?"gate":"bridge");
}
depart.addEventListener("click",advance);
encounter.addEventListener("click",advance);
// A battle can change the saved party and route while this page is in the back/forward cache.
addEventListener("pageshow",event => { if(event.persisted) location.reload(); });
layout(); render();
