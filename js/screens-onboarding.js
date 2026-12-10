/* Kflash - onboarding, level, goal, reminders, account, paywall */

const ONB = { page: 0 };

route('splash', {
  cls: 'no-pad',
  html: () => `<div class="splash" id="splash">
      ${brandLockup(34)}
    </div>`,
  mount: () => {
    setTimeout(() => {
      const sp = document.getElementById('splash');
      if (sp) sp.classList.add('out');
      go(S.onboarded && (S.onbVersion || 0) >= ONB_VERSION ? 'today' : 'welcome', {}, { push: false });
    }, 260);
  },
});

/* the welcome card is a plain word on purpose: a grammar entry renders a
   different layout (no emoji line, a long meta line) and reads badly at art size */
const ONB_WORD = (() => {
  const plain = w => playable(w) && w.e && w.eko && w.en
    && w.c !== 'Grammar & Particles' && w.r && w.r.length <= 14 && !/[\/ ]/.test(w.r);
  return W.find(w => plain(w) && w.i > 5 && w.i < 400)
    || W.find(plain)
    || W[0];
})();

function onbCardArt() {
  return `<div class="onb-live onb-card-live">
      <div class="pcard onb-pcard" id="onbdemo">${cardHTML(ONB_WORD, 'kr2en', '1/10')}</div>
      <div class="grades onb-grades">
        <button class="grade p" tabindex="-1"><span>Repeat</span></button>
        <button class="grade r" tabindex="-1"><span>Review</span></button>
        <button class="grade l" tabindex="-1"><span>Learned</span></button>
      </div>
    </div>`;
}

function onbLadderArt() {
  return `<div class="onb-live">
      <div class="onb-ring-live">${ring(0.42, 116, 11, '', '')}</div>
      <div class="onb-ladder">${ladderHTML({ preview: 0.42, n: 3 })}</div>
    </div>`;
}

function onbPileArt() {
  const tiles = CATS.slice(0, 4).map(c => {
    const p = catProgress(c.name);
    return `<div class="cat"><div class="cname">${esc(c.name)}</div>
      <div class="ccount">${fmt(c.count)} words</div>
      <div class="cbar">${p.pct > 0.005 ? `<i style="width:${Math.round(p.pct * 100)}%"></i>` : ''}</div></div>`;
  }).join('');
  return `<div class="onb-live onb-pile-live">
      ${deckPile(`<div class="onb-pile-face"><div class="cat-grid">${tiles}</div></div>`, { cls: 'onb-pile' })}
    </div>`;
}

function onbPage(i) {
  const p = WELCOME[i];
  return `<div class="onb-page on" data-page="${i}">
      <div class="onb-art">${p.art()}</div>
      <h1 class="large-title">${p.title}</h1>
      <p class="sub">${p.sub}</p>
    </div>`;
}

const WELCOME = [
  {
    title: `${fmt(WORD_TOTAL)} words.<br>One deck.`,
    sub: 'The Korean words people actually use, ranked by how often they show up. Drag the card, it is the real one.',
    art: onbCardArt,
  },
  {
    title: 'Your place<br>in the language.',
    sub: 'Every rank you clear fills the bar. The deck only ever deals the next card you have not learned.',
    art: onbLadderArt,
  },
  {
    title: 'One deck,<br>twenty-one topics.',
    sub: 'Frequency order by default, topics when you want them. k-flash keeps the queue, you keep the streak.',
    art: onbPileArt,
  },
];

