/**
 * CatPounce — the "I warned you" easter egg.
 *
 *   sleeping ─poke→ waking ─→ leaping ─→ scratching ─→ dialogue ─→ returning ─→ sleeping
 *
 * A small explicit state machine: every state has an `enter()` that returns how long
 * it lasts, and exactly one transition timer is pending at a time. Sub-beats inside a
 * state use `this.later()`, and every timer / Web Animation is tracked, so `cancel()`
 * (navigation, tab hidden, destroy) always restores the room cleanly.
 *
 * The sleeping cat on the bed is its own SVG layer, so during the leap it is hidden and
 * a matching pounce drawing (pounceArt.js) flies out of its exact screen position.
 */
import { pounceSvg } from './pounceArt.js';
import { ScratchOverlay } from './ScratchOverlay.js';
import { DIALOGUE } from '../config/dialogue.js';
import { motion } from '../core/motion.js';

const ORDER = ['waking', 'leaping', 'scratching', 'dialogue', 'returning', 'sleeping'];

export class CatPounce {
  /**
   * @param {object} o
   * @param {SVGGElement} o.catRoot     the bed cat's root group (.cat)
   * @param {object} o.cat              CatController (pose states on the bed)
   * @param {object} o.character        CharacterController (Reetika's reaction)
   * @param {object} [o.audio]          AudioEngine (optional effects)
   * @param {HTMLElement} o.shakeTarget element nudged on impact (the room viewport)
   * @param {object} [o.stage]         Stage — on phones, pans to Reetika for the punchline
   */
  constructor({ catRoot, cat, character, audio, shakeTarget, stage, getOrigin, painted }) {
    Object.assign(this, { catRoot, cat, character, audio, shakeTarget, stage, getOrigin });
    if (painted?.pounce && painted.smug) {
      this.painted = Object.fromEntries(['pounce', 'smug'].map((pose) => {
        const img = new Image();
        img.className = `pz-painted pz-painted--${pose}`;
        img.alt = '';
        img.src = painted[pose];
        return [pose, img];
      }));
    }
    this.state = 'sleeping';
    this.timer = 0;
    this.subTimers = new Set();
    this.anims = new Set();
    this.onAway = () => this.cancel();
    window.addEventListener('hashchange', this.onAway);
    document.addEventListener('visibilitychange', this.onVisibility = () => document.hidden && this.cancel());
    window.addEventListener('resize', this.onAway);
  }

  get busy() { return this.state !== 'sleeping'; }

  /** Entry point (click / tap / Enter on the cat). Returns false if already mid-sequence. */
  start() {
    if (this.busy) return false;
    this.go('waking');
    return true;
  }

  /* ---------------- state machine core ---------------- */
  go(name) {
    clearTimeout(this.timer);
    this.state = name;
    document.documentElement.dataset.catPounce = name;
    const ms = this.states[name].call(this);
    const next = ORDER[ORDER.indexOf(name) + 1];
    if (next && name !== 'sleeping') this.timer = setTimeout(() => this.go(next), ms);
  }

  later(fn, ms) {
    const t = setTimeout(() => { this.subTimers.delete(t); fn(); }, ms);
    this.subTimers.add(t);
  }

  track(anim) {
    this.anims.add(anim);
    anim.finished.catch(() => {}).finally(() => this.anims.delete(anim));
    return anim;
  }

  /** Interrupt from anywhere and put the room back exactly as it was. */
  cancel() {
    if (!this.busy) return;
    clearTimeout(this.timer);
    this.subTimers.forEach(clearTimeout); this.subTimers.clear();
    this.anims.forEach((a) => a.cancel()); this.anims.clear();
    this.overlay?.remove(); this.overlay = null;
    this.scratches?.destroy(); this.scratches = null;
    this.catRoot.classList.remove('is-hidden', 'is-crouch');
    this.cat.set('sleeping');
    this.state = 'sleeping';
    delete document.documentElement.dataset.catPounce;
  }

  destroy() {
    this.cancel();
    window.removeEventListener('hashchange', this.onAway);
    window.removeEventListener('resize', this.onAway);
    document.removeEventListener('visibilitychange', this.onVisibility);
  }

  /* ---------------- geometry ---------------- */
  measureOrigin() {
    const origin = this.getOrigin?.()?.getBoundingClientRect();
    const body = origin ?? this.catRoot.querySelector('.cat__body').getBoundingClientRect();
    const head = origin ?? this.catRoot.querySelector('.cat__head').getBoundingClientRect();
    const left = Math.min(body.left, head.left), right = Math.max(body.right, head.right);
    const top = Math.min(body.top, head.top), bottom = Math.max(body.bottom, head.bottom);
    const width = right - left;
    return {
      x: (left + right) / 2,
      y: (top + bottom) / 2,
      s: this.painted ? width / this.W : Math.max(0.12, width / (this.W * 0.78)),
      r: 0,
    };
  }

