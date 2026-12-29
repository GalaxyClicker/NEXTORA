(() => {
  const guide = document.querySelector('#guides .panel-heading');
  if (!guide || document.querySelector('#server-planner')) return;

  const style = document.createElement('style');
  style.textContent = `
    #server-planner{margin:28px 0;padding:clamp(20px,4vw,34px);border:1px solid var(--line,#263344);border-radius:18px;background:var(--surface,#111923);display:grid;grid-template-columns:1fr 1fr;gap:26px;align-items:center}
    #server-planner .planner-kicker{display:block;color:var(--blue,#72a9ff);font-size:11px;font-weight:800;letter-spacing:.13em;margin-bottom:10px}
    #server-planner h3{margin:0 0 9px;font-size:clamp(22px,3vw,30px)}#server-planner p{color:var(--muted,#a6b3c4);line-height:1.6;margin:0}
    #server-planner .planner-controls{display:grid;gap:18px}#server-planner label{display:flex;justify-content:space-between;gap:12px;font-weight:700}
    #server-planner input[type=range]{width:100%;accent-color:var(--blue,#72a9ff);margin:12px 0 0}#server-planner .planner-check{justify-content:flex-start;align-items:center;color:var(--muted,#a6b3c4);font-weight:600}
    #server-planner .planner-check input{width:18px;height:18px;accent-color:var(--blue,#72a9ff)}
    #server-planner .planner-result{padding:18px;border-radius:13px;background:rgba(114,169,255,.08);border:1px solid rgba(114,169,255,.2)}
    #server-planner .planner-result small{display:block;color:var(--muted,#a6b3c4);font-weight:700;letter-spacing:.08em;text-transform:uppercase}
    #server-planner .planner-result strong{display:block;color:var(--blue,#72a9ff);font-size:clamp(26px,4vw,38px);margin:3px 0 7px}
    #server-planner .planner-note{font-size:12px;margin-top:12px!important}
    @media(max-width:700px){#server-planner{grid-template-columns:1fr}}
  `;
  document.head.append(style);
  guide.insertAdjacentHTML('afterend', `<section id="server-planner" aria-labelledby="planner-title">
    <div><small class="planner-kicker" data-planner="kicker"></small><h3 id="planner-title" data-planner="title"></h3><p data-planner="intro"></p></div>
    <div class="planner-controls"><div><label for="planner-players"><span data-planner="playersLabel"></span><output id="planner-players-value"></output></label><input id="planner-players" type="range" min="1" max="40" value="8"></div>
    <label class="planner-check"><input id="planner-mods" type="checkbox"><span data-planner="mods"></span></label>
    <div class="planner-result" aria-live="polite"><small data-planner="resultLabel"></small><strong id="planner-memory"></strong><p id="planner-explanation"></p></div>
    <p class="planner-note" data-planner="note"></p></div>
  </section>`);

  const copy = {
    en: { kicker:'QUICK ESTIMATE', title:'Plan a starting point for your server.', intro:'Choose an approximate player count and whether you expect to use mods. This gives you a practical place to start.', playersLabel:'Players at once', mods:'I plan to use mods or a modpack', resultLabel:'Suggested starting RAM', note:'Estimate only. Minecraft version, view distance, plugins, world size, and the specific mods can change memory use. Check real usage and adjust.', explanation:(players, mods) => players <= 5 ? (mods ? 'A small group with mods can use more memory, especially with a larger modpack.' : 'A small vanilla server is often a good place to start in this range.') : players <= 12 ? (mods ? 'More players and mods increase memory use; leave room for the modpack and world.' : 'This range suits a small group. Busy worlds or many plugins may need more.') : (mods ? 'For a larger modded group, start with extra headroom and monitor memory under real play.' : 'More concurrent players can increase memory needs; world activity and view distance matter too.') },
    nb: { kicker:'RASKT ESTIMAT', title:'Finn et utgangspunkt for serveren.', intro:'Velg omtrent hvor mange som spiller samtidig, og om du planlegger å bruke modifikasjoner. Verktøyet gir deg et praktisk utgangspunkt.', playersLabel:'Spillere samtidig', mods:'Jeg planlegger å bruke modifikasjoner eller en modpakke', resultLabel:'Anbefalt startmengde RAM', note:'Kun et estimat. Minecraft-versjon, visningsavstand, programtillegg, verdensstørrelse og modifikasjoner påvirker minnebruken. Følg med på faktisk bruk og juster.', explanation:(players, mods) => players <= 5 ? (mods ? 'En liten gruppe med modifikasjoner kan bruke mer minne, særlig med en større modpakke.' : 'En liten server uten modifikasjoner er ofte et fint utgangspunkt i dette området.') : players <= 12 ? (mods ? 'Flere spillere og modifikasjoner øker minnebruken. Beregn plass til modpakken og verdenen.' : 'Dette passer for en liten gruppe. Aktive verdener eller mange programtillegg kan kreve mer.') : (mods ? 'For en større gruppe med modifikasjoner bør du ha ekstra kapasitet og følge med på minnebruken.' : 'Flere samtidige spillere kan øke minnebehovet. Aktiviteten i verdenen og visningsavstanden spiller også inn.') }
  };
  const slider = document.querySelector('#planner-players');
  const mods = document.querySelector('#planner-mods');
  function update() {
    const language = document.documentElement.lang === 'nb' ? 'nb' : 'en';
    const text = copy[language];
    document.querySelectorAll('#server-planner [data-planner]').forEach(el => { el.textContent = text[el.dataset.planner]; });
    const players = Number(slider.value);
    document.querySelector('#planner-players-value').textContent = players === 40 ? '40+' : String(players);
    const ranges = players <= 5 ? (mods.checked ? [4, 6] : [2, 3]) : players <= 12 ? (mods.checked ? [5, 8] : [3, 5]) : players <= 24 ? (mods.checked ? [7, 10] : [5, 7]) : (mods.checked ? [8, 12] : [6, 9]);
    document.querySelector('#planner-memory').textContent = ranges[0] + '–' + ranges[1] + ' GB';
    document.querySelector('#planner-explanation').textContent = text.explanation(players, mods.checked);
  }
  slider.addEventListener('input', update);
  mods.addEventListener('change', update);
  new MutationObserver(update).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  update();
})();