route('welcome', {
  cls: 'no-pad',
  html: () => `<div class="onb">
      <div class="onb-top">${brandLockup(28)}
        <button class="btn ghost" style="width:auto;height:36px;font-size:15px" data-skip>Skip</button></div>
      <div class="onb-pages"><div class="onb-stage" id="onbstage">${onbPage(0)}</div></div>
      <div class="dots">${WELCOME.map((_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('')}</div>
      <button class="btn primary" data-next>Continue</button>
    </div>`,
  mount(root) {
    function bindDemo() {
      const demo = $('#onbdemo', root);
      if (!demo) return;
      let dragging = false, sx = 0;
      demo.addEventListener('pointerdown', e => {
        if (e.target.closest('input,button')) return;
        dragging = true; sx = e.clientX; demo.style.transition = 'none';
        try { demo.setPointerCapture(e.pointerId); } catch (err) { }
      });
      demo.addEventListener('pointermove', e => {
        if (!dragging) return;
        const dx = e.clientX - sx;
        demo.style.transform = `translate(${dx}px,0) rotate(${dx * 0.04}deg)`;
        if (Math.abs(dx) > 90) demo.classList.add('revealed');
      });
      const release = () => {
        if (!dragging) return;
        dragging = false;
        demo.style.transition = 'transform .4s var(--spring)';
        demo.style.transform = '';
        setTimeout(() => { demo.classList.remove('revealed'); }, 900);
      };
      demo.addEventListener('pointerup', release);
      demo.addEventListener('pointercancel', release);
    }
    bindDemo();
    requestAnimationFrame(fitArt);
    ONB.page = 0;                       /* a replay starts at page 1, not where the last run ended */
    const stage = $('#onbstage', root);
    /* The art is the real component at real size, scaled to the space it has.
       Two things bind it: the box the flex row gave it and the width of the
       grades row. If the scaled art still leaves the headline and paragraph
       short of room, the real overflow is measured and the art tightened until
       the page fits, so the art can never cover the paragraph or the dots. */
    function fitArt() {
      $$('.onb-art', root).forEach(art => {
        const live = $('.onb-live', art);
        if (!live) return;
        const page = art.parentElement;
        live.style.transform = 'none';
        art.style.height = '';
        const natH = live.getBoundingClientRect().height || live.scrollHeight || live.clientHeight;
        const natW = live.scrollWidth || live.clientWidth;
        const boxFit = Math.min(1, art.clientHeight / natH);
        let sc = Math.min(boxFit, art.clientWidth / natW);
        const apply = v => {
          sc = v;
          if (v >= 0.995) return;
          live.style.transform = `scale(${v.toFixed(4)})`;
          /* only the tightening below needs the box resized; the plain box fit
             is left exactly as it was */
          if (v < boxFit - 0.002) art.style.height = Math.round(natH * v) + 'px';
          else art.style.height = '';
        };
        apply(sc);
        for (let k = 0; k < 4; k++) {
          const over = page.scrollHeight - page.clientHeight;
          if (over <= 0.5) break;
          const next = Math.max(0.5, sc - over / natH - 0.004);
          if (next >= sc) break;
          apply(next);
        }
      });
    }
    addEventListener('resize', fitArt);
    const dots = $$('.dots i', root);
    const btn = $('[data-next]', root);
    const show = i => {
      ONB.page = i;
      stage.innerHTML = onbPage(i);
      stage.classList.remove('swap'); void stage.offsetWidth; stage.classList.add('swap');
      bindDemo();
      requestAnimationFrame(fitArt);
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
      btn.textContent = i === WELCOME.length - 1 ? 'Get started' : 'Continue';
      haptic(6);
    };
    btn.addEventListener('click', () => {
      if (ONB.page < WELCOME.length - 1) show(ONB.page + 1);
      else go('level');
    });
    $('[data-skip]', root).addEventListener('click', () => go('level'));

    // swipe between pages
    let x0 = null;
    const area = $('.onb-pages', root);
    area.addEventListener('pointerdown', e => { x0 = e.clientX; });
    area.addEventListener('pointerup', e => {
      if (x0 === null) return;
      const dx = e.clientX - x0;
      if (dx < -40 && ONB.page < WELCOME.length - 1) show(ONB.page + 1);
      if (dx > 40 && ONB.page > 0) show(ONB.page - 1);
      x0 = null;
    });
  },
});