  measure() {
    const vw = window.innerWidth, vh = window.innerHeight;
    if (this.painted) {
      const sprite = this.painted.pounce;
      const aspect = sprite.naturalWidth / sprite.naturalHeight || 1.05;
      this.W = Math.round(Math.min(vw * 0.83, vh * 0.79 * aspect));
      this.H = Math.round(this.W / aspect);
      this.to = { x: vw / 2, y: vh * 0.47, s: 1, r: 0 };
      const s = Math.min(vw, vh) * 0.31 / this.W;
      const inset = Math.max(12, Math.min(vw, vh) * 0.025);
      this.corner = { x: vw - this.W * s / 2 - inset, y: vh - this.H * s / 2 - inset, s, r: -5 };
    } else {
      // The original illustration uses an intentionally cropped close-up.
      this.W = Math.round(Math.max(vw, vh * 1.05));
      this.H = Math.round(this.W * 0.95);
      this.to = { x: vw / 2, y: this.H / 2 - vh * 0.03, s: 1, r: 3 };
      const s = Math.min(vw, vh) * 0.5 / this.W;
      this.corner = { x: vw - this.W * s * 0.3, y: vh - this.H * s * 0.12, s, r: -10 };
    }
    this.from = this.measureOrigin();
  }

  pose({ x, y, s, r }) {
    return `translate(${(x - this.W / 2).toFixed(1)}px, ${(y - this.H / 2).toFixed(1)}px) scale(${s.toFixed(3)}) rotate(${r}deg)`;
  }

  sound(name) { this.audio?.playEffect?.(name); }

