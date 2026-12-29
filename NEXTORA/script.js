const nav = document.querySelector('#primary-nav');
const navLinks = [...(nav?.querySelectorAll('[data-panel]') ?? [])];
const panels = new Map(navLinks.map((link) => [link.dataset.panel, document.getElementById(link.dataset.panel)]).filter(([, panel]) => panel));

function closeMenus(except = null) {
  nav?.querySelectorAll('.nav-group').forEach((group) => {
    if (group === except) return;
    group.classList.remove('is-open');
    group.querySelector('.nav-group-button')?.setAttribute('aria-expanded', 'false');
    const menu = group.querySelector('.nav-menu');
    if (menu) menu.hidden = true;
  });
}

function activatePanel(id) {
  const selected = panels.get(id);
  if (!selected) return;
  for (const [panelId, panel] of panels) {
    const active = panelId === id;
    panel.hidden = !active;
    navLinks.filter((link) => link.dataset.panel === panelId).forEach((link) => {
      if (active) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }
  closeMenus();
}

nav?.querySelectorAll('.nav-group').forEach((group, index) => {
  const button = group.querySelector('.nav-group-button');
  const menu = group.querySelector('.nav-menu');
  if (!button || !menu) return;
  menu.id = menu.id || 'nav-menu-' + (index + 1);
  button.setAttribute('aria-controls', menu.id);
  button.setAttribute('aria-expanded', 'false');
  menu.hidden = true;
  button.addEventListener('click', () => {
    const opening = button.getAttribute('aria-expanded') !== 'true';
    closeMenus(group);
    group.classList.toggle('is-open', opening);
    button.setAttribute('aria-expanded', String(opening));
    menu.hidden = !opening;
  });
});

nav?.addEventListener('click', (event) => {
  const link = event.target.closest('[data-panel]');
  if (!link) return;
  event.preventDefault();
  activatePanel(link.dataset.panel);
  history.replaceState(null, '', '#' + link.dataset.panel);
  window.scrollTo(0, 0);
});
document.addEventListener('click', (event) => {
  if (nav && !nav.contains(event.target)) closeMenus();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    const open = nav?.querySelector('.nav-group.is-open');
    closeMenus();
    open?.querySelector('.nav-group-button')?.focus();
  }
});
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  if (nav?.contains(link)) return;
  link.addEventListener('click', (event) => {
    const panelId = link.hash.slice(1);
    if (!panels.has(panelId)) return;
    event.preventDefault();
    activatePanel(panelId);
    history.replaceState(null, '', link.hash);
    window.scrollTo(0, 0);
  });
});

const initialPanel = panels.has(location.hash.slice(1)) ? location.hash.slice(1) : 'home';
activatePanel(initialPanel);
if (!location.hash) history.replaceState(null, '', '#home');

document.querySelectorAll('.faq-list details').forEach((item) => {
  item.addEventListener('toggle', () => {
    const icon = item.querySelector('summary b');
    if (icon) icon.textContent = item.open ? '×' : '+';
  });
});

const root = document.documentElement;
const accents = {blue:'#72a9ff',violet:'#b49aff',teal:'#69d4c1',lime:'#b8d96b'};
const defaults = {theme:'dark',accent:'blue',customAccent:'#72a9ff',customColors:false,background:'#0a0e14',surface:'#101720',type:'modern',textScale:100,density:'comfortable',corners:'soft',width:'standard',language:'en',reduceMotion:false,highContrast:false};
let preferences = {...defaults};
try {
  preferences = {...defaults,...JSON.parse(localStorage.getItem('nextora-look') || '{}')};
} catch {}

function validColor(value, fallback) {
  return /^#[0-9a-f]{6}$/i.test(value || '') ? value : fallback;
}

