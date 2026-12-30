// SHAMBHALA FX — Simulated Market Matrix, Sparklines, Risk Calculator & UI

const MARKETS = [
  { sym: 'NIFTY 50', name: 'NSE Benchmark Index', cat: 'equities', price: 24862.4, unit: '₹', chg: 0.94, vol: '1.8B', history: [24620, 24655, 24640, 24710, 24740, 24705, 24790, 24825, 24810, 24862] },
  { sym: 'BANK NIFTY', name: 'Indian Banking Index', cat: 'equities', price: 52418.8, unit: '₹', chg: 1.32, vol: '920M', history: [51700, 51810, 51760, 51940, 52020, 51980, 52150, 52280, 52340, 52418] },
  { sym: 'BTC / USD', name: 'Bitcoin Spot', cat: 'crypto', price: 96420.0, unit: '$', chg: 2.86, vol: '$38.4B', history: [93500, 93820, 94100, 93950, 94800, 95120, 94990, 95740, 96180, 96420] },
  { sym: 'ETH / USD', name: 'Ethereum Spot', cat: 'crypto', price: 3482.5, unit: '$', chg: -0.68, vol: '$16.2B', history: [3515, 3530, 3510, 3495, 3505, 3490, 3478, 3492, 3488, 3482] },
  { sym: 'XAU / USD', name: 'Gold Spot', cat: 'commodities', price: 2684.2, unit: '$', chg: 0.52, vol: '214K', history: [2668, 2670, 2669, 2674, 2673, 2676, 2679, 2681, 2680, 2684] },
  { sym: 'NASDAQ 100', name: 'US Tech Futures', cat: 'equities', price: 21495.0, unit: '$', chg: -0.34, vol: '1.1B', history: [21580, 21560, 21590, 21540, 21555, 21520, 21505, 21525, 21502, 21495] },
];

let activeFilter = 'all';
let currency = 'INR';