  /* ---------------- states ---------------- */
  states = {
    /* Phase 2 — rudely awake: ears perk, then a glare and a butt-wiggle of anticipation */
    waking() {
      this.cat.set('alert');
      this.sound('startle');
      this.later(() => { this.cat.set('grumpy'); this.catRoot.classList.add('is-crouch'); }, 200);
      return motion.reduced ? 700 : 620;
    },

    /* Phase 3 — the leap out of the room toward the screen */
    leaping() {
      this.measure();
      this.launchScrollLeft = this.shakeTarget?.scrollLeft;
      const el = document.createElement('div');
      el.className = 'pounce is-wild';
      el.style.width = this.W + 'px';
      el.style.height = this.H + 'px';
      if (this.painted) {
        el.classList.add('pounce--painted');
        el.append(this.painted.pounce, this.painted.smug);
      } else {
        el.innerHTML = pounceSvg();
      }
      document.body.appendChild(el);
      this.overlay = el;
      this.catRoot.classList.remove('is-crouch');
      this.catRoot.classList.add('is-hidden');

      if (motion.reduced) {
        el.style.transform = this.pose(this.to);
        this.track(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: 'both' }));
        return 260;
      }
      const vh = window.innerHeight;
      const mid = {
        x: this.from.x + (this.to.x - this.from.x) * 0.45,
        y: this.painted
          ? (this.from.y + this.to.y) / 2 - Math.min(window.innerWidth, vh) * 0.18
          : Math.min(this.from.y, this.to.y) - vh * 0.16,
        s: this.from.s + (1 - this.from.s) * 0.4,
        r: this.painted ? -10 : -16,
      };
      const impact = this.painted ? { s: 1.035, r: 3 } : { s: 1.08, r: 7 };
      const flight = this.track(el.animate([
        { transform: this.pose(this.from), filter: 'blur(0px)', offset: 0 },
        { transform: this.pose(mid), filter: 'blur(3px)', offset: 0.45 },
        { transform: this.pose({ ...this.to, ...impact }), filter: 'blur(1px)', offset: 0.86 },
        { transform: this.pose(this.to), filter: 'blur(0px)', offset: 1 },
      ], { duration: 460, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' }));
      this.sound('leap');
      flight.finished.then(() => this.shake(16, 380)).catch(() => {});
      return 470;
    },

    /* Phase 4 — swipe, swipe, swipe, swipe */
    scratching() {
      this.scratches = new ScratchOverlay(document.body, Boolean(this.painted));
      // claw marks spread across the whole screen
      const vw = window.innerWidth, vh = window.innerHeight;
      const diag = Math.hypot(vw, vh), short = Math.min(vw, vh);
      const swipes = [
        { paw: 'l', fx: 0.24, fy: 0.42, angle: 1.12 },
        { paw: 'r', fx: 0.74, fy: 0.36, angle: 2.0 },
        { paw: 'l', fx: 0.44, fy: 0.6, angle: 1.0 },
        { paw: 'r', fx: 0.86, fy: 0.66, angle: 2.12 },
        { paw: 'l', fx: 0.12, fy: 0.72, angle: 1.22 },
      ].map((s) => ({ ...s, cx: vw * s.fx, cy: vh * s.fy }));
      if (this.painted) {
        for (const [index, swipe] of swipes.entries()) {
          swipe.cx = this.to.x + this.W * (swipe.paw === 'l' ? -0.28 : 0.32);
          swipe.cy = this.to.y + this.H * (index % 2 ? 0.03 : 0.15);
        }
      }
      const beat = motion.reduced ? 0 : 150;
      swipes.forEach((s, i) => this.later(() => {
        const dir = s.paw === 'l' ? 1 : -1;
        if (this.painted && !motion.reduced) {
          this.track(this.painted.pounce.animate([
            { transform: 'none' },
            { transform: `translateX(${dir * 4}%) rotate(${dir * 6}deg)`, offset: 0.45 },
            { transform: 'none' },
          ], { duration: 145, easing: 'ease-out' }));
        }
        const paw = this.overlay?.querySelector(`.pz-paw--${s.paw}`);
        if (paw && !motion.reduced) {
          this.track(paw.animate(
            [{ rotate: '0deg' }, { rotate: `${dir * -18}deg`, offset: 0.25 }, { rotate: `${dir * 34}deg`, offset: 0.7 }, { rotate: '0deg' }],
            { duration: 200, easing: 'ease-out' },
          ));
        }
        this.later(() => {
          this.scratches?.swipe({ cx: s.cx, cy: s.cy, length: (this.painted ? Math.min(this.W, this.H) * 0.42 : diag * (0.42 + Math.random() * 0.1)), angle: s.angle + (Math.random() - 0.5) * 0.15, gap: this.painted ? Math.max(5, this.W * 0.026) : Math.max(12, short * 0.05), width: this.painted ? Math.max(1.8, this.W * 0.007) : Math.max(6, short * 0.016) });
          this.sound('scratch');
          if (!motion.reduced) this.shake(5, 120);
        }, motion.reduced ? 0 : 60);
      }, i * beat));
      return swipes.length * beat + (motion.reduced ? 300 : 260);
    },

    /* Phase 5 — the cat hops down to the corner looking smug; Reetika says it */
    dialogue() {
      const el = this.overlay;
      if (el) {
        el.classList.replace('is-wild', 'is-smug');
        this.track(el.animate(
          [{ transform: this.pose(this.to) }, { transform: this.pose(this.corner) }],
          { duration: motion.reduced ? 1 : 420, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'forwards' },
        ));
      }
      this.stage?.reveal(846); // phones: bring Reetika into view for her line
      this.character.react({ ...DIALOGUE.character.catPounce }, { hold: 3300 });
      this.later(() => this.scratches?.fadeOut(700), 2300);
      return 3500;
    },

    /* Phase 6 — back to bed */
    returning() {
      const el = this.overlay;
      this.cat.set('returning');
      if (el) {
        if (this.painted && this.stage?.mode === 'pan' && this.shakeTarget &&
            this.shakeTarget.scrollLeft !== this.launchScrollLeft) {
          // Dialogue can pan away from the bean bag. Restore the launch view before landing.
          this.shakeTarget.scrollTo({ left: this.launchScrollLeft, behavior: 'instant' });
          this.from = this.measureOrigin();
        }
        const back = this.track(el.animate([
          { transform: this.pose(this.corner), opacity: 1 },
          { transform: this.pose({ ...this.from, s: this.from.s * 1.25, r: 6, y: this.from.y - 30 }), opacity: 1, offset: 0.75 },
          { transform: this.pose(this.from), opacity: 0 },
        ], { duration: motion.reduced ? 1 : 520, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }));
        back.finished.then(() => this.catRoot.classList.remove('is-hidden')).catch(() => {});
        this.later(() => this.catRoot.classList.remove('is-hidden'), motion.reduced ? 0 : 420);
      }
      return motion.reduced ? 400 : 1100;
    },

    /* Phase 1 — peace (and clean-up) */
    sleeping() {
      this.overlay?.remove(); this.overlay = null;
      this.scratches?.destroy(); this.scratches = null;
      this.catRoot.classList.remove('is-hidden', 'is-crouch');
      this.cat.set('sleeping');
      delete document.documentElement.dataset.catPounce;
      return 0;
    },
  };

  shake(px, ms) {
    if (motion.reduced || !this.shakeTarget) return;
    const k = (f) => `${(px * f).toFixed(1)}px`;
    this.track(this.shakeTarget.animate([
      { translate: '0 0' }, { translate: `${k(-1)} ${k(0.5)}` }, { translate: `${k(0.8)} ${k(-0.6)}` },
      { translate: `${k(-0.5)} ${k(0.4)}` }, { translate: `${k(0.25)} ${k(-0.2)}` }, { translate: '0 0' },
    ], { duration: ms, easing: 'linear' }));
  }
}
