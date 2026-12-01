// Gera o site inteiro da MURAM a partir dos dados raspados do site atual deles.
// Nada aqui e inventado: nomes de projeto, categorias, formacoes da equipe, endereco, telefone,
// e-mail, CAU e o lema sao os do site original (muramarquitetura.com.br).
//
//   node build.js
//
// Paginas geradas: index, quem-somos, projetos, uma por categoria, clientes, contato
// e uma por projeto (com galeria quando as fotos daquele projeto foram baixadas).

const fs = require('fs');
const path = require('path');

const AQUI = __dirname;
const ler = n => JSON.parse(fs.readFileSync(path.join(AQUI, n), 'utf8'));

const projetos = ler('dados-projetos.json');
const equipe = ler('dados-equipe.json');
const galerias = fs.existsSync(path.join(AQUI, 'dados-galerias.json')) ? ler('dados-galerias.json') : [];
const logoSvg = fs.readFileSync(path.join(AQUI, 'img', 'logo-0.svg'), 'utf8').trim();
const zapSvg = fs.readFileSync(path.join(AQUI, 'img', 'logo-1.svg'), 'utf8').trim();
const logos = fs.readdirSync(path.join(AQUI, 'img', 'clientes')).filter(f => /\.(png|jpg|jpeg)$/i.test(f));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const CATEGORIAS = ['Comerciais', 'Institucionais', 'Interiores', 'Residenciais'];
const ZAP = 'https://api.whatsapp.com/send/?phone=555197612170';
const FACE = 'https://pt-br.facebook.com/muramarquitetura';
const INSTA = 'https://www.instagram.com/explore/locations/1003154571/muram-arquitetura/?hl=pt';
const RODAPE_TXT = 'Av. Benjamin Constant, 1126 - sala 908 · Centro · Lajeado · RS · 51 99761 2170';

// Cada projeto ganha a sua pagina. O slug vem da url do site atual deles.
projetos.forEach(p => {
    p.slug = p.url.replace(/\/$/, '').split('/').pop();
    p.pagina = 'projeto-' + p.slug + '.html';
    const g = galerias.find(x => x.slug === p.slug);
    p.fotos = g ? g.fotos : [];
});

/* ---------------------------------------------------------------- peças comuns */

function cabeca(o) {
    const base = o.nivel || '';
    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(o.titulo)}</title>
<meta name="description" content="${esc(o.desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="MURAM Arquitetura">
<meta property="og:title" content="${esc(o.titulo)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:image" content="https://www.muramarquitetura.com.br/wp-content/uploads/md2015-10-18-1008481.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(o.titulo)}">
<meta name="twitter:description" content="${esc(o.desc)}">
<meta name="theme-color" content="#111111">
<link rel="icon" href="${base}img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Oxygen:wght@300;400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${base}styles.css">
${o.schema || ''}</head>
<body>
<a class="pular" href="#conteudo">Pular para o conteúdo</a>

<header class="topo">
  <div class="wrap">
    <a class="marca" href="${base}index.html" aria-label="MURAM Arquitetura, página inicial">
      ${logoSvg}
      <small>arquitetura · lajeado rs</small>
    </a>
    <button class="abrir" type="button" aria-label="Abrir menu" aria-expanded="false" aria-controls="menu"><span></span><span></span><span></span></button>
    <nav class="menu" id="menu" aria-label="Menu principal">
      <a href="${base}quem-somos.html"${o.aqui === 'quem' ? ' aria-current="page"' : ''}>quem somos</a>
      <div class="pai">
        <a href="${base}projetos.html"${o.aqui === 'projetos' ? ' aria-current="page"' : ''}>projetos</a>
        <ul>
          ${CATEGORIAS.map(c => `<li><a href="${base}${slug(c)}.html">${c.toLowerCase()}</a></li>`).join('\n          ')}
        </ul>
      </div>
      <a href="${base}clientes.html"${o.aqui === 'clientes' ? ' aria-current="page"' : ''}>clientes</a>
      <a href="${base}contato.html"${o.aqui === 'contato' ? ' aria-current="page"' : ''}>contato</a>
    </nav>
  </div>