function applyLanguage() {
  const norwegian = preferences.language === 'nb';
  document.documentElement.lang = norwegian ? 'nb' : 'en';
  const groupNames = norwegian ? ['Hoved','Selskap','Ressurser','Konto'] : ['Main','Company','Resources','Account'];
  nav?.querySelectorAll('.nav-group-button').forEach((button, index) => {
    const firstText = [...button.childNodes].find((node) => node.nodeType === Node.TEXT_NODE);
    if (firstText) firstText.nodeValue = groupNames[index] + ' ';
  });
  const labels = norwegian
    ? {home:'Hjem',story:'Vår historie',whyus:'Hvorfor oss?',info:'Info',minecraft:'Minecraft-hosting',pricing:'Priser',features:'Funksjoner',status:'Status',changelog:'Endringslogg',contact:'Kontakt',docs:'Dokumentasjon',guides:'Veiledninger',support:'Spørsmål og svar',api:'API',login:'Logg inn',register:'Registrer',settings:'Innstillinger',dashboard:'Kontrollpanel'}
    : {home:'Home',story:'Our Story',whyus:'Why Us?',info:'Info',minecraft:'Minecraft Hosting',pricing:'Pricing',features:'Features',status:'Status',changelog:'Changelog',contact:'Contact',docs:'Docs',guides:'Guides',support:'FAQ',api:'API',login:'Login',register:'Register',settings:'Settings',dashboard:'Dashboard'};
  navLinks.forEach((link) => {
    const textNode = [...link.childNodes].find((node) => node.nodeType === Node.TEXT_NODE);
    if (textNode) textNode.nodeValue = labels[link.dataset.panel] + ' ';
  });
  nav?.querySelectorAll('.nav-menu > small').forEach((label, index) => { label.textContent = groupNames[index]; });
  document.title = norwegian ? 'NEXTORA — Gi liv til prosjektene dine' : 'NEXTORA — Power your projects';
  const setText = (selector, value) => { const node = document.querySelector(selector); if (node) node.textContent = value; };
  const setHtml = (selector, value) => { const node = document.querySelector(selector); if (node) node.innerHTML = value; };
  if (norwegian) {
    setText('.language-preference .kicker','SPRÅK'); setText('.language-preference b','Nettstedsspråk'); setText('.language-preference span','Velg språk for grensesnittet på denne enheten.');
    setText('.settings-heading .kicker','TILPASS UTSEENDET'); setHtml('.settings-heading h2','Utseende <span>og innstillinger.</span>');
    setText('.settings-heading > div:first-child > p','Velg hvordan NEXTORA skal se ut på denne enheten. Valgene lagres i nettleseren.');
    setText('.settings-preview > small','FORHÅNDSVISNING'); setText('.settings-preview > b','Gi liv til prosjektene dine.'); setText('.settings-preview > span','Farge og skrifttype oppdateres her.');
    const groups=[['Fargetema','Velg en bakgrunn som passer deg.'],['Aksentfarge','Velg farge for utheving og aktive faner.'],['Skrifttyper','Velg mellom moderne stil og en kjent systemskrift.'],['Tekststørrelse','Gjør nettsiden mindre eller større.'],['Layout','Juster avstand, hjørner og innholdsbredde.'],['Egne bakgrunnsfarger','Velg farge for side og paneler.'],['Tilgjengelighet','Juster bevegelse og kontrast.']];
    document.querySelectorAll('.settings-group-title').forEach((title,index)=>{if(groups[index]){const h=title.querySelector('h3'),p=title.querySelector('p');if(h)h.textContent=groups[index][0];if(p)p.textContent=groups[index][1];}});
    document.querySelectorAll('.choice b').forEach((el,index)=>el.textContent=index===0?'Mørk':'Lys');
    document.querySelectorAll('.accent-choice b').forEach((el,index)=>el.textContent=['Himmel','Fiolett','Turkis','Lime'][index]||'Egen');
    document.querySelectorAll('.type-choice b').forEach((el,index)=>el.textContent=['Moderne','System','Redaksjonell','Monoskrift'][index]||el.textContent);
    setText('.settings-bottom > p','Valgene lagres bare i denne nettleseren. Du trenger ingen konto.');
    setText('.reset-settings','Tilbakestill valg ↺');
    setHtml('#info .panel-heading h2','Norge først. <span>Bygget for vekst.</span>');
    setText('#info .panel-heading .kicker','PLANLAGT STARTREGION');
    setText('#info .panel-heading > p','NEXTORA planlegger å plassere de første Minecraft-serverne i Norge, før tjenesten eventuelt utvides til flere regioner.');
    setText('#info .norway-copy > small','PLANLAGT FØRSTE REGION'); setText('#info .norway-copy h3','Norge');
    setText('#info .norway-copy > p','Målet er å plassere den første infrastrukturen i Norge. Et bestemt datasenter eller en leverandør er ikke valgt, og tjenesten er ikke lansert.');
    setText('#info .region-badge','PLANLAGT · IKKE I DRIFT');
    setText('#info .panel-footnote','Norge er en nåværende plan, ikke en påstand om at NEXTORA allerede driver servere her.');
  } else {
    setText('.language-preference .kicker','LANGUAGE'); setText('.language-preference b','Website language'); setText('.language-preference span','Choose the interface language used on this device.');
    setText('.settings-heading .kicker','MAKE IT FEEL LIKE YOURS'); setHtml('.settings-heading h2','Appearance <span>settings.</span>');
    setText('.settings-heading > div:first-child > p','Choose how NEXTORA looks on this device. Your preferences stay in this browser.');
    setText('.settings-preview > small','LIVE PREVIEW'); setText('.settings-preview > b','Power your projects.'); setText('.settings-preview > span','Accent and type styles update here.');
    const groups=[['Color theme','Pick the background that feels right.'],['Accent color','Choose the color used for highlights and active tabs.'],['Typography','Switch between the default modern look and a familiar system font.'],['Text size','Scale the website from comfortable to extra large.'],['Layout','Adjust spacing, corners, and the width of content panels.'],['Custom surfaces','Set your own page and panel colors.'],['Motion','Reduce interface movement and transitions.']];
    document.querySelectorAll('.settings-group-title').forEach((title,index)=>{if(groups[index]){const h=title.querySelector('h3'),p=title.querySelector('p');if(h)h.textContent=groups[index][0];if(p)p.textContent=groups[index][1];}});
    document.querySelectorAll('.choice b').forEach((el,index)=>el.textContent=index===0?'Dark':'Light');
    document.querySelectorAll('.accent-choice b').forEach((el,index)=>el.textContent=['Sky','Violet','Teal','Lime'][index]||'Custom');
    document.querySelectorAll('.type-choice b').forEach((el,index)=>el.textContent=['Modern','System','Editorial','Mono'][index]||el.textContent);
    setText('.settings-bottom > p','These preferences are saved only in this browser. No account or personal profile is needed.');
    setText('.reset-settings','Reset to defaults ↺');
    setHtml('#info .panel-heading h2','Norway first. <span>Built to grow.</span>');
    setText('#info .panel-heading .kicker','WHERE NEXTORA PLANS TO START');
    setText('#info .panel-heading > p','NEXTORA plans to host its first Minecraft servers in Norway, giving the project a clear home market before it grows into more regions.');
    setText('#info .norway-copy > small','PLANNED INITIAL REGION'); setText('#info .norway-copy h3','Norway');
    setText('#info .norway-copy > p','The goal is to place the first hosting infrastructure in Norway. A specific data center and hosting provider have not been selected, and the service is not live yet.');
    setText('#info .region-badge','PLANNED · NOT OPERATIONAL');
    setText('#info .panel-footnote','Location is a current plan, not a claim that NEXTORA already operates servers in Norway.');
  }
  const rawDictionary = window.NEXTORA_TRANSLATIONS || {};
  const dictionary = Object.fromEntries(Object.entries(rawDictionary).map(([english, bokmal]) => [english.trim(), bokmal]));
  const reverseDictionary = Object.fromEntries(Object.entries(dictionary).map(([english, bokmal]) => [bokmal.trim(), english]));
  const replacements = norwegian ? dictionary : reverseDictionary;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let textNode;
  while ((textNode = walker.nextNode())) {
    const original = textNode.nodeValue;
    const trimmed = original.trim();
    if (!trimmed || !replacements[trimmed]) continue;
    const leading = original.match(/^\s*/)?.[0] || '';
    const trailing = original.match(/\s*$/)?.[0] || '';
    textNode.nodeValue = leading + replacements[trimmed] + trailing;
  }
  const dashboardHeading = document.querySelector('#dashboard h2');
  if (dashboardHeading) dashboardHeading.innerHTML = norwegian
    ? 'En tydeligere oversikt over <span>serverne dine.</span>'
    : 'A clearer view of <span>your servers.</span>';
  const aria = document.querySelector('#primary-nav');
  if (aria) aria.setAttribute('aria-label', norwegian ? 'Navigasjon for NEXTORA' : 'NEXTORA navigation');
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = norwegian
    ? 'NEXTORA planlegger fleksibel Minecraft-hosting med tydelige priser etter bruk. Gi liv til prosjektene dine.'
    : 'NEXTORA is building flexible Minecraft hosting with clear usage-based pricing. Power your projects.';
  const languageSelect = document.querySelector('#site-language');
  if (languageSelect) languageSelect.value = preferences.language;
}
function applyPreferences() {
  if (!['dark','light'].includes(preferences.theme)) preferences.theme = defaults.theme;
  if (!['modern','system','editorial','mono'].includes(preferences.type)) preferences.type = defaults.type;
  if (!accents[preferences.accent] && preferences.accent !== 'custom') preferences.accent = defaults.accent;
  preferences.customAccent = validColor(preferences.customAccent, defaults.customAccent);
  preferences.background = validColor(preferences.background, defaults.background);
  preferences.surface = validColor(preferences.surface, defaults.surface);
  preferences.textScale = Math.min(140, Math.max(90, Number(preferences.textScale) || 100));
  if (!['comfortable','compact'].includes(preferences.density)) preferences.density = defaults.density;
  if (!['soft','square'].includes(preferences.corners)) preferences.corners = defaults.corners;
  if (!['standard','wide'].includes(preferences.width)) preferences.width = defaults.width;
  if (!['en','nb'].includes(preferences.language)) preferences.language = defaults.language;

  root.dataset.theme = preferences.theme;
  root.dataset.type = preferences.type;
  root.dataset.motion = preferences.reduceMotion ? 'reduced' : 'full';
  root.dataset.contrast = preferences.highContrast ? 'high' : 'normal';
  root.dataset.customColors = preferences.customColors ? 'true' : 'false';
  root.dataset.density = preferences.density;
  applyLanguage();
  root.dataset.corners = preferences.corners;
  root.dataset.width = preferences.width;
  root.style.setProperty('--blue', preferences.accent === 'custom' ? preferences.customAccent : accents[preferences.accent]);
  root.style.setProperty('--user-bg', preferences.background);
  root.style.setProperty('--user-surface', preferences.surface);
  root.style.setProperty('--display-scale', String(preferences.textScale / 100));

  document.querySelectorAll('[name="site-theme"]').forEach((input) => input.checked = input.value === preferences.theme);
  document.querySelectorAll('[name="site-accent"]').forEach((input) => input.checked = input.value === preferences.accent);
  document.querySelectorAll('[name="site-type"]').forEach((input) => input.checked = input.value === preferences.type);
  document.querySelectorAll('[name="site-density"]').forEach((input) => input.checked = input.value === preferences.density);
  document.querySelectorAll('[name="site-corners"]').forEach((input) => input.checked = input.value === preferences.corners);
  document.querySelectorAll('[name="site-width"]').forEach((input) => input.checked = input.value === preferences.width);
  const accentPicker = document.querySelector('#custom-accent');
  const backgroundPicker = document.querySelector('#custom-background');
  const surfacePicker = document.querySelector('#custom-surface');
  const customColors = document.querySelector('#site-language')?.addEventListener('change', (event) => {
  preferences.language = event.target.value;
  savePreferences();
});document.querySelector('#custom-colors-enabled');
  const scale = document.querySelector('#font-scale');
  const scaleValue = document.querySelector('#font-scale-value');
  const motion = document.querySelector('#reduce-motion');
  const contrast = document.querySelector('#high-contrast');
  if (accentPicker) accentPicker.value = preferences.customAccent;
  if (backgroundPicker) backgroundPicker.value = preferences.background;
  if (surfacePicker) surfacePicker.value = preferences.surface;
  if (customColors) customColors.checked = preferences.customColors;
  if (scale) scale.value = String(preferences.textScale);
  if (scaleValue) scaleValue.value = String(preferences.textScale) + '%';
  if (motion) motion.checked = preferences.reduceMotion;
  if (contrast) contrast.checked = preferences.highContrast;
}

