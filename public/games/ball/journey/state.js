/* Shared by the travel screen and the Godot battle shell. */
window.ballJourney = (() => {
  const key = "ball-vs-ball.journey.v1";
  const defaults = [
    {id:"hero", name:"용사", color:"#f1ca81", cell:47, x:-19, y:-19, w:38, h:38},
    {id:"frost", name:"서리", color:"#8bc8d6", cell:32, x:-14, y:-14, w:28, h:28},
    {id:"bow", name:"활", color:"#c5a069", cell:17, x:-14, y:-14, w:28, h:28}
  ];
  let saved;
  try { saved = JSON.parse(localStorage.getItem(key)); } catch {}
  const stages = ["camp","bridge","cleared","gate"];
  const state = {
    at: stages.includes(saved?.at) ? saved.at : "camp",
    party: defaults
  };
  if (Array.isArray(saved?.party) && saved.party.length === 3 && saved.party[0]?.id === "hero" &&
      saved.party.every(p => p && typeof p.id === "string" && typeof p.name === "string" &&
        /^#[\da-f]{6}$/i.test(p.color) && [p.cell,p.x,p.y,p.w,p.h].every(Number.isFinite))) {
    state.party = saved.party;
  }
  function save() {
    try { localStorage.setItem(key,JSON.stringify(state)); } catch {}
  }
  return {state, save};
})();
