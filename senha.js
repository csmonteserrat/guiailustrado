/* Entrada das páginas administrativas.
   Carregado no <head> de cada página de admin. Em vez de uma senha fixa,
   pede o nome da pessoa e a chave do GitHub (a mesma que publica as
   alterações). A chave é conferida no GitHub na hora: só entra quem tem
   uma chave válida com permissão de escrita no repositório. Depois disso
   nome e chave ficam no navegador (localStorage 'editor-autor' e
   'gh-token', as mesmas que o painel e o editor já usam), então as outras
   abas e as próximas visitas entram direto.
   A cada página aberta a chave é conferida de novo em segundo plano. Se
   ela vencer ou for cancelada, a tela volta a aparecer pedindo outra.
   Se o GitHub não responder (rede bloqueada), quem já entrou antes
   continua entrando.
   Remover a chave em "Gerenciar a chave" também fecha o acesso.
   O site é estático e público: isto protege o painel, não os arquivos
   do repositório, que continuam legíveis no GitHub. */
(function () {
  var DONO = 'csmonteserrat', REPO = 'guiailustrado';
  var CHAVE_TOKEN = 'gh-token', CHAVE_AUTOR = 'editor-autor', CHAVE_OK = 'admin-acesso-gh';
  /* Mesmos nomes da lista PESSOAS do admin.html. Quem não está aqui usa "Outro nome". */
  var NOMES = ['Ana Carolina Oliveira Peres', 'Caio César Borges de Oliveira', 'Fabiana Cunha Bleyer',
    'Ihan Vitor Cardoso', 'Maria Nazaré Gallotti M. Goulart', 'Miguel Cardoso Nora', 'Naiara Cristine da Costa',
    'Valeska Maddalozzo Pivatto'];

  function ler(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function gravar(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function apagar(k) { try { localStorage.removeItem(k); } catch (e) {} }
  apagar('admin-acesso'); /* sobra da senha fixa antiga */

  /* Pergunta ao GitHub se a chave vale e pode escrever no repositório.
     Responde 'ok', 'invalida', 'sem-escrita' ou 'sem-rede'. */
  function conferir(token) {
    return fetch('https://api.github.com/repos/' + DONO + '/' + REPO, {
      headers: { 'Accept': 'application/vnd.github+json', 'Authorization': 'Bearer ' + token,
                 'X-GitHub-Api-Version': '2022-11-28' }, cache: 'no-store'
    }).then(function (r) {
      if (r.status === 401) return 'invalida';
      if (r.status === 403 || r.status === 404) return 'sem-escrita';
      if (!r.ok) return 'sem-rede';
      return r.json().then(function (j) { return j.permissions && j.permissions.push ? 'ok' : 'sem-escrita'; });
    }, function () { return 'sem-rede'; });
  }

  var liberado = ler(CHAVE_OK) === '1' && ler(CHAVE_TOKEN) && ler(CHAVE_AUTOR);
  var estilo, motivoInicial = '';
  if (liberado) {
    /* Já entrou antes: abre direto e confere em segundo plano */
    conferir(ler(CHAVE_TOKEN)).then(function (res) {
      if (res === 'invalida' || res === 'sem-escrita') {
        apagar(CHAVE_OK);
        motivoInicial = res === 'invalida'
          ? 'Sua chave não vale mais (venceu ou foi cancelada). Cole uma chave nova.'
          : 'Sua chave não tem mais permissão de escrita no repositório. Cole outra.';
        bloquear();
      }
    });
    return;
  }
  bloquear();

  function bloquear() {
  estilo = document.createElement('style');
  estilo.id = 'senha-estilo';
  /* Esconde a página até a senha ser aceita. Visual: fundo de vidro com as
     cores dos blocos do catálogo (as mesmas do admin.css) e o bloco central
     no estilo da tela de bloqueio do Mac. As cores ficam aqui porque nem
     todas as páginas de admin carregam o admin.css. */
  estilo.textContent = [
    'body>*:not(#senha-tela){display:none!important}',
    '#senha-tela{--st-texto:#1c2233;--st-sec:#5a6377;--st-ter:#8b93a5;--st-acento:#167f8f;--st-acento-suave:rgba(61,193,211,.22);',
    '--st-erro:#cf4a6d;--st-vidro:rgba(255,255,255,.55);--st-vidro-borda:rgba(255,255,255,.85);--st-fundo:#eef2f6;',
    '--st-sombra:0 2px 6px rgba(28,34,51,.06),0 18px 40px rgba(28,34,51,.12);',
    'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:16px;',
    'font:14px/1.5 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",system-ui,Roboto,Arial,sans-serif;',
    '-webkit-font-smoothing:antialiased;color:var(--st-texto);',
    'background:radial-gradient(circle at 18% 22%,rgba(84,109,229,.35),transparent 40%),',
    'radial-gradient(circle at 82% 18%,rgba(61,193,211,.38),transparent 42%),',
    'radial-gradient(circle at 75% 85%,rgba(217,115,63,.28),transparent 40%),',
    'radial-gradient(circle at 22% 82%,rgba(87,75,144,.30),transparent 42%),var(--st-fundo)}',
    '#senha-tela form{width:100%;max-width:330px;text-align:center;margin:0}',
    '#senha-tela .st-avatar{width:96px;height:96px;margin:0 auto 18px;border-radius:50%;display:flex;align-items:center;justify-content:center;',
    'background:var(--st-vidro);border:1px solid var(--st-vidro-borda);box-shadow:var(--st-sombra);color:var(--st-acento);',
    'backdrop-filter:blur(24px) saturate(180%);-webkit-backdrop-filter:blur(24px) saturate(180%)}',
    '#senha-tela svg{fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round}',
    '#senha-tela .st-avatar svg{width:42px;height:42px;stroke-width:1.7}',
    '#senha-tela h1{font:700 24px/1.15 -apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",system-ui,Roboto,Arial,sans-serif;letter-spacing:-.025em;margin:0;color:var(--st-texto)}',
    '#senha-tela .st-sub{margin:4px 0 0;font-size:14px;font-weight:500;color:var(--st-sec)}',
    '#senha-tela .st-campos{margin-top:24px}#senha-tela .st-campo{position:relative}',
    '#senha-tela input{display:block;width:100%;box-sizing:border-box;height:46px;margin:0;border:1px solid var(--st-vidro-borda);border-radius:999px;',
    'padding:0 54px 0 20px;font:inherit;font-size:17px;letter-spacing:.2em;color:var(--st-texto);background:var(--st-vidro);',
    'box-shadow:var(--st-sombra);outline:none;backdrop-filter:blur(24px) saturate(180%);-webkit-backdrop-filter:blur(24px) saturate(180%)}',
    '#senha-tela input::placeholder{letter-spacing:normal;color:var(--st-ter)}',
    '#senha-tela input:focus{border-color:var(--st-acento);box-shadow:0 0 0 4px var(--st-acento-suave),var(--st-sombra)}',
    '#senha-tela .st-seta{position:absolute;right:6px;top:6px;width:34px;height:34px;padding:0;border:0;border-radius:50%;cursor:pointer;',
    'display:flex;align-items:center;justify-content:center;background:var(--st-acento);color:#fff;transition:transform .15s}',
    '#senha-tela .st-seta:active{transform:scale(.92)}',
    '#senha-tela .st-seta svg{width:18px;height:18px;stroke-width:2.4}',
    '#senha-tela select,#senha-tela .st-nome{display:block;width:100%;box-sizing:border-box;height:46px;margin:0 0 10px;border:1px solid var(--st-vidro-borda);border-radius:999px;',
    'padding:0 20px;font:inherit;font-size:15px;color:var(--st-texto);background:var(--st-vidro);box-shadow:var(--st-sombra);outline:none;',
    '-webkit-appearance:none;appearance:none;backdrop-filter:blur(24px) saturate(180%);-webkit-backdrop-filter:blur(24px) saturate(180%)}',
    '#senha-tela select{background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27%3E%3Cpath d=%27M7 10l5 5 5-5%27 fill=%27none%27 stroke=%27%238b93a5%27 stroke-width=%272%27 stroke-linecap=%27round%27/%3E%3C/svg%3E");',
    'background-repeat:no-repeat;background-position:right 16px center;background-size:18px;padding-right:44px;cursor:pointer}',
    '#senha-tela select:focus,#senha-tela .st-nome:focus{border-color:var(--st-acento);box-shadow:0 0 0 4px var(--st-acento-suave),var(--st-sombra)}',
    '#senha-tela .st-nome.st-oculto{display:none}',
    '#senha-tela input.st-chave{letter-spacing:normal;font-size:15px}',
    '#senha-tela .st-seta:disabled{opacity:.55;cursor:wait}',
    '#senha-tela .st-dica a{color:var(--st-acento);font-weight:600;text-decoration:none}',
    '#senha-tela .st-dica{margin:14px 0 0;font-size:12.5px;color:var(--st-sec)}',
    '#senha-tela .st-erro.st-espera{color:var(--st-sec)}',
    '#senha-tela .st-erro{margin:10px 0 0;min-height:20px;font-size:13px;font-weight:600;color:var(--st-erro)}',
    '#senha-tela .st-treme{animation:st-treme .35s}',
    '@keyframes st-treme{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}',
    '@media (prefers-reduced-motion:reduce){#senha-tela .st-treme{animation:none}}',
    '@media (prefers-color-scheme:dark){#senha-tela{--st-texto:#e9edf5;--st-sec:#a7b0c2;--st-ter:#7d879b;--st-acento:#3dc1d3;',
    '--st-acento-suave:rgba(61,193,211,.25);--st-erro:#f07a98;--st-vidro:rgba(40,46,60,.55);--st-vidro-borda:rgba(255,255,255,.12);--st-fundo:#12161f;',
    '--st-sombra:0 2px 6px rgba(0,0,0,.3),0 18px 40px rgba(0,0,0,.35)}',
    '#senha-tela .st-seta{color:#0d1b22}}'
  ].join('');
  document.head.appendChild(estilo);
  if (document.body) montar(); else document.addEventListener('DOMContentLoaded', montar);
  }

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function montar() {
    if (document.getElementById('senha-tela')) return;
    var autor = ler(CHAVE_AUTOR), naLista = NOMES.indexOf(autor) >= 0;
    var tela = document.createElement('div');
    tela.id = 'senha-tela';
    tela.innerHTML =
      '<form autocomplete="off">' +
      '<div class="st-avatar" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="9.5" rx="2.4"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/></svg></div>' +
      '<h1>Área administrativa</h1><p class="st-sub">GT Materiais</p>' +
      '<div class="st-campos">' +
      '<select aria-label="Seu nome" required><option value="">Seu nome</option>' +
      NOMES.map(function (n) { return '<option' + (n === autor ? ' selected' : '') + '>' + esc(n) + '</option>'; }).join('') +
      '<option value="__outro"' + (autor && !naLista ? ' selected' : '') + '>Outro nome...</option></select>' +
      '<input type="text" class="st-nome' + (autor && !naLista ? '' : ' st-oculto') + '" placeholder="Nome e sobrenome" aria-label="Nome e sobrenome" value="' + (naLista ? '' : esc(autor)) + '">' +
      '<div class="st-campo"><input type="password" class="st-chave" placeholder="Chave do GitHub" aria-label="Chave do GitHub" spellcheck="false" autocapitalize="off" required>' +
      '<button type="submit" class="st-seta" aria-label="Entrar"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div></div>' +
      '<p class="st-erro" role="alert"></p>' +
      '<p class="st-dica">Use a chave do GitHub do grupo, a mesma que publica as alterações. O nome e a chave ficam salvos neste navegador.</p></form>';
    document.body.appendChild(tela);
    var sel = tela.querySelector('select'), outro = tela.querySelector('.st-nome'),
        campo = tela.querySelector('.st-chave'), bt = tela.querySelector('.st-seta'),
        erro = tela.querySelector('.st-erro'), caixa = tela.querySelector('.st-campos');
    function avisar(t, espera) {
      erro.textContent = t; erro.classList.toggle('st-espera', !!espera);
      if (!espera) { caixa.classList.remove('st-treme'); void caixa.offsetWidth; caixa.classList.add('st-treme'); }
    }
    if (motivoInicial) avisar(motivoInicial, true);
    sel.addEventListener('change', function () {
      outro.classList.toggle('st-oculto', sel.value !== '__outro');
      (sel.value === '__outro' ? outro : campo).focus();
    });
    /* Se entrar em outra aba já aberta, esta libera sozinha */
    window.addEventListener('storage', function (ev) {
      if (ev.key === CHAVE_OK && ev.newValue === '1') location.reload();
    });
    (sel.value ? campo : sel).focus();
    tela.querySelector('form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var nome = (sel.value === '__outro' ? outro.value : sel.value).trim();
      var token = campo.value.trim();
      if (!nome) { avisar('Escolha o seu nome.'); (sel.value === '__outro' ? outro : sel).focus(); return; }
      if (!token) { avisar('Cole a chave do GitHub.'); campo.focus(); return; }
      bt.disabled = true;
      avisar('Conferindo a chave no GitHub...', true);
      conferir(token).then(function (res) {
        bt.disabled = false;
        if (res === 'ok') {
          gravar(CHAVE_AUTOR, nome); gravar(CHAVE_TOKEN, token); gravar(CHAVE_OK, '1');
          /* Recarrega para a página já abrir sabendo o nome e a chave
             (ela leu o navegador antes de a chave ser salva). */
          avisar('Entrando...', true);
          location.reload();
        } else if (res === 'invalida') {
          avisar('O GitHub não reconheceu esta chave. Ela pode estar incompleta, vencida ou cancelada.'); campo.select();
        } else if (res === 'sem-escrita') {
          avisar('Esta chave não tem permissão de escrita no catálogo.'); campo.select();
        } else {
          avisar('Não consegui falar com o GitHub. Verifique a internet e tente de novo.');
        }
      });
    });
  }
})();
