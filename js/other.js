/* ============================================================
   OTHER COOL STUFF: small behaviors
   Videos play while on screen, slideshows step with buttons or arrows.
   ============================================================ */
(function () {
  'use strict';
  /* ---------- videos wait to be asked (Dec 6) ----------
     They used to start on their own as you scrolled past them, and that forced them to be
     silent: no browser will auto-play anything with sound. So each one now rests on its
     poster behind a quiet play button. The four films — Nomads, SOMA and the two Voice
     Painters — are marked data-sound and play with the soundtrack they were made with.
     The short animation loops have no sound to give, so they just loop once asked. */
  var vids = [].slice.call(document.querySelectorAll('video'));

  vids.forEach(function (v) {
    var sound = v.hasAttribute('data-sound');

    /* a shell around the video, so the button has something to sit on */
    var shell = document.createElement('div');
    shell.className = 'ovp' + (sound ? ' snd' : '');
    v.parentNode.insertBefore(shell, v);
    shell.appendChild(v);
    v.removeAttribute('autoplay');
    v.muted = !sound;

    var go = document.createElement('button');
    go.type = 'button';
    go.className = 'ovp-go';
    go.setAttribute('aria-label', 'Play video');
    var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 6.8v10.4L17 12z"/></svg>';
    var ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 6.5h2.2v11H9zm3.8 0H15v11h-2.2z"/></svg>';
    go.innerHTML = ICON_PLAY;
    shell.appendChild(go);

    var sb = null;
    if (sound) {
      sb = document.createElement('button');
      sb.type = 'button';
      sb.className = 'ovp-snd';
      sb.setAttribute('aria-label', 'Turn the sound off');
      sb.textContent = 'Sound on';
      shell.appendChild(sb);
      sb.addEventListener('click', function (e) {
        e.stopPropagation();
        v.muted = !v.muted;
        sb.textContent = v.muted ? 'Sound off' : 'Sound on';
        sb.setAttribute('aria-label', v.muted ? 'Turn the sound on' : 'Turn the sound off');
      });
    }

    var start = function () {
      /* one at a time, so two soundtracks never talk over each other */
      vids.forEach(function (o) { if (o !== v) o.pause(); });
      v.preload = 'auto';
      shell.classList.add('wait');
      var p = v.play();
      if (p && p.catch) p.catch(function () { shell.classList.remove('wait'); });
    };

    go.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); if (v.paused) start(); else v.pause(); });
    v.addEventListener('click', function () { if (v.paused) start(); else v.pause(); });
    /* while it runs the button means pause, so it has to look like pause */
    v.addEventListener('playing', function () { shell.classList.remove('wait'); shell.classList.add('on'); go.innerHTML = ICON_PAUSE; go.setAttribute('aria-label', 'Pause video'); });
    v.addEventListener('pause', function () { shell.classList.remove('on', 'wait'); go.innerHTML = ICON_PLAY; go.setAttribute('aria-label', 'Play video'); });
    v.addEventListener('ended', function () { shell.classList.remove('on', 'wait'); go.innerHTML = ICON_PLAY; go.setAttribute('aria-label', 'Play video again'); try { v.currentTime = 0; } catch (err) {} });
  });

  /* scrolled out of sight, it stops: nothing should go on playing to an empty room */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting && !e.target.paused) e.target.pause(); });
  }, { threshold: 0.2 });
  vids.forEach(function (v) { io.observe(v); });

  /* slideshows: one slide at a time */
  document.querySelectorAll('.ss').forEach(function (ss) {
    var sl = [].slice.call(ss.querySelectorAll('.sl')); if (!sl.length) return;
    var i = Math.max(0, sl.findIndex(function (s) { return s.classList.contains('on'); }));
    var show = function (k) {
      i = (k + sl.length) % sl.length;
      sl.forEach(function (s, j) { s.classList.toggle('on', j === i); });
      var c = ss.querySelector('.ssn'); if (c) c.textContent = (i + 1) + '/' + sl.length;
    };
    var prev = ss.querySelector('.ssp'), next = ss.querySelector('.ssx');
    if (prev) prev.addEventListener('click', function () { show(i - 1); });
    if (next) next.addEventListener('click', function () { show(i + 1); });
    ss.tabIndex = 0;
    ss.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(i - 1); if (e.key === 'ArrowRight') show(i + 1); });
  });
})();

/* scenario quadrants: clicking one opens a panel with the image and the full scenario text.
   Arrows (on screen or keyboard) move between the four scenarios of that chart. Esc, × or a click outside closes it */
