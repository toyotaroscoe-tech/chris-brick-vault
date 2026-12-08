(function () {
  if (document.getElementById('cbv-pro-bar')) return;

  // 1. Styles matching your exact Chris's Brick Vault theme
  const style = document.createElement('style');
  style.textContent = `
    .cbv-pro-card {
      background: var(--card-white, #FFFFFF);
      border: 1px solid var(--border-soft, #E1E5EB);
      border-bottom: 3px solid #D5DCE4;
      border-radius: 14px;
      padding: 12px 14px;
      margin-bottom: 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .cbv-rank-pill {
      display: inline-block;
      background: var(--lego-blue, #0055BF);
      color: #FFFFFF;
      font-size: 11px;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 999px;
      margin-top: 3px;
    }
    .cbv-clock {
      font-size: 20px;
      font-weight: 900;
      color: var(--text-dark, #1E242B);
      font-variant-numeric: tabular-nums;
    }
    .cbv-tbtn {
      border: none;
      border-radius: 10px;
      padding: 8px 11px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
    }
    .cbv-tbtn:active { transform: translateY(1px); }
    .cbv-tbtn-green {
      background: var(--lego-green, #237841);
      border-bottom: 3px solid #16512B;
      color: #fff;
    }
    .cbv-tbtn-gray {
      background: #EDF0F4;
      border-bottom: 3px solid #D5DCE4;
      color: var(--text-dark, #1E242B);
    }
  `;
  document.head.appendChild(style);

  // 2. Create Builder Rank + Live Build Timer Card
  let seconds = Number(localStorage.getItem('cbv_timer_sec') || 0);
  let timer = null;

  const card = document.createElement('div');
  card.id = 'cbv-pro-bar';
  card.className = 'cbv-pro-card';
  card.innerHTML = `
    <div>
      <div style="font-size:10px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">Builder Rank</div>
      <span class="cbv-rank-pill" id="cbv-rank-pill">Apprentice Builder</span>
    </div>
    <div style="text-align:center;">
      <div style="font-size:10px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">⏱️ Build Timer</div>
      <div class="cbv-clock" id="cbv-clock">00:00:00</div>
    </div>
    <div style="display:flex;gap:6px;">
      <button class="cbv-tbtn cbv-tbtn-green" id="cbv-start">▶ Start</button>
      <button class="cbv-tbtn cbv-tbtn-gray" id="cbv-reset">Reset</button>
    </div>
  `;

  // Place right between .stats-grid and .nav-tabs inside your Vault screen
  const navTabs = document.querySelector('.nav-tabs');
  if (navTabs && navTabs.parentNode) {
    navTabs.parentNode.insertBefore(card, navTabs);
  }

  function fmt(sec) {
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }

  function syncRank() {
    let bricks = 0;
    document.querySelectorAll('.stat-box').forEach(box => {
      if (/brick/i.test(box.innerText)) {
        const numEl = box.querySelector('.stat-num');
        if (numEl) bricks = Number(numEl.textContent.replace(/,/g, '')) || 0;
      }
    });
    let rank = 'Apprentice Builder';
    if (bricks >= 25000) rank = '🏆 Grand Master Builder';
    else if (bricks >= 10000) rank = '⭐ Master Builder';
    else if (bricks >= 2500) rank = '🧱 Brick Architect';
    else if (bricks >= 500) rank = '🔧 Set Specialist';
    document.getElementById('cbv-rank-pill').textContent = rank;
  }

  const clockEl = document.getElementById('cbv-clock');
  const startBtn = document.getElementById('cbv-start');
  clockEl.textContent = fmt(seconds);
  syncRank();
  setInterval(syncRank, 1500);

  startBtn.addEventListener('click', () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
      startBtn.textContent = '▶ Resume';
      localStorage.setItem('cbv_timer_sec', seconds);
    } else {
      startBtn.textContent = '⏸ Pause';
      timer = setInterval(() => {
        seconds++;
        clockEl.textContent = fmt(seconds);
        if (seconds % 5 === 0) localStorage.setItem('cbv_timer_sec', seconds);
      }, 1000);
    }
  });

  document.getElementById('cbv-reset').addEventListener('click', () => {
    clearInterval(timer);
    timer = null;
    seconds = 0;
    localStorage.setItem('cbv_timer_sec', 0);
    clockEl.textContent = '00:00:00';
    startBtn.textContent = '▶ Start';
  });
})();
// === PART 2: SET LOOKUP BAR & AUTO-INSTRUCTION BUTTONS ===
(function () {
  if (document.getElementById('cbv-lookup-bar')) return;

  // 1. Add compact Set Number Lookup Bar above Collection & Build Shelf
  const header = document.querySelector('.section-header');
  if (header && header.parentNode) {
    const bar = document.createElement('div');
    bar.id = 'cbv-lookup-bar';
    bar.className = 'cbv-pro-card';
    bar.style.padding = '10px 12px';
    bar.innerHTML = `
      <input id="cbv-set-input" type="text" inputmode="numeric" placeholder="Enter Set # (e.g. 10300)..."
        style="flex:1;min-width:0;border:1px solid var(--border-soft);border-radius:10px;padding:8px 10px;font-size:13px;font-weight:700;outline:none;" />
      <button class="cbv-tbtn" id="cbv-go-lego" style="background:var(--lego-blue);border-bottom:3px solid var(--lego-blue-dark);color:#fff;">📖 Manuals</button>
      <button class="cbv-tbtn" id="cbv-go-brickset" style="background:var(--lego-yellow);border-bottom:3px solid var(--lego-yellow-dark);color:#1E242B;">🔍 Info</button>
    `;
    header.parentNode.insertBefore(bar, header);

    const openSet = (baseUrl) => {
      const num = document.getElementById('cbv-set-input').value.trim().replace(/^#/, '');
      if (!num) return document.getElementById('cbv-set-input').focus();
      window.open(baseUrl + encodeURIComponent(num), '_blank', 'noopener');
    };

    document.getElementById('cbv-go-lego').addEventListener('click', () =>
      openSet('https://lego.com')
    );
    document.getElementById('cbv-go-brickset').addEventListener('click', () =>
      openSet('https://brickset.com')
    );
  }

  // 2. Automatically inject "📖 Instructions" links onto every real set card (#10300, etc.)
  function injectCardLinks() {
    document.querySelectorAll('.screen.active div').forEach((card) => {
      if (card.dataset.cbvLinked || card.children.length < 2) return;
      const text = card.innerText || '';
      if (!text.includes('Tap badge to cycle build status')) return;

      card.dataset.cbvLinked = '1';
      const match = text.match(/#(\d{4,6})\b/);
      if (!match || match[1] === '0001') return; // Skip custom #0001 trophy

      const setNum = match[1];
      const footer = card.lastElementChild;
      if (footer) {
        const link = document.createElement('a');
        link.href = `https://lego.com{setNum}`;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = '📖 Manuals';
        link.style.cssText =
          'font-size:12px;font-weight:800;color:var(--lego-blue);text-decoration:none;margin-right:10px;';
        footer.insertBefore(link, footer.lastElementChild);
      }
    });
  }

  injectCardLinks();
  setInterval(injectCardLinks, 1000);
})();
// === PART 3: LIVE VAULT FILTER & JSON BACKUP/RESTORE ===
(function () {
  if (document.getElementById('cbv-backup-bar')) return;

  const lookupBar = document.getElementById('cbv-lookup-bar');
  if (!lookupBar || !lookupBar.parentNode) return;

  // 1. Live Filter Input right under the Set Lookup Bar
  const filterWrap = document.createElement('div');
  filterWrap.style.cssText = 'margin-bottom:14px;';
  filterWrap.innerHTML = `
    <input id="cbv-filter-input" type="search" placeholder="🔎 Filter sets, themes, status, or minifigs..."
      style="width:100%;background:var(--card-white);border:1px solid var(--border-soft);border-bottom:3px solid #D5DCE4;border-radius:12px;padding:10px 12px;font-size:13px;font-weight:700;color:var(--text-dark);outline:none;" />
  `;
  lookupBar.parentNode.insertBefore(filterWrap, lookupBar.nextSibling);

  document.getElementById('cbv-filter-input').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll('.screen.active div').forEach((card) => {
      const txt = card.innerText || '';
      if (!txt.includes('Tap badge to cycle build status') && !txt.includes('Remove')) return;
      if (card.children.length < 2 || card.id) return;
      card.style.display = !q || txt.toLowerCase().includes(q) ? '' : 'none';
    });
  });

  // 2. Vault Backup & Restore Card at the bottom of the Vault screen
  const backupCard = document.createElement('div');
  backupCard.id = 'cbv-backup-bar';
  backupCard.className = 'cbv-pro-card';
  backupCard.style.marginTop = '18px';
  backupCard.innerHTML = `
    <div>
      <div style="font-size:11px;font-weight:800;color:var(--text-muted);text-transform:uppercase;">💾 Vault Safety</div>
      <div style="font-size:12px;font-weight:700;color:var(--text-dark);">Backup or Restore Collection</div>
    </div>
    <div style="display:flex;gap:6px;">
      <button class="cbv-tbtn cbv-tbtn-green" id="cbv-export">⬇ Export</button>
      <button class="cbv-tbtn cbv-tbtn-gray" id="cbv-import">⬆ Restore</button>
      <input type="file" id="cbv-import-file" accept=".json" style="display:none;" />
    </div>
  `;
  lookupBar.parentNode.appendChild(backupCard);

  document.getElementById('cbv-export').addEventListener('click', () => {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      data[k] = localStorage.getItem(k);
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `chris-brick-vault-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  });

  const fileInput = document.getElementById('cbv-import-file');
  document.getElementById('cbv-import').addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        Object.keys(parsed).forEach((k) => localStorage.setItem(k, parsed[k]));
        alert('Vault restored! Reloading...');
        location.reload();
      } catch {
        alert('Invalid backup file.');
      }
    };
    reader.readAsText(file);
  });
})();