function fmtPrice(val, unit = '₹') {
  const locale = unit === '₹' ? 'en-IN' : 'en-US';
  const decimals = val >= 1000 ? 1 : 2;
  return `${unit}${Number(val).toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

function buildSparkline(values, isUp) {
  const w = 260;
  const h = 52;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(max - min, 0.001);
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - 6 - ((v - min) / span) * (h - 12);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const stroke = isUp ? '#00e676' : '#ff334b';
  const fill = isUp ? 'rgba(0,230,118,0.16)' : 'rgba(255,51,75,0.16)';
  const area = `0,${h} ${pts.join(' ')} ${w},${h}`;

  return `
    <svg class="mc-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <polygon points="${area}" fill="${fill}"></polygon>
      <polyline points="${pts.join(' ')}" fill="none" stroke="${stroke}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"></polyline>
    </svg>
  `;
}

function renderTicker() {
  const track = document.getElementById('tickerTrack');
  if (!track) return;
  const items = MARKETS.map((m) => {
    const cls = m.chg >= 0 ? 'up' : 'down';
    const sign = m.chg >= 0 ? '+' : '';
    return `
      <span class="ticker-item">
        <span class="ticker-sym">${m.sym}</span>
        <span class="ticker-price">${fmtPrice(m.price, m.unit)}</span>
        <span class="ticker-chg ${cls}">${sign}${m.chg.toFixed(2)}%</span>
      </span>
    `;
  }).join('');
  // Duplicate for seamless marquee loop
  track.innerHTML = items + items;
}

function renderMarkets() {
  const grid = document.getElementById('marketGrid');
  if (!grid) return;
  const list = activeFilter === 'all' ? MARKETS : MARKETS.filter((m) => m.cat === activeFilter);
  grid.innerHTML = list.map((m) => {
    const isUp = m.chg >= 0;
    const sign = isUp ? '+' : '';
    return `
      <article class="market-card">
        <div class="mc-top">
          <div>
            <div class="mc-sym">${m.sym}</div>
            <div class="mc-name">${m.name}</div>
          </div>
          <span class="mc-cat">${m.cat}</span>
        </div>
        <div class="mc-mid">
          <div class="mc-price">${fmtPrice(m.price, m.unit)}</div>
          <div class="mc-chg ${isUp ? 'up' : 'down'}">${sign}${m.chg.toFixed(2)}%</div>
        </div>
        ${buildSparkline(m.history, isUp)}
        <div class="mc-foot">
          <span>VOL ${m.vol}</span>
          <span>${isUp ? 'BULLISH FLOW' : 'SELL PRESSURE'}</span>
        </div>
      </article>
    `;
  }).join('');
}

// Live simulated ticks every 2.2s
setInterval(() => {
  for (const m of MARKETS) {
    const drift = (Math.random() - 0.485) * 0.0028;
    m.price = Math.max(1, m.price * (1 + drift));
    m.chg = Math.max(-9.9, Math.min(9.9, m.chg + drift * 100));
    m.history.shift();
    m.history.push(Number(m.price.toFixed(2)));
  }
  renderMarkets();
  renderTicker();
}, 2200);

// Filter tabs
document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => {
      t.classList.remove('active');
      t.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    activeFilter = btn.dataset.filter;
    renderMarkets();
  });
});

// Navbar scroll & mobile menu
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar?.classList.toggle('scrolled', window.scrollY > 36);
}, { passive: true });

const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
menuBtn?.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  menuBtn.setAttribute('aria-expanded', String(open));
});
mobileMenu?.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    menuBtn?.setAttribute('aria-expanded', 'false');
  });
});

// Interactive Risk & Position Size Calculator
const els = {
  capital: document.getElementById('capital'),
  riskPctRange: document.getElementById('riskPctRange'),
  riskPct: document.getElementById('riskPct'),
  entryPrice: document.getElementById('entryPrice'),
  stopPrice: document.getElementById('stopPrice'),
  targetPrice: document.getElementById('targetPrice'),
  tradeDir: document.getElementById('tradeDir'),
  rrRatio: document.getElementById('rrRatio'),
  outQty: document.getElementById('outQty'),
  outDeployed: document.getElementById('outDeployed'),
  outRisk: document.getElementById('outRisk'),
  outProfit: document.getElementById('outProfit'),
  riskShareLbl: document.getElementById('riskShareLbl'),
  rewardShareLbl: document.getElementById('rewardShareLbl'),
  rrRiskBar: document.getElementById('rrRiskBar'),
  rrRewardBar: document.getElementById('rrRewardBar'),
  calcNote: document.getElementById('calcNote'),
};

function fmtMoney(v) {
  const sym = currency === 'INR' ? '₹' : '$';
  const loc = currency === 'INR' ? 'en-IN' : 'en-US';
  return `${sym}${Math.round(Math.abs(v)).toLocaleString(loc)}`;
}

function updateCalc() {
  const capital = Math.max(0, parseFloat(els.capital.value) || 0);
  const riskPct = Math.max(0.05, Math.min(20, parseFloat(els.riskPct.value) || 0));
  const entry = Math.max(0.01, parseFloat(els.entryPrice.value) || 0);
  const stop = Math.max(0.01, parseFloat(els.stopPrice.value) || 0);
  const target = Math.max(0.01, parseFloat(els.targetPrice.value) || 0);

  const isLong = target >= entry;
  const riskPerUnit = Math.abs(entry - stop);
  const rewardPerUnit = Math.abs(target - entry);
  const maxAllowedRisk = capital * (riskPct / 100);

  els.tradeDir.textContent = isLong ? 'LONG SETUP' : 'SHORT SETUP';
  els.tradeDir.className = `trade-dir ${isLong ? 'long' : 'short'}`;

  if (riskPerUnit < 0.0001) {
    els.calcNote.textContent = 'Set a stop-loss different from entry price to compute position size.';
    return;
  }

  const rawQty = Math.floor(maxAllowedRisk / riskPerUnit);
  const qty = Math.max(0, rawQty);
  const deployed = qty * entry;
  const actualRisk = qty * riskPerUnit;
  const actualProfit = qty * rewardPerUnit;
  const rr = rewardPerUnit / riskPerUnit;

  const totalBar = riskPerUnit + rewardPerUnit;
  const riskShare = Math.round((riskPerUnit / totalBar) * 100);
  const rewardShare = 100 - riskShare;

  els.rrRatio.textContent = `1 : ${rr.toFixed(2)} R:R`;
  els.outQty.textContent = `${qty.toLocaleString()} units`;
  els.outDeployed.textContent = fmtMoney(deployed);
  els.outRisk.textContent = `-${fmtMoney(actualRisk)}`;
  els.outProfit.textContent = `+${fmtMoney(actualProfit)}`;
  els.riskShareLbl.textContent = `Risk ${riskShare}%`;
  els.rewardShareLbl.textContent = `Reward ${rewardShare}%`;
  els.rrRiskBar.style.width = `${riskShare}%`;
  els.rrRewardBar.style.width = `${rewardShare}%`;

  if (rr >= 2) {
    els.calcNote.textContent = `Risk strictly capped at ${riskPct.toFixed(1)}% of account equity. Risk/Reward meets institutional 1:2+ rule.`;
  } else {
    els.calcNote.textContent = `Heads up: R:R is ${rr.toFixed(2)}. Institutional desks typically target 1:2 or higher.`;
  }
}

els.riskPctRange.addEventListener('input', () => {
  els.riskPct.value = els.riskPctRange.value;
  updateCalc();
});
els.riskPct.addEventListener('input', () => {
  els.riskPctRange.value = els.riskPct.value;
  updateCalc();
});
['capital', 'entryPrice', 'stopPrice', 'targetPrice'].forEach((k) => {
  els[k].addEventListener('input', updateCalc);
});

document.querySelectorAll('.cur-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.cur-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currency = btn.dataset.cur;
    const sym = currency === 'INR' ? '₹' : '$';
    document.querySelectorAll('.cur-sym').forEach((s) => { s.textContent = sym; });
    if (currency === 'USD') {
      els.capital.value = 10000;
      els.entryPrice.value = 185;
      els.stopPrice.value = 179;
      els.targetPrice.value = 200;
    } else {
      els.capital.value = 100000;
      els.entryPrice.value = 2450;
      els.stopPrice.value = 2390;
      els.targetPrice.value = 2600;
    }
    updateCalc();
  });
});

// Animated Stats Counter on Scroll
const statNums = document.querySelectorAll('.stat-num');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseFloat(el.dataset.target || '0');
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const dur = 950;
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = `${(target * eased).toFixed(decimals)}${suffix}`;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    observer.unobserve(el);
  });
}, { threshold: 0.35 });

statNums.forEach((el) => observer.observe(el));

// Initial render
renderTicker();
renderMarkets();
updateCalc();
