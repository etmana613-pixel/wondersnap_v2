"use strict";
const STR = {
  en: {
    tag: 'Learn by touching the air',
    sub: '14 interactive 3D models made of 200,000 GPU particles, controlled only by your hand and a webcam.',
    cam: 'Launch with camera', demo: 'Try demo (mouse / touch)',
    privacy: 'Camera frames are processed locally in your browser.',
    hint: 'Snap your fingers — or press Summon',
    summon: 'Summon', assemble: 'Assemble', explode: 'Explode',
    settings: 'Settings', quality: 'Particle quality',
    voice: 'Voice explanations', preview: 'Camera preview',
    telemetry: 'CV gesture telemetry',
    camErr: 'Camera unavailable — demo controls enabled',
    models: [
      'Eiffel Tower','Heart','DNA','Jet Engine','Great Pyramid',
      'Solar System','Atom','Brain','Satellite','Sports Car',
      'Burj Khalifa','Mosque Dome','Blossom Tree','Torus Knot'
    ],
    g: { none: 'No hand', fist: 'Fist', open: 'Open hand', pinch: 'Pinch', point: 'Pointing' },
    st: { hidden: 'Waiting for a snap', scatter: 'Particles floating', formed: 'Assembled', exploded: 'Exploded view' },
    guide: [
      '🫰 Snap — summon','✊ Fist — assemble','✋ Open hand — explode',
      '🔄 Rotate wrist — spin','🤏 Pinch — pull a part',
      '☝️ Point — hear it explained','Mouse: drag = rotate, click = inspect'
    ]
  },
  ar: {
    tag: 'اتعلّم بإيدك في الهواء',
    sub: '١٤ مجسم 3D تفاعلي من 200,000 نقطة على الـ GPU، بتتحكم فيها بإيدك وكاميرا الويب بس.',
    cam: 'شغّل بالكاميرا', demo: 'جرّب بالماوس / اللمس',
    privacy: 'صور الكاميرا بتتعالج محلياً داخل متصفحك.',
    hint: 'اطرقع بأصابعك — أو اضغط استدعاء',
    summon: 'استدعاء', assemble: 'تجميع', explode: 'تفكيك',
    settings: 'الإعدادات', quality: 'جودة النقاط',
    voice: 'الشرح الصوتي', preview: 'معاينة الكاميرا',
    telemetry: 'عرض قياسات الكاميرا والإيماءات',
    camErr: 'الكاميرا مش متاحة — تم تفعيل التحكم بالماوس',
    models: [
      'برج إيفل','القلب','DNA','محرك طيارة','هرم خوفو',
      'النظام الشمسي','الذرة','المخ البشري','قمر صناعي','سيارة رياضية',
      'برج خليفة','القبة والمآذن','شجرة مزهرة','عقدة رياضية'
    ],
    g: { none: 'مفيش إيد', fist: 'قبضة', open: 'إيد مفتوحة', pinch: 'قرص', point: 'إشارة' },
    st: { hidden: 'في انتظار الطرقعة', scatter: 'النقاط عايمة', formed: 'مجمّع', exploded: 'عرض مفكك' },
    guide: [
      '🫰 طرقعة — استدعاء','✊ قبضة — تجميع','✋ فتح — تفكيك',
      '🔄 لف المعصم — تدوير','🤏 قرص — سحب جزء',
      '☝️ إشارة — شرح صوتي','الماوس: سحب = تدوير، ضغط = فحص'
    ]
  }
};

