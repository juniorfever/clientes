// MURAM — comportamento das páginas: abertura em slides, menu, entrada suave.
(function () {
  'use strict';

  /* ---------- abertura (só no index) ---------- */
  var quadros = [].slice.call(document.querySelectorAll('.capa .quadro'));
  var rotuloNome = document.getElementById('rotulo-nome');
  var rotuloCat = document.getElementById('rotulo-cat');
  var atual = 0;
  var timer = null;
  var parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mostrar(i) {
    if (!quadros.length) return;
    atual = (i + quadros.length) % quadros.length;
    quadros.forEach(function (q, n) { q.classList.toggle('ativo', n === atual); });
    if (rotuloNome) rotuloNome.textContent = quadros[atual].dataset.nome || '';
    if (rotuloCat) rotuloCat.textContent = quadros[atual].dataset.cat || '';
  }
  function parar() { if (timer) { clearInterval(timer); timer = null; } }
  function tocar() { parar(); timer = setInterval(function () { mostrar(atual + 1); }, 6500); }

  document.querySelectorAll('.passos button').forEach(function (b) {
    b.addEventListener('click', function () { mostrar(atual + Number(b.dataset.passo)); tocar(); });
  });
  if (quadros.length > 1 && !parado) tocar();
  document.addEventListener('visibilitychange', function () {
    if (parado || quadros.length < 2) return;
    if (document.hidden) parar(); else tocar();
  });

  /* ---------- a barra do topo vira branca ao rolar ---------- */
  var barra = document.querySelector('.topo');
  if (barra) {
    var fixada = false;
    var checarBarra = function () {
      var deve = window.scrollY > 90;
      if (deve !== fixada) { fixada = deve; barra.classList.toggle('fixo', deve); }
    };
    window.addEventListener('scroll', checarBarra, { passive: true });
    checarBarra();
  }

  /* ---------- menu ---------- */
  var abrir = document.querySelector('.abrir');
  var menu = document.getElementById('menu');
  if (abrir && menu) {
    abrir.addEventListener('click', function () {
      var abre = !menu.classList.contains('aberto');
      menu.classList.toggle('aberto', abre);
      abrir.setAttribute('aria-expanded', String(abre));
      document.body.style.overflow = abre ? 'hidden' : '';
    });
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        menu.classList.remove('aberto');
        abrir.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 820 && menu.classList.contains('aberto')) {
        menu.classList.remove('aberto');
        abrir.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      }
    });
  }

  /* ---------- visualizador de galeria ----------
     Cada foto da galeria abre em tela cheia, com setas, teclado e contador. */
  var caixa = document.querySelector('[data-galeria]');
  if (caixa) {
    var botoes = [].slice.call(caixa.querySelectorAll('.foto'));
    var fontes = botoes.map(function (b) {
      var i = b.querySelector('img');
      return { src: i.getAttribute('src'), alt: i.getAttribute('alt') };
    });
    var nomeProjeto = caixa.dataset.nome || '';
    var naLupa = 0;
    var quemAbriu = null;

    var lupa = document.createElement('div');
    lupa.className = 'lupa';
    lupa.setAttribute('role', 'dialog');
    lupa.setAttribute('aria-modal', 'true');
    lupa.setAttribute('aria-label', 'Galeria de ' + nomeProjeto);
    lupa.innerHTML =
      '<p class="titulo-foto"></p>' +
      '<button class="fechar" type="button" aria-label="Fechar galeria">&#10005;</button>' +
      '<button class="passo anterior" type="button" aria-label="Imagem anterior">&#8249;</button>' +
      '<figure></figure>' +
      '<button class="passo proxima" type="button" aria-label="Próxima imagem">&#8250;</button>' +
      '<p class="conta"></p>';
    document.body.appendChild(lupa);

    var moldura = lupa.querySelector('figure');
    var conta = lupa.querySelector('.conta');
    var tituloFoto = lupa.querySelector('.titulo-foto');
    var botaoFechar = lupa.querySelector('.fechar');
    // A <img> so nasce na primeira abertura: uma tag sem src fica no DOM como imagem quebrada.
    var foto = null;

    function pintar(i) {
      naLupa = (i + fontes.length) % fontes.length;
      if (!foto) { foto = document.createElement('img'); moldura.appendChild(foto); }
      foto.setAttribute('src', fontes[naLupa].src);
      foto.setAttribute('alt', fontes[naLupa].alt);
      conta.textContent = (naLupa + 1) + ' / ' + fontes.length;
      tituloFoto.textContent = nomeProjeto;
    }

    function abrir(i) {
      quemAbriu = botoes[i] || null;
      pintar(i);
      lupa.classList.add('aberta');
      document.body.classList.add('travado');
      botaoFechar.focus();
      parar();
    }

    function fechar() {
      lupa.classList.remove('aberta');
      document.body.classList.remove('travado');
      if (quemAbriu) quemAbriu.focus();
      if (quadros.length > 1 && !parado) tocar();
    }

    botoes.forEach(function (b, i) { b.addEventListener('click', function () { abrir(i); }); });
    botaoFechar.addEventListener('click', fechar);
    lupa.querySelector('.anterior').addEventListener('click', function () { pintar(naLupa - 1); });
    lupa.querySelector('.proxima').addEventListener('click', function () { pintar(naLupa + 1); });
    lupa.addEventListener('click', function (e) { if (e.target === lupa || e.target.tagName === 'FIGURE') fechar(); });

    document.addEventListener('keydown', function (e) {
      if (!lupa.classList.contains('aberta')) return;
      if (e.key === 'Escape') fechar();
      else if (e.key === 'ArrowLeft') pintar(naLupa - 1);
      else if (e.key === 'ArrowRight') pintar(naLupa + 1);
      else if (e.key === 'Tab') { e.preventDefault(); botaoFechar.focus(); }
    });

    // arrastar para o lado no celular
    var x0 = null;
    lupa.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    lupa.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var d = e.changedTouches[0].clientX - x0;
      if (Math.abs(d) > 50) pintar(naLupa + (d < 0 ? 1 : -1));
      x0 = null;
    }, { passive: true });
  }

  /* ---------- entrada suave ----------
     A classe 'js' no <html> e o que liga o estado escondido. Se o observador nao existir
     ou nao disparar, a varredura abaixo revela tudo que ja chegou a tela. */
  document.documentElement.classList.add('js');
  var alvos = [].slice.call(document.querySelectorAll('.sobe'));

  function varrer() {
    var alturaTela = window.innerHeight || document.documentElement.clientHeight;
    alvos = alvos.filter(function (a) {
      if (a.classList.contains('visivel')) return false;
      if (a.getBoundingClientRect().top < alturaTela) { a.classList.add('visivel'); return false; }
      return true;
    });
  }

  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visivel'); obs.unobserve(e.target); }
      });
    }, { threshold: 0, rootMargin: '0px 0px -30px 0px' });
    alvos.forEach(function (a) { obs.observe(a); });
  }

  var agendado = false;
  function agendar() {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(function () { agendado = false; varrer(); });
  }
  window.addEventListener('scroll', agendar, { passive: true });
  window.addEventListener('resize', agendar);
  window.addEventListener('load', varrer);
  varrer();
})();