(function () {
  var SCEN = {"1": ["LGBTQ+ism", ["This emerging religion believes in a physical detachment of the body and earthly life.", "Along with technologic development, A new dimension comes to existence, which is where souls inhabit and life occurs. There is an individual definition of spirituality, reason and human consciousness are the main actors within the social system. Only one as a free-thinking individual gets to determine for oneself who to love, and the level at which one expresses that devotion.", "This applies to ones relationship to a Higher Entity, as human beings are not considered to be the most powerful force on Earth.", "Life now consists of uploaded minds living as data patterns on supercomputers or users engaged in completely immersive virtual realities. These types of existences are not gender-specific, thus allowing individuals to morph their virtual appearances and sexuality at will. the world is not material anymore, it lives in a virtual dimension."]], "2": ["Default separation", ["As religion acquires more and more power within society, it begins to control most of the content that is distributed through social media. Reality for men and women begin to take different shapes and forms, as for religion, man and woman are essentially different and classified within different categories, and their ideas about how the world looks and how does it work will only be further from each other.", "Targeted ads will only show advertisements that are relevant to one's specific profile, and will show a customized world. Religion’s control over social media will have the power to implement very specific ideas about reality, but it will be distorted. Technology will have the power to design a world that only one can see and convince us that it is a reality. It can persuade you about what is your role within society, what is expected from you, teach a sense of right or wrong, etc. As technology takes more and more control over our lives, it will take control over our perception of reality as well."]], "3": ["Post-genderism", ["The erosion of binary gender will be liberatory. This idea implies a rejection of not only the gender binary of “male” and “female,” but the rejection of the trendy idea of a gender spectrum beyond male and female as well. One is neither a man nor woman nor any other assumed gender role. Thus, an individual in society is not reduced to a gender role but is simply an agent of humanity who is to be defined by its actions.", "The presence of gender roles and biological differences will be considered as harmful for individuals and society. Given the technological advance in assistive reproductive options, sex for reproductive purposes will become obsolete. All post-gendered humans will have the ability, if they so choose, to both carry a pregnancy to term and 'father' a child, which would have the effect of eliminating the need for definite genders within society. Reproduction will continue to happen outside of conventional methods. Advances such as human cloning and artificial wombs may significantly extend the potential for human reproduction, opening up the possibility of creating human life in a lab."]], "4": ["Matriarchy", ["As religion and its current social constructions become weakened and eventually eliminated, forces of male and female roles will become balanced, and eventually overpassed by feminine forces.", "As science took a more important role within society, biology became a major decisive factor, proving that female bodies are more resilient and adaptable to change than that of males. Under very harsh conditions, females survived better than males even at infant ages when behavioral and social differences were be minimal or even favoring males. Thus, society shifted power and control to woman.", "Equal pay will be a reality, as the pressure on having kids will drop, so women will be able to chose whether to prioritize motherhood, professional career, or both. Abortion will be legal, marriage won’t be considered a must, up to the point that one woman will be able to foster kids from several man."]], "5": ["Meritocracy", ["One current concern is that AI programs may be programmed to be biased against certain groups, such as women and minorities, because most of the developers are wealthy Caucasian men.", "So how do we create a society that is as less biased as possible?", "Society will work based on an “open source cloud”, where all kinds of people can add all kinds of information to all kinds of areas. This will prevent biasing by forcing AI to take into consideration as many points of view as possible.", "In this open source, people can give feedback/endorsement about one’s abilities and actions, so leadership roles will be achieved through a meritocratic system. This meaning that leadership roles, economic goods and/or political power are granted to individual people based on their talent, effort, and achievements, rather than wealth or social class.", "Advancement in such a system is based on performance, as measured through examination or demonstrated achievement.", "Predictions about one’s future will be solely based on past achievements, efforts and experiences as well.", "A meritocratic system provided greater efficiency that other hierarchy systems, as distinctions are not made by sex, race, gender, nor wealth or social position, among other biological or cultural factors. The merit of individual effort is considered to a more fair criterion for the distribution of prizes and social advantages.", "In a meritocratic society, every child gets an equal chance to succeed in life, as they will all enjoy the same rights of accessing tools that could eventually allow their social/economical positioning and advancement. Furthermore, only those with a relevant education and work experience -who have chosen to invest their lives to do so- should be allowed to vote, rather than just anyone who has reached the age of 18 or 21.", "Political Leaders will be chosen on what they have proven to do, instead of what they promise they will do. In the workforce, meritocracy will be used as a criterion for promotion and bonus, but also to encourage employee productivity.", "Gender will not be determinant in one’s professional life, it will become a more fluctuating factor that changes and transforms itself according to “what’s trending”, gender will become something we have, not something we are. Such as fashion, music, language, etc."]], "6": ["Auto(mated) determination", ["An artificial intelligence-based system will know how to determine the role of each individual within a complex system of talents, potential and skills, kind of an employment consultant before birth. This system is able to perceive its environment and act accordingly in order to maximize the chance of successfully predicting one’s destiny and maintaining universal social balance.", "In order to predict an unborn's individual potential future, the system takes into consideration factors such as world population, demographic balance, social needs, parent’s skills, genetics, context, etc. As a result, the system calculates possible future scenarios for the unborn individual by suggesting two main outcomes: life as a boy, and life as a girl. Parents will have the freedom to choose what is their preferred destiny for their child. The system’s ultimate goal is to maintain a sustainable society that is balanced and whose environment (natural and cultural) responds to the universal needs of the era within it operates.", "So, where is the catch? This system will actually be the one to approve or not one’s permission to have kids. Reproduction will become a basic right that anyone can demand, but not everyone can fulfill. Here, one has to apply for the “spot”, and the system calculates whether it can be approved or not according to what the environment needs at that specific time, as the idea of this society is based in contributing to a greater good.", "Our way of surviving as a species will be based in becoming experts in something specific (and previously assigned). Every human will know a lot about something, instead of a little of everything."]], "7": ["Humans vs robots", ["The defining criteria would be whether you are a robot, a human or a hybrid, as this will determine your abilities and possibilities to advance. It will be possible for humans to upgrade their abilities through technological development in order to access better positions. But how do we access these upgrades?", "Companies will begin to grant updates in exchange of data.", "More vulnerable populations will succumb to these upgrades in order to access better jobs opportunities with higher economical rewards, but wealthier people will actually avoid undergoing these upgrading processes as their data is way more valuable: because of interest and the magnitude of their actions, giving away their data will have higher implications and consequences as wealthier people usually have “more things to hide”.", "Hybrids (humans+robot) could eventually achieve superintelligence, by reaching a level of intelligence/ability far surpassing that of the brightest and most gifted human mind.", "These individuals will eventually become very valuable in the workforce as their abilities will be augmented through technology, enhancing all or most of their human capacities, pleasures and psychological needs. Hybrids will become the expression of our intent to stay relevant as humans and not be overshadowed by machines.", "At a certain point, most of the population will have undergone upgrading processes, which will encourage the strengthening and growth of middle and lower class sectors of society, but still, as the minority elite will remain intact, they will be less monitored, and they will still be considered as “more valuable”.", "By succumbing to technological upgrades and giving away data, another company/ competition can access, steal, buy or hack one’s input. A person who has not undergone this process is considered as more valuable, as their data/input is not public and nearly impossible to access.", "Knowledge=power. But what is power exactly in this era? Is it intelligence, or is it data?"]], "8": ["Bottle of the sexes", ["Restricting access to technology intuitively throws us to the sources of humanity - a woman is taken for household chores while a man is the main provider for the house.", "But it is possible to imagine the scenario differently: As technological resources are limited, competition comes afloat. because of the lackof support and reception of female workforce in several industries, women have started to organize themselves within only-female companies/organizations, strengthening differentiation by gender and breaking preconceived stereotypes about their potential and abilities.", "The sex that proves itself as more handy, clever and skillful when confronted with technological development, will be the one to hold political and economical power."]]};
  var qs = document.querySelectorAll('.qq'); if (!qs.length) return;
  var m = document.createElement('div');
  m.className = 'qmod'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
  m.innerHTML = '<div class="qmod-in"><button type="button" class="qmod-x" aria-label="Close">×</button>' +
    '<div class="qmod-i"><img alt=""></div>' +
    '<div class="qmod-t"><p class="qmod-ax"></p><h3></h3><div class="qmod-b"></div>' +
    '<div class="qmod-n"><button type="button" data-d="-1" aria-label="Previous scenario">←</button><span></span><button type="button" data-d="1" aria-label="Next scenario">→</button></div></div></div>';
  document.body.appendChild(m);
  var cur = null, last = null;
  var show = function (b) {
    cur = b;
    var s = SCEN[b.dataset.s], sec = b.closest('.qc'), sib = [].slice.call(sec.querySelectorAll('.qq'));
    m.querySelector('.qmod-i img').src = b.querySelector('img').src;
    m.querySelector('.qmod-i img').alt = s[0];
    /* where this scenario sits: one end of each axis (top/bottom, then left/right), read from the chart itself */
    var t = [].slice.call(sec.querySelectorAll('.qsv text')).map(function (x) { return x.textContent; });
    var k = sib.indexOf(b), ax = m.querySelector('.qmod-ax');
    ax.innerHTML = '';
    if (t.length === 4) [t[k < 2 ? 0 : 1], t[k % 2 ? 3 : 2]].forEach(function (w) { var sp = document.createElement('span'); sp.textContent = w; ax.appendChild(sp); });
    m.querySelector('h3').textContent = s[0];
    var body = m.querySelector('.qmod-b'); body.innerHTML = '';
    s[1].forEach(function (t) { var p = document.createElement('p'); p.textContent = t; body.appendChild(p); });
    m.querySelector('.qmod-n span').textContent = (sib.indexOf(b) + 1) + ' / ' + sib.length;
    m.querySelector('.qmod-t').scrollTop = 0;
  };
  var step = function (d) {
    var sib = [].slice.call(cur.closest('.qc').querySelectorAll('.qq'));
    show(sib[(sib.indexOf(cur) + d + sib.length) % sib.length]);
  };
  var close = function () { m.classList.remove('open'); document.documentElement.classList.remove('qmod-lock'); if (last) last.focus(); };
  qs.forEach(function (b) {
    b.addEventListener('click', function () {
      last = b; show(b);
      m.classList.add('open'); document.documentElement.classList.add('qmod-lock');
      m.querySelector('.qmod-x').focus();
    });
  });
  m.addEventListener('click', function (e) {
    if (e.target === m || e.target.closest('.qmod-x')) return close();
    var d = e.target.closest('[data-d]'); if (d) step(+d.dataset.d);
  });
  document.addEventListener('keydown', function (e) {
    if (!m.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
})();
