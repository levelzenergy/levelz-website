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
/* ProductHero */
(function(){
/* Product detail page — full arcade treatment. Hero gallery + buy box. */
function ProductHero({
  flavour,
  setFlavour,
  onAdd,
  onBuyNow
}) {
  const D = window.LZ_ARCADE;
  const fl = D.flavours.find(x => x.id === flavour) || D.flavours[0];
  const shots = window.LZ_PRODUCT.shots[fl.id];
  const [shot, setShot] = React.useState(0);
  const [qty, setQty] = React.useState(1);
  const [plan, setPlan] = React.useState('single');
  React.useEffect(() => {
    setShot(0);
  }, [flavour]);
  const b = D.bundles.find(x => x.id === (plan === 'sub' ? 'sub' : qty >= 3 ? 'triple' : qty === 2 ? 'double' : 'single'));
  const unit = b.unit;
  const total = (unit * qty).toFixed(2);
  const saved = ((24.99 - unit) * qty).toFixed(2);
  return /*#__PURE__*/React.createElement("section", {
    style: {
      position: 'relative',
      background: 'var(--ink-1)',
      borderBottom: '3px solid var(--ink-0)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "tile"
  }), /*#__PURE__*/React.createElement("div", {
    className: "wrap g2",
    style: {
      position: 'relative',
      display: 'grid',
      gridTemplateColumns: 'minmax(0,1fr) minmax(320px,440px)',
      gap: 'var(--space-7)',
      padding: 'var(--layout-section-y-compact) var(--layout-gutter)',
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
      position: 'relative',
      border: '3px solid var(--ink-5)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
      background: fl.id === 'berry' ? 'var(--gradient-berry)' : 'var(--gradient-tropical)',
      aspectRatio: '4/3',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: shots[shot].src,
    alt: fl.name + ' — ' + shots[shot].label,
    style: {
      width: shots[shot].fill ? '100%' : '68%',
      height: shots[shot].fill ? '100%' : 'auto',
      objectFit: 'cover',
      filter: shots[shot].fill ? 'none' : 'drop-shadow(0 18px 34px rgba(0,0,0,.55))'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "scan",
    style: {
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(' + shots.length + ',minmax(0,1fr))',
      gap: 'var(--space-3)'
    }
  }, shots.map((s, i) => /*#__PURE__*/React.createElement("button", {
    key: s.src,
    onClick: () => setShot(i),
    "aria-label": s.label,
    style: {
      position: 'relative',
      aspectRatio: '1/1',
      padding: 0,
      border: '3px solid ' + (i === shot ? 'var(--levelz-pink)' : 'var(--ink-5)'),
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      background: 'var(--ink-2)',
      cursor: 'pointer',
      transition: 'border-color var(--duration-fast) var(--ease-standard)'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: s.src,
    alt: "",
    style: {
      width: '100%',
      height: '100%',
      objectFit: s.fill ? 'cover' : 'contain',
      padding: s.fill ? 0 : 6,
      display: 'block'
    }
  }))))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-4)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--levelz-yellow)'
    }
  }, "\u25B6 SELECT YOUR FIGHTER"), /*#__PURE__*/React.createElement("h1", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 'var(--font-size-display-l)',
      lineHeight: 'var(--line-height-display)'
    }
  }, fl.name), /*#__PURE__*/React.createElement("p", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 15,
      letterSpacing: '.08em',
      color: 'var(--levelz-pink)'
    }
  }, fl.tagline), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 'var(--font-size-body)',
      lineHeight: 'var(--line-height-body)',
      color: 'var(--text-muted)',
      textWrap: 'pretty'
    }
  }, fl.blurb), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 'var(--space-3)',
      flexWrap: 'wrap'
    }
  }, D.flavours.map(x => /*#__PURE__*/React.createElement("button", {
    key: x.id,
    onClick: () => setFlavour(x.id),
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '7px 15px 7px 7px',
      borderRadius: 'var(--radius-pill)',
      background: x.id === flavour ? 'var(--ink-4)' : 'transparent',
      border: '3px solid ' + (x.id === flavour ? 'var(--levelz-purple)' : 'var(--ink-5)'),
      cursor: 'pointer'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 24,
      height: 24,
      borderRadius: 'var(--radius-pill)',
      background: x.id === 'berry' ? 'var(--gradient-berry)' : 'var(--gradient-tropical)',
      display: 'block'
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 12,
      letterSpacing: '.06em',
      color: 'var(--text-body)'
    }
  }, x.name)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2,minmax(0,1fr))',
      gap: 'var(--space-3)'
    }
  }, window.LZ_PRODUCT.specs.map(([k, v]) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      padding: '11px 13px',
      border: '3px solid var(--ink-4)',
      borderRadius: 'var(--radius-md)',
      display: 'flex',
      flexDirection: 'column',
      gap: 4
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, k.toUpperCase()), /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 14,
      letterSpacing: '.04em',
      color: 'var(--text-body)'
    }
  }, v)))), /*#__PURE__*/React.createElement("div", {
    className: "slab slab--lit",
    style: {
      padding: 'var(--space-5)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-4)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 'var(--space-4)',
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      border: '3px solid var(--ink-5)',
      borderRadius: 'var(--radius-pill)'
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setQty(q => Math.max(1, q - 1)),
    "aria-label": "Fewer pouches",
    className: "caps",
    style: {
      width: 38,
      height: 38,
      background: 'none',
      border: 'none',
      color: 'var(--text-body)',
      fontSize: 18,
      cursor: 'pointer'
    }
  }, "\u2212"), /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      minWidth: 30,
      textAlign: 'center',
      fontSize: 17
    }
  }, qty), /*#__PURE__*/React.createElement("button", {
    onClick: () => setQty(q => Math.min(12, q + 1)),
    "aria-label": "More pouches",
    className: "caps",
    style: {
      width: 38,
      height: 38,
      background: 'none',
      border: 'none',
      color: 'var(--text-body)',
      fontSize: 18,
      cursor: 'pointer'
    }
  }, "+")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 9
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 34,
      lineHeight: 1
    }
  }, "\xA3", total), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "\xA3", unit.toFixed(2), " / POUCH", plan === 'sub' ? ' / MONTH' : ''))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 'var(--space-3)',
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "pbtn",
    onClick: () => onAdd(fl.id, 1, b.id, qty)
  }, plan === 'sub' ? 'Subscribe' : 'Add to cart'), /*#__PURE__*/React.createElement("button", {
    className: "pbtn pbtn--ghost",
    onClick: () => onBuyNow(fl.id, qty)
  }, "Buy it now")), /*#__PURE__*/React.createElement("p", {
    className: "px",
    style: {
      margin: 0,
      fontSize: 10,
      lineHeight: 1.9,
      color: 'var(--text-faint)'
    }
  }, "18+ \xB7 150MG CAFFEINE PER SERVING")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-faint)'
    }
  }, "STAT BLOCK"), fl.stats.map(([label, n]) => /*#__PURE__*/React.createElement("div", {
    key: label,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 12,
      letterSpacing: '.05em',
      width: 88,
      color: 'var(--text-muted)'
    }
  }, label), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      gap: 5
    }
  }, [1, 2, 3, 4, 5].map(i => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      width: 20,
      height: 10,
      borderRadius: 2,
      background: i <= n ? 'var(--levelz-yellow)' : 'var(--ink-4)'
    }
  })))))))));
}
Object.assign(window, {
  ProductHero
});
})();
/* ProductInfo */
(function(){
/* What's inside + supplement facts + how to use. */
function Actives() {
  const P = window.LZ_PRODUCT;
  const [open, setOpen] = React.useState(0);
  return /*#__PURE__*/React.createElement("section", {
    id: "inside",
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
      marginBottom: 'var(--space-6)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--text-accent-purple)'
    }
  }, "POWER-UP LOADOUT"), /*#__PURE__*/React.createElement("h2", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 'var(--font-size-display-m)',
      lineHeight: 'var(--line-height-heading)'
    }
  }, "What's actually inside"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      maxWidth: 560,
      fontSize: 'var(--font-size-body)',
      lineHeight: 'var(--line-height-body)',
      color: 'var(--text-muted)'
    }
  }, "Seven actives, every amount printed on the pouch. Hover one for what it does.")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))',
      gap: 'var(--space-3)',
      marginBottom: 'var(--space-5)'
    }
  }, P.actives.map(([name, amt, icon], i) => /*#__PURE__*/React.createElement("button", {
    key: name,
    onClick: () => setOpen(i),
    onMouseEnter: () => setOpen(i),
    onFocus: () => setOpen(i),
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 9,
      padding: '18px 12px',
      borderRadius: 'var(--radius-md)',
      border: '3px solid ' + (i === open ? 'var(--levelz-yellow)' : 'var(--ink-5)'),
      background: i === open ? 'var(--ink-3)' : 'transparent',
      cursor: 'pointer',
      transition: 'border-color var(--duration-fast) var(--ease-standard)'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: icon,
    alt: "",
    style: {
      width: 38,
      height: 38,
      objectFit: 'contain'
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 12,
      letterSpacing: '.04em',
      lineHeight: 1.25,
      color: 'var(--text-body)',
      textAlign: 'center'
    }
  }, name), /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: i === open ? 'var(--levelz-yellow)' : 'var(--text-faint)'
    }
  }, amt)))), /*#__PURE__*/React.createElement("div", {
    className: "dlg",
    style: {
      display: 'flex',
      gap: 'var(--space-4)',
      alignItems: 'flex-start'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: P.actives[open][2],
    alt: "",
    style: {
      width: 44,
      height: 44,
      objectFit: 'contain',
      flex: '0 0 auto'
    }
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("p", {
    className: "px",
    style: {
      margin: '0 0 10px',
      fontSize: 10,
      color: 'var(--levelz-yellow)'
    }
  }, P.actives[open][0].toUpperCase(), " \xB7 ", P.actives[open][1], " PER SERVING"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 'var(--font-size-body)',
      lineHeight: 'var(--line-height-body)',
      color: 'var(--text-body)',
      textWrap: 'pretty'
    }
  }, P.actives[open][3])))));
}
function Facts({
  flavour
}) {
  const D = window.LZ_ARCADE,
    P = window.LZ_PRODUCT;
  const fl = D.flavours.find(x => x.id === flavour) || D.flavours[0];
  const cell = {
    padding: '11px 14px',
    fontSize: 14,
    color: 'var(--text-muted)',
    borderBottom: '1px solid var(--border-hairline)'
  };
  const head = {
    ...cell,
    fontFamily: 'var(--font-display)',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '.07em',
    fontSize: 11,
    color: 'var(--text-body)'
  };
  return /*#__PURE__*/React.createElement("section", {
    id: "facts",
    className: "wrap",
    style: {
      padding: 'var(--layout-section-y-compact) var(--layout-gutter)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))',
      gap: 'var(--space-6)',
      alignItems: 'start'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--levelz-pink)'
    }
  }, "SUPPLEMENT FACTS"), /*#__PURE__*/React.createElement("h2", {
    className: "caps",
    style: {
      margin: '10px 0 var(--space-4)',
      fontSize: 'var(--font-size-heading)',
      lineHeight: 'var(--line-height-heading)'
    }
  }, "Per serving of two gummies"), /*#__PURE__*/React.createElement("div", {
    className: "slab",
    style: {
      padding: 0,
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("table", {
    style: {
      width: '100%',
      borderCollapse: 'collapse',
      textAlign: 'left'
    }
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    style: head
  }, "Active"), /*#__PURE__*/React.createElement("th", {
    style: {
      ...head,
      textAlign: 'right'
    }
  }, "Amount"))), /*#__PURE__*/React.createElement("tbody", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    style: {
      ...cell,
      color: 'var(--text-body)'
    }
  }, "Caffeine (from guarana)"), /*#__PURE__*/React.createElement("td", {
    style: {
      ...cell,
      textAlign: 'right',
      color: 'var(--levelz-yellow)'
    }
  }, "150mg")), P.actives.map(([n, a]) => /*#__PURE__*/React.createElement("tr", {
    key: n
  }, /*#__PURE__*/React.createElement("td", {
    style: cell
  }, n), /*#__PURE__*/React.createElement("td", {
    style: {
      ...cell,
      textAlign: 'right',
      color: 'var(--text-body)'
    }
  }, a)))))), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 'var(--space-3) 0 0',
      fontSize: 12,
      lineHeight: 1.65,
      color: 'var(--text-faint)'
    }
  }, "Two gummies is one serving. Thirty servings per pouch. Amounts as printed on the pack \u2014 always read the pouch you receive.")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--levelz-yellow)'
    }
  }, "FULL INGREDIENT LIST"), /*#__PURE__*/React.createElement("h2", {
    className: "caps",
    style: {
      margin: '10px 0 var(--space-4)',
      fontSize: 'var(--font-size-heading)',
      lineHeight: 'var(--line-height-heading)'
    }
  }, fl.name), /*#__PURE__*/React.createElement("div", {
    className: "slab",
    style: {
      padding: 'var(--space-5)',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-4)'
    }
  }, /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 13,
      lineHeight: 1.7,
      color: 'var(--text-muted)'
    }
  }, /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--text-body)'
    }
  }, "Ingredients: "), D.ingredients), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 'var(--space-3)',
      flexWrap: 'wrap'
    }
  }, ['Zero sugar', 'Vegan', 'Gluten free', 'No artificial colours', 'Made in the UK'].map(t => /*#__PURE__*/React.createElement("span", {
    key: t,
    className: "px",
    style: {
      fontSize: 10,
      padding: '7px 11px',
      borderRadius: 'var(--radius-pill)',
      border: '2px solid var(--ink-5)',
      color: 'var(--status-success)'
    }
  }, t.toUpperCase()))), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 12,
      lineHeight: 1.7,
      color: 'var(--text-faint)'
    }
  }, D.legal)))));
}
function HowToUse() {
  const P = window.LZ_PRODUCT;
  return /*#__PURE__*/React.createElement("section", {
    id: "how",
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
      color: 'var(--status-success)'
    }
  }, "HOW IT PLAYS OUT"), /*#__PURE__*/React.createElement("h2", {
    className: "caps",
    style: {
      margin: 0,
      fontSize: 'var(--font-size-display-m)',
      lineHeight: 'var(--line-height-heading)'
    }
  }, "How to use them")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))',
      gap: 'var(--space-4)',
      marginBottom: 'var(--space-6)'
    }
  }, P.timeline.map(([title, body], i) => /*#__PURE__*/React.createElement("div", {
    key: title,
    className: "slab",
    style: {
      padding: 'var(--space-5)',
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "px",
    style: {
      fontSize: 10,
      color: 'var(--levelz-yellow)'
    }
  }, "STAGE ", i + 1), /*#__PURE__*/React.createElement("span", {
    className: "caps",
    style: {
      fontSize: 17,
      letterSpacing: '.03em',
      lineHeight: 1.2,
      color: 'var(--text-body)'
    }
  }, title), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      fontSize: 13,
      lineHeight: 1.6,
      color: 'var(--text-muted)'
    }
  }, body)))), /*#__PURE__*/React.createElement("div", {
    className: "dlg"
  }, /*#__PURE__*/React.createElement("p", {
    className: "px",
    style: {
      margin: '0 0 12px',
      fontSize: 10,
      color: 'var(--levelz-pink)'
    }
  }, "READ THIS BIT PROPERLY"), /*#__PURE__*/React.createElement("ul", {
    style: {
      margin: 0,
      padding: 0,
      listStyle: 'none',
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))',
      gap: 10
    }
  }, P.usage.map(u => /*#__PURE__*/React.createElement("li", {
    key: u,
    style: {
      display: 'flex',
      gap: 10,
      alignItems: 'flex-start',
      fontSize: 13,
      lineHeight: 1.55,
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
  }), u))))));
}
Object.assign(window, {
  Actives,
  Facts,
  HowToUse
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
/* ProductApp */
(function(){
function ProductApp() {
  const D = window.LZ_ARCADE,
    S = window.LZ_SHOPIFY;
  const [cart, setCart] = React.useState({});
  const [drawer, setDrawer] = React.useState(false);
  const [view, setView] = React.useState('product');
  const [mode, setMode] = React.useState('arcade');
  const [flavour, setFlavour] = React.useState('berry');
  const [said, setSaid] = React.useState(null);
  const [narrOff, setNarrOff] = React.useState(true);
  React.useEffect(() => {
    document.body.className = mode === 'calm' ? 'calm' : '';
  }, [mode]);
  const count = Object.values(cart).reduce((a, l) => a + l.qty, 0);
  const add = (flav, packs, bundleId, n) => {
    const key = flav + ':' + bundleId;
    setCart(c => ({
      ...c,
      [key]: {
        flavour: flav,
        bundle: bundleId,
        qty: (c[key] ? c[key].qty : 0) + (n || 1)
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

  /* Shopify takes over here once shopify.js is filled in; until then the
     prototype checkout screen stands in. */
  const checkout = () => {
    if (S && S.configured() && S.go(cart, '')) return;
    setDrawer(false);
    setView('checkout');
    window.scrollTo({
      top: 0
    });
  };
  const buyNow = (flav, n) => {
    if (S && S.configured()) {
      const url = S.buyNowUrl(flav, n, '');
      if (url) {
        window.location.href = url;
        return;
      }
    }
    add(flav, 1, n >= 3 ? 'triple' : n === 2 ? 'double' : 'single', n);
  };
  const go = id => {
    window.location.href = 'index.html#' + id;
  };
  if (view === 'checkout') {
    return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Hud, {
      page: "shop",
      go: go,
      count: count,
      coins: 0,
      onCart: () => setView('checkout'),
      mode: mode,
      setMode: setMode
    }), /*#__PURE__*/React.createElement(Checkout, {
      cart: cart,
      onQty: qty,
      wonCode: "",
      onClose: () => setView('product'),
      onDone: () => {
        setCart({});
        setView('product');
        setSaid('done');
        setNarrOff(false);
      }
    }), /*#__PURE__*/React.createElement(Narrator, {
      message: narrOff ? null : D.narration.checkout,
      onDismiss: () => setNarrOff(true)
    }));
  }
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Hud, {
    page: "shop",
    go: go,
    count: count,
    coins: 0,
    onCart: () => setDrawer(true),
    mode: mode,
    setMode: setMode,
    here: "product"
  }), /*#__PURE__*/React.createElement(ProductHero, {
    flavour: flavour,
    setFlavour: setFlavour,
    onAdd: add,
    onBuyNow: buyNow
  }), /*#__PURE__*/React.createElement(Actives, null), /*#__PURE__*/React.createElement(Facts, {
    flavour: flavour
  }), /*#__PURE__*/React.createElement(HowToUse, null), /*#__PURE__*/React.createElement(Foot, null), /*#__PURE__*/React.createElement(Cart, {
    open: drawer,
    cart: cart,
    onClose: () => setDrawer(false),
    onQty: qty,
    onCheckout: checkout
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
ReactDOM.createRoot(document.getElementById('root')).render(/*#__PURE__*/React.createElement(ProductApp, null));
})();
