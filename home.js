/* Hud */
(function(){
function Hud({
  page,
  go,
  count,
  coins,
  onCart,
  mode,
  setMode,
  here
}) {
  const [cb, setCb] = React.useState(() => {
    try {
      return localStorage.getItem('lz-cb') === '1';
    } catch (e) {
      return false;
    }
  });
  React.useEffect(() => {
    document.documentElement.classList.toggle('cb', cb);
    try {
      localStorage.setItem('lz-cb', cb ? '1' : '0');
    } catch (e) {}
  }, [cb]);
  const links = [['shop', 'SHOP'], ['powerups', 'POWER-UPS'], ['crew', 'CREW'], ['arcade', 'BAMBOO HOP']];
  return /*#__PURE__*/React.createElement("header", {
    className: "hud"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap hud__in"
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => go('shop'),
    style: {
      background: 'none',
      border: 'none',
      padding: 0,
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/logos/panda-pink.svg",
    alt: "",
    style: {
      height: 38
    }
  }), /*#__PURE__*/React.createElement("img", {
    src: "assets/logos/wordmark-white.svg",
    alt: "Levelz Energy",
    style: {
      height: 17
    }
  })), /*#__PURE__*/React.createElement("nav", {
    className: "hud__nav"
  }, links.map(([id, label]) => /*#__PURE__*/React.createElement("button", {
    key: id,
    className: "hud__link",
    "data-on": page === id && here !== 'product' ? '1' : '0',
    onClick: () => go(id)
  }, label)), /*#__PURE__*/React.createElement("a", {
    className: "hud__link",
    "data-on": here === 'product' ? '1' : '0',
    href: here === 'product' ? '#inside' : 'gummies.html',
    style: {
      textDecoration: 'none'
    }
  }, "THE GUMMIES")), /*#__PURE__*/React.createElement("div", {
    className: "modes"
  }, /*#__PURE__*/React.createElement("div", {
    className: "mode",
    role: "group",
    "aria-label": "Display mode"
  }, /*#__PURE__*/React.createElement("button", {
    "data-on": mode === 'arcade' ? '1' : '0',
    onClick: () => setMode('arcade')
  }, "ARCADE"), /*#__PURE__*/React.createElement("button", {
    "data-on": mode === 'calm' ? '1' : '0',
    onClick: () => setMode('calm')
  }, "CALM")), /*#__PURE__*/React.createElement("div", {
    className: "mode",
    role: "group",
    "aria-label": "Colour-blind mode"
  }, /*#__PURE__*/React.createElement("button", {
    "data-on": cb ? '1' : '0',
    "aria-pressed": cb,
    onClick: () => setCb(v => !v),
    title: "Colour-blind friendly palette"
  }, cb ? '✓ ' : '', "COLOUR BLIND"))), /*#__PURE__*/React.createElement("button", {
    className: "hud__cart",
    onClick: onCart
  }, "CART ", /*#__PURE__*/React.createElement("span", {
    className: "hud__pill"
  }, count))));
}
function Marquee() {
  const D = window.LZ_ARCADE;
  return /*#__PURE__*/React.createElement("div", {
    className: "marq"
  }, /*#__PURE__*/React.createElement("span", {
    className: "marq__t"
  }, D.marquee + D.marquee));
}
function PandaRail() {
  const [x, setX] = React.useState(6);
  const dir = React.useRef(1);
  React.useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => {
      setX(v => {
        let n = v + dir.current * 0.55;
        if (n > 94) {
          n = 94;
          dir.current = -1;
        }
        if (n < 1) {
          n = 1;
          dir.current = 1;
        }
        return n;
      });
    }, 60);
    return () => clearInterval(t);
  }, []);
  return /*#__PURE__*/React.createElement("div", {
    className: "rail"
  }, /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }), /*#__PURE__*/React.createElement("img", {
    className: "rail__panda",
    src: "assets/characters/panda-run.gif",
    alt: "",
    style: {
      left: x + '%',
      transform: dir.current < 0 ? 'scaleX(-1)' : 'none'
    }
  }));
}
Object.assign(window, {
  Hud,
  Marquee,
  PandaRail
});
})();
/* Narrator */
(function(){
/* Held back until the hero is out of the way, then auto-retires so it never
   sits on the product shot or the primary CTA. */
function Narrator({
  message,
  onDismiss
}) {
  const [ready, setReady] = React.useState(false);
  const [expired, setExpired] = React.useState(false);
  React.useEffect(() => {
    const check = () => {
      if (window.scrollY > 240) setReady(true);
    };
    check();
    window.addEventListener('scroll', check, {
      passive: true
    });
    return () => window.removeEventListener('scroll', check);
  }, []);
  React.useEffect(() => {
    setExpired(false);
  }, [message]);
  React.useEffect(() => {
    if (!ready || !message) return;
    const t = setTimeout(() => setExpired(true), 7000);
    return () => clearTimeout(t);
  }, [ready, message]);
  if (!message || !ready || expired) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "narr",
    key: message
  }, /*#__PURE__*/React.createElement("div", {
    className: "narr__b"
  }, /*#__PURE__*/React.createElement("button", {
    className: "narr__x",
    onClick: onDismiss,
    "aria-label": "Dismiss"
  }, "\xD7"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 14,
      lineHeight: 1.6,
      color: 'var(--text-body)',
      textWrap: 'pretty'
    }
  }, message)), /*#__PURE__*/React.createElement("img", {
    className: "narr__p",
    src: "assets/characters/panda-run.gif",
    alt: ""
  }));
}
Object.assign(window, {
  Narrator
});
})();
/* Attract */
(function(){
/* Deterministic so the layers don't reshuffle on re-render. */
const GUMMY_ART = ['assets/product/gummy-purple.png', 'assets/product/gummy-yellow.png'];
function makeDrops(count, seedOffset) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const n = i + seedOffset;
    out.push({
      id: 'g' + n,
      art: GUMMY_ART[n % 2],
      left: n * 37 % 97 + 1,
      size: 22 + n * 13 % 26,
      dur: 4.2 + n * 7 % 33 / 10,
      delay: -(n * 17 % 60 / 10),
      fade: 0.5 + n * 11 % 45 / 100
    });
  }
  return out;
}
const BACK_DROPS = makeDrops(16, 0);
const FRONT_DROPS = makeDrops(7, 101);
function GummyFall({
  drops,
  z
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "fall",
    style: {
      zIndex: z
    }
  }, drops.map(d => /*#__PURE__*/React.createElement("img", {
    key: d.id,
    src: d.art,
    alt: "",
    style: {
      left: d.left + '%',
      width: d.size,
      opacity: d.fade,
      animationDuration: d.dur + 's',
      animationDelay: d.delay + 's'
    }
  })));
}
function Attract({
  go
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      background: 'var(--gradient-berry)',
      overflow: 'hidden',
      borderBottom: '3px solid var(--ink-0)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }), /*#__PURE__*/React.createElement("div", {
    className: "scan"
  }), /*#__PURE__*/React.createElement("div", {
    className: "wrap g2",
    style: {
      position: 'relative',
      display: 'grid',
      gridTemplateColumns: 'minmax(0,1.05fr) minmax(0,1fr)',
      gap: 'var(--space-7)',
      alignItems: 'center',
      padding: '64px var(--layout-gutter) 56px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-5)',
      alignItems: 'flex-start'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px blink",
    style: {
      fontSize: 10,
      color: 'var(--levelz-yellow)'
    }
  }, "\u25B6 INSERT COIN. START FUELING YOUR GAME"), /*#__PURE__*/React.createElement("h1", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 'var(--font-size-display-xl)',
      lineHeight: 'var(--line-height-display)',
      color: '#fff',
      textShadow: '5px 5px 0 rgba(0,0,0,.55)'
    }
  }, "Fuel your", /*#__PURE__*/React.createElement("br", null), "game naturally"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      maxWidth: 440,
      fontSize: 'var(--font-size-body-l)',
      lineHeight: 'var(--line-height-body)',
      color: 'rgba(252,252,252,.9)'
    }
  }, "Lion's Mane, sugar-free energy gummies built for long sessions. Focus, stamina and crash-free \u2014 no shaker, no spills, no chalk."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 'var(--space-3)',
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "pbtn",
    onClick: () => go('shop')
  }, "Press start"), /*#__PURE__*/React.createElement("button", {
    className: "pbtn pbtn--ghost",
    onClick: () => go('arcade')
  }, "Play the game")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 18,
      flexWrap: 'wrap',
      paddingTop: 'var(--space-2)'
    }
  }, [['150MG', 'CAFFEINE'], ['60', 'GUMMIES'], ['0G', 'SUGAR'], ['3HR', 'ENERGY']].map(([v, l]) => /*#__PURE__*/React.createElement("div", {
    key: l,
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 4
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 24,
      lineHeight: 1,
      color: 'var(--levelz-yellow)'
    }
  }, v), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'rgba(252,252,252,.7)'
    }
  }, l))))), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-end',
      gap: 0,
      minHeight: 520
    }
  }, /*#__PURE__*/React.createElement(GummyFall, {
    drops: BACK_DROPS,
    z: 0
  }), /*#__PURE__*/React.createElement("img", {
    className: "bob",
    src: "assets/product/pouch-tropical-front.png",
    alt: "Sour Tropical Fruit gummies",
    style: {
      position: 'relative',
      zIndex: 1,
      width: '62%',
      maxWidth: 340,
      filter: 'drop-shadow(0 20px 30px rgba(0,0,0,.6))'
    }
  }), /*#__PURE__*/React.createElement("img", {
    className: "bob",
    src: "assets/product/pouch-berry-front.png",
    alt: "Sour Mixed Berry gummies",
    style: {
      position: 'relative',
      zIndex: 1,
      width: '62%',
      maxWidth: 340,
      marginLeft: -52,
      animationDelay: '.5s',
      filter: 'drop-shadow(0 20px 30px rgba(0,0,0,.6))'
    }
  }), /*#__PURE__*/React.createElement(GummyFall, {
    drops: FRONT_DROPS,
    z: 2
  }), /*#__PURE__*/React.createElement("img", {
    src: "assets/product/gummy-yellow.png",
    alt: "",
    style: {
      position: 'absolute',
      zIndex: 3,
      top: 6,
      left: 0,
      width: 58,
      transform: 'rotate(-16deg)'
    }
  }), /*#__PURE__*/React.createElement("img", {
    src: "assets/product/gummy-purple.png",
    alt: "",
    style: {
      position: 'absolute',
      zIndex: 3,
      bottom: 34,
      right: -8,
      width: 52,
      transform: 'rotate(22deg)'
    }
  }))));
}
Object.assign(window, {
  Attract,
  GummyFall
});
})();
/* FlavourSelect */
(function(){
function Meter({
  value
}) {
  return /*#__PURE__*/React.createElement("span", {
    className: "meter"
  }, [1, 2, 3, 4, 5].map(i => /*#__PURE__*/React.createElement("i", {
    key: i,
    "data-on": i <= value ? '1' : '0'
  })));
}
function FlavourCard({
  f,
  onAdd
}) {
  const berry = f.id === 'berry';
  return /*#__PURE__*/React.createElement("div", {
    className: "fcard"
  }, /*#__PURE__*/React.createElement("div", {
    className: "fcard__art",
    style: {
      background: berry ? 'var(--gradient-berry)' : 'var(--gradient-tropical)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }), /*#__PURE__*/React.createElement("img", {
    className: "fcard__pouch",
    src: berry ? 'assets/product/flourish-berry.png' : 'assets/product/flourish-tropical.png',
    alt: f.name + ' gummies pouch'
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 'var(--space-5)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-4)'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: berry ? 'var(--levelz-pink)' : 'var(--levelz-yellow)'
    }
  }, f.tagline.toUpperCase()), /*#__PURE__*/React.createElement("h3", {
    className: "caps",
    style: {
      margin: '8px 0 0',
      fontSize: 'var(--font-size-subheading)',
      letterSpacing: '.03em'
    }
  }, f.name)), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 'var(--font-size-body-s)',
      lineHeight: 'var(--line-height-body)',
      color: 'var(--text-muted)',
      textWrap: 'pretty'
    }
  }, f.blurb), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'auto 1fr',
      gap: '8px 14px',
      alignItems: 'center'
    }
  }, f.stats.map(([label, v]) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: label
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, label.toUpperCase()), /*#__PURE__*/React.createElement(Meter, {
    value: v
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 'var(--space-3)',
      flexWrap: 'wrap',
      paddingTop: 'var(--space-1)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 26,
      lineHeight: 1
    }
  }, "\xA3", f.price), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)',
      marginTop: 5
    }
  }, "60 GUMMIES \xB7 1 MONTH")), /*#__PURE__*/React.createElement("button", {
    className: "pbtn",
    onClick: () => onAdd(f.id, 1, 'single')
  }, "Add to cart"))));
}
function FlavourSelect({
  onAdd
}) {
  const D = window.LZ_ARCADE;
  return /*#__PURE__*/React.createElement("section", {
    className: "wrap",
    style: {
      padding: 'var(--layout-section-y) var(--layout-gutter)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      alignItems: 'center',
      textAlign: 'center',
      marginBottom: 'var(--space-7)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--levelz-pink)'
    }
  }, "SELECT YOUR FLAVOUR"), /*#__PURE__*/React.createElement("h2", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 'var(--font-size-display-l)',
      lineHeight: 'var(--line-height-display)'
    }
  }, "Two fighters. Both broken.")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))',
      gap: 'var(--space-6)'
    }
  }, D.flavours.map(f => /*#__PURE__*/React.createElement(FlavourCard, {
    key: f.id,
    f: f,
    onAdd: onAdd
  }))));
}
Object.assign(window, {
  FlavourSelect
});
})();
/* Bundles */
(function(){
function Bundles({
  bundle,
  setBundle,
  onAdd
}) {
  const D = window.LZ_ARCADE;
  const b = D.bundles.find(x => x.id === bundle) || D.bundles[0];
  const [mix, setMix] = React.useState({});
  const target = b.sub ? null : b.packs;
  const chosen = Object.values(mix).reduce((a, n) => a + n, 0);

  /* Picking a size starts the mix from empty — you add the pouches you want. */
  React.useEffect(() => {
    setMix({});
  }, [bundle]);
  const bump = (id, delta) => setMix(m => {
    const cur = m[id] || 0;
    const next = cur + delta;
    if (next < 0) return m;
    const others = Object.entries(m).reduce((a, [k, v]) => k === id ? a : a + v, 0);
    if (b.sub && others + next > 12) return m;
    /* Fixed-size mix that is already full: "+" swaps a pouch off the biggest
       other flavour instead of doing nothing, so the tap always registers. */
    if (target !== null && others + next > target) {
      const donor = Object.entries(m).filter(([k, v]) => k !== id && v > 0).sort((a, z) => z[1] - a[1])[0];
      if (!donor) return m;
      return {
        ...m,
        [donor[0]]: donor[1] - 1,
        [id]: next
      };
    }
    return {
      ...m,
      [id]: next
    };
  });
  const ready = b.sub ? chosen > 0 : chosen === target;
  const total = (b.unit * chosen).toFixed(2);
  const full = (24.99 * chosen).toFixed(2);
  const addMix = () => {
    if (!ready) return;
    Object.entries(mix).forEach(([id, n]) => {
      if (n > 0) onAdd(id, b.packs, b.id, n);
    });
  };
  const summary = D.flavours.filter(fl => (mix[fl.id] || 0) > 0).map(fl => mix[fl.id] + ' × ' + fl.name).join('  ·  ');
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: 'var(--ink-2)',
      borderTop: '3px solid var(--ink-0)',
      borderBottom: '3px solid var(--ink-0)',
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }), /*#__PURE__*/React.createElement("div", {
    className: "wrap",
    style: {
      position: 'relative',
      padding: 'var(--layout-section-y-compact) var(--layout-gutter)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      marginBottom: 'var(--space-6)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--levelz-yellow)'
    }
  }, "CONTINUE? STOCK UP"), /*#__PURE__*/React.createElement("h2", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 'var(--font-size-display-m)',
      lineHeight: 'var(--line-height-heading)'
    }
  }, "Build your own mix"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      maxWidth: 560,
      fontSize: 'var(--font-size-body)',
      lineHeight: 'var(--line-height-body)',
      color: 'var(--text-muted)'
    }
  }, "Pick your size, then add the pouches you want one at a time. Two berry and one tropical, three of one, a different split every month \u2014 your call.")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))',
      gap: 'var(--space-4)',
      marginBottom: 'var(--space-5)'
    }
  }, D.bundles.map(x => /*#__PURE__*/React.createElement("button", {
    key: x.id,
    className: "bundle",
    "data-on": x.id === bundle ? '1' : '0',
    onClick: () => setBundle(x.id)
  }, x.tag ? /*#__PURE__*/React.createElement("span", {
    className: "bundle__tag"
  }, x.tag.toUpperCase()) : null, /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 15,
      letterSpacing: '.05em',
      color: 'var(--text-body)'
    }
  }, x.label), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 8,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 30,
      lineHeight: 1,
      color: x.id === bundle ? 'var(--levelz-pink)' : 'var(--text-body)'
    }
  }, "\xA3", x.unit.toFixed(2)), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "/ POUCH")), x.off ? /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--status-success)'
    }
  }, "SAVE ", x.off, "%") : /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "FULL PRICE"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      lineHeight: 1.5,
      color: 'var(--text-muted)'
    }
  }, x.note)))), /*#__PURE__*/React.createElement("div", {
    className: "slab slab--lit g2",
    style: {
      padding: 'var(--space-5)',
      display: 'grid',
      gridTemplateColumns: 'minmax(0,1.5fr) minmax(240px,1fr)',
      gap: 'var(--space-5)',
      alignItems: 'start'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-4)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      justifyContent: 'space-between',
      gap: 16,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--levelz-yellow)'
    }
  }, "YOUR MIX"), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: ready ? 'var(--status-success)' : 'var(--text-faint)'
    }
  }, b.sub ? chosen + ' POUCH' + (chosen === 1 ? '' : 'ES') + ' A MONTH' : chosen + ' OF ' + target + ' CHOSEN')), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gap: 'var(--space-3)'
    }
  }, D.flavours.map(fl => /*#__PURE__*/React.createElement("div", {
    key: fl.id,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 'var(--space-3)',
      padding: '10px 14px 10px 10px',
      borderRadius: 'var(--radius-md)',
      border: '3px solid ' + ((mix[fl.id] || 0) > 0 ? 'var(--levelz-purple)' : 'var(--ink-5)'),
      background: (mix[fl.id] || 0) > 0 ? 'var(--ink-3)' : 'transparent',
      transition: 'border-color var(--duration-fast) var(--ease-standard)'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: fl.art,
    alt: "",
    style: {
      width: 46,
      flex: '0 0 auto',
      filter: 'drop-shadow(0 6px 12px rgba(0,0,0,.45))'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: 4
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 14,
      letterSpacing: '.05em',
      color: 'var(--text-body)'
    }
  }, fl.name), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: 'var(--text-faint)'
    }
  }, fl.tagline)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      border: '3px solid var(--ink-5)',
      borderRadius: 'var(--radius-pill)',
      flex: '0 0 auto'
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => bump(fl.id, -1),
    "aria-label": 'One fewer ' + fl.name,
    className: "caps",
    style: {
      width: 36,
      height: 36,
      background: 'none',
      border: 'none',
      color: 'var(--text-body)',
      fontSize: 18,
      cursor: 'pointer'
    }
  }, "\u2212"), /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      minWidth: 26,
      textAlign: 'center',
      fontSize: 16
    }
  }, mix[fl.id] || 0), /*#__PURE__*/React.createElement("button", {
    onClick: () => bump(fl.id, 1),
    "aria-label": 'One more ' + fl.name,
    className: "caps",
    style: {
      width: 36,
      height: 36,
      background: 'none',
      border: 'none',
      color: 'var(--text-body)',
      fontSize: 18,
      cursor: 'pointer'
    }
  }, "+"))))), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 13,
      lineHeight: 1.6,
      color: 'var(--text-muted)'
    }
  }, b.sub ? 'Ships every month and you can change the flavour split, skip or cancel from your account before each dispatch. No minimum.' : 'Dispatched from the UK. Any split you like at the same per-pouch price — when the mix is full, adding one flavour swaps one off the other.')), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14,
      alignItems: 'flex-start'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "IN THE BOX"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 14,
      lineHeight: 1.6,
      color: 'var(--text-body)',
      textWrap: 'pretty'
    }
  }, summary || 'Nothing picked yet'), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 10,
      marginTop: 'auto'
    }
  }, b.off && chosen > 0 ? /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 17,
      color: 'var(--text-faint)',
      textDecoration: 'line-through'
    }
  }, "\xA3", full) : null, /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 38,
      lineHeight: 1
    }
  }, "\xA3", total), b.sub ? /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "/ MONTH") : null), /*#__PURE__*/React.createElement("button", {
    className: "pbtn",
    disabled: !ready,
    onClick: addMix,
    style: !ready ? {
      opacity: .45,
      cursor: 'not-allowed'
    } : null
  }, b.sub ? 'Subscribe' : ready ? 'Add to cart' : 'Pick ' + (target - chosen) + ' more')))));
}
Object.assign(window, {
  Bundles
});
})();
/* BambooRun */
(function(){
/* Flappy-style runner. Canvas at a fixed logical size, scaled by CSS.
   Physics run off the wall clock (dt), so speed is identical at 30fps or 144Hz.
   The panda is the real brand sprite; bamboo and sky are drawn geometry. */
const BR_W = 900,
  BR_H = 440;
const BR_GRAV = 0.197,
  BR_FLAP = -7.0,
  BR_SPEED = 4.05;
const BR_TERMINAL = 7.8; /* capped fall speed keeps it recoverable */
const BR_GAP_MAX = 210,
  BR_GAP_MIN = 150;
const BR_PANDA = 56;
const BR_HIT = 0.30; /* forgiving hitbox vs the drawn sprite */
const BR_GRACE = 80; /* frames before the first stalk appears */
const BR_BEST_KEY = 'lz-bamboo-best';
const BR_BOARD_KEY = 'lz-bamboo-board';
const BR_CHAR_KEY = 'lz-bamboo-char';
const BR_SHRINK_EVERY = 3; /* gummies per size-down */
const BR_SHRINK_SIZE = 0.58; /* size while shrunk */
const BR_SHRINK_MS = 5000; /* how long it lasts */
const BR_GOLD_CHANCE = 0.025; /* rare gold panda face */
const BR_GOLD_MS = 5000; /* invincibility duration */

/* ===== TEST MODE =====
   true  = panda cannot die on bamboo (floor/ceiling still stop you)
   false = normal game
   SET THIS BACK TO false BEFORE YOU DEPLOY. */
const BR_TEST_INVINCIBLE = false;

/* ---------------------------------------------------------------
   Sky stages — one per discount tier, each grander than the last.
   Crossfades as you approach the next threshold.
   --------------------------------------------------------------- */
const BR_STAGES = [{
  at: 0,
  name: 'BAMBOO FOREST',
  off: 0,
  code: '',
  sky: [['#1d2a14', 0], ['#3f5526', 0.5], ['#7d8f4a', 1]],
  stalk: ['#2f5a17', '#4e8a24', '#5f9e2c', '#24460f'],
  deco: 'forest'
}, {
  at: 10,
  name: 'OPEN SKY',
  off: 5,
  code: 'SKY5',
  sky: [['#2f7fc4', 0], ['#69b6e4', 0.55], ['#cbe8f7', 1]],
  stalk: ['#3c6d1c', '#69a532', '#7bbd3f', '#2d5313'],
  deco: 'sky'
}, {
  at: 20,
  name: 'STRATOSPHERE',
  off: 8,
  code: 'STRATO8',
  sky: [['#07123a', 0], ['#1b4f9c', 0.55], ['#7fb9e0', 1]],
  stalk: ['#4e8a24', '#7bbd3f', '#8fd34d', '#3d6e1b'],
  deco: 'strato'
}, {
  at: 30,
  name: 'LOW ORBIT',
  off: 10,
  code: 'ORBIT10',
  sky: [['#01010a', 0], ['#040a22', 0.6], ['#0a1f4a', 1]],
  stalk: ['#4a8422', '#7bbd3f', '#a8dd6e', '#2c5516'],
  deco: 'orbit'
}, {
  at: 40,
  name: 'PAST THE MOON',
  off: 12,
  code: 'MOON12',
  sky: [['#000005', 0], ['#06060f', 0.6], ['#11131f', 1]],
  stalk: ['#5b7f4a', '#9dc27f', '#cfe3b6', '#3a5730'],
  deco: 'moon'
}, {
  at: 50,
  name: 'TOWARDS MARS',
  off: 15,
  code: 'MARS15',
  sky: [['#0a0306', 0], ['#2a0a0c', 0.55], ['#5e1a12', 1]],
  stalk: ['#7a5a2a', '#b98c3e', '#d9b268', '#4e3718'],
  deco: 'mars'
}, {
  at: 60,
  name: 'THE UNIVERSE',
  off: 18,
  code: 'COSMOS18',
  sky: [['#03000c', 0], ['#14063a', 0.5], ['#33106b', 1]],
  stalk: ['#3f2a7a', '#7b52d6', '#b79bf5', '#2a1a52'],
  deco: 'universe'
}, {
  at: 70,
  name: 'GOD WORLD',
  off: 20,
  code: 'GODMODE20',
  sky: [['#3d2a05', 0], ['#c48a1a', 0.45], ['#fff4cf', 1]],
  stalk: ['#b98c3e', '#ecd07a', '#fff4cf', '#8a6320'],
  deco: 'god'
}];
function brLerp(a, b, t) {
  return a + (b - a) * t;
}
function brHexMix(h1, h2, t) {
  const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const [r1, g1, b1] = p(h1),
    [r2, g2, b2] = p(h2);
  return 'rgb(' + Math.round(brLerp(r1, r2, t)) + ',' + Math.round(brLerp(g1, g2, t)) + ',' + Math.round(brLerp(b1, b2, t)) + ')';
}
function drawSky(ctx, stage, next, t, frame, zenHead) {
  const A = BR_STAGES[stage],
    B = BR_STAGES[next];
  const grad = ctx.createLinearGradient(0, 0, 0, BR_H);
  for (let i = 0; i < A.sky.length; i++) {
    grad.addColorStop(A.sky[i][1], brHexMix(A.sky[i][0], B.sky[i][0], t));
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, BR_W, BR_H);
  const deco = t > 0.5 ? B.deco : A.deco;
  const F = frame;

  /* ---- shared helpers ---- */
  const stars = (n, alpha, seedOff) => {
    ctx.fillStyle = '#fcfcfc';
    for (let i = 0; i < n; i++) {
      const j = i + (seedOff || 0);
      const x = j * 197 % BR_W,
        y = j * 83 % BR_H;
      ctx.globalAlpha = (0.35 + 0.65 * Math.abs(Math.sin(F * 0.028 + j))) * alpha;
      const sz = j % 11 === 0 ? 3 : j % 4 === 0 ? 2 : 1;
      ctx.fillRect(x, y, sz, sz);
    }
    ctx.globalAlpha = 1;
  };
  const orb = (cx, cy, r, inner, outer) => {
    const g = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r * 3);
    g.addColorStop(0, inner);
    g.addColorStop(0.32, outer);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r * 3, cy - r * 3, r * 6, r * 6);
  };
  const rays = (cx, cy, count, len, col, spin) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(F * spin);
    ctx.fillStyle = col;
    for (let i = 0; i < count; i++) {
      ctx.rotate(Math.PI * 2 / count);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len, -14);
      ctx.lineTo(len, 14);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  };
  const clouds = (n, col, yBase, speed, scale) => {
    ctx.fillStyle = col;
    const span = BR_W + 620;
    for (let i = 0; i < n; i++) {
      const cw = (170 + i % 3 * 130) * scale;
      const cx = (i * 290 - F * speed % span + span) % span - 310;
      const cy = yBase + i * 47 % 130;
      ctx.beginPath();
      ctx.ellipse(cx, cy, cw * 0.5, 26 * scale, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + cw * 0.28, cy - 15 * scale, cw * 0.33, 21 * scale, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - cw * 0.3, cy - 8 * scale, cw * 0.27, 18 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  /* Curved planet limb across the bottom of frame */
  const limb = (cy, r, fill, atmo) => {
    const g = ctx.createRadialGradient(BR_W / 2, cy, r * 0.82, BR_W / 2, cy, r * 1.16);
    g.addColorStop(0, atmo);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(BR_W / 2, cy, r * 1.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(BR_W / 2, cy, r, 0, Math.PI * 2);
    ctx.fill();
  };
  if (deco === 'forest') {
    /* distant bamboo thicket, three depths */
    for (let L = 0; L < 3; L++) {
      ctx.fillStyle = 'rgba(12,26,8,' + (0.5 - L * 0.14) + ')';
      const span = BR_W + 130;
      for (let i = 0; i < 22; i++) {
        const sx = (i * 58 + L * 23 - F * (0.18 + L * 0.12) % span + span) % span - 65;
        const sw = 9 + i % 3 * 5 - L * 2;
        ctx.fillRect(sx, BR_H * (0.1 + L * 0.05), sw, BR_H);
      }
    }
    /* sun shafts through the canopy */
    for (let i = 0; i < 5; i++) {
      const g = ctx.createLinearGradient(0, 0, 210, BR_H);
      g.addColorStop(0, 'rgba(255,240,180,.16)');
      g.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = g;
      ctx.save();
      ctx.translate(120 + i * 180 + Math.sin(F * 0.006 + i) * 16, -40);
      ctx.rotate(0.26);
      ctx.fillRect(0, 0, 52, BR_H * 1.5);
      ctx.restore();
    }
    /* ground mist */
    const mg = ctx.createLinearGradient(0, BR_H * 0.66, 0, BR_H);
    mg.addColorStop(0, 'rgba(198,232,154,0)');
    mg.addColorStop(1, 'rgba(198,232,154,.28)');
    ctx.fillStyle = mg;
    ctx.fillRect(0, BR_H * 0.66, BR_W, BR_H * 0.34);
    /* fireflies */
    for (let i = 0; i < 16; i++) {
      const fx = (i * 163 - F * 0.5 % BR_W + BR_W * 2) % BR_W;
      const fy = 90 + i * 71 % (BR_H - 150) + Math.sin(F * 0.03 + i) * 22;
      ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(F * 0.06 + i * 1.7));
      ctx.fillStyle = '#fca41b';
      ctx.beginPath();
      ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  } else if (deco === 'sky') {
    orb(BR_W * 0.8, 70, 40, 'rgba(255,248,214,.9)', 'rgba(255,232,150,.32)');
    ctx.fillStyle = 'rgba(255,252,232,.98)';
    ctx.beginPath();
    ctx.arc(BR_W * 0.8, 70, 38, 0, Math.PI * 2);
    ctx.fill();
    clouds(6, 'rgba(252,252,252,.85)', 200, 0.5, 1);
    clouds(5, 'rgba(252,252,252,.5)', 60, 0.28, 0.75);
    /* bird flock */
    ctx.strokeStyle = 'rgba(28,38,52,.5)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 7; i++) {
      const bx = (i * 150 - F * 1.4 % (BR_W + 260) + BR_W + 260) % (BR_W + 260) - 130;
      const by = 108 + i * 41 % 110;
      const wv = 7 + Math.sin(F * 0.17 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(bx - 10, by);
      ctx.lineTo(bx, by - wv);
      ctx.lineTo(bx + 10, by);
      ctx.stroke();
    }
  } else if (deco === 'strato') {
    stars(46, 0.7, 0);
    /* thin high cirrus */
    ctx.fillStyle = 'rgba(232,244,255,.22)';
    for (let i = 0; i < 9; i++) {
      const cx = (i * 190 - F * 0.9 % (BR_W + 420) + BR_W + 420) % (BR_W + 420) - 210;
      const cy = 150 + i * 63 % 190;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 140 + i % 3 * 60, 5, 0.03, 0, Math.PI * 2);
      ctx.fill();
    }
    /* the curve of the Earth appearing below */
    limb(BR_H + 330, 430, '#2f6ea8', 'rgba(140,206,255,.4)');
    const hz = ctx.createLinearGradient(0, BR_H - 130, 0, BR_H);
    hz.addColorStop(0, 'rgba(140,206,255,0)');
    hz.addColorStop(1, 'rgba(190,228,255,.35)');
    ctx.fillStyle = hz;
    ctx.fillRect(0, BR_H - 130, BR_W, 130);
  } else if (deco === 'orbit') {
    stars(110, 1, 0);
    /* Earth below, terminator and atmosphere */
    limb(BR_H + 250, 400, '#123f7a', 'rgba(90,170,255,.5)');
    ctx.save();
    ctx.beginPath();
    ctx.arc(BR_W / 2, BR_H + 250, 400, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(72,140,72,.55)';
    for (let i = 0; i < 7; i++) {
      const lx = BR_W * 0.12 + (i * 190 - F * 0.35 % 1400 + 1400) % 1400 - 200;
      ctx.beginPath();
      ctx.ellipse(lx, BR_H - 26 + i % 3 * 20, 90 + i % 4 * 46, 24, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(252,252,252,.4)';
    for (let i = 0; i < 6; i++) {
      const cx2 = (i * 240 - F * 0.5 % 1500 + 1500) % 1500 - 260;
      ctx.beginPath();
      ctx.ellipse(cx2, BR_H - 10 + i % 2 * 22, 120, 15, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    /* satellite drifting past */
    const sx = F * 0.6 % (BR_W + 300) - 150;
    ctx.save();
    ctx.translate(sx, 96 + Math.sin(F * 0.01) * 22);
    ctx.rotate(0.3);
    ctx.fillStyle = '#c9c7d6';
    ctx.fillRect(-9, -7, 18, 14);
    ctx.fillStyle = '#6633fb';
    ctx.fillRect(-34, -5, 22, 10);
    ctx.fillRect(12, -5, 22, 10);
    ctx.restore();
  } else if (deco === 'moon') {
    stars(150, 1, 0);
    /* the Moon, huge, sweeping past on the left */
    const mx = BR_W * 0.2,
      my = BR_H * 0.52,
      mr = 210;
    orb(mx, my, mr * 0.7, 'rgba(240,240,248,.18)', 'rgba(190,196,214,.07)');
    ctx.fillStyle = '#b8bccb';
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
    /* craters, deterministic */
    for (let i = 0; i < 16; i++) {
      const a = i * 2.39,
        rr = i % 5 * 0.19 + 0.12;
      const cx = mx + Math.cos(a) * mr * rr * 2.6;
      const cy = my + Math.sin(a) * mr * rr * 2.6;
      const cr = 9 + i % 6 * 8;
      ctx.fillStyle = 'rgba(126,131,150,.75)';
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(214,218,232,.45)';
      ctx.beginPath();
      ctx.arc(cx - cr * 0.2, cy - cr * 0.24, cr * 0.72, 0, Math.PI * 2);
      ctx.fill();
    }
    /* shadowed limb */
    const sh = ctx.createLinearGradient(mx - mr, 0, mx + mr, 0);
    sh.addColorStop(0, 'rgba(6,6,14,0)');
    sh.addColorStop(0.62, 'rgba(6,6,14,.1)');
    sh.addColorStop(1, 'rgba(6,6,14,.82)');
    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = sh;
    ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
    ctx.restore();
    /* Earth, small and distant */
    ctx.fillStyle = '#2f6ea8';
    ctx.beginPath();
    ctx.arc(BR_W * 0.88, 74, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(72,140,72,.8)';
    ctx.beginPath();
    ctx.arc(BR_W * 0.88 - 4, 70, 7, 0, Math.PI * 2);
    ctx.fill();
    orb(BR_W * 0.88, 74, 15, 'rgba(140,206,255,.3)', 'rgba(140,206,255,.1)');
  } else if (deco === 'mars') {
    stars(120, 0.9, 5);
    /* Mars ahead, growing, dust-hazed */
    const pr2 = 150 + Math.sin(F * 0.004) * 8;
    const px2 = BR_W * 0.74,
      py2 = BR_H * 0.44;
    orb(px2, py2, pr2 * 0.8, 'rgba(255,120,60,.22)', 'rgba(200,60,30,.1)');
    ctx.fillStyle = '#c1502a';
    ctx.beginPath();
    ctx.arc(px2, py2, pr2, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(px2, py2, pr2, 0, Math.PI * 2);
    ctx.clip();
    /* darker maria bands + polar cap */
    ctx.fillStyle = 'rgba(122,44,20,.6)';
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.ellipse(px2 - 40 + i * 34, py2 - 60 + i * 38, 80, 18, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(252,252,252,.72)';
    ctx.beginPath();
    ctx.ellipse(px2, py2 - pr2 * 0.88, pr2 * 0.42, pr2 * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    const sh2 = ctx.createLinearGradient(px2 - pr2, 0, px2 + pr2, 0);
    sh2.addColorStop(0, 'rgba(10,3,6,.55)');
    sh2.addColorStop(0.5, 'rgba(10,3,6,0)');
    ctx.fillStyle = sh2;
    ctx.fillRect(px2 - pr2, py2 - pr2, pr2 * 2, pr2 * 2);
    ctx.restore();
    /* asteroids tumbling past */
    ctx.fillStyle = '#6d6a86';
    for (let i = 0; i < 9; i++) {
      const ax = (i * 150 - F * 2.4 % (BR_W + 300) + BR_W + 300) % (BR_W + 300) - 150;
      const ay = 40 + i * 87 % (BR_H - 80);
      const ar = 4 + i % 4 * 5;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(F * 0.02 + i);
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const aa = k / 6 * Math.PI * 2;
        const rr = ar * (0.7 + (k + i) % 3 * 0.18);
        k ? ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr) : ctx.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    /* rust dust streaking */
    ctx.strokeStyle = 'rgba(255,140,80,.22)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 26; i++) {
      const dx = (i * 211 - F * 9 % BR_W + BR_W * 3) % BR_W;
      const dy = i * 137 % BR_H;
      ctx.beginPath();
      ctx.moveTo(dx, dy);
      ctx.lineTo(dx + 26, dy);
      ctx.stroke();
    }
  } else if (deco === 'universe') {
    stars(190, 1, 11);
    /* nebula clouds */
    for (let i = 0; i < 5; i++) {
      const nx = BR_W * (0.12 + i * 0.2) + Math.sin(F * 0.004 + i) * 26;
      const ny = BR_H * (0.2 + i % 3 * 0.26);
      const nr = 120 + i % 3 * 70;
      const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, nr);
      g.addColorStop(0, i % 2 ? 'rgba(255,21,142,.26)' : 'rgba(102,51,251,.3)');
      g.addColorStop(0.55, i % 2 ? 'rgba(164,19,56,.12)' : 'rgba(58,26,130,.14)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(nx - nr, ny - nr, nr * 2, nr * 2);
    }
    /* spiral galaxy, slowly turning */
    ctx.save();
    ctx.translate(BR_W * 0.76, BR_H * 0.34);
    ctx.rotate(F * 0.0026);
    for (let arm = 0; arm < 2; arm++) {
      ctx.rotate(Math.PI);
      ctx.strokeStyle = 'rgba(214,200,255,.4)';
      ctx.lineWidth = 8;
      ctx.beginPath();
      for (let k = 0; k < 44; k++) {
        const aa = k * 0.16,
          rr = k * 2.5;
        k ? ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr * 0.42) : ctx.moveTo(Math.cos(aa) * rr, Math.sin(aa) * rr * 0.42);
      }
      ctx.stroke();
    }
    orb(0, 0, 22, 'rgba(255,246,220,.95)', 'rgba(214,180,255,.4)');
    ctx.restore();
    /* warp streaks — you're moving fast now */
    for (let i = 0; i < 34; i++) {
      const wa = i / 34 * Math.PI * 2;
      const t2 = (F * 3 + i * 47) % 420 / 420;
      const r0 = 60 + t2 * 620,
        r1 = r0 + 30 + t2 * 90;
      ctx.strokeStyle = 'rgba(252,252,252,' + 0.5 * (1 - t2) + ')';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(BR_W / 2 + Math.cos(wa) * r0, BR_H / 2 + Math.sin(wa) * r0 * 0.6);
      ctx.lineTo(BR_W / 2 + Math.cos(wa) * r1, BR_H / 2 + Math.sin(wa) * r1 * 0.6);
      ctx.stroke();
    }
  } else if (deco === 'god') {
    /* radiant gold: everything blooms from the centre */
    rays(BR_W * 0.5, BR_H * 0.42, 24, 760, 'rgba(255,244,207,.13)', 0.0014);
    rays(BR_W * 0.5, BR_H * 0.42, 12, 640, 'rgba(255,255,255,.1)', -0.0022);
    orb(BR_W * 0.5, BR_H * 0.42, 110, 'rgba(255,255,248,.95)', 'rgba(255,226,140,.45)');
    /* concentric haloes */
    for (let i = 0; i < 5; i++) {
      const rr = 120 + i * 62 + Math.sin(F * 0.016 + i) * 12;
      ctx.strokeStyle = 'rgba(255,248,216,' + (0.34 - i * 0.055) + ')';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(BR_W * 0.5, BR_H * 0.42, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
    /* cloud floor lit from above */
    clouds(7, 'rgba(255,250,230,.55)', BR_H - 66, 0.4, 1.25);
    clouds(5, 'rgba(255,240,196,.4)', BR_H - 16, 0.24, 1.5);
    /* ascending motes */
    for (let i = 0; i < 40; i++) {
      const gx = i * 131 % BR_W;
      const gy = BR_H + 40 - (F * 1.3 + i * 61) % (BR_H + 80);
      ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(F * 0.04 + i));
      ctx.fillStyle = '#fff6d8';
      ctx.fillRect(gx, gy, 3, 3);
      ctx.globalAlpha = 1;
    }
    /* Ascended pandas — seated in full lotus, the ones that reached other realms.
       Body drawn as geometry; the face is the real brand panda mark. */
    const DEMI = [{
      x: 0.13,
      y: 0.30,
      s: 0.95,
      bob: 26,
      rate: 0.011,
      ph: 0.0
    }, {
      x: 0.31,
      y: 0.64,
      s: 0.62,
      bob: 34,
      rate: 0.008,
      ph: 1.7
    }, {
      x: 0.50,
      y: 0.19,
      s: 0.48,
      bob: 20,
      rate: 0.014,
      ph: 3.1
    }, {
      x: 0.71,
      y: 0.59,
      s: 0.80,
      bob: 30,
      rate: 0.0095,
      ph: 4.4
    }, {
      x: 0.88,
      y: 0.31,
      s: 0.55,
      bob: 24,
      rate: 0.012,
      ph: 2.2
    }, {
      x: 0.61,
      y: 0.83,
      s: 0.36,
      bob: 16,
      rate: 0.016,
      ph: 5.5
    }];
    for (const dm of DEMI) {
      const H = 108 * dm.s; /* figure height */
      const dx = BR_W * dm.x + Math.sin(F * dm.rate * 0.6 + dm.ph) * 14;
      const dy = BR_H * dm.y + Math.sin(F * dm.rate + dm.ph) * dm.bob;
      const depth = 0.3 + dm.s * 0.6;
      const breathe = 1 + Math.sin(F * 0.018 + dm.ph) * 0.022;
      ctx.save();
      ctx.translate(dx, dy);

      /* aura */
      const gg = ctx.createRadialGradient(0, 0, H * 0.12, 0, 0, H * 1.15);
      gg.addColorStop(0, 'rgba(255,250,222,' + 0.5 * depth + ')');
      gg.addColorStop(0.5, 'rgba(255,222,140,' + 0.2 * depth + ')');
      gg.addColorStop(1, 'rgba(255,222,140,0)');
      ctx.fillStyle = gg;
      ctx.beginPath();
      ctx.arc(0, 0, H * 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = depth;
      ctx.scale(breathe, breathe);
      const body = 'rgba(255,252,240,.97)';
      const shade = 'rgba(206,196,226,.55)';
      const ink = 'rgba(22,20,38,.9)';

      /* --- crossed legs: two overlapping shins forming a triangle base --- */
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.ellipse(-H * 0.20, H * 0.36, H * 0.30, H * 0.13, -0.20, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(H * 0.20, H * 0.36, H * 0.30, H * 0.13, 0.20, 0, Math.PI * 2);
      ctx.fill();
      /* knees */
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.ellipse(-H * 0.36, H * 0.33, H * 0.13, H * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(H * 0.36, H * 0.33, H * 0.13, H * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
      /* upturned feet at the centre, one tucked over the other */
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.ellipse(-H * 0.07, H * 0.30, H * 0.10, H * 0.07, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(H * 0.08, H * 0.26, H * 0.10, H * 0.07, 0.3, 0, Math.PI * 2);
      ctx.fill();

      /* --- torso: narrow waist, round belly --- */
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(-H * 0.20, H * 0.30);
      ctx.quadraticCurveTo(-H * 0.30, H * 0.02, -H * 0.19, -H * 0.16);
      ctx.quadraticCurveTo(0, -H * 0.26, H * 0.19, -H * 0.16);
      ctx.quadraticCurveTo(H * 0.30, H * 0.02, H * 0.20, H * 0.30);
      ctx.closePath();
      ctx.fill();

      /* --- arms resting on the knees, palms upward in mudra --- */
      ctx.strokeStyle = ink;
      ctx.lineWidth = Math.max(2, H * 0.085);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-H * 0.18, -H * 0.06);
      ctx.quadraticCurveTo(-H * 0.40, H * 0.10, -H * 0.34, H * 0.27);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(H * 0.18, -H * 0.06);
      ctx.quadraticCurveTo(H * 0.40, H * 0.10, H * 0.34, H * 0.27);
      ctx.stroke();
      ctx.lineCap = 'butt';

      /* --- head: the brand panda mark --- */
      const hd = zenHead;
      const hw = H * 0.62;
      if (hd && hd.complete && hd.naturalWidth) {
        ctx.drawImage(hd, -hw / 2, -H * 0.30 - hw * 0.62, hw, hw * 0.8);
        ctx.globalAlpha = depth * 0.4;
        ctx.globalCompositeOperation = 'lighter';
        ctx.drawImage(hd, -hw / 2, -H * 0.30 - hw * 0.62, hw, hw * 0.8);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = depth;
      } else {
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.arc(0, -H * 0.42, hw * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }

      /* --- halo, tilted, above the head --- */
      ctx.strokeStyle = 'rgba(255,246,208,' + 0.9 * depth + ')';
      ctx.lineWidth = Math.max(1.5, H * 0.045);
      ctx.beginPath();
      ctx.ellipse(0, -H * 0.86, hw * 0.46, hw * 0.13, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    /* a bright wash over everything */
    const wash = ctx.createRadialGradient(BR_W * 0.5, BR_H * 0.42, 40, BR_W * 0.5, BR_H * 0.42, BR_W * 0.75);
    wash.addColorStop(0, 'rgba(255,255,255,.3)');
    wash.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, BR_W, BR_H);
  }
}

/* A single bamboo blade. Flat fill, no per-leaf gradient — gradients were the
   expensive part and there are a lot of these on screen. */
function drawLeaf(ctx, x, y, len, ang, col, flip) {
  const wid = len * 0.24;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  if (flip) ctx.scale(1, -1);
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid * 0.5, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,10,18,.55)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();
}
function BR_CAP(w) {
  return Math.max(6, Math.min(11, w * 0.14));
}

/* ---------------------------------------------------------------
   Bamboo. Width varies wildly — thin shoots through to thick stalks.
   --------------------------------------------------------------- */
function drawBamboo(ctx, x, w, top, bottom, pal) {
  const nodeGap = Math.max(38, w * 1.05);
  const thin = w < 46;
  const stalk = (y0, y1) => {
    const h = y1 - y0;
    if (h <= 2) return;
    /* barrel shading: dark rim, lit band left-of-centre, dark rim again */
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, pal[3]);
    g.addColorStop(0.14, pal[0]);
    g.addColorStop(0.36, pal[1]);
    g.addColorStop(0.52, pal[2]);
    g.addColorStop(0.78, pal[1]);
    g.addColorStop(1, pal[3]);
    ctx.fillStyle = g;
    ctx.fillRect(x, y0, w, h);

    /* vertical fibre striations */
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y0, w, h);
    ctx.clip();
    const fibres = thin ? 2 : Math.round(w / 11);
    for (let i = 1; i <= fibres; i++) {
      const fx = x + w / (fibres + 1) * i;
      ctx.strokeStyle = i % 2 ? 'rgba(10,10,18,.13)' : 'rgba(252,252,252,.09)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(fx, y0);
      ctx.lineTo(fx, y1);
      ctx.stroke();
    }

    /* specular highlight down the lit side */
    const hl = ctx.createLinearGradient(x, 0, x + w, 0);
    hl.addColorStop(0, 'rgba(252,252,252,0)');
    hl.addColorStop(0.42, 'rgba(252,252,252,.16)');
    hl.addColorStop(0.58, 'rgba(252,252,252,0)');
    ctx.fillStyle = hl;
    ctx.fillRect(x, y0, w, h);

    /* internode segments: swollen node ring, shadow beneath, sheath flecks */
    for (let y = y0 + nodeGap * 0.55; y < y1 - 6; y += nodeGap) {
      const ring = Math.max(5, w * 0.12);
      /* shadow under the ring */
      const sh = ctx.createLinearGradient(0, y, 0, y + ring * 2.2);
      sh.addColorStop(0, 'rgba(10,10,18,.42)');
      sh.addColorStop(1, 'rgba(10,10,18,0)');
      ctx.fillStyle = sh;
      ctx.fillRect(x, y, w, ring * 2.2);
      /* the ring itself, slightly wider than the stalk */
      ctx.fillStyle = pal[2];
      ctx.fillRect(x - 1, y - ring * 0.5, w + 2, ring);
      ctx.fillStyle = 'rgba(252,252,252,.22)';
      ctx.fillRect(x - 1, y - ring * 0.5, w + 2, Math.max(1.5, ring * 0.3));
      ctx.strokeStyle = 'rgba(10,10,18,.8)';
      ctx.lineWidth = thin ? 1.5 : 2;
      ctx.beginPath();
      ctx.moveTo(x - 1, y - ring * 0.5);
      ctx.lineTo(x + w + 1, y - ring * 0.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x - 1, y + ring * 0.5);
      ctx.lineTo(x + w + 1, y + ring * 0.5);
      ctx.stroke();
      /* a couple of dry sheath flecks below each node */
      if (!thin) {
        ctx.fillStyle = 'rgba(10,10,18,.16)';
        ctx.fillRect(x + w * 0.2, y + ring, w * 0.16, ring * 0.7);
        ctx.fillRect(x + w * 0.62, y + ring * 1.6, w * 0.12, ring * 0.5);
      }
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(10,10,18,.85)';
    ctx.lineWidth = thin ? 2 : 3;
    ctx.strokeRect(x + 1.5, y0, w - 3, h);
  };
  stalk(-4, top);
  stalk(bottom, BR_H + 4);
  const cap = BR_CAP(w);
  ctx.fillStyle = pal[2];
  if (top > 2) ctx.fillRect(x, top - cap, w, cap);
  if (bottom < BR_H - 2) ctx.fillRect(x, bottom, w, cap);
  ctx.strokeStyle = 'rgba(10,10,18,.85)';
  ctx.lineWidth = w < 46 ? 2 : 3;
  if (top > 2) ctx.strokeRect(x + 1.5, top - cap, w - 3, cap);
  if (bottom < BR_H - 2) ctx.strokeRect(x + 1.5, bottom, w - 3, cap);
}
const BR_TEX_PAD = 6;

/* Render one stalk pair once, into its own canvas. Called at spawn. */
function buildStalkTexture(w, top, gap, pal) {
  const cv = document.createElement('canvas');
  cv.width = Math.ceil(w + BR_TEX_PAD * 2);
  cv.height = BR_H + BR_TEX_PAD * 2;
  const c = cv.getContext('2d');
  c.translate(BR_TEX_PAD, BR_TEX_PAD);
  drawBamboo(c, 0, w, top, top + gap, pal);
  return cv;
}

/* Leaves come from a layout fixed at spawn, so they never re-roll per frame.
   Only the sway is live. Called twice per stalk — once behind, once in front. */
function drawLeafLayer(ctx, x, w, top, bottom, cap, pal, leaves, frame, backPass) {
  if (!leaves) return;
  const sway = Math.sin(frame * 0.02 + leaves.seed) * 0.09;
  for (const lf of leaves.list) {
    if (!!lf.back !== backPass) continue;
    if (lf.side === 'top' && top <= 2) continue;
    if (lf.side === 'bottom' && bottom >= BR_H - 2) continue;
    /* crown leaves hang around the cut end; tufts run back along the stalk */
    const ay = lf.side === 'top' ? lf.node ? top - cap - lf.dy : top - cap + lf.dy : lf.node ? bottom + cap + lf.dy : bottom + cap - lf.dy;
    if (ay < -30 || ay > BR_H + 30) continue;
    const ax = x + (lf.right ? w - 2 : 2);
    const base = lf.side === 'top' ? -Math.PI / 2 : Math.PI / 2;
    const col = backPass ? pal[0] : lf.node ? pal[2] : pal[1];
    ctx.globalAlpha = backPass ? 0.75 : 1;
    drawLeaf(ctx, ax, ay, lf.len, base + lf.spread + sway * (lf.node ? 1.6 : 1), col, lf.flip);
    ctx.globalAlpha = 1;
  }
}
function brLoadBoard() {
  try {
    return JSON.parse(localStorage.getItem(BR_BOARD_KEY) || '[]');
  } catch (e) {
    return [];
  }
}
function BambooRun({
  onCoins,
  onReward
}) {
  const D = window.LZ_ARCADE;
  const canvasRef = React.useRef(null);
  const [phase, setPhase] = React.useState('idle'); // idle | playing | over
  const [score, setScore] = React.useState(0);
  const [best, setBest] = React.useState(0);
  const [tier, setTier] = React.useState(null);
  const [board, setBoard] = React.useState([]);
  const [fresh, setFresh] = React.useState(-1); // index of the row just set
  const [picked, setPicked] = React.useState(0);
  const [size, setSize] = React.useState(1);
  const [shrinkLeft, setShrinkLeft] = React.useState(0);
  const [goldLeft, setGoldLeft] = React.useState(0);
  const P = window.LZ_PLAYER;
  const [player, setPlayer] = React.useState(() => P ? P.load() : null);
  const [emailIn, setEmailIn] = React.useState('');
  const [emailErr, setEmailErr] = React.useState(false);
  const pending = React.useRef(null); // a run finished before we knew who they were

  const g = React.useRef({
    y: BR_H / 2,
    v: 0,
    pipes: [],
    stars: [],
    score: 0,
    picked: 0,
    size: 1,
    frame: 0,
    alive: false
  });
  const clock = React.useRef(0);
  const sprites = React.useRef([]);
  const gummies = React.useRef([]);
  const goldFace = React.useRef(null);
  const zenHead = React.useRef(null);
  const crewRun = React.useRef({});
  const [char, setChar] = React.useState('panda');
  const charRef = React.useRef(char);
  React.useEffect(() => {
    charRef.current = char;
    try {
      localStorage.setItem(BR_CHAR_KEY, char);
    } catch (e) {}
  }, [char]);
  const roster = React.useMemo(() => [{
    id: 'panda',
    name: 'Panda',
    sprite: null
  }], []);

  /* Stage thresholds (discounts switched off). */
  const tiers = React.useMemo(() => BR_STAGES.filter(st => st.off > 0).map(st => ({
    label: st.name,
    need: st.at,
    off: st.off + '%',
    code: st.code
  })), []);
  React.useEffect(() => {
    try {
      const b = parseInt(localStorage.getItem(BR_BEST_KEY) || '0', 10);
      if (b) setBest(b);
    } catch (e) {}
    setBoard(P ? P.board() : brLoadBoard());
    const load = p => {
      const i = new Image();
      i.src = window.LZ_INLINE_ASSETS && window.LZ_INLINE_ASSETS[p] || p;
      return i;
    };
    sprites.current = ['assets/characters/panda-sprite-1.png', 'assets/characters/panda-sprite-2.png'].map(load);
    gummies.current = ['assets/product/gummy-purple.png', 'assets/product/gummy-yellow.png'].map(load);
    goldFace.current = load('assets/logos/panda-pink.svg');
    zenHead.current = load('assets/logos/panda-white.svg');
  }, []);
  const reset = () => {
    g.current = {
      y: BR_H / 2 - 30,
      v: BR_FLAP * 0.5,
      pipes: [],
      stars: [],
      score: 0,
      picked: 0,
      size: 1,
      shrinkUntil: 0,
      goldUntil: 0,
      lastSl: -1,
      lastGl: -1,
      frame: 0,
      alive: true
    };
    setScore(0);
    setTier(null);
    setFresh(-1);
    setPicked(0);
    setSize(1);
    setShrinkLeft(0);
    setGoldLeft(0);
  };

  /* The hero's falling gummies, the marquee, the pacing panda and the header's
     backdrop blur all cost frames continuously. Park them during a run. */
  React.useEffect(() => {
    document.body.classList.toggle('gaming', phase === 'playing');
    return () => document.body.classList.remove('gaming');
  }, [phase]);
  const flap = React.useCallback(() => {
    if (phase === 'playing') {
      g.current.v = BR_FLAP;
      return;
    }
    reset();
    setPhase('playing');
  }, [phase]);
  React.useEffect(() => {
    const onKey = e => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        const c = canvasRef.current;
        if (!c) return;
        const r = c.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        e.preventDefault();
        flap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flap]);
  React.useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    let raf;
    clock.current = 0;

    /* Fixed leaf layout for one stalk: a few blades at each cut end. */
    const makeLeaves = () => {
      const list = [];
      for (const side of ['top', 'bottom']) {
        /* crown spray at the cut end — the dense bit */
        const n = 5 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
          list.push({
            side,
            node: 0,
            right: i % 2 === 1,
            dy: 1 + Math.random() * 20,
            len: 26 + Math.random() * 26,
            spread: -0.8 + Math.random() * 1.6,
            flip: Math.random() < 0.5,
            back: i < 2 /* a couple sit behind the stalk */
          });
        }
        /* smaller tufts further down, one per node-ish */
        const tufts = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < tufts; i++) {
          list.push({
            side,
            node: 1,
            right: Math.random() < 0.5,
            dy: 46 + i * (40 + Math.random() * 46) + Math.random() * 18,
            len: 17 + Math.random() * 16,
            spread: -0.95 + Math.random() * 1.9,
            flip: Math.random() < 0.5,
            back: Math.random() < 0.4
          });
        }
      }
      return {
        seed: Math.random() * 100,
        list
      };
    };
    const spawn = () => {
      const s = g.current;
      const level = Math.min(8, Math.floor(s.score / 6));
      const ceiling = BR_GAP_MAX - level * 5;
      const gap = Math.max(BR_GAP_MIN, ceiling - Math.random() * 28);
      /* Thin shoot, ordinary stalk, or fat trunk — weighted random. */
      const roll = Math.random();
      const w = roll < 0.3 ? 30 + Math.random() * 14 : roll < 0.78 ? 56 + Math.random() * 26 : 92 + Math.random() * 26;
      /* One in six is a lone shoot from floor or ceiling instead of a pair. */
      const lone = s.score >= 2 && Math.random() < 0.17;
      const fromFloor = Math.random() < 0.5;
      let top,
        hole,
        pair = true;
      if (lone) {
        pair = false;
        hole = 320;
        top = fromFloor ? -24 : 150 + Math.random() * 110;
      } else {
        hole = gap;
        /* Roughly a third force you up near the ceiling (long bottom stalk),
           a third force you down near the floor (long top stalk), rest anywhere. */
        const lo = 38;
        const hi = Math.max(lo + 12, BR_H - gap - 54);
        const place = Math.random();
        if (place < 0.3) top = lo + Math.random() * (hi - lo) * 0.2;else if (place < 0.6) top = hi - Math.random() * (hi - lo) * 0.2;else top = lo + Math.random() * (hi - lo);
      }
      const drifts = pair && s.score >= 3 && Math.random() < 0.34;
      s.pipes.push({
        x: BR_W + 40,
        w,
        top,
        gap: hole,
        pair,
        passed: false,
        leaves: makeLeaves(),
        amp: drifts ? 22 + Math.random() * 30 : 0,
        rate: 0.014 + Math.random() * 0.016,
        phase: Math.random() * Math.PI * 2,
        nextGap: 300 + Math.random() * 190
      });
      /* Most stalks carry a gummy in the gap — catching three shrinks the panda. */
      const gold = s.score >= 2 && Math.random() < BR_GOLD_CHANCE;
      if (gold || Math.random() < 0.3) {
        s.stars.push({
          x: BR_W + 40 + w / 2,
          base: top + hole / 2,
          pipe: s.pipes[s.pipes.length - 1],
          art: Math.random() < 0.5 ? 0 : 1,
          gold: gold,
          got: false,
          spin: Math.random() * Math.PI * 2
        });
      }
    };
    const edges = (p, frame) => {
      if (!p.amp) return [p.top, p.top + p.gap];
      const off = Math.sin(frame * p.rate + p.phase) * p.amp;
      const top = Math.max(34, Math.min(BR_H - p.gap - 46, p.top + off));
      return [top, top + p.gap];
    };
    const end = () => {
      g.current.alive = false;
      const s = g.current.score;
      setPhase('over');
      setBest(b => {
        const n = Math.max(b, s);
        try {
          localStorage.setItem(BR_BEST_KEY, String(n));
        } catch (e) {}
        return n;
      });
      onCoins(s * 8);
      const t = null; /* discount codes switched off */
      const who = P ? P.load() : null;
      if (t) {
        /* Codes carry the player's name so they cannot be passed around. */
        setTier({
          ...t,
          code: who ? P.codeFor(who.email, t.code) : t.code
        });
        onReward(who ? P.codeFor(who.email, t.code) : t.code);
      }
      if (s > 0) {
        if (who) {
          const r = P.submit(s, t ? t.label : '', who);
          setBoard(r.rows);
          setFresh(r.at);
        } else {
          /* No identity yet — hold the run and ask for an email on the panel. */
          pending.current = {
            s,
            t: t ? t.label : ''
          };
          setFresh(-1);
        }
      }
    };
    const loop = now => {
      const s = g.current;
      const prev = clock.current || now;
      clock.current = now;
      /* Clamped generously: below ~20fps the old cap of 3 threw away real
         elapsed time, which is why a slow host ran in slow motion. */
      const dt = Math.min(9, Math.max(0.2, (now - prev) / 16.667));
      if (phase === 'playing' && s.alive) {
        const speed = BR_SPEED + Math.min(1.77, s.score * 0.038);
        if (s.shrinkUntil) {
          const left = s.shrinkUntil - now;
          if (left <= 0) {
            s.shrinkUntil = 0;
            s.size = 1;
            setSize(1);
          } else if (left < 400) {
            s.size = BR_SHRINK_SIZE + (1 - BR_SHRINK_SIZE) * (1 - left / 400);
          }
        }
        if (s.goldUntil && now > s.goldUntil) s.goldUntil = 0;
        const invincible = BR_TEST_INVINCIBLE || !!s.goldUntil;
        /* Only push to React when the tenth-of-a-second readout actually changes. */
        const sl = s.shrinkUntil ? Math.max(0, s.shrinkUntil - now) : 0;
        const gl = invincible ? Math.max(0, s.goldUntil - now) : 0;
        const slT = Math.round(sl / 100),
          glT = Math.round(gl / 100);
        if (slT !== s.lastSl) {
          s.lastSl = slT;
          setShrinkLeft(sl);
        }
        if (glT !== s.lastGl) {
          s.lastGl = glT;
          setGoldLeft(gl);
        }

        /* Advance in sub-steps no bigger than one 60fps tick. On a slow frame a
           single big step could carry the panda straight through a stalk. */
        let remain = dt,
          guard = 0;
        while (remain > 0.001 && s.alive && guard++ < 12) {
          const step = Math.min(1, remain);
          remain -= step;
          s.frame += step;
          s.v = Math.min(BR_TERMINAL, s.v + BR_GRAV * step);
          s.y += s.v * step;
          for (const p of s.pipes) p.x -= speed * step;
          const px = 150,
            pr = BR_PANDA * s.size * BR_HIT;

          /* gummies ride their stalk so they stay centred in a drifting gap */
          for (const st of s.stars) {
            st.x -= speed * step;
            if (st.pipe) {
              const [t0, b0] = edges(st.pipe, s.frame);
              st.base = (t0 + b0) / 2;
            }
            if (!st.got) {
              const dx = px - st.x,
                dy = s.y - st.base;
              if (dx * dx + dy * dy < (pr + 22) * (pr + 22)) {
                st.got = true;
                if (st.gold) {
                  s.goldUntil = now + BR_GOLD_MS;
                } else {
                  s.picked += 1;
                  setPicked(s.picked);
                  if (s.picked % BR_SHRINK_EVERY === 0) {
                    s.size = BR_SHRINK_SIZE;
                    s.shrinkUntil = now + BR_SHRINK_MS;
                    setSize(s.size);
                  }
                }
              }
            }
          }
          s.stars = s.stars.filter(st => !st.got && st.x > -60);
          for (const p of s.pipes) {
            if (!p.passed && p.x + p.w < px - pr) {
              p.passed = true;
              s.score += 1;
              setScore(s.score);
            }
            const overlapX = px + pr > p.x && px - pr < p.x + p.w;
            if (overlapX && !invincible) {
              const [t, bm] = edges(p, s.frame);
              if (s.y - pr < t || s.y + pr > bm) {
                end();
                break;
              }
            }
          }
          /* Floor and ceiling still bite, gold or not — otherwise you can park. */
          if (s.alive && (s.y + pr > BR_H - 16 || s.y - pr < 0)) end();
        }
        const last = s.pipes[s.pipes.length - 1];
        if (s.frame > BR_GRACE && (!last || last.x < BR_W - last.nextGap)) spawn();
        s.pipes = s.pipes.filter(p => p.x + p.w > -40);
      }

      /* ---- stage + crossfade ---- */
      let stage = 0;
      for (let i = 0; i < BR_STAGES.length; i++) if (s.score >= BR_STAGES[i].at) stage = i;
      /* Crossfade into the next stage over the last 40% of the gap between them. */
      let blend = 0,
        nextStage = stage;
      if (stage < BR_STAGES.length - 1) {
        const from = BR_STAGES[stage].at,
          to = BR_STAGES[stage + 1].at;
        const span = to - from;
        if (span > 0) {
          const into = (s.score - from) / span;
          if (into > 0.6) {
            blend = Math.min(1, (into - 0.6) / 0.4);
            nextStage = stage + 1;
          }
        }
      }
      const pal = BR_STAGES[blend > 0.5 ? nextStage : stage].stalk;
      drawSky(ctx, stage, nextStage, blend, s.frame, zenHead.current);
      for (const p of s.pipes) {
        const [t, bm] = edges(p, s.frame);
        const cap = BR_CAP(p.w);
        if (!p.tex) p.tex = buildStalkTexture(p.w, p.top, p.gap, pal);
        drawLeafLayer(ctx, p.x, p.w, t, bm, cap, pal, p.leaves, s.frame, true);
        ctx.drawImage(p.tex, Math.round(p.x - BR_TEX_PAD), Math.round(t - p.top - BR_TEX_PAD));
        drawLeafLayer(ctx, p.x, p.w, t, bm, cap, pal, p.leaves, s.frame, false);
      }

      /* collectible gummies */
      for (const st of s.stars) {
        const bob = Math.sin(s.frame * 0.05 + st.spin) * 5;
        ctx.save();
        ctx.translate(st.x, st.base + bob);
        if (st.gold) {
          const pulse = 1 + Math.sin(s.frame * 0.09 + st.spin) * 0.09;
          ctx.scale(pulse, pulse);
          /* pink halo */
          const halo = ctx.createRadialGradient(0, 0, 10, 0, 0, 44);
          halo.addColorStop(0, 'rgba(255,21,142,.75)');
          halo.addColorStop(0.5, 'rgba(255,21,142,.28)');
          halo.addColorStop(1, 'rgba(255,21,142,0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(0, 0, 44, 0, Math.PI * 2);
          ctx.fill();
          /* dark badge + white ring guarantee contrast on the amber sky */
          ctx.fillStyle = 'rgba(10,10,18,.92)';
          ctx.beginPath();
          ctx.arc(0, 0, 25, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#fcfcfc';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(0, 0, 25, 0, Math.PI * 2);
          ctx.stroke();
          const gi = goldFace.current;
          if (gi && gi.complete && gi.naturalWidth) {
            ctx.drawImage(gi, -19, -19, 38, 38);
          } else {
            ctx.fillStyle = '#ff158e';
            ctx.beginPath();
            ctx.arc(0, 0, 16, 0, Math.PI * 2);
            ctx.fill();
          }
        } else {
          const img = gummies.current[st.art];
          ctx.rotate(s.frame * 0.02 + st.spin);
          if (img && img.complete && img.naturalWidth) {
            ctx.drawImage(img, -19, -19, 38, 38);
          } else {
            ctx.fillStyle = '#fca41b';
            ctx.beginPath();
            ctx.arc(0, 0, 13, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      /* ground */
      ctx.fillStyle = 'rgba(10,10,18,.9)';
      ctx.fillRect(0, BR_H - 16, BR_W, 16);
      ctx.fillStyle = stage >= 4 ? '#ff158e' : '#6633fb';
      ctx.fillRect(0, BR_H - 16, BR_W, 3);

      /* panda */
      const img = sprites.current[Math.floor(s.frame / 7) % 2];
      const ps = BR_PANDA * s.size;
      ctx.save();
      ctx.translate(150, Math.max(0, Math.min(BR_H, s.y)));
      if (s.goldUntil) {
        const fade = Math.min(1, (s.goldUntil - now) / 700);
        const aura = ctx.createRadialGradient(0, 0, ps * 0.2, 0, 0, ps * 1.05);
        aura.addColorStop(0, 'rgba(255,21,142,' + 0.6 * fade + ')');
        aura.addColorStop(1, 'rgba(255,21,142,0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, ps * 1.05, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.rotate(Math.max(-0.42, Math.min(0.75, s.v / 9.5)));
      const cr = charRef.current !== 'panda' ? crewRun.current[charRef.current] : null;
      if (cr) {
        const fr = cr.frames[Math.floor(s.frame / 4) % cr.frames.length];
        const hh = ps * 1.35 / 0.84,
          ww = hh;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(fr, -ww / 2, -hh / 2, ww, hh);
        ctx.imageSmoothingEnabled = true;
      } else if (img && img.complete && img.naturalWidth) {
        ctx.drawImage(img, -ps / 2, -ps / 2, ps, ps);
      } else {
        ctx.fillStyle = '#fcfcfc';
        ctx.beginPath();
        ctx.arc(0, 0, ps / 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      if (s.shrinkUntil) {
        const frac = Math.max(0, Math.min(1, (s.shrinkUntil - now) / BR_SHRINK_MS));
        ctx.fillStyle = 'rgba(10,10,18,.55)';
        ctx.fillRect(BR_W / 2 - 90, 100, 180, 12);
        ctx.fillStyle = '#7bbd3f';
        ctx.fillRect(BR_W / 2 - 88, 102, 176 * frac, 8);
        ctx.fillStyle = 'rgba(252,252,252,.85)';
        ctx.font = '700 10px "Chakra Petch", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SMALL PANDA', BR_W / 2, 126);
      }
      if (s.goldUntil) {
        const frac = Math.max(0, Math.min(1, (s.goldUntil - now) / BR_GOLD_MS));
        ctx.fillStyle = 'rgba(10,10,18,.55)';
        ctx.fillRect(BR_W / 2 - 90, s.shrinkUntil ? 132 : 100, 180, 12);
        ctx.fillStyle = '#ff158e';
        ctx.fillRect(BR_W / 2 - 88, (s.shrinkUntil ? 132 : 100) + 2, 176 * frac, 8);
        ctx.fillStyle = 'rgba(252,252,252,.9)';
        ctx.font = '700 10px "Chakra Petch", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('INVINCIBLE', BR_W / 2, (s.shrinkUntil ? 132 : 100) + 26);
      }
      if (BR_TEST_INVINCIBLE) {
        ctx.fillStyle = 'rgba(255,45,85,.9)';
        ctx.font = '700 12px "Chakra Petch", system-ui, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('TEST MODE · INVINCIBLE', 14, 24);
        ctx.textAlign = 'center';
      }
      if (phase === 'playing' && s.frame < BR_GRACE) {
        ctx.fillStyle = 'rgba(252,164,27,.9)';
        ctx.font = '700 22px "Chakra Petch", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('GET READY', BR_W / 2, BR_H / 2 - 90);
      }

      /* score + stage name */
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(10,10,18,.45)';
      ctx.font = '700 44px "Chakra Petch", system-ui, sans-serif';
      ctx.fillText(String(s.score), BR_W / 2 + 2, 64);
      ctx.fillStyle = '#fcfcfc';
      ctx.fillText(String(s.score), BR_W / 2, 62);
      ctx.font = '700 11px "Chakra Petch", system-ui, sans-serif';
      ctx.fillStyle = 'rgba(252,252,252,.6)';
      ctx.fillText(BR_STAGES[blend > 0.5 ? nextStage : stage].name, BR_W / 2, 84);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [phase, tiers]);
  const medal = ['var(--levelz-yellow)', 'var(--grey-3)', 'var(--levelz-orange)', 'var(--text-faint)', 'var(--text-faint)'];

  /* One email turns a run into a named row on the board and a personal code. */
  const claim = e => {
    if (e) e.preventDefault();
    const who = P && P.register(emailIn);
    if (!who) {
      setEmailErr(true);
      return;
    }
    setEmailErr(false);
    setPlayer(who);
    setEmailIn('');
    const run = pending.current || (score > 0 ? {
      s: score,
      t: tier ? tier.label : ''
    } : null);
    if (run) {
      const r = P.submit(run.s, run.t, who);
      setBoard(r.rows);
      setFresh(r.at);
      pending.current = null;
    }
    if (false) {
      const base = tier.code.split('-')[tier.code.split('-').length > 1 ? 1 : 0];
      const fresh = P.codeFor(who.email, base);
      setTier(tr => ({
        ...tr,
        code: fresh
      }));
      onReward(fresh);
    }
  };
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: 'var(--ink-0)',
      borderTop: '3px solid var(--ink-0)',
      borderBottom: '3px solid var(--ink-0)',
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }), /*#__PURE__*/React.createElement("div", {
    className: "wrap",
    style: {
      position: 'relative',
      padding: 'var(--layout-section-y-compact) var(--layout-gutter)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      marginBottom: 'var(--space-5)',
      alignItems: 'center',
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--status-success)'
    }
  }, "BONUS STAGE \xB7 BAMBOO HOP"), /*#__PURE__*/React.createElement("h2", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 'var(--font-size-display-m)',
      lineHeight: 'var(--line-height-heading)'
    }
  }, "Hop the panda through the bamboo"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      maxWidth: 520,
      fontSize: 'var(--font-size-body)',
      lineHeight: 'var(--line-height-body)',
      color: 'var(--text-muted)'
    }
  }, "Tap to hop. Space works too. Some gaps sit high, some sit low. Three gummies shrinks the panda for five seconds. Grab the rare pink panda badge and nothing can touch you for five. Every 10 gaps lifts you to a new realm \u2014 sky, orbit, past the moon, Mars, the universe. Reach 70 for the God World.")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: 'var(--space-6)',
      flexWrap: 'wrap',
      marginBottom: 'var(--space-4)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "SCORE"), /*#__PURE__*/React.createElement("p", {
    className: "caps",
    style: {
      margin: '6px 0 0',
      fontSize: 28,
      lineHeight: 1,
      color: 'var(--levelz-pink)'
    }
  }, String(score).padStart(2, '0'))), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "BEST"), /*#__PURE__*/React.createElement("p", {
    className: "caps",
    style: {
      margin: '6px 0 0',
      fontSize: 28,
      lineHeight: 1,
      color: 'var(--levelz-yellow)'
    }
  }, String(best).padStart(2, '0'))), /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "GUMMIES"), /*#__PURE__*/React.createElement("p", {
    className: "caps",
    style: {
      margin: '6px 0 0',
      fontSize: 28,
      lineHeight: 1,
      color: 'var(--text-accent-purple)'
    }
  }, String(picked).padStart(2, '0')), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: shrinkLeft > 0 ? 'var(--status-success)' : 'var(--text-faint)'
    }
  }, shrinkLeft > 0 ? 'SMALL · ' + (shrinkLeft / 1000).toFixed(1) + 'S' : BR_SHRINK_EVERY - picked % BR_SHRINK_EVERY + ' TO SHRINK')), goldLeft > 0 ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      padding: '8px 12px',
      borderRadius: 'var(--radius-sm)',
      background: 'var(--ink-4)',
      border: '3px solid var(--levelz-pink)',
      boxShadow: 'var(--glow-pink)'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/logos/panda-pink.svg",
    alt: "",
    style: {
      width: 22
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--levelz-pink)'
    }
  }, "INVINCIBLE \xB7 ", (goldLeft / 1000).toFixed(1), "S")) : null), /*#__PURE__*/React.createElement("div", {
    className: "stages",
    style: {
      display: 'flex',
      justifyContent: 'center',
      gap: 4,
      flexWrap: 'wrap',
      marginBottom: 'var(--space-4)'
    }
  }, BR_STAGES.map((st, i) => {
    const on = score >= st.at;
    const now = on && (i === BR_STAGES.length - 1 || score < BR_STAGES[i + 1].at);
    return /*#__PURE__*/React.createElement("div", {
      key: st.name,
      style: {
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        alignItems: 'center',
        minWidth: 86,
        padding: '8px 8px',
        borderRadius: 'var(--radius-sm)',
        background: now ? 'var(--ink-4)' : 'transparent',
        border: '2px solid ' + (now ? 'var(--levelz-pink)' : on ? 'var(--ink-5)' : 'transparent')
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "px",
      style: {
        fontSize: 10,
        lineHeight: 1.5,
        textAlign: 'center',
        color: now ? 'var(--levelz-pink)' : on ? 'var(--text-muted)' : 'var(--text-faint)'
      }
    }, st.name), /*#__PURE__*/React.createElement("span", {
      className: "px",
      style: {
        fontSize: 10,
        color: 'var(--text-faint)'
      }
    }, st.at));
  })), /*#__PURE__*/React.createElement("div", {
    className: "ggame",
    style: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0,1fr) 250px',
      gap: 'var(--space-4)',
      alignItems: 'start',
      maxWidth: 1180,
      margin: '0 auto'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      border: '3px solid var(--ink-5)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      lineHeight: 0
    }
  }, /*#__PURE__*/React.createElement("canvas", {
    ref: canvasRef,
    width: BR_W,
    height: BR_H,
    onMouseDown: e => {
      e.preventDefault();
      flap();
    },
    onTouchStart: e => {
      e.preventDefault();
      flap();
    },
    style: {
      width: '100%',
      height: 'auto',
      display: 'block',
      cursor: 'pointer',
      touchAction: 'none'
    }
  }), phase !== 'playing' ? /*#__PURE__*/React.createElement("div", {
    onMouseDown: e => {
      if (phase === 'idle') {
        e.preventDefault();
        flap();
      }
    },
    style: {
      position: 'absolute',
      inset: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 14,
      textAlign: 'center',
      padding: 24,
      background: 'rgba(10,10,18,.84)',
      cursor: phase === 'idle' ? 'pointer' : 'default'
    }
  }, phase === 'idle' ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("button", {
    className: "pbtn",
    onClick: flap
  }, "Start"), /*#__PURE__*/React.createElement("span", {
    className: "px blink",
    style: {
      fontSize: 10,
      color: 'var(--levelz-yellow)'
    }
  }, "OR TAP / SPACE TO HOP")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 12,
      color: fresh === 0 ? 'var(--status-success)' : 'var(--status-danger)'
    }
  }, fresh === 0 ? 'NEW HIGH SCORE · ' + score : 'DOWN · ' + score), player ? /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--levelz-pink)'
    }
  }, player.handle) : null, !player && score > 0 ? /*#__PURE__*/React.createElement("form", {
    onSubmit: claim,
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 9,
      alignItems: 'center',
      width: '100%',
      maxWidth: 330
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      lineHeight: 1.8,
      color: 'var(--levelz-yellow)'
    }
  }, "ENTER YOUR EMAIL TO SAVE YOUR SCORE"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      width: '100%'
    }
  }, /*#__PURE__*/React.createElement("input", {
    value: emailIn,
    onChange: e => {
      setEmailIn(e.target.value);
      setEmailErr(false);
    },
    type: "email",
    placeholder: "you@email.com",
    "aria-label": "Your email",
    style: {
      flex: 1,
      minWidth: 0,
      padding: '11px 13px',
      borderRadius: 'var(--radius-sm)',
      background: 'var(--ink-2)',
      border: '3px solid ' + (emailErr ? 'var(--status-danger)' : 'var(--ink-5)'),
      color: 'var(--text-body)',
      fontFamily: 'var(--font-body)',
      fontSize: 14
    }
  }), /*#__PURE__*/React.createElement("button", {
    type: "submit",
    className: "pbtn pbtn--sm"
  }, "Claim")), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      lineHeight: 1.9,
      color: 'var(--text-faint)'
    }
  }, "WE GENERATE YOUR ARCADE NAME FROM IT \xB7 NO SPAM")) : null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      flexWrap: 'wrap',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "pbtn",
    onClick: flap
  }, "Try again")))) : null), /*#__PURE__*/React.createElement("div", {
    className: "slab",
    style: {
      padding: 'var(--space-4)',
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/product/gummy-yellow.png",
    alt: "",
    style: {
      width: 18
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--levelz-yellow)'
    }
  }, "HIGH SCORES")), player ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
      padding: '9px 10px',
      borderRadius: 'var(--radius-sm)',
      border: '2px solid var(--levelz-purple)',
      background: 'var(--ink-3)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "PLAYING AS"), /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 13,
      letterSpacing: '.04em',
      lineHeight: 1.2,
      color: 'var(--levelz-pink)'
    }
  }, player.handle)) : null, board.length === 0 ? /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 12,
      lineHeight: 1.6,
      color: 'var(--text-faint)'
    }
  }, "No runs yet. The board is yours for the taking.") : /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 6
    }
  }, board.map((row, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 9,
      padding: '7px 9px',
      borderRadius: 'var(--radius-sm)',
      background: i === fresh ? 'var(--ink-4)' : 'transparent',
      border: '2px solid ' + (i === fresh ? 'var(--levelz-pink)' : 'transparent')
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      minWidth: 16,
      color: medal[Math.min(i, 4)]
    }
  }, i + 1), /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 17,
      minWidth: 28,
      color: 'var(--text-body)'
    }
  }, row.s), /*#__PURE__*/React.createElement("span", {
    style: {
      minWidth: 0,
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      gap: 2
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 11,
      letterSpacing: '.03em',
      lineHeight: 1.2,
      color: player && row.h === player.handle ? 'var(--levelz-pink)' : 'var(--text-muted)',
      overflowWrap: 'anywhere'
    }
  }, row.h || 'GUEST'), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, row.t || '—'))))), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 10,
      lineHeight: 1.6,
      color: 'var(--text-faint)'
    }
  }, "Top ten, one row per player. Saved on this device until the shared board goes live."), board.length ? /*#__PURE__*/React.createElement("button", {
    className: "pbtn pbtn--ghost pbtn--sm",
    style: {
      justifyContent: 'center'
    },
    onClick: () => {
      if (P) P.clear();
      setBoard([]);
      setFresh(-1);
    }
  }, "Clear board") : null))));
}
Object.assign(window, {
  BambooRun
});
})();
/* PowerUps */
(function(){
function PowerUps() {
  const D = window.LZ_ARCADE;
  const [open, setOpen] = React.useState(0);
  const active = D.powerups[open];
  return /*#__PURE__*/React.createElement("section", {
    className: "wrap",
    style: {
      padding: 'var(--layout-section-y) var(--layout-gutter)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      marginBottom: 'var(--space-6)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-accent-purple)'
    }
  }, "INVENTORY \xB7 PER SERVING (2 GUMMIES)"), /*#__PURE__*/React.createElement("h2", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 'var(--font-size-display-m)',
      lineHeight: 'var(--line-height-heading)'
    }
  }, "What's inside and why it matters")), /*#__PURE__*/React.createElement("div", {
    className: "g2",
    style: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)',
      gap: 'var(--space-6)',
      alignItems: 'start'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column'
    }
  }, D.powerups.map(([name, dose,, pot], i) => /*#__PURE__*/React.createElement("button", {
    key: name,
    onClick: () => setOpen(i),
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '14px 16px',
      background: i === open ? 'var(--ink-3)' : 'transparent',
      border: 'none',
      borderLeft: '4px solid ' + (i === open ? 'var(--levelz-pink)' : 'var(--ink-4)'),
      textAlign: 'left',
      transition: 'background var(--duration-fast) var(--ease-standard),border-color var(--duration-fast) var(--ease-standard)'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: i % 2 ? 'assets/product/gummy-yellow.png' : 'assets/product/gummy-purple.png',
    alt: "",
    style: {
      width: 26,
      flex: '0 0 auto',
      opacity: i === open ? 1 : .45
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      flex: 1,
      fontSize: 14,
      letterSpacing: '.06em',
      color: i === open ? 'var(--text-body)' : 'var(--text-muted)'
    }
  }, name), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--levelz-yellow)'
    }
  }, dose.toUpperCase())))), /*#__PURE__*/React.createElement("div", {
    className: "dlg"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/characters/panda-sprite-1.png",
    alt: "",
    style: {
      width: 76,
      flex: '0 0 auto'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("p", {
    className: "px",
    style: {
      margin: '2px 0 10px',
      fontSize: 10,
      color: 'var(--levelz-yellow)'
    }
  }, active[0].toUpperCase(), " \xB7 ", active[1].toUpperCase()), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '0 0 14px',
      fontSize: 'var(--font-size-body)',
      lineHeight: 'var(--line-height-body)',
      color: 'var(--text-body)',
      textWrap: 'pretty'
    }
  }, active[2]), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "POTENCY"), /*#__PURE__*/React.createElement("span", {
    className: "meter",
    style: {
      width: 130
    }
  }, [1, 2, 3, 4, 5].map(i => /*#__PURE__*/React.createElement("i", {
    key: i,
    "data-on": i <= active[3] ? '1' : '0'
  })))), /*#__PURE__*/React.createElement("p", {
    className: "px blink",
    style: {
      margin: '16px 0 0',
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "\u25BC PICK ANOTHER"))))));
}
Object.assign(window, {
  PowerUps
});
})();
/* CrewSelect */
(function(){
function CrewSelect({
  onAdd
}) {
  const D = window.LZ_ARCADE;
  const [sel, setSel] = React.useState(0);
  const accents = ['var(--levelz-pink)', 'var(--levelz-purple)', 'var(--levelz-orange)', 'var(--levelz-yellow)', 'var(--status-success)'];
  const c = D.crew[sel];
  const fl = D.flavours.find(x => x.id === c.picks);
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: 'var(--ink-2)',
      borderTop: '3px solid var(--ink-0)',
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }), /*#__PURE__*/React.createElement("div", {
    className: "wrap",
    style: {
      position: 'relative',
      padding: 'var(--layout-section-y-compact) var(--layout-gutter)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      alignItems: 'center',
      textAlign: 'center',
      marginBottom: 'var(--space-6)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--levelz-pink)'
    }
  }, "CHOOSE YOUR CREW"), /*#__PURE__*/React.createElement("h2", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 'var(--font-size-display-m)',
      lineHeight: 'var(--line-height-heading)'
    }
  }, "What the team actually takes")), /*#__PURE__*/React.createElement("div", {
    className: "gcrew",
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(5,minmax(0,1fr))',
      gap: 'var(--space-3)',
      marginBottom: 'var(--space-5)'
    }
  }, D.crew.map((m, i) => /*#__PURE__*/React.createElement("button", {
    key: m.name,
    className: "crew",
    "data-on": i === sel ? '1' : '0',
    style: {
      '--ac': accents[i % 5]
    },
    onClick: () => setSel(i),
    onMouseEnter: () => setSel(i)
  }, /*#__PURE__*/React.createElement("span", {
    className: "p",
    style: i % 5 === 1 ? {
      color: '#fff'
    } : null
  }, "P", i + 1), /*#__PURE__*/React.createElement("div", {
    className: "art"
  }, /*#__PURE__*/React.createElement(CrewRunner, {
    src: m.sprite,
    alt: m.name,
    running: i === sel
  })), /*#__PURE__*/React.createElement("div", {
    className: "info"
  }, /*#__PURE__*/React.createElement("span", {
    className: "nm"
  }, m.name), /*#__PURE__*/React.createElement("span", {
    className: "bar"
  }), /*#__PURE__*/React.createElement("span", {
    className: "rl"
  }, m.role))))), /*#__PURE__*/React.createElement("div", {
    className: "g2",
    style: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0,1.4fr) minmax(280px,1fr)',
      gap: 'var(--space-5)',
      alignItems: 'stretch'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "dlg",
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "px",
    style: {
      margin: '0 0 12px',
      fontSize: 10,
      color: 'var(--levelz-yellow)'
    }
  }, c.name.toUpperCase(), " \u2014 ", c.role.toUpperCase()), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 'var(--font-size-body)',
      lineHeight: 'var(--line-height-body)',
      color: 'var(--text-body)',
      textWrap: 'pretty'
    }
  }, c.bio)), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 1,
      background: 'rgba(252,252,252,.16)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "g2",
    style: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)',
      gap: 'var(--space-5)'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "THE SETUP"), /*#__PURE__*/React.createElement("ul", {
    style: {
      margin: '10px 0 0',
      padding: 0,
      listStyle: 'none',
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }
  }, c.setup.map(s => /*#__PURE__*/React.createElement("li", {
    key: s,
    style: {
      display: 'flex',
      gap: 10,
      alignItems: 'flex-start',
      fontSize: 13,
      lineHeight: 1.5,
      color: 'var(--text-muted)'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/product/gummy-yellow.png",
    alt: "",
    style: {
      width: 14,
      marginTop: 3,
      flex: '0 0 auto'
    }
  }), s)))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "TYPICAL SESSION"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '10px 0 0',
      display: 'flex',
      gap: 10,
      alignItems: 'flex-start',
      fontSize: 13,
      lineHeight: 1.5,
      color: 'var(--text-muted)'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/product/gummy-purple.png",
    alt: "",
    style: {
      width: 14,
      marginTop: 3,
      flex: '0 0 auto'
    }
  }), c.session)))), /*#__PURE__*/React.createElement("div", {
    className: "slab",
    style: {
      padding: 'var(--space-5)',
      display: 'flex',
      flexDirection: 'column',
      gap: 14,
      background: c.picks === 'berry' ? 'var(--gradient-berry)' : 'var(--gradient-tropical)',
      borderColor: 'var(--ink-0)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'rgba(252,252,252,.85)'
    }
  }, c.name.toUpperCase(), "'S PICK"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: fl.art,
    alt: fl.name,
    style: {
      width: 84,
      flex: '0 0 auto',
      filter: 'drop-shadow(0 8px 16px rgba(0,0,0,.5))'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("p", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 16,
      lineHeight: 1.2,
      color: '#fff'
    }
  }, fl.name), /*#__PURE__*/React.createElement("p", {
    className: "caps",
    style: {
      margin: '6px 0 0',
      fontSize: 22,
      color: '#fff'
    }
  }, "\xA3", fl.price))), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 13,
      lineHeight: 1.6,
      color: 'rgba(252,252,252,.92)',
      fontStyle: 'italic',
      textWrap: 'pretty'
    }
  }, "\u201C", c.why, "\u201D"), /*#__PURE__*/React.createElement("button", {
    className: "pbtn",
    style: {
      alignSelf: 'flex-start',
      marginTop: 'auto'
    },
    onClick: () => onAdd(c.picks, 1, 'single')
  }, `Add ${c.name}'s pick`)))));
}
function Creators() {
  const D = window.LZ_ARCADE;
  return /*#__PURE__*/React.createElement("section", {
    className: "wrap",
    style: {
      padding: 'var(--layout-section-y-compact) var(--layout-gutter)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      marginBottom: 'var(--space-5)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-accent-purple)'
    }
  }, "HIGH SCORES"), /*#__PURE__*/React.createElement("h2", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 'var(--font-size-display-m)',
      lineHeight: 'var(--line-height-heading)'
    }
  }, "Played by our creator squad")), /*#__PURE__*/React.createElement("div", {
    className: "gcreators",
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(6,minmax(0,1fr))',
      gap: 'var(--space-3)'
    }
  }, D.creators.map(([src, handle]) => /*#__PURE__*/React.createElement("div", {
    key: handle,
    style: {
      position: 'relative',
      aspectRatio: '9/16',
      border: '3px solid var(--ink-4)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: src,
    alt: handle,
    style: {
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      display: 'block',
      imageRendering: 'auto'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      background: 'var(--gradient-scrim)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      position: 'absolute',
      left: 8,
      right: 8,
      bottom: 9,
      fontSize: 10,
      color: '#fff'
    }
  }, handle.toUpperCase())))));
}
Object.assign(window, {
  CrewSelect,
  Creators
});
})();
/* EmailCapture */
(function(){
function EmailCapture() {
  const [email, setEmail] = React.useState('');
  const [done, setDone] = React.useState(false);
  const submit = e => {
    e.preventDefault();
    if (email.includes('@')) setDone(true);
  };
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: 'var(--gradient-electric)',
      borderTop: '3px solid var(--ink-0)',
      borderBottom: '3px solid var(--ink-0)',
      position: 'relative',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }), /*#__PURE__*/React.createElement("div", {
    className: "wrap",
    style: {
      position: 'relative',
      padding: 'var(--space-8) var(--layout-gutter)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "g2",
    style: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)',
      gap: 'var(--space-7)',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 18
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/characters/panda-sprite-2.png",
    alt: "",
    style: {
      width: 92,
      flex: '0 0 auto'
    }
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--levelz-yellow)'
    }
  }, "NEW CHALLENGER?"), /*#__PURE__*/React.createElement("h2", {
    className: "caps",
    style: {
      margin: '10px 0 8px',
      fontSize: 'var(--font-size-display-m)',
      lineHeight: 'var(--line-height-heading)',
      color: '#fff'
    }
  }, "Join the Levelz squad"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 'var(--font-size-body)',
      lineHeight: 'var(--line-height-body)',
      color: 'rgba(252,252,252,.88)'
    }
  }, "Drop your email. New flavours and restocks too \u2014 nothing else."))), done ? /*#__PURE__*/React.createElement("div", {
    className: "dlg"
  }, /*#__PURE__*/React.createElement("p", {
    className: "px",
    style: {
      margin: '0 0 10px',
      fontSize: 10,
      color: 'var(--status-success)'
    }
  }, "CODE UNLOCKED"), /*#__PURE__*/React.createElement("p", {
    className: "caps",
    style: {
      margin: '0 0 10px',
      fontSize: 32,
      lineHeight: 1
    }
  }, "WELCOME10"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 13,
      lineHeight: 1.6,
      color: 'var(--text-muted)'
    }
  }, "Apply it at checkout. We've also sent it to ", email, ".")) : /*#__PURE__*/React.createElement("form", {
    onSubmit: submit,
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement("label", {
    className: "fld"
  }, /*#__PURE__*/React.createElement("span", null, "EMAIL ADDRESS"), /*#__PURE__*/React.createElement("input", {
    type: "email",
    required: true,
    value: email,
    onChange: e => setEmail(e.target.value),
    placeholder: "you@example.com"
  })), /*#__PURE__*/React.createElement("button", {
    className: "pbtn",
    type: "submit",
    style: {
      alignSelf: 'flex-start'
    }
  }, "Send my code"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 11,
      lineHeight: 1.6,
      color: 'rgba(252,252,252,.7)'
    }
  }, "Unsubscribe any time. 18+ only.")))));
}
Object.assign(window, {
  EmailCapture
});
})();
/* CartAndFoot */
(function(){
function Cart({
  open,
  cart,
  onClose,
  onQty,
  onCheckout
}) {
  const D = window.LZ_ARCADE;
  const lines = Object.entries(cart).filter(([, l]) => l.qty > 0).map(([key, l]) => {
    const fl = D.flavours.find(x => x.id === l.flavour);
    const b = D.bundles.find(x => x.id === l.bundle) || D.bundles[0];
    return {
      key,
      flavour: l.flavour,
      art: fl.art,
      name: fl.name,
      tail: b.sub ? 'Monthly' : b.packs > 1 ? b.packs + ' pack' : 'Single',
      qty: l.qty,
      unit: b.unit
    };
  });
  const total = lines.reduce((s, l) => s + l.unit * l.qty, 0);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "scrim",
    onClick: onClose,
    style: {
      opacity: open ? 1 : 0,
      pointerEvents: open ? 'auto' : 'none'
    }
  }), /*#__PURE__*/React.createElement("aside", {
    className: "drawer",
    style: {
      transform: open ? 'translateX(0)' : 'translateX(102%)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: 'var(--space-5)',
      borderBottom: '3px solid var(--ink-5)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 11,
      color: 'var(--levelz-yellow)'
    }
  }, "YOUR CART"), /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    className: "px",
    style: {
      background: 'none',
      border: 'none',
      fontSize: 13,
      color: 'var(--text-muted)'
    }
  }, "X")), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: 'var(--space-5)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-5)'
    }
  }, lines.length === 0 ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 16,
      paddingTop: 'var(--space-7)'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/characters/panda-run.gif",
    alt: "",
    style: {
      width: 92
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "CART EMPTY")) : lines.map(l => /*#__PURE__*/React.createElement("div", {
    key: l.key,
    style: {
      display: 'flex',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 74,
      height: 74,
      flex: '0 0 auto',
      border: '3px solid var(--ink-0)',
      borderRadius: 'var(--radius-sm)',
      background: l.flavour === 'berry' ? 'var(--gradient-berry)' : 'var(--gradient-tropical)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: l.art,
    alt: "",
    style: {
      width: '68%'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 13,
      letterSpacing: '.04em'
    }
  }, l.name), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--levelz-yellow)'
    }
  }, l.tail.toUpperCase(), " \xB7 \xA3", l.unit.toFixed(2)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      border: '3px solid var(--ink-5)',
      borderRadius: 'var(--radius-pill)',
      width: 'fit-content'
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => onQty(l.key, l.qty - 1),
    className: "caps",
    style: {
      width: 34,
      height: 34,
      background: 'none',
      border: 'none',
      color: 'var(--text-body)',
      fontSize: 17
    }
  }, "\u2212"), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      minWidth: 26,
      textAlign: 'center',
      fontSize: 10
    }
  }, l.qty), /*#__PURE__*/React.createElement("button", {
    onClick: () => onQty(l.key, l.qty + 1),
    className: "caps",
    style: {
      width: 34,
      height: 34,
      background: 'none',
      border: 'none',
      color: 'var(--text-body)',
      fontSize: 17
    }
  }, "+")))))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 'var(--space-5)',
      borderTop: '3px solid var(--ink-5)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-4)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "SUBTOTAL"), /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 26
    }
  }, "\xA3", total.toFixed(2))), /*#__PURE__*/React.createElement("button", {
    className: "pbtn",
    style: {
      justifyContent: 'center'
    },
    disabled: lines.length === 0,
    onClick: onCheckout
  }, "Check out"), /*#__PURE__*/React.createElement("p", {
    className: "px",
    style: {
      margin: 0,
      fontSize: 10,
      lineHeight: 1.9,
      color: 'var(--text-faint)'
    }
  }, "TAXES INCLUDED \xB7 18+"))));
}
function Foot() {
  const D = window.LZ_ARCADE;
  return /*#__PURE__*/React.createElement("footer", {
    style: {
      background: 'var(--ink-0)',
      borderTop: '3px solid var(--ink-4)',
      padding: 'var(--space-8) var(--layout-gutter) var(--space-5)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "g2",
    style: {
      maxWidth: 'var(--layout-max-width)',
      margin: '0 auto',
      display: 'grid',
      gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.4fr)',
      gap: 'var(--space-8)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-4)',
      alignItems: 'flex-start'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/logos/levelz-logo-white-on-dark.svg",
    alt: "Levelz Energy",
    style: {
      width: 150
    }
  }), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      maxWidth: 330,
      fontSize: 'var(--font-size-body-s)',
      lineHeight: 'var(--line-height-body)',
      color: 'var(--text-muted)'
    }
  }, D.mission), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-accent-purple)'
    }
  }, "@LEVELZ_ENERGY")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-3)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 13,
      letterSpacing: '.08em',
      color: 'var(--levelz-yellow)'
    }
  }, "Warning: high caffeine content"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 'var(--font-size-caption)',
      lineHeight: 1.65,
      color: 'var(--text-faint)'
    }
  }, D.legal), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 'var(--font-size-caption)',
      lineHeight: 1.65,
      color: 'var(--text-faint)'
    }
  }, /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--text-muted)'
    }
  }, "INGREDIENTS: "), D.ingredients))), /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 'var(--layout-max-width)',
      margin: 'var(--space-6) auto 0',
      paddingTop: 'var(--space-4)',
      borderTop: '1px solid var(--border-hairline)',
      display: 'flex',
      justifyContent: 'space-between',
      gap: 'var(--space-4)',
      flexWrap: 'wrap',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      lineHeight: 1.9,
      color: 'var(--text-faint)'
    }
  }, "\xA9 2026 LEVELZ ENERGY LTD \xB7 COMPANY NO. 16192753 \xB7 GAME. FOR LONGER."), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      gap: 'var(--space-4)',
      flexWrap: 'wrap'
    }
  }, [['about.html', 'ABOUT'], ['faq.html', 'FAQ'], ['shipping.html', 'SHIPPING & RETURNS'], ['contact.html', 'CONTACT'], ['privacy.html', 'PRIVACY'], ['terms.html', 'TERMS']].map(([h, l]) => /*#__PURE__*/React.createElement("a", {
    key: h,
    className: "px",
    href: h,
    style: {
      fontSize: 10,
      color: 'var(--text-muted)',
      textDecoration: 'none'
    }
  }, l)))));
}
Object.assign(window, {
  Cart,
  Foot
});
})();
/* Checkout */
(function(){
const CK_STEPS = [['cart', 'CART'], ['details', 'DETAILS'], ['payment', 'PAYMENT'], ['done', 'DONE']];
function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = true,
  width
}) {
  return /*#__PURE__*/React.createElement("label", {
    className: "fld",
    style: {
      flex: width || '1 1 100%',
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("span", null, label), /*#__PURE__*/React.createElement("input", {
    type: type,
    required: required,
    value: value,
    placeholder: placeholder,
    onChange: e => onChange(e.target.value)
  }));
}
function Summary({
  lines,
  sub,
  discount,
  code,
  shipping,
  total
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "slab",
    style: {
      padding: 'var(--space-5)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-4)',
      alignSelf: 'start',
      position: 'sticky',
      top: 96
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "ORDER SUMMARY"), lines.map(l => /*#__PURE__*/React.createElement("div", {
    key: l.key,
    style: {
      display: 'flex',
      gap: 12,
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 54,
      height: 54,
      flex: '0 0 auto',
      borderRadius: 'var(--radius-sm)',
      background: l.flavour === 'berry' ? 'var(--gradient-berry)' : 'var(--gradient-tropical)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: l.art,
    alt: "",
    style: {
      width: '68%'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("p", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 12,
      letterSpacing: '.04em'
    }
  }, l.name), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: '3px 0 0',
      fontSize: 12,
      color: 'var(--text-faint)'
    }
  }, l.qty, " \xD7 \xA3", l.unit.toFixed(2), l.sub ? ' / month' : '')), /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 14
    }
  }, "\xA3", (l.unit * l.qty).toFixed(2)))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 1,
      background: 'var(--border-hairline)'
    }
  }), [['Subtotal', '£' + sub.toFixed(2)], ...(discount ? [['Discount (' + code + ')', '−£' + discount.toFixed(2)]] : []), ['Shipping', shipping === 0 ? 'Free' : '£' + shipping.toFixed(2)]].map(([k, v]) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: 13,
      color: 'var(--text-muted)'
    }
  }, /*#__PURE__*/React.createElement("span", null, k), /*#__PURE__*/React.createElement("span", null, v))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 1,
      background: 'var(--border-hairline)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "TOTAL"), /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 28
    }
  }, "\xA3", total.toFixed(2))));
}
function Checkout({
  cart,
  onQty,
  onClose,
  onDone,
  wonCode
}) {
  const D = window.LZ_ARCADE;
  const [step, setStep] = React.useState('cart');
  const [code, setCode] = React.useState('');
  const [applied, setApplied] = React.useState(null);
  const [form, setForm] = React.useState({
    email: '',
    first: '',
    last: '',
    addr: '',
    city: '',
    post: '',
    card: '',
    exp: '',
    cvc: ''
  });
  const set = k => v => setForm(s => ({
    ...s,
    [k]: v
  }));
  const lines = Object.entries(cart).filter(([, l]) => l.qty > 0).map(([key, l]) => {
    const fl = D.flavours.find(x => x.id === l.flavour);
    const b = D.bundles.find(x => x.id === l.bundle) || D.bundles[0];
    return {
      key,
      flavour: l.flavour,
      art: fl.art,
      name: fl.name + (b.sub ? ' — monthly' : b.packs > 1 ? ' — ' + b.packs + ' pack' : ''),
      qty: l.qty,
      unit: b.unit,
      sub: b.sub
    };
  });
  const sub = lines.reduce((s, l) => s + l.unit * l.qty, 0);
  const rate = applied ? applied.pc / 100 : 0;
  const discount = sub * rate;
  const shipping = sub - discount >= 40 || lines.some(l => l.sub) ? 0 : 3.95;
  const total = sub - discount + shipping;
  const CODES = {
    WELCOME10: 10,
    SKY5: 5,
    STRATO8: 8,
    ORBIT10: 10,
    MOON12: 12,
    MARS15: 15,
    COSMOS18: 18,
    GODMODE20: 20
  };
  const apply = () => {
    const k = code.trim().toUpperCase();
    if (CODES[k]) setApplied({
      code: k,
      pc: CODES[k]
    });else setApplied({
      code: k,
      pc: 0,
      bad: true
    });
  };
  const idx = CK_STEPS.findIndex(s => s[0] === step);
  const go = s => {
    setStep(s);
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100vh',
      background: 'var(--ink-1)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "wrap",
    style: {
      padding: 'var(--space-7) var(--layout-gutter) var(--space-9)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 'var(--space-5)',
      flexWrap: 'wrap',
      marginBottom: 'var(--space-6)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "steps"
  }, CK_STEPS.map(([id, label], i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: id
  }, /*#__PURE__*/React.createElement("b", {
    "data-on": i === idx ? '1' : '0',
    "data-done": i < idx ? '1' : '0'
  }, /*#__PURE__*/React.createElement("i", null, i < idx ? '✓' : i + 1), label), i < CK_STEPS.length - 1 ? /*#__PURE__*/React.createElement("s", null) : null))), /*#__PURE__*/React.createElement("button", {
    className: "pbtn pbtn--ghost pbtn--sm",
    onClick: onClose
  }, "Back to shop")), step === 'done' ? /*#__PURE__*/React.createElement("div", {
    className: "slab",
    style: {
      padding: 'var(--space-8) var(--space-6)',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 'var(--space-4)',
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/characters/panda-run.gif",
    alt: "",
    style: {
      width: 110
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 12,
      color: 'var(--status-success)'
    }
  }, "STAGE COMPLETE"), /*#__PURE__*/React.createElement("h1", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 'var(--font-size-display-m)',
      lineHeight: 'var(--line-height-heading)'
    }
  }, "Order placed"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      maxWidth: 460,
      fontSize: 'var(--font-size-body)',
      lineHeight: 'var(--line-height-body)',
      color: 'var(--text-muted)'
    }
  }, "Confirmation sent to ", form.email || 'your inbox', ". UK orders land in 2\u20133 working days. Go and win something."), /*#__PURE__*/React.createElement("p", {
    className: "px",
    style: {
      margin: 0,
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "ORDER #LZ-", String(Math.floor(Math.random() * 9000) + 1000)), /*#__PURE__*/React.createElement("button", {
    className: "pbtn",
    onClick: onDone
  }, "Back to shop")) : /*#__PURE__*/React.createElement("div", {
    className: "g2",
    style: {
      display: 'grid',
      gridTemplateColumns: 'minmax(0,1.5fr) minmax(280px,1fr)',
      gap: 'var(--space-6)',
      alignItems: 'start'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "slab",
    style: {
      padding: 'var(--space-6)'
    }
  }, step === 'cart' ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-5)'
    }
  }, /*#__PURE__*/React.createElement("h2", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 'var(--font-size-heading)'
    }
  }, "Your cart"), lines.length === 0 ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 16,
      padding: 'var(--space-7) 0'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "assets/characters/panda-run.gif",
    alt: "",
    style: {
      width: 92
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "CART EMPTY"), /*#__PURE__*/React.createElement("button", {
    className: "pbtn pbtn--purple",
    onClick: onClose
  }, "Pick a flavour")) : lines.map(l => /*#__PURE__*/React.createElement("div", {
    key: l.key,
    style: {
      display: 'flex',
      gap: 16,
      alignItems: 'center',
      paddingBottom: 'var(--space-4)',
      borderBottom: '1px solid var(--border-hairline)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 82,
      height: 82,
      flex: '0 0 auto',
      borderRadius: 'var(--radius-sm)',
      background: l.flavour === 'berry' ? 'var(--gradient-berry)' : 'var(--gradient-tropical)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: l.art,
    alt: "",
    style: {
      width: '68%'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 14,
      letterSpacing: '.04em'
    }
  }, l.name), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 13,
      color: 'var(--text-faint)'
    }
  }, "\xA3", l.unit.toFixed(2), " per pouch", l.sub ? ' · renews monthly' : ''), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      border: '3px solid var(--ink-5)',
      borderRadius: 'var(--radius-pill)',
      width: 'fit-content'
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => onQty(l.key, l.qty - 1),
    className: "caps",
    style: {
      width: 34,
      height: 34,
      background: 'none',
      border: 'none',
      color: 'var(--text-body)',
      fontSize: 17
    }
  }, "\u2212"), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      minWidth: 26,
      textAlign: 'center',
      fontSize: 10
    }
  }, l.qty), /*#__PURE__*/React.createElement("button", {
    onClick: () => onQty(l.key, l.qty + 1),
    className: "caps",
    style: {
      width: 34,
      height: 34,
      background: 'none',
      border: 'none',
      color: 'var(--text-body)',
      fontSize: 17
    }
  }, "+"))), /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 19
    }
  }, "\xA3", (l.unit * l.qty).toFixed(2)))), lines.length ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      alignItems: 'flex-end',
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("label", {
    className: "fld",
    style: {
      flex: '1 1 200px'
    }
  }, /*#__PURE__*/React.createElement("span", null, "DISCOUNT CODE"), /*#__PURE__*/React.createElement("input", {
    value: code,
    onChange: e => setCode(e.target.value),
    placeholder: wonCode || 'Enter code',
    required: false
  })), /*#__PURE__*/React.createElement("button", {
    className: "pbtn pbtn--ghost",
    onClick: apply
  }, "Apply")), applied ? /*#__PURE__*/React.createElement("p", {
    className: "px",
    style: {
      margin: 0,
      fontSize: 10,
      color: applied.bad ? 'var(--status-danger)' : 'var(--status-success)'
    }
  }, applied.bad ? 'CODE NOT RECOGNISED' : applied.code + ' APPLIED — ' + applied.pc + '% OFF') : null, /*#__PURE__*/React.createElement("button", {
    className: "pbtn",
    onClick: () => go('details')
  }, "Checkout")) : null) : step === 'details' ? /*#__PURE__*/React.createElement("form", {
    onSubmit: e => {
      e.preventDefault();
      go('payment');
    },
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-4)'
    }
  }, /*#__PURE__*/React.createElement("h2", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 'var(--font-size-heading)'
    }
  }, "Delivery details"), /*#__PURE__*/React.createElement(Field, {
    label: "EMAIL",
    type: "email",
    value: form.email,
    onChange: set('email'),
    placeholder: "you@example.com"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 'var(--space-3)',
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement(Field, {
    label: "FIRST NAME",
    value: form.first,
    onChange: set('first'),
    placeholder: "Justin",
    width: "1 1 45%"
  }), /*#__PURE__*/React.createElement(Field, {
    label: "LAST NAME",
    value: form.last,
    onChange: set('last'),
    placeholder: "Jackman",
    width: "1 1 45%"
  })), /*#__PURE__*/React.createElement(Field, {
    label: "ADDRESS",
    value: form.addr,
    onChange: set('addr'),
    placeholder: "14 Example Street"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 'var(--space-3)',
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement(Field, {
    label: "TOWN / CITY",
    value: form.city,
    onChange: set('city'),
    placeholder: "Manchester",
    width: "1 1 55%"
  }), /*#__PURE__*/React.createElement(Field, {
    label: "POSTCODE",
    value: form.post,
    onChange: set('post'),
    placeholder: "M1 2AB",
    width: "1 1 30%"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 'var(--space-3)',
      flexWrap: 'wrap',
      marginTop: 'var(--space-2)'
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "pbtn pbtn--ghost",
    type: "button",
    onClick: () => go('cart')
  }, "Back"), /*#__PURE__*/React.createElement("button", {
    className: "pbtn",
    type: "submit"
  }, "Continue to payment"))) : /*#__PURE__*/React.createElement("form", {
    onSubmit: e => {
      e.preventDefault();
      go('done');
    },
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-4)'
    }
  }, /*#__PURE__*/React.createElement("h2", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 'var(--font-size-heading)'
    }
  }, "Payment"), /*#__PURE__*/React.createElement("p", {
    className: "px",
    style: {
      margin: 0,
      fontSize: 10,
      lineHeight: 1.9,
      color: 'var(--levelz-yellow)'
    }
  }, "PROTOTYPE \u2014 NO PAYMENT IS TAKEN. ENTER ANYTHING."), /*#__PURE__*/React.createElement(Field, {
    label: "CARD NUMBER",
    value: form.card,
    onChange: set('card'),
    placeholder: "4242 4242 4242 4242"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 'var(--space-3)',
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement(Field, {
    label: "EXPIRY",
    value: form.exp,
    onChange: set('exp'),
    placeholder: "09/29",
    width: "1 1 45%"
  }), /*#__PURE__*/React.createElement(Field, {
    label: "CVC",
    value: form.cvc,
    onChange: set('cvc'),
    placeholder: "123",
    width: "1 1 30%"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 'var(--space-3)',
      flexWrap: 'wrap',
      marginTop: 'var(--space-2)'
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "pbtn pbtn--ghost",
    type: "button",
    onClick: () => go('details')
  }, "Back"), /*#__PURE__*/React.createElement("button", {
    className: "pbtn",
    type: "submit"
  }, "Pay \xA3", total.toFixed(2))), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 11,
      lineHeight: 1.7,
      color: 'var(--text-faint)'
    }
  }, "By ordering you confirm you are 18 or over. Contains caffeine \u2014 do not exceed 2 gummies per day."))), /*#__PURE__*/React.createElement(Summary, {
    lines: lines,
    sub: sub,
    discount: discount,
    code: applied && !applied.bad ? applied.code : '',
    shipping: shipping,
    total: total
  }))));
}
Object.assign(window, {
  Checkout
});
})();
/* App */
(function(){
const SECTIONS = ['shop', 'arcade', 'powerups', 'crew'];
function App() {
  const D = window.LZ_ARCADE;
  const [cart, setCart] = React.useState({});
  const [coins, setCoins] = React.useState(0);
  const [drawer, setDrawer] = React.useState(false);
  const [view, setView] = React.useState('shop'); // 'shop' | 'checkout'
  const [page, setPage] = React.useState('shop'); // active section
  const [mode, setMode] = React.useState('arcade');
  const [flavour, setFlavour] = React.useState('tropical');
  const [bundle, setBundle] = React.useState('double');
  const [wonCode, setWonCode] = React.useState('');
  const [said, setSaid] = React.useState('shop');
  const [narrOff, setNarrOff] = React.useState(false);
  React.useEffect(() => {
    document.body.className = mode === 'calm' ? 'calm' : '';
  }, [mode]);
  const count = Object.values(cart).reduce((a, l) => a + l.qty, 0);
  const add = (flav, packs, bundleId, n) => {
    const key = flav + ':' + bundleId;
    const inc = n || 1;
    setCart(c => ({
      ...c,
      [key]: {
        flavour: flav,
        bundle: bundleId,
        qty: (c[key] ? c[key].qty : 0) + inc
      }
    }));
    setDrawer(true);
    setSaid('cartAdd');
    setNarrOff(false);
  };
  const qty = (key, v) => setCart(c => {
    const n = {
      ...c
    };
    if (v <= 0) delete n[key];else n[key] = {
      ...n[key],
      qty: v
    };
    return n;
  });
  const go = id => {
    setPage(id);
    if (D.narration[id]) {
      setSaid(id);
      setNarrOff(false);
    }
    const el = document.getElementById(id);
    if (el) window.scrollTo({
      top: el.offsetTop - 76,
      behavior: 'smooth'
    });else window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  /* Narrator follows the section you're looking at. */
  React.useEffect(() => {
    if (view !== 'shop') return;
    const onScroll = () => {
      const y = window.scrollY + 140;
      let cur = SECTIONS[0];
      for (const id of SECTIONS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= y) cur = id;
      }
      setPage(cur);
      setSaid(prev => prev === 'cartAdd' ? prev : cur);
    };
    window.addEventListener('scroll', onScroll, {
      passive: true
    });
    return () => window.removeEventListener('scroll', onScroll);
  }, [view]);
  if (view === 'checkout') {
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Hud, {
      page: page,
      go: id => {
        setView('shop');
        setTimeout(() => go(id), 40);
      },
      count: count,
      coins: coins,
      onCart: () => setView('checkout'),
      mode: mode,
      setMode: setMode
    }), /*#__PURE__*/React.createElement(Checkout, {
      cart: cart,
      onQty: qty,
      wonCode: wonCode,
      onClose: () => {
        setView('shop');
        setSaid('shop');
      },
      onDone: () => {
        setCart({});
        setView('shop');
        setSaid('done');
        setNarrOff(false);
      }
    }), /*#__PURE__*/React.createElement(Narrator, {
      message: narrOff ? null : D.narration.checkout,
      onDismiss: () => setNarrOff(true)
    }));
  }
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Hud, {
    page: page,
    go: go,
    count: count,
    coins: coins,
    onCart: () => setDrawer(true),
    mode: mode,
    setMode: setMode,
    here: "shop"
  }), /*#__PURE__*/React.createElement("div", {
    id: "shop"
  }, /*#__PURE__*/React.createElement(Attract, {
    go: go
  })), /*#__PURE__*/React.createElement(Marquee, null), /*#__PURE__*/React.createElement(FlavourSelect, {
    onAdd: add
  }), /*#__PURE__*/React.createElement(PandaRail, null), /*#__PURE__*/React.createElement("div", {
    id: "arcade"
  }, /*#__PURE__*/React.createElement(BambooRun, {
    onCoins: n => setCoins(c => c + n),
    onReward: setWonCode
  })), /*#__PURE__*/React.createElement("div", {
    id: "powerups"
  }, /*#__PURE__*/React.createElement(PowerUps, null)), /*#__PURE__*/React.createElement("div", {
    id: "crew"
  }, /*#__PURE__*/React.createElement(CrewSelect, {
    onAdd: add
  })), /*#__PURE__*/React.createElement(Creators, null), /*#__PURE__*/React.createElement(EmailCapture, null), /*#__PURE__*/React.createElement(Foot, null), /*#__PURE__*/React.createElement(Cart, {
    open: drawer,
    cart: cart,
    onClose: () => setDrawer(false),
    onQty: qty,
    onCheckout: () => {
      const S = window.LZ_SHOPIFY;
      if (S && S.configured() && S.go(cart, wonCode)) return;
      setDrawer(false);
      setView('checkout');
      window.scrollTo({
        top: 0
      });
    }
  }), /*#__PURE__*/React.createElement(Narrator, {
    message: narrOff ? null : D.narration[said],
    onDismiss: () => setNarrOff(true)
  }));
}
const __boot = document.getElementById('boot');
const __bootAt = window.__bootAt || Date.now();
if (__boot) {
  setTimeout(function () {
    __boot.classList.add('gone');
    setTimeout(function () {
      __boot.remove();
    }, 420);
  }, Math.max(0, 1300 - (Date.now() - __bootAt)));
}
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(App, null));
})();