const EN = [
  [['Legs','Carry the tower weight and curve inward.'],['First floor','~57 m high with visitor decks.'],['Lattice shaft','Open iron lattice reduces wind load.'],['Second floor','~115 m high overlooking Paris.'],['Upper section','Narrows sharply toward the summit.'],['Summit','Broadcast antennas at ~330 m.']],
  [['Left ventricle','Pumps oxygen-rich blood to the body.'],['Right ventricle','Pumps blood to the lungs.'],['Left atrium','Receives oxygenated blood.'],['Right atrium','Receives venous blood.'],['Aorta','Largest artery in the body.'],['Pulmonary artery','Carries blood to lungs.'],['Vena cava','Returns blood to the heart.']],
  [['Strand 1','Sugar-phosphate backbone.'],['Strand 2','Opposite strand forming the helix.'],['A–T pairs','Two hydrogen bonds.'],['G–C pairs','Three hydrogen bonds.']],
  [['Nacelle','Outer casing guiding airflow.'],['Fan','Draws in air for thrust.'],['Compressor','Compresses air in stages.'],['Combustor','Fuel burns with compressed air.'],['Turbine','Extracts energy from hot gas.'],['Exhaust cone','Directs exiting exhaust.']],
  [['Base','Square foundation on the Giza plateau.'],['Outer casing','Over 2.3 million limestone blocks.'],['King chamber','Granite burial chamber inside.'],['Grand gallery','Sloped corridor leading upward.'],['Pyramidion','Apex capstone of the pyramid.']],
  [['Sun','Contains 99.8% of solar system mass.'],['Inner planets','Rocky planets near the Sun.'],['Asteroid belt','Debris ring between Mars and Jupiter.'],['Gas giants','Jupiter and ringed Saturn.'],['Ice giants','Uranus and Neptune.']],
  [['Nucleus','Protons and neutrons at the center.'],['Shell 1','Innermost energy shell.'],['Shell 2','Inclined mid orbital ring.'],['Shell 3','Outermost valence shell.']],
  [['Frontal lobe','Thinking, planning and decisions.'],['Parietal lobe','Touch and spatial awareness.'],['Temporal lobe','Hearing, language and memory.'],['Occipital lobe','Visual processing center.'],['Cerebellum','Balance and fine motor control.']],
  [['Bus / body','Main frame housing electronics.'],['Solar panels','Convert sunlight to power.'],['Dish antenna','Communication link with Earth.'],['Thruster','Adjusts orbit and orientation.']],
  [['Bodywork','Low aerodynamic silhouette.'],['Cockpit','Sloped canopy glass.'],['Wheels','Wide grip tires.'],['Rear wing','Generates downforce for stability.']],
  [['Y-shaped base','Resists high wind forces.'],['Lower tiers','Spiraling setback geometry.'],['Mid sections','Step-backs distribute load.'],['Spire','Top peak reaching 828 meters.']],
  [['Walls & court','Base supporting the central dome.'],['Main dome','Hemispherical acoustic roof.'],['Minarets','Four slender corner towers.'],['Crescent','Finial atop the dome.']],
  [['Trunk','Transports water and nutrients.'],['Branches','Spread foliage toward sunlight.'],['Blossoms','Flowering crown of the tree.']],
  [['Knot path 1','Parametric torus knot curve.'],['Knot path 2','Interlocked symmetric loop.'],['Core','Central luminous anchor.']]
];

let lang = (navigator.language || 'en').toLowerCase().startsWith('ar') ? 'ar' : 'en';
const GI = { none: '·', fist: '✊', open: '✋', pinch: '🤏', point: '☝️' };
const handRecent = () => performance.now() - lastHand < 600;

function buildModels() {
  const b = $('btns'); b.innerHTML = '';
  STR[lang].models.forEach((n, i) => {
    const x = document.createElement('button');
    x.textContent = (i + 1) + ' · ' + n;
    x.onclick = () => selectModel(i);
    b.appendChild(x);
  });
}

function applyLang() {
  const s = STR[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i]').forEach(e => e.textContent = s[e.dataset.i]);
  $('guide-body').innerHTML = s.guide.map(x => '<li>' + x + '</li>').join('');
  $('lang').textContent = lang === 'ar' ? 'EN' : 'عربي';
  buildModels();
}