const LEVELS = [
  ['beginner', 'New to Korean', 'Start at the very top of the frequency list'],
  ['hangul', 'I can read Hangul', 'Skip the alphabet, start at word 1'],
  ['inter', 'I know some words', 'Start around word 1,500'],
  ['adv', 'Comfortable already', 'Start around word 3,000'],
];
/* reading Hangul is about the alphabet, not about vocabulary: it skips the
   letters course and leaves the deck at the top, where 하다 and 그 live */
const LEVEL_RANK = { beginner: 0, hangul: 0, inter: 1500, adv: 3000 };

route('level', {
  /* the first step of the intro: there is nothing behind it, so no back control */
  html: () => `<div class="onb">
      <div class="onb-top"></div>
      <h1 class="large-title" style="margin:14px 0 8px">Where are you<br>with Korean?</h1>
      <p class="sub" style="margin-bottom:22px">This sets where your deck starts. You can change it later.</p>
      <div class="list" id="levels">
        ${LEVELS.map(([id, t, s], i) => `<button type="button" class="row" data-level="${id}" aria-pressed="false">
          <div class="grow"><div class="row-title">${t}</div><div class="row-sub">${s}</div></div>
          <span class="radio" data-r="${id}"></span>
        </button>`).join('')}
      </div>
      <div style="flex:1"></div>
      <button class="btn primary" data-continue disabled>Continue</button>
    </div>`,
  mount(root) {
    let pick = S.level || null;
    const btn = $('[data-continue]', root);
    if (pick) {
      const row = $(`[data-level="${pick}"]`, root);
      if (row) { row.classList.add('picked'); row.setAttribute('aria-pressed', 'true'); btn.disabled = false; }
      else pick = null;
    }
    $$('[data-level]', root).forEach(row => row.addEventListener('click', () => {
      pick = row.dataset.level;
      $$('[data-level]', root).forEach(r => {
        r.classList.toggle('picked', r === row);
        r.setAttribute('aria-pressed', r === row ? 'true' : 'false');
      });
      btn.disabled = false;
      haptic(6);
    }));
    btn.addEventListener('click', () => {
      if (!pick) return;
      S.level = pick;
      S.startRank = LEVEL_RANK[pick];
      if (pick === 'hangul') {
        /* the letters course is behind them: every letter starts out known */
        S.letterLearned = S.letterLearned || {};
        [...CONSONANTS, ...VOWELS].forEach(([l]) => { S.letterLearned[l] = true; });
      }
      save();
      go('goal');
    });
  },
});

const GOALS = [5, 10, 20, 30];

route('goal', {
  html: () => `<div class="onb">
      <div class="onb-top"><button class="icon-btn plain" data-back>${I.back}</button></div>
      <h1 class="large-title" style="margin:14px 0 8px">Pick a daily goal</h1>
      <p class="sub" style="margin-bottom:26px">Small and steady beats a big day followed by a week off.</p>
      <div class="goal-ring">${ring(0.4, 190, 14, '10', 'cards a day')}</div>
      <div class="chips" style="justify-content:center;margin:24px 0 0;padding:0">
        ${GOALS.map(g => `<button class="chip ${g === 10 ? 'on' : ''}" data-goal="${g}">${g}</button>`).join('')}
      </div>
      <p class="foot" id="goal-time" style="text-align:center;margin-top:14px">About 4 minutes a day</p>
      <div style="flex:1"></div>
      <button class="btn primary" data-continue>Continue</button>
    </div>`,
  mount(root) {
    let goal = 10;
    const timeFor = g => `About ${Math.max(2, Math.round(g * 0.4))} minutes a day`;
    $$('[data-goal]', root).forEach(c => c.addEventListener('click', () => {
      goal = +c.dataset.goal;
      $$('[data-goal]', root).forEach(x => x.classList.toggle('on', x === c));
      $('.goal-ring', root).innerHTML = ring(goal / 30, 190, 14, String(goal), 'cards a day');
      $('#goal-time', root).textContent = timeFor(goal);
      haptic(6);
    }));
    $('[data-continue]', root).addEventListener('click', () => { S.goal = goal; save(); go('reminders'); });
  },
});