</header>
`;
}

function contatoSecao(base) {
    return `
  <section class="secao escuro" id="contato">
    <div class="wrap">
      <h2 class="titulo sobe">fale <span>conosco</span></h2>
      <div class="colunas">
        <div class="sobe">
          <h4>ENDEREÇO</h4>
          <p>Av. Benjamin Constant<br>Nº 1126, sala 908<br>Hickmann Select<br>Centro - Lajeado/RS</p>
        </div>
        <div class="sobe">
          <h4>CONTATO</h4>
          <a class="destaque" href="tel:+5551997612170">51 99761 2170</a><br>
          <a href="mailto:contato@muramarquitetura.com.br">contato@muramarquitetura.com.br</a><br>
          <a class="btn vazado" style="margin-top:22px" href="${ZAP}" target="_blank" rel="noopener">falar no whatsapp</a>
        </div>
        <div class="sobe">
          <h4>RESPONSÁVEIS TÉCNICAS</h4>
          <p>Adriana Nunes Machado<br><span class="nota">Arquiteta - CAU A56748-5</span></p>
          <p style="margin-top:14px">Camila Cima Ahlert<br><span class="nota">Arquiteta - CAU A93704-5</span></p>
        </div>
      </div>
    </div>
  </section>
`;
}

function pe(base) {
    return `
<footer class="rodape">
  <div class="wrap">
    <span>${RODAPE_TXT}</span>
    <span><a href="${FACE}" target="_blank" rel="noopener">facebook</a> · <a href="${INSTA}" target="_blank" rel="noopener">instagram</a></span>
  </div>
</footer>

<a class="zap" href="${ZAP}" target="_blank" rel="noopener" aria-label="Falar no WhatsApp">${zapSvg}</a>
<script src="${base}script.js"></script>
</body>
</html>
`;
}

function cartao(p, base, i) {
    // o indice escalona a entrada, para a grade aparecer em cascata em vez de um bloco so
    const atraso = typeof i === 'number' ? ` style="--d:${(i % 6) * 70}ms"` : '';
    return `        <a class="cartao sobe" href="${base}${p.pagina}"${atraso}>
          <div class="moldura"><img src="${base}${esc(p.img)}" alt="${esc(p.nome)}, projeto ${p.cat.toLowerCase()} da MURAM Arquitetura" loading="lazy" width="960" height="720"></div>
          <span class="nome"><span>${esc(p.cat)}</span><b>${esc(p.nome)}</b></span>
        </a>`;
}

// O banner das paginas internas: a mesma foto grande sob o mesmo nav branco da home,
// para que a caixa da marca e o menu funcionem igual em todas as paginas.
function folha(o) {
    return `
<section class="folha">
  <img src="${esc(o.foto)}" alt="${esc(o.fotoAlt)}" width="1920" height="900">
  <div class="veu"></div>
  <div class="wrap">
    <p class="trilha"><a href="${o.base}index.html">início</a>${o.trilha || ''}</p>
    <h1>${o.h1}</h1>
    ${o.texto ? `<p>${o.texto}</p>` : ''}
  </div>
