/* =========================================================
   GENTRY & BLADE - scroll story

   1. HERO    scrolls away like a normal page section (no pin, no fade).
   2. PART 1  a stage that stays on screen while you scroll: "Signature Experience", then the
              services cards. The tools spread out while the section scrolls into view.
              When it is done it scrolls away like a normal section (nothing fades over it).
   3. PART 2  a second stage that stays on screen: "The Craft" (the scissors turn into place while
              the section scrolls into view), then the shop, then the glowing ring.
   4. FOOTER  normal scroll again.

   Each part is one GSAP timeline scrubbed by the scroll bar.

   Want a part longer / shorter?   Change SCROLL_LENGTH_1 / SCROLL_LENGTH_2 (screens of scrolling).
   Want to move a scene?           Edit the time numbers below (0 to TOTAL_1 in part 1, 0 to TOTAL_2 in part 2).
   Don't want the gliding scroll?  Set SMOOTH_SCROLL to false.
   ========================================================= */
(() => {
  gsap.registerPlugin(ScrollTrigger);

  const SCROLL_LENGTH_1 = 1.0;    // part 1: how long it stays on screen, in screen heights
  const TOTAL_1 = 1.5;            // part 1: timeline length (arbitrary units, scenes are placed inside it)
  const SCROLL_LENGTH_2 = 4.0625;    // part 2: how long it stays on screen, in screen heights
  const RING_STYLE = 'thin';    // last scene: 'thin' = a fine gold ring around the chair, 'none' = no ring (just the light beam and the headline)
  const TOTAL_2 = 6.5;            // part 2: timeline length
  const SMOOTH_SCROLL = true;   // gliding mouse-wheel scroll (phones keep their own touch scroll)

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- smooth scroll: every part of the page glides the same way ---------- */
  ScrollTrigger.config({ ignoreMobileResize: true });   // the phone's address bar sliding in/out must not rebuild the page
  let lenis = null;
  if (SMOOTH_SCROLL && !reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(time => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  // how softly the story catches up with the scroll bar (the wheel is already smoothed when Lenis runs)
  const scrub = reduce ? true : lenis && matchMedia('(pointer: fine)').matches ? 0.25 : 1;   // Lenis already smooths the wheel: a short catch-up keeps the story from trailing behind

  const scrollToY = y => lenis ? lenis.scrollTo(y, { duration: Math.min(2.4, 0.9 + Math.abs(y - scrollY) / innerHeight * 0.35), easing: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) }) : window.scrollTo({ top: y, behavior: 'smooth' });
  const jumpToY = y => {
    if (!lenis) return window.scrollTo(0, y);
    lenis.resize();   // re-measure the page first, it may just have changed height
    lenis.scrollTo(y, { immediate: true, force: true });
  };
  const play = (video, on) => {
    if (!video || reduce) return;
    if (on && video.paused) video.play().catch(() => {});
    else if (!on && !video.paused) video.pause();
  };

  /* ---------- Services chair: it does not spin, it just stands on a flattering front 3/4 view facing the cards ---------- */
  const CH_STOP = 2.0, CH_BACK = 2.0, CH_MIRROR = 4.0;   // the chair: front 3/4 facing the cards; the mirror behind it shows the chair's back
  const isMob = () => document.documentElement.classList.contains('is-mobile');
  const chairVids = () => [$('.part-1 .chair-group > video:not(.chair-reflect)'), $('.part-1 .chair-reflect'), $('.part-1 .p1-mirror-refl')].filter(Boolean);
  const chairPose = v => {
    try {
      v.pause();
      v.currentTime = v.classList.contains('p1-mirror-refl') ? CH_MIRROR : (isMob() ? CH_STOP : CH_BACK);
    } catch (e) {}
  };
  const chair = { state: 'idle' };
  const chairReveal = () => {};
  chairVids().forEach(v => {
    v.removeAttribute('loop'); v.removeAttribute('autoplay');
    if (v.readyState >= 1) chairPose(v); else v.addEventListener('loadedmetadata', () => chairPose(v), { once: true });
  });
  window.addEventListener('load', () => chairVids().forEach(chairPose));


  /* ---------- soft dust in the light beam: tiny specks drift slowly through the beam and twinkle where the light is ---------- */
  (function dust() {
    const cv = document.querySelector('.p2-dust'), beam = document.querySelector('.p2-beam');
    if (!cv || !beam || reduce) return;
    const g = cv.getContext('2d');
    const TH = 46 * Math.PI / 180, D = [-Math.sin(TH), Math.cos(TH)], N = [Math.cos(TH), Math.sin(TH)];
    const spr = document.createElement('canvas'); spr.width = spr.height = 32;   // one soft glowing dot, painted once
    const sg = spr.getContext('2d'), gr = sg.createRadialGradient(16, 16, 0, 16, 16, 16);
    gr.addColorStop(0, 'rgba(255,250,232,1)'); gr.addColorStop(0.18, 'rgba(255,238,196,.95)'); gr.addColorStop(0.5, 'rgba(255,214,150,.3)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, 32, 32);
    const P = [];
    for (let i = 0; i < 170; i++) P.push({ s: Math.random(), q: (Math.random() * 2 - 1) * 1.05, vs: 0.004 + Math.random() * 0.010, vq: (Math.random() - .5) * 0.02, r: 5 + Math.random() * 8, ph: Math.random() * 6.28, w: 0.8 + Math.random() * 1.8 });
    let W = 0, H = 0, dpr = 1, last = performance.now();
    const size = () => { dpr = Math.min(1.5, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
    size(); addEventListener('resize', size);
    gsap.ticker.add(() => {
      if (!(parseFloat(cv.style.opacity || '0') > 0.02) || cv.style.visibility === 'hidden') return;
      const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
      const L = beam.offsetHeight, hw = beam.offsetWidth / 2, ox = W - W * 0.03, oy = -W * 0.03, t = now / 1000;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
      for (const p of P) {
        p.s += p.vs * dt; p.q += p.vq * dt;
        if (p.s > 1) { p.s = 0; p.q = (Math.random() * 2 - 1) * 1.05; }
        if (Math.abs(p.q) > 1.15) p.q *= -0.9;
        const s = p.s * L, half = hw * (0.2 + 0.8 * p.s);
        const x = ox + s * D[0] + p.q * half * N[0], y = oy + s * D[1] + p.q * half * N[1];
        if (x < -10 || x > W + 10 || y < -10 || y > H + 10) continue;
        const inBeam = Math.max(0, 1 - Math.abs(p.q));
        const fade = Math.sin(Math.PI * Math.min(1, p.s * 1.15)) * (1 - p.s * 0.35);
        const tw = 0.4 + 0.6 * Math.pow(0.5 + 0.5 * Math.sin(t * p.w + p.ph), 2);
        const a = Math.min(1, (0.45 + 0.9 * inBeam) * tw * Math.max(0, fade));
        if (a < 0.02) continue;
        g.globalAlpha = a; g.drawImage(spr, x - p.r, y - p.r, p.r * 2, p.r * 2);
      }
      g.globalAlpha = 1;
    });
  })();

  let ctx = null;
  let stories = [];          // the two ScrollTriggers that span part 1 and part 2 (start / end of their scenes)

  function build() {
    const W = innerWidth, H = innerHeight;
    const mobile = W < 768 || W / H < 0.85;
    const U = Math.min(H * 0.01, W * 0.009);   // 1 "unit" = responsive pixel size
    const u = n => n * U;
    const fx = mobile ? 0.8 : 1;                // horizontal spread factor
    const ENTER_1 = TOTAL_1 / SCROLL_LENGTH_1;  // timeline units that equal one screen of scrolling (part 1)
    const ENTER_2 = TOTAL_2 / SCROLL_LENGTH_2;  // ...and in part 2
    document.documentElement.style.setProperty('--u', U + 'px');
    document.documentElement.classList.toggle('is-mobile', mobile);

    // Each stage is "position: sticky" (see css/style.css): the browser holds it on screen, so it lands
    // exactly where the section before it ends. All we do is make each part SCROLL_LENGTH screens taller.
    const part1 = $('.part-1'), part2 = $('.part-2');
    const stageH = $('.stage').offsetHeight;
    part1.style.height = (stageH + H * SCROLL_LENGTH_1) + 'px';
    part2.style.height = (stageH + H * SCROLL_LENGTH_2) + 'px';

    const el = {
      // part 1
      chair1: $('.chair-group', part1), p1glow: $('.p1-glow'), p1floor: $('.p1-floor'), p1shadow: $('.p1-shadow'), p1plane: $('.p1-plane'), p1refl: $('.chair-reflect', part1), cards: $('.cards'), svc: $('.copy-svc'),
      bouquet: $('.bouquet', part1),
      clipper: $('.t-clipper', part1), comb: $('.t-comb', part1), razor: $('.t-razor', part1),
      shears: $('.t-shears', part1), bottle: $('.t-bottle', part1), pomade: $('.t-pomade', part1),
      c2: $('.copy-2'),
      // part 2
      chair: $('.chair-group', part2), ring: $('.ring'), ringLine: $('.ring-line'), ringGlow: $('.ring-glow'),
      ringBloom: $('.ring-bloom', part2),
      light2: [$('.p2-light', part2), $('.p2-lamp', part2), $('.p2-beam', part2), $('.p2-hilite', part2), $('.p2-dust', part2)], sc2: $('.t-sc2', part2), veil: $('.veil', part2), scissors: $('.t-scissors', part2), clipper2: $('.t-clipper', part2),
      c3: $('.copy-3'), c4: $('.copy-4'), c5: $('.copy-5'),
    };
    const part1Tools = [el.clipper, el.comb, el.razor, el.shears, el.bottle, el.pomade];
    const dots = $$('.dots i', part2);
    const heroVideo = $('.hero video');
    // the big scissors are centred higher and further left than the small tool they replaced: keep the end position the same
    const sx = mobile ? 0 : W * 0.10, sy = mobile ? 0 : H * 0.14;
    const clX = mobile ? 0 : -W * 0.086, clY = mobile ? 0 : H * 0.179, clS = mobile ? 0.5 : 1.3, clR = mobile ? -18 : -30;   // clipper: big, front-left of the chair
    const scX = mobile ? 0 : -W * 0.0225, scY = mobile ? 0 : H * 0.061, scS = mobile ? 0.8 : 1.12, scR = mobile ? -14 : 4;   // scissors: upper left of the chair back
    const stageVideo = $('.chair-group video', part2);
    // clipper + scissors in "Premium Grooming Experience": stack the sprite from darker copies so it has thickness when it turns
    $$('.part-2 .t-clipper img, .part-2 .t-sc2 img', part2).forEach(img => {
      if (img.parentNode.classList.contains('spin3d')) return;
      const wrap = document.createElement('div');
      wrap.className = 'spin3d';
      img.parentNode.insertBefore(wrap, img);
      const depth = 0;   // flat sprites (no stacked copies)
      for (let k = depth; k >= 1; k--) {
        const c = img.cloneNode();
        c.removeAttribute('alt'); c.setAttribute('aria-hidden', 'true');
        c.className = 'spin-layer';
        c.style.transform = 'translateZ(' + (-k * 1.15) + 'px)';
        wrap.appendChild(c);
      }
      wrap.appendChild(img);
    });
    // transparent chair clip where the browser can show its alpha (Safari keeps the old black-background clip and no spotlight)
    if (stageVideo) {
      const alphaOK = !/Apple/i.test(navigator.vendor || '') && stageVideo.canPlayType('video/webm; codecs="vp9"');
      if (alphaOK) {
        // swap to the transparent clip without ever showing the old black-background poster / first frame
        stageVideo.removeAttribute('poster'); stageVideo.style.opacity = '0';
        stageVideo.addEventListener('loadeddata', () => { stageVideo.classList.add('is-alpha'); stageVideo.style.opacity = ''; }, { once: true });
        stageVideo.src = 'videos/chair-keyed.webm';
      } else document.documentElement.classList.add('no-alpha');
    }
    const scVideo = $('video', el.scissors);
    if (scVideo) { if (mobile && scVideo.getAttribute('src') === 'videos/scissors-opening.mp4') scVideo.src = 'videos/scissors-opening-m.mp4'; scVideo.pause(); }   // phones get a lighter copy of the clip
    if (heroVideo && reduce) heroVideo.pause();   // respect "reduce motion": show the still poster

    // Services: only three tools, spaced down the chair's right side (outside the chair's outline, clear of the cards).
    // The comb, razor and pomade stay in the "Signature" bouquet. [tool, x, y, scale, rotation]
    // (x / y in "units" from the chair's centre)
    const aside = mobile ? [
      [el.bottle,   34, -34, 1.35,   8],
      [el.clipper,  42,  -6, 0.85,  10],
      [el.shears,   36, -48, 0.8,  -14],
    ] : [
      [el.bottle,   26, -20.6, 0.7,  0],
      [el.clipper,  37, -22.5, 0.33,  -3],
      [el.pomade,   27.4, -1.5, 0.7,  0],
      [el.comb,     39,   -2.8, 0.42,  10],
      [el.shears,   27.3,  13.9, 0.45,  4],
      [el.razor,    39.5,  17.2, 0.44,  42],
    ];
    const asideY = mobile ? 0 : -8;   // the desktop chair is centred a little higher than the tools' anchor
    const chairX = (el.chair1.offsetLeft + (mobile ? 0 : el.chair1.offsetWidth / 2) - el.clipper.offsetLeft) / U;
    // keep every tool that sits left of the chair clear of the service cards, whatever the screen shape
    const cardsRight = $('.cards').getBoundingClientRect().right;
    const clearX = (tool, x, s, y) => {
      if (mobile || x >= 0 || y <= -15) return x;   // tools high above the cards are already clear of them
      const halfW = tool.offsetWidth * s * 0.4;
      const min = (cardsRight + 40 + halfW - tool.offsetLeft) / U - chairX;
      return Math.min(Math.max(x, min), 8);
    };

    // one stage held on screen for `screens` screens: scrub its arrival (1 screen) + its scenes with the scroll bar
    const scrubPart = (section, screens, arrival, scenes, oneScreen) => gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: () => '+=' + innerHeight * (screens + 1),
        scrub,
      },
    }).add(arrival, 0).add(scenes, oneScreen);

    ctx = gsap.context(() => {
      /* ---------- initial state ---------- */
      gsap.set('.tool', { xPercent: -50, yPercent: -50, x: 0, y: 0, rotation: 0, scale: 1, opacity: 1 });
      gsap.set(part1Tools, { autoAlpha: 0 });
      gsap.set(el.bouquet, {
        xPercent: -50, yPercent: -50, x: 0, y: 0,
        scaleX: 0.12, scaleY: 0.62, rotation: -10, autoAlpha: 0,
        transformOrigin: '50% 92%',
      });
      gsap.set('.copy', { yPercent: mobile ? 0 : -50 });
      gsap.set([el.c4, el.c5], { y: u(6) });
      gsap.set('.chair-group', { yPercent: -50, xPercent: mobile ? -50 : 0 });
      gsap.set($('.veil', part1), { opacity: 1 });
      gsap.set($('.veil', part2), { opacity: 1 });
      // part 1 opens on "Signature Experience": no chair, no cards yet
      gsap.set(el.chair1, { autoAlpha: 0, y: u(40), scale: 0.9 });
      gsap.set([el.cards, el.svc], { autoAlpha: 0 });
      // part 2 opens on "The Craft": pure black + hero scissors; chair/clipper wait for the shop
      gsap.set(el.chair, { autoAlpha: 0, y: u(26), scale: 0.96 });
      gsap.set(el.clipper2, { x: u(-14 * fx) + clX, y: u(-12) + clY, rotation: clR, scale: clS, opacity: 0 });
      gsap.set(el.scissors, { xPercent: -50, yPercent: -50, transformOrigin: '50% 55%' });
      gsap.set(el.sc2, { x: u(15 * fx) + scX, y: u(-8) + scY, rotation: scR, scale: scS, autoAlpha: 0 });
      gsap.set(el.light2, { autoAlpha: 0 });

      // idle floating only in part 2
      if (!reduce) {
        $$('.part-1 .tool img, .part-2 .tool img').forEach((img, i) => {
          if (mobile || img.closest('.spin3d')) return;   // phones: no endless idle wobble, it costs frames while scrolling
          gsap.to(img, { y: gsap.utils.random(-10, 10), rotation: gsap.utils.random(-2.5, 2.5), duration: gsap.utils.random(2.6, 4), ease: 'sine.inOut', repeat: -1, yoyo: true, delay: i * 0.2 });
        });
        // "Premium Grooming Experience": once they have settled, the tools only bob very gently in the light
        $$('.part-2 .spin3d').forEach((wrap, i) => {
          gsap.set(wrap, { transformPerspective: 900 });
          if (!mobile) gsap.to(wrap, { y: i ? -6 : 6, rotation: i ? 2 : -2, duration: gsap.utils.random(2.8, 3.8), ease: 'sine.inOut', repeat: -1, yoyo: true });
        });
      }

      // intro on page load (hero only)
      gsap.from('.copy-1 > *', { y: 34, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out', delay: 0.15 });
      gsap.from('.hero .chair', { opacity: 0, x: u(10), scale: 0.94, duration: 1.6, ease: 'power3.out', delay: 0.2 });
      gsap.from('.nav, .hero .scroll-cue, .hero .dots', { opacity: 0, y: -10, duration: 1, delay: 0.6, ease: 'power2.out' });

      // the hero chair only spins while the hero is on screen
      const heroPlay = self => play(heroVideo, self.isActive);
      ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom top', onToggle: heroPlay, onRefresh: heroPlay });

      /* ---------- the two parts: each stage is held on screen for SCROLL_LENGTH screens of scrolling ---------- */
      let ringTl = null, ringOn = false;   // the last scene plays by itself once the scroll reaches it (it is not scrubbed)
      stories = [
        ScrollTrigger.create({
          trigger: part1,
          start: 'top top',
          end: () => '+=' + innerHeight * SCROLL_LENGTH_1,
        }),
        ScrollTrigger.create({
          trigger: part2,
          start: 'top top',
          end: () => '+=' + innerHeight * SCROLL_LENGTH_2,
          onUpdate: self => {
            const t = self.progress * TOTAL_2;
            // the chair is back from scene 4 on; keep its video paused while it is hidden
            play(stageVideo, t > 0.5);
            // third dot = shop / ring scene (from when the ring starts to fill)
            const idx = t < 0.5 ? 2 : 3;
            dots.forEach((d, i) => d.classList.toggle('on', i === idx));
            // the last scene: plays forward once the scroll arrives, and rewinds smoothly when you scroll back
            if (ringTl) {
              if (t >= 3.2 && !ringOn) { ringOn = true; gsap.killTweensOf(el.c5); gsap.set(el.c5, { autoAlpha: 1 }); ringTl.timeScale(1).play(); }
              else if (t < 3.1 && ringOn) {
                // scrolling back up: the headline leaves at once (so it never overlaps the previous scene's text), the ring unwinds after it
                ringOn = false; ringTl.timeScale(2.4).reverse(); gsap.to(el.c5, { autoAlpha: 0, duration: 0.18, overwrite: 'auto' });
              }
            }
          },
        }),
      ];

      /* =====================================================================
         PART 1  (times run from 0 to TOTAL_1)
         ===================================================================== */

      /* ===== Arriving : closed hinge → fan expands open into c1 bouquet ===== */
      const enter1 = gsap.timeline();
      enter1.set(part1Tools, { autoAlpha: 0 }, 0);
      // the fan is drawn tool by tool: each piece starts folded in toward the hinge and swings out to its place
      enter1.fromTo(el.bouquet, { autoAlpha: 0, scaleX: 1, scaleY: 1, rotation: 0, y: u(10) }, { autoAlpha: 1, y: 0, duration: ENTER_1 * 0.2, ease: 'power2.out' }, ENTER_1 * 0.04);
      [['.bq-center', 0, 0.08], ['.bq-trimmer', 28, 0.24], ['.bq-bottle', -20, 0.36], ['.bq-scissors', -26, 0.45], ['.bq-pomade', -48, 0.54]].forEach(([sel, rot, at]) => {
        enter1.fromTo($(sel, el.bouquet), { autoAlpha: 0, rotation: rot, scale: 0.92 }, { autoAlpha: 1, rotation: 0, scale: 1, duration: ENTER_1 * 0.38, ease: 'power3.out' }, ENTER_1 * at);
      });

      const tl1 = gsap.timeline({ defaults: { ease: 'power2.inOut' } });

      /* ===== Scene 1 : hold the open fan — soft breathe (t 0 - 1.0) ===== */
      // "Signature" -> "Our Services": follows the scroll bar, exactly like the hero -> Signature hand-over (the shelf tools then set themselves out on their own clock)
      // It is a physical "push", like the hero -> Signature hand-over: Signature slides up and out while Our Services slides up in right behind it,
      // both moving 1:1 with the scroll bar. Nothing fades through black, so there is never a dark or half-faded frame.
      const swTl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      const PUSH = innerHeight * 1.08, D = 1.45;
      gsap.set(el.cards, { y: 0 }); gsap.set(el.svc, { y: 0 });
      swTl.to(el.c2, { y: -PUSH, duration: D }, 0)
        .to(el.bouquet, { y: -PUSH, duration: D }, 0)
        .fromTo(el.svc, { autoAlpha: 1, y: PUSH }, { y: 0, duration: D }, 0)
        .fromTo(el.cards, { autoAlpha: 1, y: PUSH }, { y: 0, duration: D }, 0)
        .fromTo(el.chair1, { autoAlpha: 1, y: PUSH }, { y: 0, duration: D }, 0)
        .to(el.chair1, { scale: 1, duration: D }, 0)
        // the light, floor pool and shadow belong to the chair: they arrive WITH it (already lit) instead of fading in while it moves.
        // Fading them in mid-move forced the browser to repaint the whole chair group (blurs, masks, reflection, shelves) on every frame.
        .set([el.p1glow, el.p1floor, el.p1shadow], { autoAlpha: 1 }, 0)
        .fromTo(el.p1plane, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, immediateRender: false }, D * 0.55);
      // the shelf tools: once the scroll reaches the services they set themselves out on their own clock (not tied to the scroll)
      const toolsTl = gsap.timeline({ paused: true });
      aside.forEach(([tool, x, y, s, r, rx = 0, ry = 0], i) => {
        const at = i * 0.12;
        toolsTl.fromTo(tool, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.01, immediateRender: false }, at + 0.02)   // (not a .set at time 0: it can be skipped the first time the timeline plays)
          // lowered from above the screen, settling with a little overshoot
          .to(tool, { x: u(chairX + clearX(tool, x, s, y)), y: u(asideY + y), scale: s, duration: mobile ? 0.7 : 1.05, ease: mobile ? 'power2.out' : 'back.out(1.25)' }, at)
          // ...swinging like it hangs on a string
          .to(tool, { rotation: r, duration: mobile ? 0.7 : 1.15, ease: mobile ? 'power2.out' : 'elastic.out(1, 0.55)' }, at)
          // ...and turns to a 3D tilt, so it reads as an object in space, not a flat cut-out
          .to(tool, mobile ? { duration: 0.01 } : { rotationX: rx, rotationY: ry, duration: 1.3, ease: 'power2.out' }, at + 0.15);   // phones skip the 3D tilt
      });
      // the shelf tools drop only once the Services scene has REALLY landed (we watch the scene's own progress, not the scroll bar,
      // because the scene lags a little behind the scroll): otherwise they would settle at their final spots while the shelves are still sliding up
      let toolsOn = false;
      gsap.ticker.add(() => {
        const p = swTl.progress();
        if (p >= 0.995 && !toolsOn) { toolsOn = true; if (!mobile) toolsTl.timeScale(1).play(); }   // phones: the tools are simply there, no drop animation
        else if (p < 0.97 && toolsOn) { toolsOn = false; if (!mobile) toolsTl.timeScale(5).reverse(); }   // scrolling back up: the tools wind back the way they came, quickly   // scrolling back up: the tools wind back the way they came, quickly
      });

      tl1.add(swTl.paused(false), 0);   // the hand-over follows the scroll bar from the first pixel (no hold on Signature)
      // pad the end so the services hold for a moment; after that the whole stage scrolls away
      tl1.set({}, {}, TOTAL_1);

      scrubPart(part1, SCROLL_LENGTH_1, enter1, tl1, ENTER_1);

      /* =====================================================================
         PART 2  (times run from 0 to TOTAL_2)
         ===================================================================== */

      /* ===== Arriving : hero scissors swing into The Craft (pure black) ===== */
      const enter2 = gsap.timeline();
      enter2.fromTo(el.scissors,
        { x: u(12 * fx), y: u(30), scale: 1.2, autoAlpha: 0 },   // comes in big, already half open
        { x: u(4 * fx), y: 0, scale: 1, autoAlpha: 1, duration: ENTER_2 * 0.6, ease: 'power2.out' },
        ENTER_2 * 0.35)
        ;

      const tl2 = gsap.timeline({ defaults: { ease: 'power2.inOut' } });

      /* ===== Scene 3 : "The Craft" — scissors drift open (t 0 - 1.5) ===== */
      // the scissors open wide (the clip does the opening and the tilt) until they are one straight line
      tl2.to(el.scissors, { scale: 1.03, x: u(3 * fx), y: u(-1), duration: 0.5, ease: 'none' }, 0);
      // the opening is NOT scrubbed: the clip simply plays by itself, all at once, as the section comes into view
      // (native playback is far smoother than seeking frame by frame, above all on phones); scrolling back up closes it again
      // SCISSORS_OPEN: how far it opens (0 = closed, 1 = fully open); SCISSORS_SECS: how long that takes
      const SCISSORS_OPEN = 0.65, SCISSORS_SECS = 2;
      let scRaf = 0;
      const scStop = () => cancelAnimationFrame(scRaf);
      ScrollTrigger.create({ trigger: part2, start: 'top 55%',
        onEnter: () => {
          if (!scVideo) return;
          scStop(); const d = scVideo.duration || 5.2, end = d * SCISSORS_OPEN;
          scVideo.currentTime = 0; scVideo.playbackRate = Math.min(4, Math.max(0.25, end / SCISSORS_SECS)); scVideo.play().catch(() => {});
          const chk = () => { if (scVideo.currentTime >= end) scVideo.pause(); else scRaf = requestAnimationFrame(chk); };
          scRaf = requestAnimationFrame(chk);
        },
        onLeaveBack: () => { if (!scVideo) return; scStop(); scVideo.pause(); scVideo.currentTime = 0; } });

      /* ===== Scene 4 : shop reveal — Premium Grooming Experience (t 1.5 - 3.1) ===== */
      tl2.to(el.c3, { autoAlpha: 0, y: u(-8), duration: 0.6 }, 1.5)
        .to(el.scissors, { x: u(22 * fx) + sx, y: u(-30) + sy, rotation: 6, scale: 0.106, duration: 1.35 }, 1.5)
        .to(el.veil, { opacity: 0, duration: 1.35 }, 1.65)
        .to(el.chair, { autoAlpha: 1, y: 0, scale: 1, duration: 1.35, ease: 'power3.out' }, 1.75)
        // the light comes on above the chair
        .to(el.light2, { autoAlpha: 1, duration: 1.2, ease: 'power2.out' }, 1.6)
        // the clipper and the scissors arrive with one full turn, then settle
        .to(el.clipper2, { x: u(-14 * fx) + clX, y: u(-3) + clY, rotation: clR, scale: clS, opacity: 1, duration: 1.5, ease: 'power3.out' }, 2.0)
        .fromTo(el.clipper2.querySelector('.spin3d'), { rotationY: -360 }, { rotationY: 0, duration: 1.5, ease: 'power3.out', immediateRender: false }, 2.0)
        // the straight-line scissors hand over to a real pair that turns in the same way
        .to(el.scissors, { autoAlpha: 0, duration: 0.35, ease: 'none' }, 1.55)   // the big scissors are gone before the shop tools arrive
        .to(el.sc2, { autoAlpha: 1, x: u(15 * fx) + scX, y: u(2) + scY, rotation: scR, scale: scS, duration: 1.3, ease: 'power3.out' }, 2.15)
        .fromTo(el.sc2.querySelector('.spin3d'), { rotationY: 360 }, { rotationY: 0, duration: 1.3, ease: 'power3.out', immediateRender: false }, 2.15)
        .to(el.c4, { autoAlpha: 1, y: 0, duration: 0.85 }, 2.4);

      // soft hold / drift beside the chair (never over the copy)
      tl2.to(el.scissors, { rotation: 14, y: u(-32) + sy, x: u(26 * fx) + sx, duration: 0.5, ease: 'none' }, 3.2)
        .to(el.clipper2, { rotation: clR + 4, y: u(-6) + clY, x: u(-12 * fx) + clX, duration: 0.5, ease: 'none' }, 3.2)
        .to(el.sc2, { rotation: scR + 4, y: u(3) + scY, duration: 0.5, ease: 'none' }, 3.2);

      /* ===== Scene 5 : "Your Next Look Starts Here" + شعاع ring draw (t 4.2 - 7.6) ===== */
      tl2.to(el.c4, { autoAlpha: 0, y: u(-8), duration: 0.6 }, 4.2)
        .to(el.chair, { scale: 1.04, duration: 2.4 }, 4.3)
        .to(el.veil, { opacity: 0.08, duration: 1.3 }, 4.3)
        .to(el.clipper2, { x: u(-8 * fx) + clX, y: u(-28) + clY, rotation: clR + 10, scale: clS * 0.8, opacity: 0, duration: 0.9, ease: 'power2.in' }, 4.3)   // the clipper leaves the last scene
        .to(el.scissors, { autoAlpha: 0, duration: 0.55 }, 4.3)
        .to(el.sc2, { autoAlpha: 0, y: u(-6), duration: 0.8 }, 4.3)
        .to(el.light2, { autoAlpha: 1, duration: 1.3 }, 4.3);   // the beam stays fully on in the last scene

      // last scene: the ring draws itself and the headline floats in, both on their own clock (smooth, not tied to the scroll)
      const c5parts = $$('.eyebrow, .title, .lead, .actions', el.c5);
      gsap.set(c5parts, { opacity: 0, y: 26 });
      // the ring: its glow is painted once on an offscreen canvas, then each frame only a growing wedge of it is shown
      // two canvases hold the ring: one behind the chair, one in front of it (only the first stretch of the line, where it starts, crosses in front)
      const rcv = $('.ring-cv', part2), rfr = $('.ring-front', part2), rp = { p: 0, b: 0 };   // b = how much stronger the line looks while it is still being drawn
      let rbuf = null, rbufB = null, rS = 0;
      const RCX = 0.5, RCY = 0.48, RR = 0.41, A0 = Math.PI * 0.55;   // centre / radius (fractions of the canvas); the line starts low on the left, in front of the chair, and runs clockwise (left to right over the top)
      const FRONT = 0, BOOST = 0.34;                                 // how much of the circle crosses in front / carries the strong glow (fractions of a turn)
      const ringPaint = () => {
        if (!rcv || !rfr) return;
        const dpr = Math.min(mobile ? 1.5 : 2, devicePixelRatio || 1);
        rS = Math.round(rcv.clientWidth * dpr); [rcv, rfr].forEach(c => { c.width = rS; c.height = rS; });
        const cx = rS * RCX, cy = rS * RCY, R = rS * RR, k = rS / 100;
        const make = (layers, core, coreW, blur) => {
          const cv = document.createElement('canvas'); cv.width = cv.height = rS;
          const g = cv.getContext('2d'); g.lineCap = 'round'; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2);
          layers.forEach(([w, a]) => { g.strokeStyle = 'rgba(255,186,90,' + a + ')'; g.lineWidth = w * k; g.stroke(); });
          g.shadowColor = '#ffd488'; g.shadowBlur = blur * dpr; g.strokeStyle = core; g.lineWidth = coreW * k; g.stroke();
          return cv;
        };
        rbuf = make([[4.4, .05], [3.1, .09], [2.1, .17], [1.5, .3]], 'rgba(255,236,196,.92)', 0.85, 10);
        rbufB = make([[9, .1], [6, .18], [3.8, .3], [2.2, .5]], 'rgba(255,248,226,1)', 0.8, 22);   // the strong version: whiter, thicker, a wide bright glow
        ringDraw();
      };
      const wedge = (g, a1) => { g.beginPath(); g.moveTo(rS * RCX, rS * RCY); g.arc(rS * RCX, rS * RCY, rS, A0, a1); g.closePath(); g.clip(); };
      const ringDraw = () => {
        if (!rcv || !rbuf) return;
        const g = rcv.getContext('2d'), f = rfr.getContext('2d'); g.clearRect(0, 0, rS, rS); f.clearRect(0, 0, rS, rS);
        if (rp.p <= 0.001) return;
        const T = Math.PI * 2, a1 = A0 + T * rp.p, closed = rp.p >= 0.999;
        const cx = rS * RCX, cy = rS * RCY, R = rS * RR;
        // behind the chair: the whole line so far, plus the strong version over its first stretch
        g.save(); if (!closed) wedge(g, a1); g.drawImage(rbuf, 0, 0); g.restore();
        if (rp.b > 0.01) { g.save(); wedge(g, Math.min(a1, A0 + T * BOOST)); g.globalAlpha = rp.b; g.drawImage(rbufB, 0, 0); g.restore(); }
        // in front of the chair: just where the line starts
        if (!closed) {   // the bright head at the leading end
          const hx = cx + Math.cos(a1) * R, hy = cy + Math.sin(a1) * R, gr = g.createRadialGradient(hx, hy, 0, hx, hy, rS * 0.025);
          gr.addColorStop(0, 'rgba(255,246,222,1)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = gr; g.beginPath(); g.arc(hx, hy, rS * 0.025, 0, 7); g.fill();
        }
      };
      ringPaint(); addEventListener('resize', ringPaint);
      ringTl = gsap.timeline({ paused: true })
        .set(el.c5, { autoAlpha: 1 }, 0);
      if (RING_STYLE === 'thin') ringTl
        .to([rcv, rfr], { opacity: 1, duration: 0.8, ease: 'power2.out' }, 0)
        .to(rp, { p: 1, duration: 3.2, ease: 'power2.inOut', onUpdate: ringDraw }, 0.1);   // (rp.b = 0: no extra-strong glow on the line; set it to 1 and tween it back to 0 to bring that effect back)
      ringTl
                .to(c5parts, { opacity: 1, y: 0, duration: 1.3, ease: 'power3.out', stagger: 0.16 }, 0.4);

      // pad the end so the last scene holds after the ring is full
      // the scissors open by themselves (not scrubbed), so there is no scroll "hold" on that scene: pull everything after it 1 unit earlier
      tl2.getChildren(false).forEach(c => { if (c.startTime() >= 4.19) c.startTime(c.startTime() - 1.5); else if (c.startTime() >= 1.49) c.startTime(c.startTime() - 1); });
      tl2.set({}, {}, TOTAL_2);

      scrubPart(part2, SCROLL_LENGTH_2, enter2, tl2, ENTER_2);
    });
  }

  /* ---------- nav links: jump to the top, to a scene of the story, or to the footer ---------- */
  // "1:1.4" = part 1, time 1.4 on its timeline.   "2:0.2" = part 2, time 0.2.
  function sceneY(goto) {
    const [part, t] = goto.split(':').map(Number);
    const story = stories[part - 1];
    if (!story) return 0;
    return story.start + (t / (part === 1 ? TOTAL_1 : TOTAL_2)) * (story.end - story.start);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-goto]');
    if (!a) return;
    e.preventDefault();
    const g = a.dataset.goto;
    const y = g === 'top' ? 0
      : g === 'footer' ? document.documentElement.scrollHeight - innerHeight
      : sceneY(g);
    scrollToY(y);
  });

  /* ---------- start + rebuild when the window size changes ---------- */
  // Where the page is, whatever the screen size. The page is cut at these marks:
  // top, part 1 starts, part 1 ends, part 2 starts, part 2 ends. 1.5 = half way through part 1.
  // Past the last mark the place counts pixels.
  const marks = () => [0, stories[0].start, stories[0].end, stories[1].start, stories[1].end];
  const getPlace = () => {
    const m = marks(), last = m.length - 1, y = scrollY;
    if (y >= m[last]) return last + (y - m[last]);
    let i = 0;
    while (y >= m[i + 1]) i++;
    return i + (y - m[i]) / ((m[i + 1] - m[i]) || 1);
  };
  const placeToY = p => {
    const m = marks(), last = m.length - 1;
    if (p >= last) return m[last] + (p - last);
    const i = Math.floor(p);
    return m[i] + (p - i) * (m[i + 1] - m[i]);
  };

  // decode the big images up front so the first scroll through them does not stall on decoding
  const predecode = () => document.querySelectorAll('.part-1 img, .part-2 img').forEach(i => { if (i.decode) i.decode().catch(() => {}); });
  if (document.readyState === 'complete') predecode(); else addEventListener('load', predecode, { once: true });

  build();
  let lastW = innerWidth, lastH = innerHeight, timer = 0, place = 0;
  addEventListener('resize', () => {
    if (!timer) place = getPlace();   // remember where we are before anything is re-measured
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = 0;
      if (Math.abs(innerWidth - lastW) < 2 && Math.abs(innerHeight - lastH) < 80) return; // ignore mobile address-bar changes
      lastW = innerWidth; lastH = innerHeight;
      ctx.revert();
      build();
      ScrollTrigger.refresh();
      jumpToY(placeToY(place));       // ...and go back to the same spot
    }, 250);
  });
})();
