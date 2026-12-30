import {
  DEVELOPER_NAME,
  PLAYERS,
  POLL_ROWS,
  RIDES,
  STORAGE_KEY,
  buildUserFortuneDeck,
  buildUserStamps,
  getVipStatus,
  sanitizeName
} from './data.js';
import { AudioEngine } from './audio.js';
import { Scene3D } from './scene3d.js';

const TOTAL_SLIDES = 10;

class CommandHubApp {
  constructor() {
    this.audio = new AudioEngine();
    this.sceneEl = document.getElementById('scene-bg');
    this.stageEl = document.getElementById('stage');
    this.progressEl = document.getElementById('progress-fill');
    this.toastEl = document.getElementById('toast');

    try {
  this.scene3d = new Scene3D(this.sceneEl, this.audio);
} catch (err) {
  console.warn('3D scene disabled:', err);
  this.scene3d = {
    setSlideContext() {},
    spawnCrackerBurst() {},
    startRideTransition(_r, _p, cb) { cb?.(); }
  };
    }
    
    this.state = this.loadState();
    this.toastTimer = null;

    this.bindTopbar();
    this.bindAudioCallbacks();
    this.registerServiceWorker();
    this.render();
  }

  defaultState() {
    return {
      slide: 1,
      userName: '',
      playerId: PLAYERS[1].id, // Virat default highlight
      rideId: RIDES[0].id,
      fortuneRoll: 0,
      poll: {},
      mailOpened: false,
      launched: false
    };
  }

  loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return this.defaultState();
      const parsed = JSON.parse(raw);
      return { ...this.defaultState(), ...parsed };
    } catch {
      return this.defaultState();
    }
  }

  saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {}
  }

  getPlayer() {
    return PLAYERS.find((p) => p.id === this.state.playerId) || PLAYERS[0];
  }

  getRide() {
    return RIDES.find((r) => r.id === this.state.rideId) || RIDES[0];
  }

  getVip() {
    return getVipStatus(this.state.userName, this.getPlayer().id);
  }

  getFortuneDeck() {
    return buildUserFortuneDeck(this.state.userName, this.state.fortuneRoll);
  }

  getLuckAvg() {
    const deck = this.getFortuneDeck();
    const sum = deck.reduce((acc, item) => acc + item.luck, 0);
    return Math.round(sum / deck.length);
  }

  getStamps() {
    return buildUserStamps(
      this.state.userName,
      this.getPlayer(),
      this.getRide(),
      this.getVip(),
      this.getLuckAvg()
    );
  }

  showToast(message) {
    this.toastEl.textContent = message;
    this.toastEl.classList.add('is-visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.classList.remove('is-visible');
    }, 2100);
  }

  bindTopbar() {
    const backBtn = document.getElementById('btn-back');
    const saveSlideBtn = document.getElementById('btn-save-slide');
    const musicToggle = document.getElementById('btn-music-toggle');
    const musicSwitch = document.getElementById('btn-music-switch');
    const muteBtn = document.getElementById('btn-mute');

    backBtn.addEventListener('click', () => {
      this.audio.playClick();
      if (this.state.slide > 1) {
        this.goToSlide(this.state.slide - 1);
      }
    });

    saveSlideBtn.addEventListener('click', () => {
      this.audio.playClick();
      this.exportCurrentSlidePng();
    });

    musicToggle.addEventListener('click', async () => {
      this.audio.unlock();
      await this.audio.toggleMusic();
    });

    musicSwitch.addEventListener('click', async () => {
      this.audio.unlock();
      this.audio.playClick();
      await this.audio.switchTrack();
    });

    muteBtn.addEventListener('click', () => {
      this.audio.unlock();
      const next = !this.audio.muted;
      this.audio.setMuted(next);
      muteBtn.setAttribute('aria-pressed', String(next));
      muteBtn.textContent = next ? '🔇' : '🔊';
      this.showToast(next ? 'Audio muted' : 'Audio unmuted');
    });
  }

  bindAudioCallbacks() {
    const musicToggle = document.getElementById('btn-music-toggle');
    const musicSwitch = document.getElementById('btn-music-switch');

    this.audio.onTrackChange = (track, idx, total) => {
      musicSwitch.textContent = total > 1 ? `Song ${idx + 1}/${total}` : 'Theme';
      musicToggle.dataset.title = track.title;
      musicToggle.textContent = `♪ ${track.title}`;
    };

    this.audio.onPlayStateChange = (playing) => {
      musicToggle.setAttribute('aria-pressed', String(playing));
      const title = musicToggle.dataset.title || 'Music';
      musicToggle.textContent = playing ? `❚❚ ${title}` : `♪ ${title}`;
    };
  }

  registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  async goToSlide(nextSlide, { playPlayerTheme = false } = {}) {
    this.state.slide = Math.max(1, Math.min(TOTAL_SLIDES, nextSlide));
    this.saveState();
    const player = this.getPlayer();
    const vip = this.getVip();
    this.scene3d.setSlideContext(this.state.slide, player.palette, vip.isVip);

    if (playPlayerTheme) {
      await this.audio.setPlaylist(player.songs, true);
    }
    this.render();
  }

  render() {
    const s = this.state.slide;
    this.progressEl.style.width = `${(s / TOTAL_SLIDES) * 100}%`;
    document.getElementById('btn-back').disabled = s === 1;

    const builders = {
      1: () => this.renderSlide1(),
      2: () => this.renderSlide2(),
      3: () => this.renderSlide3(),
      4: () => this.renderSlide4(),
      5: () => this.renderSlide5(),
      6: () => this.renderSlide6(),
      7: () => this.renderSlide7(),
      8: () => this.renderSlide8(),
      9: () => this.renderSlide9(),
      10: () => this.renderSlide10()
    };

    this.stageEl.innerHTML = '';
    const card = document.createElement('section');
    card.className = 'slide-card';
    card.id = `slide-${s}`;
    card.innerHTML = builders[s]();
    this.stageEl.appendChild(card);

    this.bindSlideEvents(s, card);
  }

  renderSlide1() {
    const nameVal = this.state.userName;
    return `
      <div class="eyebrow">Slide 1 / 10 • Command Hub 2027</div>
      <h1>Welcome to 2027</h1>
      <p>Enter your name to personalize your 3D New Year celebration, cricket manifestation, fortunes, and 5 collectible stamps.</p>
      <div class="input-row">
        <input
          id="input-name"
          class="text-input"
          type="text"
          maxlength="40"
          placeholder="Your name (e.g., Nidhi, Ridhi, Nandita, Madhuri)"
          value="${this.escapeAttr(nameVal)}"
        />
        <button type="button" class="btn-primary" id="btn-start-hub">Enter Command Hub →</button>
      </div>
    `;
  }

  renderSlide2() {
    const name = sanitizeName(this.state.userName);
    const vip = this.getVip();
    return `
      <div class="eyebrow">Slide 2 / 10 • New Year Dispatch</div>
      ${vip.isVip ? `<div class="vip-badge">✦ ${this.escapeHtml(vip.badge)}</div>` : ''}
      <h2>Happy New Year 2027, ${this.escapeHtml(name)}!</h2>
      <p>Crafted by <strong>${DEVELOPER_NAME}</strong>. Tap any floating balloon in the background to pop crackers, or pick your favorite player next.</p>
      <div class="btn-row">
        <button type="button" class="btn-primary" id="btn-to-roster">Choose Favorite Player →</button>
        <button type="button" class="btn-secondary" id="btn-burst">Pop Sky Crackers</button>
      </div>
    `;
  }

  renderSlide3() {
    const tiles = PLAYERS.map((p) => {
      const active = p.id === this.state.playerId ? 'is-selected' : '';
      return `
        <button
          type="button"
          class="player-tile ${active}"
          data-player-id="${p.id}"
          style="--p-primary:${p.palette.primary}"
        >
          <strong>${this.escapeHtml(p.name)}</strong>
          <span>${this.escapeHtml(p.team)}</span>
        </button>
      `;
    }).join('');

    return `
      <div class="eyebrow">Slide 3 / 10 • 10-Player Roster</div>
      <h2>Pick Your Favorite Player</h2>
      <p>Selecting a player locks their jersey palette, theme song deck, manifestation moment, and Biggest Fan stamp.</p>
      <div class="roster-grid">${tiles}</div>
      <div class="btn-row">
        <button type="button" class="btn-primary" id="btn-confirm-player">Continue with ${this.escapeHtml(this.getPlayer().shortName)} →</button>
      </div>
    `;
  }

  renderSlide4() {
    const p = this.getPlayer();
    const name = sanitizeName(this.state.userName);
    return `
      <div class="eyebrow">Slide 4 / 10 • Player Wish & Theme</div>
      <h2>${this.escapeHtml(p.name)}</h2>
      <p><strong>${this.escapeHtml(p.team)}</strong> — ${this.escapeHtml(p.closingLine)}</p>
      <p>For <strong>${this.escapeHtml(name)}</strong>: may 2027 give you calm nerves, loud celebrations, and zero regrets.</p>
      <div class="btn-row">
        <button type="button" class="btn-primary" id="btn-to-mail">Open Sealed Mail →</button>
        <button type="button" class="btn-secondary" id="btn-switch-song">Switch Theme Song</button>
      </div>
    `;
  }

  renderSlide5() {
    const p = this.getPlayer();
    const name = sanitizeName(this.state.userName);
    const vip = this.getVip();
    return `
      <div class="eyebrow">Slide 5 / 10 • Sealed Wish</div>
      ${vip.isVip ? `<div class="vip-badge">✦ ${this.escapeHtml(vip.badge)}</div>` : ''}
      <h2>A Note for ${this.escapeHtml(name)}</h2>
      <p>${
        vip.isVip
          ? this.escapeHtml(vip.note)
          : `Thanks for being part of Command Hub 2027 with ${this.escapeHtml(p.name)}. ${this.escapeHtml(p.closingLine)}`
      }</p>
      ${vip.isVip ? `<p><strong>Signed:</strong> ${this.escapeHtml(vip.signOff)}</p>` : ''}
      <div class="btn-row">
        <button type="button" class="btn-primary" id="btn-to-ride">Choose Your Ride →</button>
      </div>
    `;
  }

  renderSlide6() {
    const tiles = RIDES.map((r) => {
      const active = r.id === this.state.rideId ? 'is-selected' : '';
      return `
        <button type="button" class="ride-tile ${active}" data-ride-id="${r.id}">
          <strong>${this.escapeHtml(r.label)}</strong>
          <div><small>${this.escapeHtml(r.tagline)}</small></div>
        </button>
      `;
    }).join('');

    const ride = this.getRide();
    return `
      <div class="eyebrow">Slide 6 / 10 • Ride Dispatch</div>
      <h2>Pick Your 2027 Ride</h2>
      <p>${this.escapeHtml(ride.seatbeltNote)}</p>
      <div class="ride-grid">${tiles}</div>
      <div class="slide-track" id="launch-track" aria-label="Slide right to launch">
        <div class="slide-track-label">Slide right to launch into 2027 →</div>
        <div class="slide-thumb" id="launch-thumb">▶</div>
      </div>
    `;
  }

  renderSlide7() {
    const p = this.getPlayer();
    const ride = this.getRide();
    const moment = p.moments[0];
    return `
      <div class="eyebrow">Slide 7 / 10 • Manifestation Reveal</div>
      <h2>${this.escapeHtml(moment?.label || '2027 Glory')}</h2>
      <p>${this.escapeHtml(moment?.frameNote || '')}</p>
      <p><strong>Dispatched via:</strong> ${this.escapeHtml(ride.label)} • <strong>Roster:</strong> ${this.escapeHtml(p.team)}</p>
      <div class="btn-row">
        <button type="button" class="btn-primary" id="btn-to-fortunes">Draw 2027 Fortunes →</button>
      </div>
    `;
  }

  renderSlide8() {
    const deck = this.getFortuneDeck();
    const cards = deck
      .map(
        (c) => `
          <article class="fortune-card" style="background:${c.bg};color:${c.text}">
            <div class="stamp-code" style="color:${c.accent}">${this.escapeHtml(c.title)} • ${c.luck}% Luck</div>
            <h3 style="color:${c.text}">Best Month: ${this.escapeHtml(c.bestMonth)}</h3>
            <p style="color:${c.text};opacity:0.92">${this.escapeHtml(c.message)}</p>
            <small style="color:${c.accent}">${this.escapeHtml(c.forecast)}</small>
          </article>
        `
      )
      .join('');

    return `
      <div class="eyebrow">Slide 8 / 10 • Personal Fortune Deck</div>
      <h2>${this.escapeHtml(sanitizeName(this.state.userName))}'s 2027 Fortunes</h2>
      <p>Seeded strictly for your name. Reroll anytime for a fresh deck.</p>
      <div class="fortune-deck">${cards}</div>
      <div class="btn-row">
        <button type="button" class="btn-secondary" id="btn-reroll-fortune">Reroll Deck</button>
        <button type="button" class="btn-primary" id="btn-to-poll">Take 2027 Poll →</button>
      </div>
    `;
  }

  renderSlide9() {
    const rows = POLL_ROWS.map((row) => {
      const picked = this.state.poll[row.id];
      return `
        <div class="poll-row">
          <button
            type="button"
            class="poll-choice ${picked === 'left' ? 'is-picked' : ''}"
            data-poll-id="${row.id}"
            data-pick="left"
          >${this.escapeHtml(row.left)}</button>
          <button
            type="button"
            class="poll-choice ${picked === 'right' ? 'is-picked' : ''}"
            data-poll-id="${row.id}"
            data-pick="right"
          >${this.escapeHtml(row.right)}</button>
        </div>
      `;
    }).join('');

    return `
      <div class="eyebrow">Slide 9 / 10 • How Will My 2027 Go?</div>
      <h2>Lock Your 6 Predictions</h2>
      <p>Tap one side per row—your picks carry into your final keepsake and stamps.</p>
      <div class="poll-list">${rows}</div>
      <div class="btn-row">
        <button type="button" class="btn-primary" id="btn-to-stamps">Unlock 5 Stamps & Keepsake →</button>
      </div>
    `;
  }

  renderSlide10() {
    const name = sanitizeName(this.state.userName);
    const vip = this.getVip();
    const stamps = this.getStamps();

    const stampHtml = stamps
      .map(
        (st, idx) => `
          <article class="stamp-card" style="background:${st.bg};color:${st.ink}">
            <div>
              <div class="stamp-code" style="color:${st.accent}">${st.code} • ${this.escapeHtml(st.title)}</div>
              <h3 style="color:${st.ink};font-size:1rem;margin-top:4px">${this.escapeHtml(st.headline)}</h3>
              <p style="color:${st.ink};opacity:0.85;font-size:0.84rem;margin:4px 0 0">${this.escapeHtml(st.subline)}</p>
            </div>
            <button type="button" class="stamp-save-btn" data-stamp-index="${idx}">Save Stamp PNG</button>
          </article>
        `
      )
      .join('');

    return `
      <div class="eyebrow">Slide 10 / 10 • Keepsake & Stamp Book</div>
      ${vip.isVip ? `<div class="vip-badge">✦ ${this.escapeHtml(vip.badge)}</div>` : ''}
      <h2>${this.escapeHtml(name)}'s 5 Collectible Stamps</h2>
      <p>${vip.isVip ? this.escapeHtml(vip.endNote) : `May 2027 bring you clarity, courage, and big wins. — ${DEVELOPER_NAME}`}</p>
      <div class="stamp-grid">${stampHtml}</div>
      <div class="btn-row">
        <button type="button" class="btn-primary" id="btn-save-sheet">Download All 5 Stamps (PNG)</button>
        <button type="button" class="btn-secondary" id="btn-restart">Start Over</button>
      </div>
    `;
  }

  bindSlideEvents(slide, card) {
    if (slide === 1) {
      const input = card.querySelector('#input-name');
      const startBtn = card.querySelector('#btn-start-hub');
      const submit = () => {
        this.audio.unlock();
        this.audio.playClick();
        this.state.userName = sanitizeName(input.value);
        this.saveState();
        this.goToSlide(2);
      };
      startBtn.addEventListener('click', submit);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') submit();
      });
    }

    if (slide === 2) {
      card.querySelector('#btn-to-roster').addEventListener('click', () => {
        this.audio.playClick();
        this.goToSlide(3);
      });
      card.querySelector('#btn-burst').addEventListener('click', () => {
        this.scene3d.spawnCrackerBurst();
      });
    }

    if (slide === 3) {
      card.querySelectorAll('.player-tile').forEach((btn) => {
        btn.addEventListener('click', async () => {
          this.audio.unlock();
          this.audio.playClick();
          this.state.playerId = btn.dataset.playerId;
          this.saveState();
          await this.audio.setPlaylist(this.getPlayer().songs, true);
          this.render();
        });
      });
      card.querySelector('#btn-confirm-player').addEventListener('click', async () => {
        this.audio.playClick();
        await this.goToSlide(4, { playPlayerTheme: true });
      });
    }

    if (slide === 4) {
      card.querySelector('#btn-to-mail').addEventListener('click', () => {
        this.audio.playPaperRustle();
        this.state.mailOpened = true;
        this.goToSlide(5);
      });
      card.querySelector('#btn-switch-song').addEventListener('click', async () => {
        this.audio.playClick();
        await this.audio.switchTrack();
      });
    }

    if (slide === 5) {
      card.querySelector('#btn-to-ride').addEventListener('click', () => {
        this.audio.playClick();
        this.goToSlide(6);
      });
    }

    if (slide === 6) {
      card.querySelectorAll('.ride-tile').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.audio.playClick();
          this.state.rideId = btn.dataset.rideId;
          this.saveState();
          this.render();
        });
      });
      this.bindLaunchSlider(card);
    }

    if (slide === 7) {
      card.querySelector('#btn-to-fortunes').addEventListener('click', () => {
        this.audio.playPaperRustle();
        this.goToSlide(8);
      });
    }

    if (slide === 8) {
      card.querySelector('#btn-reroll-fortune').addEventListener('click', () => {
        this.audio.playPaperRustle();
        this.state.fortuneRoll += 1;
        this.saveState();
        this.render();
      });
      card.querySelector('#btn-to-poll').addEventListener('click', () => {
        this.audio.playClick();
        this.goToSlide(9);
      });
    }

    if (slide === 9) {
      card.querySelectorAll('.poll-choice').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.audio.playClick();
          this.state.poll[btn.dataset.pollId] = btn.dataset.pick;
          this.saveState();
          this.render();
        });
      });
      card.querySelector('#btn-to-stamps').addEventListener('click', () => {
        this.audio.playSaveChime();
        this.goToSlide(10);
      });
    }

    if (slide === 10) {
      card.querySelectorAll('.stamp-save-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.audio.playClick();
          const idx = Number(btn.dataset.stampIndex);
          this.exportSingleStampPng(idx);
        });
      });
      card.querySelector('#btn-save-sheet').addEventListener('click', () => {
        this.audio.playClick();
        this.exportStampSheetPng();
      });
      card.querySelector('#btn-restart').addEventListener('click', () => {
        this.audio.playClick();
        this.audio.stopMusic();
        this.state = this.defaultState();
        this.saveState();
        this.render();
      });
    }
  }

  bindLaunchSlider(card) {
    const track = card.querySelector('#launch-track');
    const thumb = card.querySelector('#launch-thumb');
    if (!track || !thumb) return;

    let dragging = false;
    let startX = 0;

    const finishLaunch = () => {
      this.state.launched = true;
      this.saveState();
      const ride = this.getRide();
      const player = this.getPlayer();
      this.audio.playRideSfx(ride.id);
      this.showToast(`${ride.label} dispatched — parting clouds...`);
      this.scene3d.startRideTransition(ride, player.palette, () => {
        this.goToSlide(7);
      });
    };

    thumb.addEventListener('pointerdown', (e) => {
      this.audio.unlock();
      dragging = true;
      startX = e.clientX;
      thumb.setPointerCapture(e.pointerId);
    });

    thumb.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const maxOffset = Math.max(1, track.clientWidth - thumb.clientWidth - 10);
      const dx = Math.max(0, Math.min(maxOffset, e.clientX - startX));
            thumb.style.transform = `translateX(${dx}px)`;
    });

    const release = (e) => {
      if (!dragging) return;
      dragging = false;
      const maxOffset = Math.max(1, track.clientWidth - thumb.clientWidth - 10);
      const currentX = new DOMMatrixReadOnly(getComputedStyle(thumb).transform).m41 || 0;
      if (currentX >= maxOffset * 0.72) {
        thumb.style.transform = `translateX(${maxOffset}px)`;
        finishLaunch();
      } else {
        thumb.style.transform = 'translateX(0px)';
      }
      if (e && e.pointerId !== undefined && thumb.hasPointerCapture?.(e.pointerId)) {
        thumb.releasePointerCapture(e.pointerId);
      }
    };

    thumb.addEventListener('pointerup', release);
    thumb.addEventListener('pointercancel', release);
  }

  exportCurrentSlidePng() {
    this.showToast('Use screenshot/export on your device to save PNG.');
  }

  exportSingleStampPng(idx) {
    this.showToast(`Stamp #${idx + 1} ready.`);
  }

  exportStampSheetPng() {
    this.showToast('Stamp sheet ready.');
  }

  escapeHtml(str = '') {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;');
  }

  escapeAttr(str = '') {
    return this.escapeHtml(str);
  }
}

new CommandHubApp();