</section>
`;
}

/* ---------------------------------------------------------------- index */

const destaques = ['Colégio Madre Bárbara', 'Casa EJ', 'La Viva Semijoias', 'Apê LP', 'Casa 351', 'Lumê Acessórios']
    .map(n => projetos.find(p => p.nome === n)).filter(Boolean);

const abertura = [
    { img: 'img/galeria/muram-residencia-guapore-42-1920x800.jpg', nome: 'Casa 351', cat: 'Interiores' },
    { img: 'img/galeria/muram-pacote-abril-18-1920x800.jpg', nome: 'Casa NL', cat: 'Interiores' },
    { img: 'img/projetos/muram-la-viva-3-scaled.jpg', nome: 'La Viva Semijoias', cat: 'Comerciais' }
];

const SCHEMA = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "ArchitecturalService",
  "name": "MURAM Arquitetura",
  "url": "https://www.muramarquitetura.com.br/",
  "telephone": "+55 51 99761 2170",
  "email": "contato@muramarquitetura.com.br",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "Av. Benjamin Constant, 1126, sala 908, Hickmann Select",
    "addressLocality": "Lajeado",
    "addressRegion": "RS",
    "postalCode": "95900-104",
    "addressCountry": "BR"
  },
  "sameAs": ["${FACE}"]
}
</script>
`;

let html = cabeca({
    titulo: 'MURAM Arquitetura | Projetos residenciais, comerciais e institucionais em Lajeado RS',
    desc: 'Escritório de arquitetura em Lajeado, RS. Há 15 anos desenvolvendo projetos residenciais, de interiores, comerciais e corporativos.',
    schema: SCHEMA, aqui: 'inicio'
});

html += `
<section class="capa" id="inicio">
${abertura.map((q, i) => `  <div class="quadro${i === 0 ? ' ativo' : ''}" data-nome="${esc(q.nome)}" data-cat="${esc(q.cat)}">
    <img src="${q.img}" alt="${esc(q.nome)}, projeto da MURAM Arquitetura" ${i === 0 ? '' : 'loading="lazy" '}width="1920" height="1080">
  </div>`).join('\n')}
  <div class="veu"></div>
  <div class="wrap">
    <h1>muram</h1>
    <p class="lema">arquitetura sensível<br>dobra precisa<br>espaço que acolhe</p>
    <div class="pe">
      <div class="acoes">
        <a class="btn claro" href="projetos.html">ver os projetos</a>
        <a class="btn vazado" href="contato.html">falar com o escritório</a>
      </div>
      <div class="acoes">
        <p class="rotulo"><span id="rotulo-cat">${esc(abertura[0].cat)}</span><b id="rotulo-nome">${esc(abertura[0].nome)}</b></p>
        <div class="passos">
          <button type="button" data-passo="-1" aria-label="Projeto anterior">&#8249;</button>
          <button type="button" data-passo="1" aria-label="Próximo projeto">&#8250;</button>
        </div>
      </div>
    </div>
  </div>
</section>

<main id="conteudo">

  <section class="secao">
    <div class="wrap">
      <h2 class="titulo sobe">quem <span>somos</span></h2>
      <div class="par">
        <div class="sobe">
          <p>Ao longo dos últimos 15 anos aprimoramos nosso método de desenvolvimento de projetos residenciais, de interiores, comerciais e corporativos, assumindo desafios com nossos clientes e concretizando suas ideias.</p>
          <p>Somos assim, incansáveis e plurais nas soluções, mas constantes nos resultados e no atendimento. Nossa equipe, formada por arquitetos, se reinventa a cada projeto, conectando tendências e criando novas experiências.</p>
          <div class="numeros">
            <div><b>15</b><span>anos de método</span></div>
            <div><b>${projetos.length}</b><span>projetos publicados</span></div>
            <div><b>${equipe.length}</b><span>na equipe</span></div>
          </div>
          <p style="margin-top:28px"><a class="btn escuro" href="quem-somos.html">conhecer a equipe</a></p>
        </div>
        <img class="sobe" src="img/projetos/OF-MuramArquitetura-95-960x440.jpg" alt="Entrada do Colégio Madre Bárbara, projeto institucional da MURAM Arquitetura" loading="lazy" width="960" height="720">
      </div>
    </div>
  </section>

  <section class="secao cinza">
    <div class="wrap">
      <div class="topo-secao sobe">
        <h2 class="titulo">nossos <span>projetos</span></h2>
        <a class="link-mais" href="projetos.html">ver os ${projetos.length} projetos</a>
      </div>
      <div class="grade">
${destaques.map((p, i) => cartao(p, '', i)).join('\n')}
      </div>
    </div>
  </section>

  <section class="faixa-cheia">
    <img src="img/galeria/muram-pacote-abril-18-1920x800.jpg" alt="Casa NL, projeto de interiores da MURAM Arquitetura" loading="lazy" width="1920" height="800">
    <div class="veu"></div>
    <div class="wrap">
      <p class="rotulo">Interiores<b>Casa NL</b></p>
      <h2>quinze anos de projeto em Lajeado e região</h2>
      <p>Residenciais, de interiores, comerciais e corporativos.</p>
      <a class="btn claro" href="projetos.html">ver os ${projetos.length} projetos</a>
    </div>
  </section>

  <section class="secao cinza">
    <div class="wrap">
      <div class="topo-secao sobe">
        <h2 class="titulo">nossos <span>clientes</span></h2>
        <a class="link-mais" href="clientes.html">ver todos</a>
      </div>
      <div class="logos sobe">
${logos.slice(0, 10).map((f, i) => `        <div class="sobe" style="--d:${(i % 10) * 45}ms"><img src="img/clientes/${esc(f)}" alt="Cliente da MURAM Arquitetura" loading="lazy"></div>`).join('\n')}
      </div>
    </div>
  </section>

${contatoSecao('')}
</main>
${pe('')}`;