route('reminders', {
  html: () => `<div class="onb">
      <div class="onb-top"><button class="icon-btn plain" data-back>${I.back}</button></div>
      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:16px">
        <div class="reminder-art">${I.clock.replace('<svg', '<svg width="42" height="42"')}</div>
        <h1 class="large-title" style="font-size:29px;line-height:35px">A nudge at the<br>right time?</h1>
        <p class="sub">One reminder a day, at a time you pick. Nothing else, ever.</p>
        <div class="list" style="margin-top:4px">
          <button type="button" class="row" data-pick aria-haspopup="dialog"><span class="row-icon">${I.clock}</span>
            <div class="grow"><div class="row-title">Reminder time</div></div>
            <span class="foot" id="rtime">${fmtTime(S.remindAt)}</span><span class="chev">${I.chev}</span></button>
        </div>
      </div>
      <button class="btn primary" data-on>Turn on reminders</button>
      <button class="btn ghost" data-later style="margin-top:4px">Not now</button>
    </div>`,
  mount(root) {
    $('[data-pick]', root).addEventListener('click', () => reminderSheet({ back: 'reminders' }));
    $('[data-on]', root).addEventListener('click', () => {
      // iOS system permission sheet
      sheet(`<div class="sysalert">
          <div class="sysalert-body"><h3>“k-flash” Would Like to Send You Notifications</h3>
          <p>Notifications may include alerts, sounds and icon badges. These can be configured in Settings.</p></div>
          <div class="sysalert-actions">
            <button class="sa" data-dont>Don’t Allow</button>
            <button class="sa strong" data-allow>Allow</button>
          </div>
        </div>`, {
        onMount(el) {
          el.querySelector('[data-allow]').addEventListener('click', () => {
            S.notif = true; save(); closeSheet(); haptic(10);
            setTimeout(() => go('account'), 260);
          });
          el.querySelector('[data-dont]').addEventListener('click', () => {
            S.notif = false; save(); closeSheet();
            setTimeout(() => go('account'), 260);
          });
        },
      });
    });
    $('[data-later]', root).addEventListener('click', () => { S.notif = false; save(); go('account'); });
  },
});

route('account', {
  html: () => `<div class="onb">
      <div class="onb-top"><button class="icon-btn plain" data-back>${I.back}</button></div>
      <div style="flex:1;display:flex;flex-direction:column;justify-content:center;gap:14px">
        <div class="appicon" style="margin-bottom:6px"><img src="assets/icon.svg" alt="k-flash icon"></div>
        <h1 class="large-title" style="font-size:29px;line-height:35px">Keep your progress<br>on every device</h1>
        <p class="sub">Your deck, streak and audio live with your account. No account, no sync.</p>
      </div>
      <button class="btn apple-btn" data-apple>${I.apple} Continue with Apple</button>
      <button class="btn ghost" data-skip>Continue without an account</button>
      <p class="foot" style="text-align:center;margin-top:10px">Prototype: no real sign-in happens here.</p>
    </div>`,
  mount(root) {
    const done = (who) => {
      S.account = who; save();
      toast(who === 'apple' ? 'Signed in with Apple' : 'Continuing without an account');
      setTimeout(() => go('paywall'), 500);
    };
    $('[data-apple]', root).addEventListener('click', () => done('apple'));
    $('[data-skip]', root).addEventListener('click', () => done(null));
  },
});

