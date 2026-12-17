const SHOW_LOG = /[?&]log=1(?:&|$)/.test(location.search);

const logger = {
  verbose: SHOW_LOG,

  init() {
    this.console = document.getElementById('console');
    if (SHOW_LOG && !this.console) {
      this.console = document.createElement('pre');
      this.console.id = 'console';
      this.console.style.cssText = 'position:fixed;z-index:99999;left:2%;right:2%;bottom:2%;max-height:42%;overflow:auto;white-space:pre-wrap;background:rgba(0,0,0,.92);color:#7CFF9B;border:2px solid #35d06f;padding:10px;font:14px monospace;';
      (document.body || document.documentElement).appendChild(this.console);
    }
    if (!SHOW_LOG) {
      try {
        if (this.console) {
          this.console.setAttribute(
            'style',
            'position:absolute;left:-9999px;top:-9999px;width:1px;height:1px;' +
              'overflow:hidden;opacity:0;pointer-events:none;',
          );
        }
      } catch (e) {}
    }
  },
  info(msg) {
    this.log('[+]', String(msg));
  },
  error(msg) {
    this.log('[-]', String(msg));
  },
  debug(msg) {
    if (this.verbose) this.log('[*]', String(msg));
  },
  log(prefix, msg) {
    if (!SHOW_LOG || !this.console) return;
    this.console.append(prefix + ' ' + String(msg).replace(/\n/g, '\n' + prefix + ' ') + '\n');
    this.console.scrollTop = this.console.scrollHeight;
  },
};

function hostOk() {
  var m = document.getElementById("msgs") || document.getElementById("msg");
  if (m) {
    m.textContent = "Alhamdulillah Berhasil Sanak. Mau Tambah Game? Hubungi Rozy Games Sanak!";
    m.style.color = "#35d06f";
  }
}
function hostFail() {
  var m = document.getElementById("msgs") || document.getElementById("msg");
  if (m) {
    m.textContent = "Goldhen Gagal Aktif Sanak!! Biaso Du Sanak Restart Sajo PS4 Liek";
    m.style.color = "#ff6b6b";
    m.style.textAlign = "center";
    m.style.fontWeight = "bold";
  }
}
function hostAlready() {
  var m = document.getElementById("msgs") || document.getElementById("msg");
  if (m) m.textContent = "Alhamdulillah Berhasil Sanak. Mau Tambah Game? Hubungi Rozy Games Sanak!";
}

window.onerror = function (message, source, line, column, error) {
  var msg = message;
  if (error && error.stack) msg += '\n' + error.stack;
  else msg += '\n@' + source + ':' + line + ':' + column;
  logger.error(msg);
  hostFail();
  return true;
};

window.onunhandledrejection = function (event) {
  var err = event.reason;
  var msg = err && err.message ? err.message : String(err);
  if (err && err.stack) msg += '\n' + err.stack;
  logger.error(msg);
  hostFail();
};

function load_script(src) {
  return new Promise(function (resolve, reject) {
    var script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = function () {
      reject(new Error('Failed to load script: ' + src));
    };
    document.head.appendChild(script);
  });
}

async function load_file(src) {
  logger.info('Mengambil data: ' + src);
  var res = await fetch(src);
  if (!res.ok) {
    throw new Error('HTTP ' + res.status + ': ' + src);
  }
  var buf = await res.arrayBuffer();
  logger.info('Data siap: ' + src + ' (' + buf.byteLength + ' byte)');
  return new Uint8Array(buf);
}

async function main() {
  try {
    logger.info('DIAGNOSTIK ROZY GAMES DIMULAI');
    logger.info('Firmware/console sedang diperiksa');
    await new Promise(function (r) { setTimeout(r, 100); });
    logger.info('Memuat misc.js');
    await load_script('wobkot/misc.js');
    logger.info('misc.js berhasil dimuat');

    version.init();
    logger.info('Versi terdeteksi: console=' + version.console + ', firmware=' + version.firmware);

    switch (version.console) {
      case 4:
        logger.info('Memuat PS4 impl.js');
        await load_script('wobkot/ps4/impl.js');
        logger.info('PS4 impl.js berhasil dimuat');
        break;
      case 5:
        await load_script('wobkot/ps5/impl.js');
        break;
      default:
        throw new Error('Unsupported console ' + version.console);
    }

    logger.info('Memuat userland.js');
    await load_script('wobkot/userland.js');
    logger.info('userland.js berhasil dimuat');
    logger.info('Menjalankan userland_main()');
    await userland_main();
    logger.info('userland_main() selesai');

    logger.info('Memuat kernel.js');
    await load_script('wobkot/kernel.js');
    logger.info('kernel.js berhasil dimuat');
    logger.info('Menjalankan kernel_main()');
    await kernel_main();
    logger.info('kernel_main() selesai - periksa status GoldHEN');
  } catch (e) {
    logger.error((e && e.message) || String(e));
    hostFail();
  }
}

logger.init();
main();
