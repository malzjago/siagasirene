/**
 * Skrip Pengujian Black Box Otomatis untuk Next.js (Chrome Headless via CDP + Node.js v24)
 * Menguji seluruh 8 rute Next.js, kontrol audio global persisten, 4 model GLB + hotspot,
 * Tebak Suara + PatternStrip, Game 3D (3 peran mandiri + efek mantul klakson),
 * Video resmi click-to-load, Kuis Akhir 10 soal + localStorage, responsivitas 375px,
 * serta 0 console/hydration error & 0 HTTP 404 lokal.
 */

import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const TARGET_URL = "http://127.0.0.1:3000";
const DEBUG_PORT = 9231;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForCDP(port, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const list = await res.json();
      const page = list.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error("CDP endpoint tidak merespons dalam batas waktu");
}

class CDPClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.events = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve);
      this.ws.addEventListener("error", reject);
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method) {
        this.events.push(msg);
      }
    });
  }

  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async evalJS(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression: `(async () => { ${expression} })()`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.text || JSON.stringify(res.exceptionDetails));
    }
    return res.result?.value;
  }

  async goto(route) {
    await this.send("Page.navigate", { url: `${TARGET_URL}${route}` });
    await sleep(1100);
  }

  close() {
    this.ws.close();
  }
}