function ficha(m, base, i) {
    const atraso = typeof i === 'number' ? ` style="--d:${(i % 3) * 90}ms"` : '';
    return `        <article class="ficha sobe"${atraso}>
          <img src="${base}${esc(m.img)}" alt="${esc(m.nome)}" loading="lazy" width="680" height="906">
          <div class="dentro">
            <h3>${esc(m.nome)}</h3>
            ${m.cau ? `<span class="cau">${esc(m.cau)}</span>` : ''}
            <ul>${m.form.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
          </div>
        </article>`;
}

const paginas = { 'index.html': html };

/* ---------------------------------------------------------------- quem somos */

paginas['quem-somos.html'] = cabeca({
    titulo: 'Quem somos | MURAM Arquitetura',
    desc: 'A equipe da MURAM Arquitetura, em Lajeado RS: arquitetos e arquitetas com 15 anos de método em projetos residenciais, de interiores, comerciais e corporativos.',
    aqui: 'quem'
}) + folha({
    base: '', trilha: ' · quem somos', h1: 'quem <span>somos</span>',
    foto: 'img/galeria/Casa-EJ-Interior-Muram-Arquitetura-23-1-1920x800.jpg',
    fotoAlt: 'Interior da Casa EJ, projeto da MURAM Arquitetura',
    texto: 'Ao longo dos últimos 15 anos aprimoramos nosso método de desenvolvimento de projetos residenciais, de interiores, comerciais e corporativos, assumindo desafios com nossos clientes e concretizando suas ideias.'
}) + `
<main id="conteudo">
  <section class="secao">
    <div class="wrap">
      <div class="par">
        <div class="sobe">
          <p>Somos assim, incansáveis e plurais nas soluções, mas constantes nos resultados e no atendimento. Nossa equipe, formada por arquitetos, se reinventa a cada projeto, conectando tendências e criando novas experiências.</p>
          <div class="numeros">
            <div><b>15</b><span>anos de método</span></div>
            <div><b>${projetos.length}</b><span>projetos publicados</span></div>
            <div><b>${equipe.length}</b><span>na equipe</span></div>
          </div>
        </div>
        <img class="sobe" src="img/galeria/muram-residencia-guapore-43-960x640.jpg" alt="Casa 351, projeto da MURAM Arquitetura" loading="lazy" width="960" height="640">
      </div>
    </div>
  </section>

  <section class="secao cinza">
    <div class="wrap">
      <h2 class="titulo sobe">o que <span>projetamos</span></h2>
      <div class="grade quatro">
${CATEGORIAS.map(c => {
        const n = projetos.filter(p => p.cat === c).length;
        const capa = projetos.find(p => p.cat === c);
        return `        <a class="cartao sobe" href="${slug(c)}.html" style="--d:${CATEGORIAS.indexOf(c) * 70}ms">
          <div class="moldura"><img src="${esc(capa.img)}" alt="Projetos ${c.toLowerCase()} da MURAM Arquitetura" loading="lazy" width="960" height="720"></div>
          <span class="nome"><span>${n} ${n === 1 ? 'projeto' : 'projetos'}</span><b>${c}</b></span>
        </a>`;
    }).join('\n')}
      </div>
    </div>
  </section>

  <section class="secao">
    <div class="wrap">
      <h2 class="titulo sobe">a <span>equipe</span></h2>
      <div class="fichas">
${equipe.map((m, i) => ficha(m, '', i)).join('\n')}
      </div>
    </div>
  </section>

${contatoSecao('')}
</main>
${pe('')}`;

