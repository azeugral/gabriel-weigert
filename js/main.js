(function () {
  var d = document, WA = '554199684986';
  var reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- hero: cartas de flash em leque, embaralham sozinhas ---------- */
  var hero = d.getElementById('inicio'), mesa = d.getElementById('mesa'), leg = d.getElementById('bLeg');
  var HC = [{"t": "Gaios-azuis e pêssegos", "s": "Coxa · Neotradicional"}, {"t": "Caveira com rosa", "s": "2º lugar Neo Trad, Tattoo Citi · Premiada"}, {"t": "Juquinha, a calopsita", "s": "Homenagem a um pet · Neotradicional"}, {"t": "Leopardo", "s": "Coxa · Preto e cinza"}, {"t": "Fera e punhal", "s": "Uma das artes mais reconhecidas · Neotradicional"}, {"t": "Retrato ornamental", "s": "Top 7 Neo Trad, Peleia Ink · Neotradicional"}, {"t": "Espantalho", "s": "1º lugar Neo Trad, Caiçara Tattoo Fest · Premiada"}];
  var cartas = [].slice.call(mesa.querySelectorAll('.ch'));
  var ordem = cartas.map(function (_, i) { return i; }); // ordem[k] = carta no slot k-2
  var CICLO = 4600, vis = true;
  function cel() { return innerWidth <= 900 && innerWidth < innerHeight; }
  function pose(p) {
    var cw = mesa.querySelector('.ch').offsetWidth, m = cel();
    var lim = m ? 1 : 2, ap = Math.abs(p);
    var sx = cw * (m ? .4 : .3), rot = p * (m ? 10 : 7), y = ap * ap * (m ? 9 : 14);
    var x = p * sx, s = p === 0 ? 1 : (m ? .86 : .9), op = ap <= lim ? 1 : 0;
    if (ap > lim) { x = Math.sign(p) * sx * (lim + .9); rot = Math.sign(p) * (lim + 1) * (m ? 10 : 7); y = (lim + 1) * (lim + 1) * 14; }
    return { t: 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + rot + 'deg) scale(' + s + ')', op: op, z: 20 - ap };
  }
  function por(el, p, atraso) {
    var q = pose(p);
    el.style.transitionDelay = (atraso || 0) + 'ms';
    el.querySelector('.ch-in').style.transitionDelay = (atraso || 0) + 'ms';
    el.style.transform = q.t; el.style.opacity = q.op; el.style.zIndex = q.z;
    el.classList.toggle('virada', q.op === 0);
    el.dataset.p = p;
  }
  function legenda(i, primeira) {
    var o = HC[i];
    if (primeira) return;
    leg.classList.add('troca');
    setTimeout(function () { leg.querySelector('.b-t').textContent = o.t; leg.querySelector('.b-s').textContent = o.s; leg.classList.remove('troca'); }, 330);
  }
  function layout(atr) {
    var n = ordem.length;
    ordem.forEach(function (ci, k) { var p = k - 2; if (p > 3) p = 3; por(cartas[ci], p, atr ? atr(k) : 0); });
  }
  // partida: tudo empilhado e virado no centro, depois distribui
  cartas.forEach(function (el) { el.classList.add('sem', 'virada'); el.style.transform = 'translate(0,60px) rotate(0deg) scale(.82)'; el.style.opacity = 0; });
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      hero.classList.add('pronto');
      cartas.forEach(function (el) { el.classList.remove('sem'); });
      layout(function (k) { return 80 + Math.abs(k - 2) * 110; });
    });
  });
  function avancar() {
    var sai = ordem.shift(); ordem.push(sai);
    var el = cartas[sai];
    por(el, -3, 0);                              // a da ponta esquerda sai e some
    ordem.forEach(function (ci, k) { if (ci !== sai) { var p = k - 2; if (p > 3) p = 3; por(cartas[ci], p, 0); } });
    setTimeout(function () {                      // volta para o fim do baralho, virada
      el.classList.add('sem'); por(el, 3, 0); void el.offsetWidth; el.classList.remove('sem');
    }, 1000);
    legenda(ordem[2]);
  }
  function irPara(ci) {
    var k = ordem.indexOf(ci) - 2; if (k <= 0) return;
    var i = 0; (function passo() { avancar(); if (++i < k) setTimeout(passo, 420); })();
  }
  mesa.addEventListener('click', function (ev) { var c = ev.target.closest('.ch'); if (c) { relogio(); irPara(+c.dataset.i); } });
  var tm;
  function relogio() { clearInterval(tm); tm = setInterval(function () { if (!vis || d.hidden) return; avancar(); }, CICLO); }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }).observe(mesa);
    relogio();
  }
  var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { cartas.forEach(function (el) { el.classList.add('sem'); }); layout(); requestAnimationFrame(function () { cartas.forEach(function (el) { el.classList.remove('sem'); }); }); }, 120); });

  /* ---------- topo e gaveta ---------- */
  var topo = d.getElementById('topo'), gav = d.getElementById('gaveta'), burger = d.getElementById('burger');
  function rolar() { topo.classList.toggle('solido', scrollY > 30); }
  addEventListener('scroll', rolar, { passive: true }); rolar();
  function gaveta(a) { gav.hidden = !a; burger.setAttribute('aria-expanded', a); burger.setAttribute('aria-label', a ? 'Fechar menu' : 'Abrir menu'); d.body.style.overflow = a ? 'hidden' : ''; }
  burger.addEventListener('click', function () { gaveta(gav.hidden); });
  gav.addEventListener('click', function (e) { if (e.target.closest('a')) gaveta(false); });

  /* ---------- entrada ao rolar ---------- */
  var io = new IntersectionObserver(function (es) {
    var meio = innerWidth / 2; es.forEach(function (e) { if (!e.isIntersecting) return; var r = e.boundingClientRect, dist = Math.abs(r.left + r.width / 2 - meio) / meio; e.target.style.transitionDelay = Math.round(Math.min(1, dist) * 240) + 'ms'; e.target.classList.add('vis'); io.unobserve(e.target); });
  }, { rootMargin: '0px 0px -6% 0px' });
  function observar() { d.querySelectorAll('.rev:not(.vis),.item:not(.vis)').forEach(function (el) { io.observe(el); }); }

  /* ---------- portfólio ---------- */
  var grade = d.getElementById('grade'), mais = d.getElementById('mais'), filtro = 'todos';
  var passoN = matchMedia('(max-width:640px)').matches ? 12 : 24, limite = passoN;
  OBRAS.forEach(function (p, i) {
    var f = d.createElement('figure'); f.className = 'item'; f.tabIndex = 0; f.dataset.i = i;
    f.setAttribute('role', 'button'); f.setAttribute('aria-label', 'Ampliar: ' + p.t);
    f.innerHTML = '<div class="fr"><img src="img/p/' + p.c + '.webp" alt="' + p.t + ', tatuagem de Gabriel Weigert" width="720" height="900"></div>';
    grade.appendChild(f);
  });
  var itens = [].slice.call(grade.children);
  function visiveis() { return itens.filter(function (el) { return filtro === 'todos' || OBRAS[el.dataset.i].f === filtro; }); }
  function aplicar() {
    var v = visiveis();
    itens.forEach(function (el) { el.classList.add('sai'); });
    v.forEach(function (el, k) { if (k < limite) el.classList.remove('sai'); });
    mais.hidden = v.length <= limite;
    observar();
  }
  aplicar(); observar();
  mais.addEventListener('click', function () { limite += passoN; aplicar(); });

  /* lightbox */
  var lb = d.getElementById('lb'), lbImg = d.getElementById('lbImg'), lbCap = d.getElementById('lbCap'), at = 0, lista = [];
  function abrirLb(i) { lista = visiveis().map(function (el) { return +el.dataset.i; }); at = Math.max(0, lista.indexOf(i)); mostrar(); lb.hidden = false; d.body.style.overflow = 'hidden'; }
  function mostrar() { var p = OBRAS[lista[at]]; lbImg.src = 'img/g/' + p.c + '.webp'; lbImg.alt = p.t + ', tatuagem de Gabriel Weigert'; lbCap.textContent = p.t; }
  function passo(n) { at = (at + n + lista.length) % lista.length; mostrar(); }
  function fechar() { lb.hidden = true; d.body.style.overflow = ''; }
  grade.addEventListener('click', function (e) { var f = e.target.closest('.item'); if (f) abrirLb(+f.dataset.i); });
  grade.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var f = e.target.closest('.item'); if (f) { e.preventDefault(); abrirLb(+f.dataset.i); } } });
  d.getElementById('lbX').onclick = fechar;
  d.getElementById('lbP').onclick = function () { passo(-1); };
  d.getElementById('lbS').onclick = function () { passo(1); };
  lb.addEventListener('click', function (e) { if (e.target === lb) fechar(); });
  addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') fechar(); if (e.key === 'ArrowLeft') passo(-1); if (e.key === 'ArrowRight') passo(1);
  });
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) { if (tx === null) return; var dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) passo(dx < 0 ? 1 : -1); tx = null; });

  /* "Quero uma assim": preenche a ideia e leva ao formulário */
  var form = d.getElementById('form'), erro = d.getElementById('erro'), ideia = d.getElementById('ideia');
  d.getElementById('lbQuero').addEventListener('click', function () {
    var p = OBRAS[lista[at]];
    ideia.value = 'Quero uma tatuagem parecida com "' + p.t + '", que vi no seu portfólio. ';
    var mapa = {"neo": "Neotradicional", "pb": "Preto e cinza", "fech": "Fechamento", "cob": "Neotradicional"};
    var r = form.querySelector('input[name=estilo][value="' + mapa[p.f] + '"]'); if (r) r.checked = true;
    fechar();
    form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
    setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
  });

  d.querySelectorAll('[data-quero]').forEach(function (b) {
    b.addEventListener('click', function () {
      ideia.value = b.getAttribute('data-quero') + ' ';
      var v = b.getAttribute('data-estilo'); if (v) { var r = form.querySelector('input[name=estilo][value="' + v + '"]'); if (r) r.checked = true; }
      form.scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' });
      setTimeout(function () { form.nome.focus({ preventScroll: true }); }, 700);
    });
  });

  /* ---------- pedido pelo WhatsApp ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), nome = (f.get('nome') || '').trim();
    if (!nome) { erro.hidden = false; form.nome.focus(); return; }
    erro.hidden = true;
    var l = ['Olá, Gabriel! Sou *' + nome + '* e quero um orçamento.', '',
      '*Estilo:* ' + f.get('estilo'),
      '*Cobertura:* ' + f.get('cob'),
      '*Local:* ' + ((f.get('local') || '').trim() || 'a definir'),
      '*Tamanho:* ' + f.get('tamanho'),
      '*Disponibilidade:* ' + f.get('quando')];
    var txt = (f.get('ideia') || '').trim();
    if (txt) l.push('', '*Ideia:* ' + txt);
    l.push('', '(pedido enviado pelo site)');
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(l.join('\n')), '_blank', 'noopener');
  });
})();
