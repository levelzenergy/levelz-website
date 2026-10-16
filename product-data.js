/* Product page data — shots, specs, dosage timeline, supplement facts. */
window.LZ_PRODUCT = {
  shots: {
    berry: [
      { src:'assets/product/pouch-berry-front.png',    label:'Front of pouch' },
      { src:'assets/product/pouch-berry-back-cutout.png', label:'Back of pouch' },
      { src:'assets/photography/gummies-white.png',     label:'Open pouch', fill:true },
      { src:'assets/photography/gummies-berry-crop.png', label:'The gummies', fill:true }
    ],
    tropical: [
      { src:'assets/product/pouch-tropical-front.png',  label:'Front of pouch' },
      { src:'assets/product/pouch-tropical-back-cutout.png', label:'Back of pouch' },
      { src:'assets/product/pouch-open-cutout.png',     label:'Open pouch' },
      { src:'assets/photography/gummies-spill.png',     label:'The gummies', fill:true }
    ]
  },

  specs: [
    ['Pouch size','60 gummies · 180g'],
    ['Serving','2 gummies'],
    ['Servings per pouch','30 · one month'],
    ['Caffeine per serving','150mg']
  ],

  /* Icons are the real extracted pack icons; amounts come straight off the pack. */
  actives: [
    ['Guarana extract','240mg','assets/icons/icon-guarana-leaf.png','A clean hit of caffeine plus plant compounds for quick thinking. This is where the 150mg of caffeine per serving comes from — released more slowly than a drink, which is why it lands without a spike.'],
    ["Lion's Mane",'500mg','assets/icons/icon-lionsmane-mushrooms.png','A functional mushroom extract that helps promote focus and mental agility over a long session.'],
    ['L-Theanine','150mg','assets/icons/icon-theanine-pill.png','The amino acid found in green tea. It takes the edge off the caffeine buzz, giving you calm focus instead of jitters.'],
    ['L-Tyrosine','500mg','assets/icons/icon-tyrosine-molecule.png','Helps your body make the key brain chemicals behind clear thinking, especially when you are pushing a session past the comfortable point.'],
    ['Choline bitartrate','150mg','assets/icons/icon-choline-brain.png','Supports memory and mood control.'],
    ['Vitamin B6','2mg','assets/icons/icon-b6-bolt.png',"Keeps your brain's gearbox running smooth, helping normal psychological function."],
    ['Vitamin B12','5mcg','assets/icons/icon-b12-battery.png','Fuels red blood cells and supports the nervous system, contributing to the reduction of tiredness and fatigue.']
  ],

  /* Stages, deliberately with no timings — we do not state how long it takes. */
  timeline: [
    ['Chew two gummies','Two gummies is one serving. Chew thoroughly — they are not designed to be swallowed whole.'],
    ['It kicks in','Caffeine and guarana start to land. No bloat, no full stomach, nothing to mix.'],
    ['The flat part','Where L-theanine earns its place: focus holds steady instead of spiking and dropping.'],
    ['No crash','The reason people switch off powders. You come down, you do not fall off.']
  ],

  usage: [
    'Two gummies per serving. Do not exceed two gummies in 24 hours.',
    'Take them before you play rather than mid-session.',
    'Go easy late at night — one serving carries 150mg of caffeine, about two espressos.',
    'Not suitable if you are under 18, pregnant, breastfeeding, or caffeine-sensitive.',
    'Store the pouch sealed, cool and dry, and out of reach of children.'
  ]
};
