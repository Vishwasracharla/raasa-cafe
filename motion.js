/* Raasa motion: Lenis smooth scroll + GSAP ScrollTrigger scenes.
   Everything is visible without this file; it only adds motion. */
(() => {
  const root = document.documentElement;

  // today's hours, always
  const day = new Date().getDay();
  document.querySelectorAll('#hours > div[data-d]').forEach((r) => {
    if (r.dataset.d.split(',').includes(String(day))) r.querySelector('dd').classList.add('today');
  });

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger) return;

  root.classList.add('js-motion');
  gsap.registerPlugin(ScrollTrigger);

  // smooth scroll
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      const el = id === '#top' ? 0 : document.querySelector(id);
      if (el === null) return;
      e.preventDefault();
      lenis.scrollTo(el, { offset: -76, duration: 1.4 });
    }));
  }

  // nav: hides on the way down, returns on the way up
  const nav = document.getElementById('nav');
  let last = 0;
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (self) => {
      const y = self.scroll();
      nav.classList.toggle('is-solid', y > 40);
      nav.classList.toggle('is-hidden', y > 400 && y > last);
      last = y;
    },
  });

  // hero: headline rises word by word, plate spins in
  const h1 = document.querySelector('.hero h1');
  h1.innerHTML = h1.textContent.trim().split(/\s+/).map((w) => `<span class="w"><span>${w}</span></span>`).join(' ');
  const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
  intro
    .from('.hero h1 .w > span', { yPercent: 115, duration: 1.2, stagger: 0.08 })
    .from('.plate-hero', { scale: 0.5, rotate: -120, opacity: 0, duration: 1.6, ease: 'expo.out' }, 0.1)
    .from(['.hero__sub', '.hero .actions', '.cue'], { y: 30, opacity: 0, duration: 1, stagger: 0.1 }, 0.45)
    .from('.mark svg', { rotate: -90, scale: 0.4, opacity: 0, duration: 1.2 }, 0);

  gsap.to('.plate-hero .frame', { rotate: 160, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.plate-hero .halo', { rotate: -90, scale: 1.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero .container > div:first-child', { yPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // the thali: pinned, bowls land step by step, then the full plate is served
  const steps = [...document.querySelectorAll('.step')];
  const bowls = [...document.querySelectorAll('.bowl')];
  const thali = gsap.timeline({
    defaults: { ease: 'power3.out' },
    scrollTrigger: {
      trigger: '.thali', start: 'top top', end: '+=360%', pin: '.thali__stage', scrub: 0.9, anticipatePin: 1,
      onUpdate: (self) => {
        const i = Math.min(3, Math.floor(self.progress * 4.4));
        steps.forEach((s, k) => s.classList.toggle('is-on', k === i));
      },
    },
  });
  thali.from('.steel', { scale: 0.7, rotate: -40, opacity: 0, duration: 1 });
  [0, 1, 2, 3].forEach((s) => {
    const group = bowls.filter((b) => b.dataset.step === String(s));
    thali.from(group, {
      x: (i) => (i % 2 ? 1 : -1) * 420, y: (i) => -260 + i * 140, rotate: (i) => (i % 2 ? 90 : -90),
      scale: 0.4, opacity: 0, duration: 1.2, stagger: 0.25,
    }, s === 0 ? '>-0.2' : '>');
  });
  thali.to('.board', { rotate: 30, duration: 1, ease: 'none' }, '>')
    .to('.served', { opacity: 1, duration: 0.9 }, '>-0.3')
    .to('.board', { rotate: 0, duration: 0.6 }, '<');

  // statement: words light up as you read
  const say = document.getElementById('say');
  say.innerHTML = say.textContent.trim().split(/\s+/).map((w) => `<span class="word">${w}</span>`).join(' ');
  gsap.to('#say .word', { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.say', start: 'top 70%', end: 'bottom 50%', scrub: true } });

  // menu: vertical scroll drives the shelf sideways on wide screens; on phones it is a plain stacked list
  const track = document.querySelector('.track');
  const shift = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
  const mm = gsap.matchMedia();
  mm.add('(min-width: 40.0625rem)', () => {
    gsap.to(track, {
      x: () => -shift(), ease: 'none',
      scrollTrigger: { trigger: '.menu', start: 'top top', end: () => '+=' + shift(), pin: '.menu__wrap', scrub: 0.7, invalidateOnRefresh: true },
    });
    gsap.from('.cat', { y: 80, rotate: (i) => (i % 2 ? 4 : -4), opacity: 0, stagger: 0.08, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.menu', start: 'top 70%' } });
  });
  mm.add('(max-width: 40rem)', () => {
    document.querySelectorAll('.cat').forEach((el) => {
      gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } });
    });
  });

  // lamps: the window opens, the photo drifts
  gsap.fromTo('.lamps > .frame', { clipPath: 'inset(16% 10% 16% 10% round 48px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none', scrollTrigger: { trigger: '.lamps', start: 'top 85%', end: 'top 5%', scrub: true } });
  gsap.fromTo('.lamps img', { yPercent: -10, scale: 1.2 }, { yPercent: 6, scale: 1.02, ease: 'none', scrollTrigger: { trigger: '.lamps', start: 'top bottom', end: 'bottom top', scrub: true } });

  // juices slide past in opposite directions
  gsap.fromTo('.row:nth-child(odd)', { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.juice', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.fromTo('.row:nth-child(even)', { xPercent: -30 }, { xPercent: 0, ease: 'none', scrollTrigger: { trigger: '.juice', start: 'top bottom', end: 'bottom top', scrub: true } });

  // sections settle in as they arrive
  document.querySelectorAll('.say small, .cater .container > *, .visit .container > *, .juice h2, .lamps h2, .lamps p').forEach((el) => {
    gsap.from(el, { y: 60, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  gsap.from('.cater .frame', { rotate: -60, scale: 0.8, ease: 'none', scrollTrigger: { trigger: '.cater', start: 'top bottom', end: 'center center', scrub: true } });

  // footer letters rise
  gsap.from('.footer__big span', { yPercent: 100, opacity: 0, stagger: 0.07, ease: 'power4.out', duration: 1.2, scrollTrigger: { trigger: '.footer', start: 'top 85%' } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
