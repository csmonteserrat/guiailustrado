/* Senha das páginas administrativas.
   Carregado no <head> de cada página de admin. Pede a senha uma vez e
   guarda no navegador (localStorage), então as outras abas e as
   próximas visitas já entram direto. O site é estático e público: isto
   só afasta curiosos. Quem altera o catálogo continua precisando da
   chave do GitHub, como antes.
   Para trocar a senha: rode no terminal
     node -e "console.log(require('crypto').createHash('sha256').update('guiailustrado-admin:NOVASENHA').digest('hex'))"
   e cole o resultado em HASH. Todos terão de digitar a senha nova. */
(function () {
  var SAL = 'guiailustrado-admin:';
  var HASH = '7ce9eb91ef0a8595d916c763a9289f9360f372320d6aadc93d8584ef9be7de37';
  var CHAVE = 'admin-acesso';

  function ler() { try { return localStorage.getItem(CHAVE); } catch (e) { return null; } }
  function gravar(v) { try { localStorage.setItem(CHAVE, v); } catch (e) {} }
  if (ler() === HASH) return;

  /* SHA-256 em JavaScript puro (funciona também abrindo o arquivo direto do computador) */
  function sha256(txt) {
    var K = [], H = [], i, j;
    function primo(n) { for (var d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }
    function frac(x) { return ((x - Math.floor(x)) * 4294967296) | 0; }
    for (i = 2, j = 0; j < 64; i++) if (primo(i)) { if (j < 8) H[j] = frac(Math.pow(i, 1 / 2)); K[j++] = frac(Math.pow(i, 1 / 3)); }
    var b = unescape(encodeURIComponent(txt)), w = [], l = b.length * 8;
    for (i = 0; i < b.length; i++) w[i >> 2] |= b.charCodeAt(i) << (24 - (i % 4) * 8);
    w[l >> 5] |= 0x80 << (24 - l % 32);
    w[((l + 64 >> 9) << 4) + 15] = l;
    function r(x, n) { return (x >>> n) | (x << (32 - n)); }
    for (i = 0; i < w.length; i += 16) {
      var W = [], a = H[0], c = H[1], d = H[2], e = H[3], f = H[4], g = H[5], h = H[6], k = H[7];
      for (j = 0; j < 64; j++) {
        if (j < 16) W[j] = w[i + j] | 0;
        else W[j] = (r(W[j - 2], 17) ^ r(W[j - 2], 19) ^ (W[j - 2] >>> 10)) + W[j - 7] + (r(W[j - 15], 7) ^ r(W[j - 15], 18) ^ (W[j - 15] >>> 3)) + W[j - 16] | 0;
        var t1 = k + (r(f, 6) ^ r(f, 11) ^ r(f, 25)) + ((f & g) ^ (~f & h)) + K[j] + W[j] | 0;
        var t2 = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & c) ^ (a & d) ^ (c & d)) | 0;
        k = h; h = g; g = f; f = e + t1 | 0; e = d; d = c; c = a; a = t1 + t2 | 0;
      }
      H[0] = H[0] + a | 0; H[1] = H[1] + c | 0; H[2] = H[2] + d | 0; H[3] = H[3] + e | 0;
      H[4] = H[4] + f | 0; H[5] = H[5] + g | 0; H[6] = H[6] + h | 0; H[7] = H[7] + k | 0;
    }
    var s = '';
    for (i = 0; i < 8; i++) s += ('00000000' + (H[i] >>> 0).toString(16)).slice(-8);
    return s;
  }

  /* Esconde a página até a senha ser aceita. Visual: fundo de vidro com as
     cores dos blocos do catálogo (as mesmas do admin.css) e o bloco central
     no estilo da tela de bloqueio do Mac. As cores ficam aqui porque nem
     todas as páginas de admin carregam o admin.css. */
  var estilo = document.createElement('style');
  estilo.id = 'senha-estilo';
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
    '#senha-tela .st-campo{position:relative;margin-top:24px}',
    '#senha-tela input{display:block;width:100%;box-sizing:border-box;height:46px;margin:0;border:1px solid var(--st-vidro-borda);border-radius:999px;',
    'padding:0 54px 0 20px;font:inherit;font-size:17px;letter-spacing:.2em;color:var(--st-texto);background:var(--st-vidro);',
    'box-shadow:var(--st-sombra);outline:none;backdrop-filter:blur(24px) saturate(180%);-webkit-backdrop-filter:blur(24px) saturate(180%)}',
    '#senha-tela input::placeholder{letter-spacing:normal;color:var(--st-ter)}',
    '#senha-tela input:focus{border-color:var(--st-acento);box-shadow:0 0 0 4px var(--st-acento-suave),var(--st-sombra)}',
    '#senha-tela .st-seta{position:absolute;right:6px;top:6px;width:34px;height:34px;padding:0;border:0;border-radius:50%;cursor:pointer;',
    'display:flex;align-items:center;justify-content:center;background:var(--st-acento);color:#fff;transition:transform .15s}',
    '#senha-tela .st-seta:active{transform:scale(.92)}',
    '#senha-tela .st-seta svg{width:18px;height:18px;stroke-width:2.4}',
    '#senha-tela .st-dica{margin:14px 0 0;font-size:12.5px;color:var(--st-sec)}',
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

  function montar() {
    var tela = document.createElement('div');
    tela.id = 'senha-tela';
    tela.innerHTML =
      '<form autocomplete="on">' +
      '<div class="st-avatar" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="9.5" rx="2.4"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5"/></svg></div>' +
      '<h1>Área administrativa</h1><p class="st-sub">GT Materiais</p>' +
      '<div class="st-campo"><input type="password" id="senha-campo" name="password" inputmode="numeric" autocomplete="current-password" placeholder="Senha" aria-label="Senha" required>' +
      '<button type="submit" class="st-seta" aria-label="Entrar"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></div>' +
      '<p class="st-erro" role="alert"></p>' +
      '<p class="st-dica">Digite a senha do grupo. Ela fica salva neste navegador.</p></form>';
    document.body.appendChild(tela);
    var campo = tela.querySelector('input'), erro = tela.querySelector('.st-erro'), caixa = tela.querySelector('.st-campo');
    /* Se a senha for digitada em outra aba já aberta, esta libera sozinha */
    window.addEventListener('storage', function (ev) {
      if (ev.key === CHAVE && ev.newValue === HASH) { tela.remove(); estilo.remove(); }
    });
    campo.focus();
    tela.querySelector('form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (sha256(SAL + campo.value) === HASH) {
        gravar(HASH);
        tela.remove();
        estilo.remove();
      } else {
        erro.textContent = 'Senha errada. Tente de novo.';
        caixa.classList.remove('st-treme'); void caixa.offsetWidth; caixa.classList.add('st-treme');
        campo.select();
      }
    });
  }
  if (document.body) montar(); else document.addEventListener('DOMContentLoaded', montar);
})();