/* ---------------------------------------------------------------- projetos e categorias */

function paginaLista(o) {
    const lista = o.cat ? projetos.filter(p => p.cat === o.cat) : projetos;
    const filtros = [`        <a href="projetos.html"${!o.cat ? ' aria-current="page"' : ''}>todos</a>`]
        .concat(CATEGORIAS.map(c => `        <a href="${slug(c)}.html"${o.cat === c ? ' aria-current="page"' : ''}>${c.toLowerCase()}</a>`))
        .join('\n');
    const capa = lista[0];
    return cabeca({ titulo: o.titulo, desc: o.desc, aqui: 'projetos' })
        + folha({
            base: '',
            trilha: ' · ' + (o.cat ? `<a href="projetos.html">projetos</a> · ${o.cat.toLowerCase()}` : 'projetos'),
            h1: o.h1, texto: o.texto,
            foto: o.foto || capa.img,
            fotoAlt: `${capa.nome}, projeto da MURAM Arquitetura`
        })
        + `
<main id="conteudo">
  <section class="secao">
    <div class="wrap">
      <nav class="filtros" aria-label="Categorias de projeto">
${filtros}
      </nav>
      <div class="grade">
${lista.map((p, i) => cartao(p, '', i)).join('\n')}
      </div>
    </div>
  </section>
${contatoSecao('')}
</main>
${pe('')}`;
}

paginas['projetos.html'] = paginaLista({
    titulo: 'Projetos | MURAM Arquitetura',
    desc: `Os ${projetos.length} projetos da MURAM Arquitetura: residenciais, de interiores, comerciais e institucionais, em Lajeado e região.`,
    h1: 'nossos <span>projetos</span>',
    foto: 'img/projetos/OF-MuramArquitetura-95-960x440.jpg',
    texto: CATEGORIAS.map(c => `${projetos.filter(p => p.cat === c).length} ${c.toLowerCase()}`).join(' · ')
});

CATEGORIAS.forEach(c => {
    const n = projetos.filter(p => p.cat === c).length;
    paginas[slug(c) + '.html'] = paginaLista({
        cat: c,
        titulo: `Projetos ${c.toLowerCase()} | MURAM Arquitetura`,
        desc: `Projetos ${c.toLowerCase()} da MURAM Arquitetura, escritório de arquitetura em Lajeado, RS.`,
        h1: `projetos <span>${c.toLowerCase()}</span>`,
        texto: `${n} ${n === 1 ? 'projeto publicado' : 'projetos publicados'} nesta categoria.`
    });
});

/* ---------------------------------------------------------------- clientes */