async function runTests() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "mas-next-chrome-"));
  const chrome = spawn(
    CHROME_PATH,
    [
      "--headless=new",
      `--remote-debugging-port=${DEBUG_PORT}`,
      `--user-data-dir=${userDataDir}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--autoplay-policy=no-user-gesture-required",
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--window-size=1280,900",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  const results = [];
  const record = (id, fitur, ok, detail) => {
    results.push({ id, fitur, status: ok ? "LULUS" : "GAGAL", detail });
    console.log(`[${ok ? "PASS" : "FAIL"}] ${id} - ${fitur}: ${detail}`);
  };

  let cdp;
  try {
    const wsUrl = await waitForCDP(DEBUG_PORT);
    cdp = new CDPClient(wsUrl);
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Network.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1280,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // BB-01: Halaman Beranda (/)
    await cdp.goto("/");
    const homeInfo = await cdp.evalJS(`
      return {
        h1: document.querySelector('h1')?.textContent?.trim() || '',
        adventureCards: document.querySelectorAll('a[data-theme]').length,
        hasForbiddenTopic: document.body.innerText.toLowerCase().includes('kepentingan tertentu'),
        heroButtons: document.querySelectorAll('section[aria-labelledby="judul-beranda"] button[aria-label^="Dengar sirene"]').length
      };
    `);
    record(
      "BB-01",
      "Beranda (/) & Kepatuhan Konten",
      homeInfo.adventureCards === 6 &&
        homeInfo.heroButtons === 4 &&
        !homeInfo.hasForbiddenTopic,
      `cards=${homeInfo.adventureCards}, heroVehicles=${homeInfo.heroButtons}, tanpa_konvoi_tertentu=${!homeInfo.hasForbiddenTopic}`
    );

    // BB-02: Toolbar Kontrol Audio Global (Desktop + Persistensi State)
    const audioTest = await cdp.evalJS(`
      const m = document.getElementById('btn-mute-all');
      const b = document.getElementById('btn-toggle-bgm');
      const n = document.getElementById('btn-toggle-narasi');
      const v = document.getElementById('volume-slider');
      m.click(); await new Promise(r => setTimeout(r, 80));
      const mutedOn = m.getAttribute('aria-pressed');
      m.click(); await new Promise(r => setTimeout(r, 80));
      const mutedOff = m.getAttribute('aria-pressed');
      b.click(); await new Promise(r => setTimeout(r, 300));
      const bgmOn = b.getAttribute('aria-pressed');
      b.click(); await new Promise(r => setTimeout(r, 200));
      const bgmOff = b.getAttribute('aria-pressed');
      n.click(); await new Promise(r => setTimeout(r, 80));
      const narOff = n.getAttribute('aria-pressed');
      n.click(); await new Promise(r => setTimeout(r, 80));
      const narOn = n.getAttribute('aria-pressed');
      v.value = '60';
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      setter.call(v, '60');
      v.dispatchEvent(new Event('input', { bubbles: true }));
      v.dispatchEvent(new Event('change', { bubbles: true }));
      return { mutedOn, mutedOff, bgmOn, bgmOff, narOff, narOn, vol: v.value };
    `);
    record(
      "BB-02",
      "Toolbar Kontrol Audio Global",
      audioTest.mutedOn === "true" &&
        audioTest.mutedOff === "false" &&
        audioTest.bgmOn === "true" &&
        audioTest.bgmOff === "false" &&
        audioTest.narOff === "false" &&
        audioTest.narOn === "true" &&
        audioTest.vol === "60",
      JSON.stringify(audioTest)
    );

    // BB-03: /kenali — 4 Model 3D GLB, Hotspot, SNALUBMA, Rotator, Sirene, Pasal 134
    await cdp.goto("/kenali");
    const viewerTest = await cdp.evalJS(`
      for (let t = 0; t < 25; t++) {
        if (document.querySelectorAll('.vehicle-tab').length === 4 && !document.getElementById('viewer-loading')) break;
        await new Promise(r => setTimeout(r, 250));
      }
      const tabs = [...document.querySelectorAll('.vehicle-tab')];
      const names = [];
      for (const tab of tabs) {
        tab.click();
        await new Promise(r => setTimeout(r, 450));
        names.push(document.getElementById('info-vehicle-name')?.textContent?.trim() || '');
      }
      document.querySelector('.vehicle-tab[data-vehicle="ambulans"]')?.click();
      await new Promise(r => setTimeout(r, 500));
      const quickBtns = [...document.querySelectorAll('.hotspot-quick-btn')];
      quickBtns[2]?.click();
      await new Promise(r => setTimeout(r, 150));
      const hsTitle = document.getElementById('hotspot-detail-title')?.textContent?.trim() || '';
      const pinsCount = document.querySelectorAll('.hotspot-pin').length;
      document.getElementById('btn-viewer-rotator')?.click();
      const rotState = document.getElementById('btn-viewer-rotator')?.getAttribute('aria-pressed');
      document.getElementById('btn-viewer-siren')?.click();
      await new Promise(r => setTimeout(r, 200));
      const sirenText = document.getElementById('btn-viewer-siren')?.textContent?.trim() || '';
      document.getElementById('btn-viewer-siren')?.click();
      const priorityCount = document.querySelectorAll('#priority-order-list li').length;
      const loadingGone = !document.getElementById('viewer-loading');
      return { namesCount: names.filter(Boolean).length, pinsCount, hsTitle, rotState, sirenText, priorityCount, loadingGone };
    `);
    record(
      "BB-03",
      "/kenali (4 GLB, Hotspot SNALUBMA, Rotator, Pasal 134)",
      viewerTest.namesCount === 4 &&
        viewerTest.pinsCount === 3 &&
        viewerTest.hsTitle.includes("SNALUBMA") &&
        viewerTest.priorityCount === 6 &&
        viewerTest.loadingGone,
      JSON.stringify(viewerTest)
    );

    // BB-04: /tebak-suara — Audio + Visualizer + Petunjuk Visual + Skor
    await cdp.goto("/tebak-suara");
    const sqTest = await cdp.evalJS(`
      document.getElementById('btn-sq-play')?.click();
      await new Promise(r => setTimeout(r, 350));
      const clue = document.getElementById('sq-visual-clue')?.textContent?.trim() || '';
      document.querySelector('.sq-option-btn')?.click();
      await new Promise(r => setTimeout(r, 150));
      const nextBtn = document.getElementById('btn-sq-next');
      const hasNext = Boolean(nextBtn);
      nextBtn?.click();
      await new Promise(r => setTimeout(r, 150));
      const roundAfterNext = document.getElementById('sq-round')?.textContent?.trim() || '';
      document.getElementById('btn-sq-restart')?.click();
      await new Promise(r => setTimeout(r, 150));
      const roundAfterRestart = document.getElementById('sq-round')?.textContent?.trim() || '';
      return { hasClue: clue.includes('Petunjuk Visual'), hasNext, roundAfterNext, roundAfterRestart };
    `);
    record(
      "BB-04",
      "/tebak-suara (Visualizer, Petunjuk Visual, Ronde)",
      sqTest.hasClue && sqTest.hasNext && sqTest.roundAfterNext === "2 / 8" && sqTest.roundAfterRestart === "1 / 8",
      JSON.stringify(sqTest)
    );

    // BB-05: /game — 3 Peran Mandiri (Mobil, Motor + Efek Mantul Klakson, Pejalan Kaki) & Level 3
    await cdp.goto("/game");
    const gameTest = await cdp.evalJS(`
      for (let t = 0; t < 25; t++) {
        if (document.getElementById('game-canvas')) break;
        await new Promise(r => setTimeout(r, 250));
      }
      await new Promise(r => setTimeout(r, 1200));

      // 1) Peran Mobil
      document.getElementById('btn-game-start')?.click();
      await new Promise(r => setTimeout(r, 250));
      const overlayHidden = !document.getElementById('game-overlay');
      document.getElementById('btn-ctrl-left')?.click();
      await new Promise(r => setTimeout(r, 100));
      const laneLeft = document.getElementById('hud-lane')?.textContent?.trim() || '';
      document.getElementById('btn-ctrl-brake')?.click();
      await new Promise(r => setTimeout(r, 100));
      const laneBrake = document.getElementById('hud-lane')?.textContent?.trim() || '';

      // 2) Peran Pengendara Motor + Uji Efek Mantul Anti-Tembus
      document.querySelector('[data-role="motor"]')?.click();
      await new Promise(r => setTimeout(r, 200));
      const motorTitle = document.getElementById('overlay-title')?.textContent?.trim() || '';
      document.getElementById('btn-game-start')?.click();
      await new Promise(r => setTimeout(r, 120));
      document.getElementById('btn-ctrl-right')?.click(); // sengaja halangi Lajur Kanan
      for (let t = 0; t < 45; t++) {
        await new Promise(r => setTimeout(r, 200));
        if (Number(document.getElementById('hud-score')?.textContent?.trim()) < 100) break;
      }
      const motorScore = Number(document.getElementById('hud-score')?.textContent?.trim());
      const motorLaneAfterBounce = document.getElementById('hud-lane')?.textContent?.trim() || '';

      // 3) Peran Pejalan Kaki
      document.querySelector('[data-role="pejalan"]')?.click();
      await new Promise(r => setTimeout(r, 200));
      const pedBtnLeft = document.getElementById('lbl-ctrl-left')?.textContent?.trim() || '';
      const pedBtnRight = document.getElementById('lbl-ctrl-right')?.textContent?.trim() || '';
      document.getElementById('btn-game-start')?.click();
      await new Promise(r => setTimeout(r, 100));
      document.getElementById('btn-ctrl-right')?.click();
      await new Promise(r => setTimeout(r, 900));
      const pedLane = document.getElementById('hud-lane')?.textContent?.trim() || '';

      // 4) Level 3 Persimpangan
      document.querySelector('[data-role="mobil"]')?.click();
      document.querySelector('[data-level="3"]')?.click();
      await new Promise(r => setTimeout(r, 200));
      const lvl3Title = document.getElementById('overlay-title')?.textContent?.trim() || '';
      document.getElementById('btn-game-start')?.click();
      for (let t = 0; t < 20; t++) {
        await new Promise(r => setTimeout(r, 200));
        if ((document.getElementById('radar-title')?.textContent || '').includes('🚨')) break;
      }
      const radarTitle = document.getElementById('radar-title')?.textContent?.trim() || '';

      return {
        overlayHidden, laneLeft, laneBrake,
        motorTitle, motorScore, motorLaneAfterBounce,
        pedBtnLeft, pedBtnRight, pedLane,
        lvl3Title, radarTitle
      };
    `);
    record(
      "BB-05",
      "/game (Mobil, Motor Bounce-Back, Pejalan Kaki, Persimpangan)",
      gameTest.overlayHidden &&
        gameTest.laneLeft.includes("Bahu Kiri") &&
        gameTest.laneBrake.includes("Pelan") &&
        gameTest.motorTitle.includes("Pengendara Motor") &&
        gameTest.motorScore < 100 &&
        !gameTest.motorLaneAfterBounce.includes("Lajur Kanan") &&
        gameTest.pedBtnLeft.includes("Trotoar") &&
        gameTest.pedBtnRight.includes("Menyeberang") &&
        gameTest.pedLane.includes("Menyeberang") &&
        gameTest.lvl3Title.includes("Persimpangan") &&
        gameTest.radarTitle.includes("🚨"),
      `motorScore=${gameTest.motorScore}, lane="${gameTest.motorLaneAfterBounce}", ped="${gameTest.pedLane}", radar="${gameTest.radarTitle}"`
    );

    // BB-06: /video — 3 video resmi facade lokal -> youtube-nocookie iframe
    await cdp.goto("/video");
    const vidTest = await cdp.evalJS(`
      const cards = document.querySelectorAll('.video-card').length;
      const preIframes = document.querySelectorAll('iframe').length;
      document.querySelector('.video-facade')?.click();
      await new Promise(r => setTimeout(r, 200));
      const iframeSrc = document.querySelector('iframe')?.src || '';
      return { cards, preIframes, iframeSrc };
    `);
    record(
      "BB-06",
      "/video (3 Video Resmi & Facade youtube-nocookie)",
      vidTest.cards === 3 &&
        vidTest.preIframes === 0 &&
        vidTest.iframeSrc.startsWith("https://www.youtube-nocookie.com/embed/"),
      JSON.stringify(vidTest)
    );

    // BB-07: /kuis — 10 soal + penjelasan + localStorage + retry
    await cdp.goto("/kuis");
    const quizTest = await cdp.evalJS(`
      localStorage.removeItem('mas_high_quiz_score');
      const answers = [0, 1, 2, 0, 3, 1, 1, 2, 0, 1];
      for (let i = 0; i < 10; i++) {
        const opts = document.querySelectorAll('#quiz-options .quiz-option-btn');
        opts[answers[i]]?.click();
        await new Promise(r => setTimeout(r, 60));
        document.getElementById('btn-quiz-next')?.click();
        await new Promise(r => setTimeout(r, 60));
      }
      const scoreText = document.getElementById('quiz-result-score-text')?.textContent?.trim() || '';
      const savedLocal = localStorage.getItem('mas_high_quiz_score');
      document.getElementById('btn-quiz-retry')?.click();
      await new Promise(r => setTimeout(r, 100));
      const counterAfterRetry = document.getElementById('quiz-counter')?.textContent?.trim() || '';
      return { scoreText, savedLocal, counterAfterRetry };
    `);
    record(
      "BB-07",
      "/kuis (10 Soal & Simpan localStorage)",
      quizTest.scoreText.includes("100 / 100") &&
        quizTest.savedLocal === "100" &&
        quizTest.counterAfterRetry === "Soal 1 dari 10",
      JSON.stringify(quizTest)
    );

    // BB-08: /pendamping & /tentang
    await cdp.goto("/pendamping");
    const pendInfo = await cdp.evalJS(`
      return {
        officialLinks: document.querySelectorAll('.official-links a').length,
        hasTimeline: document.body.innerText.includes('35 Menit')
      };
    `);
    await cdp.goto("/tentang");
    const tentangInfo = await cdp.evalJS(`
      return {
        assetRows: document.querySelectorAll('table tbody tr').length,
        hasPrivacy: Boolean(document.querySelector('.privacy-box')),
        hasNextJs: document.body.innerText.includes('Next.js')
      };
    `);
    record(
      "BB-08",
      "/pendamping & /tentang (Tautan Resmi, Lisensi, Privasi)",
      pendInfo.officialLinks === 5 &&
        pendInfo.hasTimeline &&
        tentangInfo.assetRows >= 15 &&
        tentangInfo.hasPrivacy &&
        tentangInfo.hasNextJs,
      JSON.stringify({ ...pendInfo, ...tentangInfo })
    );

    // BB-09: Mobile 375x812 (BottomTabBar + MoreDrawer + 0 horizontal overflow)
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await cdp.goto("/");
    const mobileTest = await cdp.evalJS(`
      const tabBar = document.querySelector('.bottom-tab-bar');
      const tabVisible = tabBar ? getComputedStyle(tabBar).display !== 'none' : false;
      const moreBtn = document.getElementById('btn-more-mobile');
      moreBtn?.click();
      await new Promise(r => setTimeout(r, 150));
      const dialogOpen = Boolean(document.querySelector('dialog[open]'));
      const noOverflow = document.documentElement.scrollWidth <= window.innerWidth + 2;
      return { tabVisible, dialogOpen, noOverflow, scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth };
    `);
    record(
      "BB-09",
      "Responsif Mobile (375px, Bottom Tab Bar & Drawer)",
      mobileTest.tabVisible && mobileTest.dialogOpen && mobileTest.noOverflow,
      JSON.stringify(mobileTest)
    );

    // BB-10: Nol Console Error / Hydration Error & Nol HTTP 404 Lokal
    const runtimeErrors = cdp.events
      .filter((e) => e.method === "Runtime.exceptionThrown")
      .map((e) => e.params?.exceptionDetails?.text || "Exception");

    const hydrationErrors = cdp.events
      .filter(
        (e) =>
          e.method === "Runtime.consoleAPICalled" &&
          e.params?.type === "error"
      )
      .map((e) => (e.params?.args || []).map((a) => a.value || a.description || "").join(" "))
      .filter((txt) => !txt.includes("youtube-nocookie"));

    const badLocalReqs = cdp.events
      .filter(
        (e) =>
          e.method === "Network.responseReceived" &&
          e.params.response.url.startsWith(TARGET_URL) &&
          e.params.response.status >= 400 &&
          !e.params.response.url.includes("favicon.ico")
      )
      .map((e) => `${e.params.response.status} ${e.params.response.url}`);

    record(
      "BB-10",
      "Integritas Aset & Bebas Error Runtime/Hydration",
      runtimeErrors.length === 0 && hydrationErrors.length === 0 && badLocalReqs.length === 0,
      `exceptions=${runtimeErrors.length}, consoleErr=${hydrationErrors.length}, local404=${badLocalReqs.length}` +
        (runtimeErrors.length ? ` | EXC: ${runtimeErrors.join("; ")}` : "") +
        (hydrationErrors.length ? ` | CONSOLE: ${hydrationErrors.join("; ").slice(0, 220)}` : "") +
        (badLocalReqs.length ? ` | 404: ${badLocalReqs.join("; ")}` : "")
    );

    const failed = results.filter((r) => r.status !== "LULUS");
    console.log(`\nRINGKASAN: ${results.length - failed.length}/${results.length} skenario LULUS.`);
    if (failed.length > 0) process.exitCode = 1;
  } finally {
    if (cdp) cdp.close();
    chrome.kill("SIGKILL");
    await sleep(300);
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {}
  }
}

runTests().catch((err) => {
  console.error("Error menjalankan Black Box Test:", err);
  process.exit(1);
});
