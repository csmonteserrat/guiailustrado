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

  /* Esconde a página até a senha ser aceita */
  var estilo = document.createElement('style');
  estilo.id = 'senha-estilo';
  estilo.textContent =
    'body>*:not(#senha-tela){display:none!important}' +
    '#senha-tela{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;' +
    'background:#f4f3ef;font:16px/1.4 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;color:#1b1b1b;z-index:2147483647}' +
    '#senha-tela form{background:#fff;border-radius:14px;box-shadow:0 6px 30px rgba(0,0,0,.08);padding:28px;width:100%;max-width:340px}' +
    '#senha-tela h1{font-size:20px;margin:0 0 6px}#senha-tela p{margin:0 0 16px;color:#555;font-size:14px}' +
    '#senha-tela input{width:100%;box-sizing:border-box;font:inherit;font-size:18px;padding:10px 12px;border:1.5px solid #bbb;border-radius:9px;letter-spacing:.15em}' +
    '#senha-tela input:focus{outline:none;border-color:#1b1b1b}' +
    '#senha-tela button{margin-top:12px;width:100%;font:inherit;font-weight:600;padding:10px;border:0;border-radius:9px;background:#1b1b1b;color:#fff;cursor:pointer}' +
    '#senha-tela .erro{color:#a02a14;font-size:14px;min-height:20px;margin:8px 0 0}' +
    '@media (prefers-color-scheme:dark){#senha-tela{background:#151515;color:#eee}#senha-tela form{background:#222}' +
    '#senha-tela p{color:#aaa}#senha-tela input{background:#151515;color:#eee;border-color:#555}#senha-tela input:focus{border-color:#eee}' +
    '#senha-tela button{background:#eee;color:#151515}}';
  document.head.appendChild(estilo);

  function montar() {
    var tela = document.createElement('div');
    tela.id = 'senha-tela';
    tela.innerHTML =
      '<form autocomplete="on"><h1>Área administrativa</h1>' +
      '<p>Digite a senha do grupo. Ela fica salva neste navegador.</p>' +
      '<input type="password" id="senha-campo" name="password" inputmode="numeric" autocomplete="current-password" aria-label="Senha" required>' +
      '<button type="submit">Entrar</button><p class="erro" role="alert"></p></form>';
    document.body.appendChild(tela);
    var campo = tela.querySelector('input'), erro = tela.querySelector('.erro');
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
        campo.select();
      }
    });
  }
  if (document.body) montar(); else document.addEventListener('DOMContentLoaded', montar);
})();