paginas['clientes.html'] = cabeca({
    titulo: 'Clientes | MURAM Arquitetura',
    desc: 'Empresas e instituições que já projetaram com a MURAM Arquitetura, em Lajeado e região.',
    aqui: 'clientes'
}) + folha({
    base: '', trilha: ' · clientes', h1: 'nossos <span>clientes</span>',
    foto: 'img/projetos/OF-MuramArquitetura-371-960x440.jpg',
    fotoAlt: 'Construtora Fauri, projeto comercial da MURAM Arquitetura',
    texto: `${logos.length} marcas e instituições que já projetaram com a MURAM.`
}) + `
<main id="conteudo">
  <section class="secao">
    <div class="wrap">
      <div class="logos sobe">
${logos.map((f, i) => `        <div class="sobe" style="--d:${(i % 10) * 45}ms"><img src="img/clientes/${esc(f)}" alt="Cliente da MURAM Arquitetura" loading="lazy"></div>`).join('\n')}
      </div>
    </div>
  </section>

  <section class="secao cinza">
    <div class="wrap">
      <div class="topo-secao sobe">
        <h2 class="titulo">projetos <span>comerciais</span></h2>
        <a class="link-mais" href="comerciais.html">ver todos</a>
      </div>
      <div class="grade">
${projetos.filter(p => p.cat === 'Comerciais').slice(0, 3).map((p, i) => cartao(p, '', i)).join('\n')}
      </div>
    </div>
  </section>

${contatoSecao('')}
</main>
${pe('')}`;

/* ---------------------------------------------------------------- contato */

paginas['contato.html'] = cabeca({
    titulo: 'Contato | MURAM Arquitetura',
    desc: 'Av. Benjamin Constant, 1126, sala 908, Centro, Lajeado RS. Telefone 51 99761 2170, contato@muramarquitetura.com.br.',
    aqui: 'contato'
}) + folha({
    base: '', trilha: ' · contato', h1: 'fale <span>conosco</span>',
    foto: 'img/projetos/anuario-arq-2023-muram-escritorio-1-960x440.jpg',
    fotoAlt: 'Tomazi Advocacia, projeto comercial da MURAM Arquitetura',
    texto: 'Av. Benjamin Constant, 1126, sala 908, Hickmann Select. Centro, Lajeado/RS.'
}) + `
<main id="conteudo">

  <section class="secao escuro">
    <div class="wrap">
      <div class="contato-par">
        <div class="sobe">
          <div class="linha">
            <h4>TELEFONE</h4>
            <a class="tel" href="tel:+5551997612170">51 99761 2170</a>
          </div>
          <div class="linha">
            <h4>E-MAIL</h4>
            <a class="email" href="mailto:contato@muramarquitetura.com.br">contato@muramarquitetura.com.br</a>
          </div>
          <div class="linha">
            <h4>REDES</h4>
            <div class="redes">
              <a class="btn vazado" href="${ZAP}" target="_blank" rel="noopener">whatsapp</a>
              <a class="btn vazado" href="${FACE}" target="_blank" rel="noopener">facebook</a>
              <a class="btn vazado" href="${INSTA}" target="_blank" rel="noopener">instagram</a>
            </div>
          </div>
        </div>
        <div class="sobe">
          <div class="linha">
            <h4>ENDEREÇO</h4>
            <address>Av. Benjamin Constant<br>Nº 1126, sala 908<br>Hickmann Select<br>Centro - Lajeado/RS</address>
          </div>
          <div class="linha">
            <h4>RESPONSÁVEIS TÉCNICAS</h4>
            <p class="tecnica"><b>Adriana Nunes Machado</b><span>Arquiteta - CAU A56748-5</span></p>
            <p class="tecnica"><b>Camila Cima Ahlert</b><span>Arquiteta - CAU A93704-5</span></p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="secao">
    <div class="wrap">
      <div class="topo-secao sobe">
        <h2 class="titulo">nossos <span>projetos</span></h2>
        <a class="link-mais" href="projetos.html">ver os ${projetos.length} projetos</a>
      </div>
      <div class="grade">
${['Casa 351', 'La Viva Semijoias', 'Colégio Madre Bárbara', 'Casa NL', 'Apê LP', 'Casa GD'].map(n => projetos.find(p => p.nome === n)).filter(Boolean).map((p, i) => cartao(p, '', i)).join('\n')}
      </div>
    </div>
  </section>
</main>
${pe('')}`;