function speak(t, l) {
  if (!Q.voice || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t);
  u.lang = l === 'ar' ? 'ar-EG' : 'en-US';
  u.rate = .95;
  speechSynthesis.speak(u);
}

function showPart(m, p, say) {
  const ar = MODELS[m].parts[p], en = EN[m][p];
  const n = lang === 'ar' ? ar.n : en[0];
  const d = lang === 'ar' ? ar.d : en[1];
  $('pname').textContent = n;
  $('pdesc').textContent = d;
  $('part').classList.add('show');
  if (say) speak(n + '. ' + d, lang);
}

const hideIntro = () => { $('intro').classList.add('gone'); if (window.speechSynthesis) speechSynthesis.getVoices(); };
const demo = () => { if (S.appeared) return; setTimeout(doSnap, 300); setTimeout(doFist, 1500); };

$('go-cam').onclick = () => { hideIntro(); startCam(); };
$('go-demo').onclick = () => { hideIntro(); demo(); };
$('b-snap').onclick = doSnap;
$('b-fist').onclick = doFist;
$('b-open').onclick = doOpen;
$('shot').onclick = () => S.shot = 1;
$('lang').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; applyLang(); };
$('gear').onclick = () => $('settings').classList.toggle('show');
$('pclose').onclick = () => $('part').classList.remove('show');
$('q').onchange = e => { Q.auto = e.target.value === 'auto'; if (!Q.auto) Q.count = +e.target.value; };
$('voice').onchange = e => { Q.voice = e.target.checked; if (!Q.voice && window.speechSynthesis) speechSynthesis.cancel(); };
$('prev').onchange = e => $('cam').style.visibility = e.target.checked ? 'visible' : 'hidden';
$('telemetry').onchange = e => { Q.telemetry = e.target.checked; $('cv-debug').classList.toggle('show', Q.telemetry); };

const cvs = $('gl'); let dr = null;
cvs.addEventListener('pointerdown', e => { dr = { x: e.clientX, y: e.clientY, m: 0 }; S.drag = true; cvs.setPointerCapture(e.pointerId); cvs.style.cursor = 'grabbing'; });
cvs.addEventListener('pointermove', e => {
  if (dr) {
    const dx = e.clientX - dr.x, dy = e.clientY - dr.y;
    dr.m += Math.abs(dx) + Math.abs(dy); dr.x = e.clientX; dr.y = e.clientY;
    S.tyaw += dx * .008; S.tpitch = Math.max(-1.4, Math.min(1.4, S.tpitch + dy * .008));
  } else if (!handRecent() && e.pointerType === 'mouse') {
    S.hi = pickPart(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
  }
});
cvs.addEventListener('pointerup', e => {
  S.drag = false; cvs.style.cursor = 'grab';
  if (dr && dr.m < 6 && S.appeared) {
    const p = pickPart(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2);
    if (p >= 0) { S.hi = p; showPart(cur, p, true); }
  }
  dr = null;
});

function uiTick() {
  const s = STR[lang];
  const st = !S.appeared ? 'hidden' : !S.formed ? 'scatter' : S.expT > .5 ? 'exploded' : 'formed';
  $('gchip').textContent = GI[curG] + ' ' + s.g[curG];
  $('schip').textContent = s.st[st];
  document.querySelectorAll('#btns button').forEach((b, i) => b.classList.toggle('on', i === S.sel));
  if (!S.appeared && $('intro').classList.contains('gone')) $('hint').style.display = 'block';
  if (Q.telemetry) {
    $('cv-debug').textContent =
      `pinchD: ${TELEM.pinchD.toFixed(2)}\n` +
      `snapD:  ${TELEM.snapD.toFixed(2)}\n` +
      `fingers: ${TELEM.cnt}\n` +
      `handSize: ${TELEM.handSize.toFixed(3)}\n` +
      `gesture: ${curG}`;
  }
  requestAnimationFrame(uiTick);
}
$('hint').style.display = 'none';
applyLang();
uiTick();