function savePreferences() {
  applyPreferences();
  try { localStorage.setItem('nextora-look', JSON.stringify(preferences)); } catch {}
}
document.querySelectorAll('[name="site-theme"]').forEach((input) => input.addEventListener('change', () => {
  preferences.theme = input.value; savePreferences();
}));
document.querySelectorAll('[name="site-accent"]').forEach((input) => input.addEventListener('change', () => {
  preferences.accent = input.value; savePreferences();
}));
document.querySelector('#custom-accent')?.addEventListener('input', (event) => {
  preferences.accent = 'custom'; preferences.customAccent = event.target.value; savePreferences();
});
document.querySelectorAll('[name="site-type"]').forEach((input) => input.addEventListener('change', () => {
  preferences.type = input.value; savePreferences();
}));
document.querySelectorAll('[name="site-density"]').forEach((input) => input.addEventListener('change', () => {
  preferences.density = input.value; savePreferences();
}));
document.querySelectorAll('[name="site-corners"]').forEach((input) => input.addEventListener('change', () => {
  preferences.corners = input.value; savePreferences();
}));
document.querySelectorAll('[name="site-width"]').forEach((input) => input.addEventListener('change', () => {
  preferences.width = input.value; savePreferences();
}));document.querySelector('#custom-colors-enabled')?.addEventListener('change', (event) => {
  preferences.customColors = event.target.checked; savePreferences();
});
document.querySelector('#custom-background')?.addEventListener('input', (event) => {
  preferences.background = event.target.value; savePreferences();
});
document.querySelector('#custom-surface')?.addEventListener('input', (event) => {
  preferences.surface = event.target.value; savePreferences();
});
document.querySelector('#font-scale')?.addEventListener('input', (event) => {
  preferences.textScale = Number(event.target.value); savePreferences();
});
document.querySelector('#reduce-motion')?.addEventListener('change', (event) => {
  preferences.reduceMotion = event.target.checked; savePreferences();
});
document.querySelector('#high-contrast')?.addEventListener('change', (event) => {
  preferences.highContrast = event.target.checked; savePreferences();
});
document.querySelector('#reset-settings')?.addEventListener('click', () => {
  preferences = {...defaults}; savePreferences();
});

applyPreferences();
const year = document.querySelector('#year');
if (year) year.textContent = new Date().getFullYear();