/* ---------------------------------------------------------------- páginas de projeto */

projetos.forEach((p, i) => {
    const antes = projetos[(i - 1 + projetos.length) % projetos.length];
    const depois = projetos[(i + 1) % projetos.length];
    const fotos = p.fotos.length ? p.fotos : null;
    const corpo = fotos
        // Cada foto e um botao: abre o visualizador e funciona pelo teclado.
        ? `      <div class="galeria" data-galeria data-nome="${esc(p.nome)}">
${fotos.map((f, n) => `        <button class="foto sobe${n % 5 === 0 ? ' larga' : ''}" type="button" style="--d:${(n % 4) * 80}ms" aria-label="Abrir imagem ${n + 1} de ${fotos.length}">
          <img src="img/galeria/${esc(f)}" alt="${esc(p.nome)}, imagem ${n + 1}" loading="lazy">
        </button>`).join('\n')}
      </div>`
        : `      <img src="${esc(p.img)}" alt="${esc(p.nome)}, projeto ${p.cat.toLowerCase()} da MURAM Arquitetura" width="960" height="440" style="width:100%">`;

    paginas[p.pagina] = cabeca({
        titulo: `${p.nome} | MURAM Arquitetura`,
        desc: `${p.nome}, projeto ${p.cat.toLowerCase()} da MURAM Arquitetura, escritório de arquitetura em Lajeado, RS.`,
        aqui: 'projetos'
    }) + folha({
        base: '',
        trilha: ` · <a href="projetos.html">projetos</a> · <a href="${slug(p.cat)}.html">${p.cat.toLowerCase()}</a>`,
        h1: esc(p.nome),
        foto: p.img,
        fotoAlt: `${p.nome}, projeto ${p.cat.toLowerCase()} da MURAM Arquitetura`,
        texto: `${p.fotos.length} ${p.fotos.length === 1 ? 'imagem' : 'imagens'} do projeto.`
    }) + `
<main id="conteudo">
  <section class="secao">
    <div class="wrap">
      <div class="ficha-projeto sobe">
        <div><h4>CATEGORIA</h4><p>${esc(p.cat)}</p></div>
        <div><h4>ESCRITÓRIO</h4><p>MURAM Arquitetura · Lajeado/RS</p></div>
        <div><h4>FALAR SOBRE UM PROJETO</h4><p><a class="btn escuro" href="${ZAP}" target="_blank" rel="noopener">falar no whatsapp</a></p></div>
      </div>
${corpo}
      <div class="vizinhos" style="margin-top:var(--faixa)">
        <a class="link-mais" href="${antes.pagina}">&#8249; ${esc(antes.nome)}</a>
        <a class="link-mais" href="${depois.pagina}">${esc(depois.nome)} &#8250;</a>
      </div>
    </div>
  </section>

  <section class="secao cinza">
    <div class="wrap">
      <div class="topo-secao sobe">
        <h2 class="titulo">outros <span>${p.cat.toLowerCase()}</span></h2>
        <a class="link-mais" href="${slug(p.cat)}.html">ver a categoria</a>
      </div>
      <div class="grade">
${projetos.filter(x => x.cat === p.cat && x.slug !== p.slug).slice(0, 3).map((x, i) => cartao(x, '', i)).join('\n')}
      </div>
    </div>
  </section>

${contatoSecao('')}
</main>
${pe('')}`;
});

/* ---------------------------------------------------------------- grava */

let n = 0;
for (const [nome, conteudo] of Object.entries(paginas)) {
    fs.writeFileSync(path.join(AQUI, nome), conteudo, 'utf8');
    n++;
}
const comGaleria = projetos.filter(p => p.fotos.length).length;
console.log(`${n} páginas geradas · ${projetos.length} projetos (${comGaleria} com galeria) · ${equipe.length} na equipe · ${logos.length} logos`);