route('paywall', {
  cls: 'no-pad',
  html: () => `<div class="paywall">
      <div class="pw-top">
        <button class="icon-btn plain" data-close>${I.x}</button>
      </div>
      <div class="pw-body">
      <div class="pw-head">
        <div class="pw-icon"><img src="assets/icon.svg" alt="k-flash"></div>
        <h1 class="pw-title">k-flash pro</h1>
        <p class="pw-sub">All ${fmt(WORD_TOTAL)} words, every deck, native audio and the full Hangul course.</p>
        <p class="pw-buys">Hangul, grammar and skills · 40 letters, 30 grammar lessons and 48 skill lessons</p>
      </div>
      <div class="pw-plans" id="plans" role="radiogroup" aria-label="Plan">
        <div class="pw-tile on" data-plan="year" role="radio" aria-checked="true" tabindex="0">
          <span class="t-check">${I.check}</span>
          <span class="t-label">Yearly</span>
          <span class="t-price">$99</span>
          <span class="t-per">per year</span>
        </div>
        <div class="pw-tile" data-plan="month" role="radio" aria-checked="false" tabindex="0">
          <span class="t-check">${I.check}</span>
          <span class="t-label">Monthly</span>
          <span class="t-price">$13</span>
          <span class="t-per">per month</span>
        </div>
      </div>
      <p class="pw-math">$99 a year is $8.25 a month · save 36% · cancel anytime</p>
      <div class="pw-perks">
        <div class="perk">${I.check}<div class="perk-txt"><b>Every word in the deck</b><span>All ${fmt(WORD_TOTAL)}, ranked by real frequency.</span></div></div>
        <div class="perk">${I.check}<div class="perk-txt"><b>Native audio</b><span>A spoken recording for every word and sentence.</span></div></div>
        <div class="perk">${I.check}<div class="perk-txt"><b>Every deck and category</b><span>Travel, food, work, grammar and more.</span></div></div>
      </div>
      </div>
      <div class="pw-foot">
        <button class="btn primary" data-buy id="buybtn">Subscribe · $99 a year</button>
        <button class="pw-notnow" data-notnow>Not now</button>
        <div class="pw-links">
          <button data-restore>Restore purchases</button><i class="sep"></i><button data-terms>Terms</button><i class="sep"></i><button data-terms>Privacy</button>
        </div>
      </div>
    </div>`,
  mount(root) {
    let plan = 'year';
    $$('[data-plan]', root).forEach(p => p.addEventListener('click', () => {
      plan = p.dataset.plan;
      $$('[data-plan]', root).forEach(x => { x.classList.toggle('on', x === p); x.setAttribute('aria-checked', x === p ? 'true' : 'false'); });
      $('#buybtn', root).textContent = plan === 'year' ? 'Subscribe · $99 a year' : 'Subscribe · $13 a month';
      haptic(6);
    }));
    /* both exits do the same thing: close and leave the app usable */
    $('[data-close]', root).addEventListener('click', () => {
      S.onboarded = true; S.onbVersion = ONB_VERSION; save(); go('today', {}, { push: false });
    });
    $('[data-notnow]', root).addEventListener('click', () => {
      S.onboarded = true; S.onbVersion = ONB_VERSION; save(); go('today', {}, { push: false });
    });
    $('[data-restore]', root).addEventListener('click', () => toast('Nothing to restore in this prototype'));
    $$('[data-terms]', root).forEach(b => b.addEventListener('click', () => toast('Legal pages open in the real app')));
    $('[data-buy]', root).addEventListener('click', () => {
      const btn = $('#buybtn', root);
      btn.textContent = 'Confirming…';
      btn.style.pointerEvents = 'none';
      haptic(12);
      setTimeout(() => {
        S.plan = 'pro'; S.planBought = plan; S.planSince = Date.now(); save();
        sheet(`<div style="text-align:center;padding:14px 6px 4px">
            <div class="tick">${I.check}</div>
            <h2 class="title2" style="margin-top:14px">You’re in</h2>
            <p class="sub" style="margin-top:6px">${plan === 'year' ? '$99 a year' : '$13 a month'}. Cancel anytime.</p>
            <button class="btn primary" style="margin-top:22px" data-go>Start learning</button>
          </div>`, {
          onMount(el) {
            el.querySelector('[data-go]').addEventListener('click', () => {
              closeSheet(); S.onboarded = true; S.onbVersion = ONB_VERSION; save();
              HISTORY.length = 0;
              setTimeout(() => go('today', {}, { push: true }), 220);
            });
          },
        });
      }, 1100);
    });
  },
});
