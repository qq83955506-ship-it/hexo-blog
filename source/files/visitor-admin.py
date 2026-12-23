#!/usr/bin/env python3
"""访客地图管理后台：接收博客转发来的访客明细（IP/设备/地区/页面），存 SQLite，提供登录后台。
单文件、零依赖（Python 标准库）。默认监听 888，数据目录 /opt/visitor-admin。
首次访问 /setup 用安装时打印的一次性令牌设置管理员密码。"""
import csv, hashlib, hmac, html, io, json, os, re, secrets, sqlite3, ssl, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs
import urllib.request

BASE = os.environ.get('VA_DIR', '/opt/visitor-admin')
PORT = int(os.environ.get('VA_PORT', '888'))
os.makedirs(BASE, exist_ok=True)
DB = os.path.join(BASE, 'visitors.db')
CFG = os.path.join(BASE, 'config.json')

def load_cfg():
    if os.path.exists(CFG):
        return json.load(open(CFG))
    cfg = {'ingest_secret': secrets.token_hex(24), 'setup_token': secrets.token_hex(8),
           'session_secret': secrets.token_hex(24), 'admin_hash': None, 'salt': None}
    save_cfg(cfg)
    print('INGEST_SECRET=' + cfg['ingest_secret'], flush=True)
    print('SETUP_TOKEN=' + cfg['setup_token'], flush=True)
    return cfg

def save_cfg(cfg):
    with open(CFG, 'w') as f:
        json.dump(cfg, f)
    os.chmod(CFG, 0o600)

CFGDATA = load_cfg()

def db():
    c = sqlite3.connect(DB)
    c.row_factory = sqlite3.Row
    c.execute('''CREATE TABLE IF NOT EXISTS visits(
      id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER, day TEXT, ip TEXT, country TEXT,
      region TEXT, city TEXT, lat REAL, lon REAL, asn_org TEXT, ua TEXT, device TEXT,
      os TEXT, browser TEXT, page TEXT, referrer TEXT, screen TEXT, lang TEXT,
      counted INTEGER, bot INTEGER, bot_reason TEXT)''')
    c.execute('CREATE INDEX IF NOT EXISTS idx_visits_ts ON visits(ts)')
    c.execute('CREATE INDEX IF NOT EXISTS idx_visits_ip ON visits(ip)')
    return c

def parse_ua(ua):
    u = ua or ''
    device = '手机' if re.search(r'Mobile|Android|iPhone', u) else '平板' if re.search(r'iPad|Tablet', u) else '电脑'
    if 'Windows' in u: os_ = 'Windows'
    elif 'iPhone' in u or 'iPad' in u: os_ = 'iOS'
    elif 'Android' in u: os_ = 'Android'
    elif 'Mac OS' in u: os_ = 'macOS'
    elif 'Linux' in u: os_ = 'Linux'
    else: os_ = '未知'
    if 'Edg/' in u: br = 'Edge'
    elif 'MicroMessenger' in u: br = '微信'
    elif 'Chrome/' in u: br = 'Chrome'
    elif 'Safari/' in u: br = 'Safari'
    elif 'Firefox/' in u: br = 'Firefox'
    else: br = '其他'
    return device, os_, br

def session_cookie():
    exp = str(int(time.time()) + 7 * 86400)
    sig = hmac.new(CFGDATA['session_secret'].encode(), exp.encode(), hashlib.sha256).hexdigest()
    return exp + '.' + sig

def authed(handler):
    raw = handler.headers.get('Cookie', '')
    m = re.search(r'va_session=([^;]+)', raw)
    if not m: return False
    try:
        exp, sig = m.group(1).split('.', 1)
        good = hmac.new(CFGDATA['session_secret'].encode(), exp.encode(), hashlib.sha256).hexdigest()
        return int(exp) > time.time() and hmac.compare_digest(sig, good)
    except Exception:
        return False

CSS = """*{box-sizing:border-box}body{margin:0;font-family:-apple-system,'PingFang SC','Microsoft YaHei',sans-serif;background:linear-gradient(160deg,#eef2f7,#e3ebf5);color:#1c2733}
.wrap{max-width:1180px;margin:0 auto;padding:22px 16px 60px}h1{font-size:22px;margin:6px 0 4px}.sub{color:#6b7a8d;font-size:13px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:18px 0}
.card{background:rgba(255,255,255,.72);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.8);border-radius:20px;padding:16px;box-shadow:0 8px 24px rgba(60,90,140,.10)}
.card b{font-size:26px;display:block}.card span{color:#6b7a8d;font-size:13px}
.panel{background:rgba(255,255,255,.78);backdrop-filter:blur(14px);border-radius:20px;padding:16px;margin:14px 0;box-shadow:0 8px 24px rgba(60,90,140,.10);overflow-x:auto}
table{border-collapse:collapse;width:100%;font-size:13px;white-space:nowrap}th,td{padding:8px 10px;border-bottom:1px solid #e6ecf3;text-align:left}
th{color:#6b7a8d;font-weight:600}.tag{display:inline-block;padding:1px 8px;border-radius:99px;background:#e8f2ff;color:#2563eb;font-size:12px}
.tag.bot{background:#ffe9e6;color:#d93a2b}.tag.no{background:#eef1f5;color:#7a8798}
input,button,select{font-size:15px;padding:10px 14px;border-radius:14px;border:1px solid #d7e0ec}
button{background:linear-gradient(135deg,#ff8a3d,#f43f5e);color:#fff;border:0;cursor:pointer;font-weight:600}
button.ghost{background:#fff;color:#33475e;border:1px solid #d7e0ec}
.login{max-width:380px;margin:12vh auto;padding:30px}.login input{width:100%;margin:8px 0}
a{color:#2563eb;text-decoration:none}.row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
@media(prefers-color-scheme:dark){body{background:linear-gradient(160deg,#141a22,#1a222e);color:#e6edf5}.card,.panel{background:rgba(32,42,56,.78);border-color:rgba(255,255,255,.08)}th,td{border-color:#2a3646}.sub,.card span,th{color:#93a5ba}input,select{background:#1d2734;color:#e6edf5;border-color:#33445a}}"""

def page(title, body):
    return ('<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1">'
            f'<title>{html.escape(title)}</title><style>{CSS}</style></head><body>{body}</body></html>')

class H(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def send_html(self, s, code=200, extra=None):
        b = s.encode()
        self.send_response(code)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(b)))
        for k, v in (extra or {}).items(): self.send_header(k, v)
        self.end_headers(); self.wfile.write(b)
    def send_json(self, obj, code=200):
        b = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code); self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def redirect(self, to, extra=None):
        self.send_response(302); self.send_header('Location', to)
        for k, v in (extra or {}).items(): self.send_header(k, v)
        self.end_headers()
    def form(self):
        n = int(self.headers.get('Content-Length', 0))
        return parse_qs(self.rfile.read(n).decode('utf-8', 'replace'))

    def do_POST(self):
        u = urlparse(self.path)
        if u.path == '/ingest':
            if not hmac.compare_digest(self.headers.get('X-Ingest-Secret', ''), CFGDATA['ingest_secret']):
                return self.send_json({'ok': False}, 403)
            try:
                d = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0))) or b'{}')
            except Exception:
                return self.send_json({'ok': False}, 400)
            ua = str(d.get('ua', ''))[:400]
            device, os_, br = parse_ua(ua)
            now = int(time.time())
            day = time.strftime('%Y-%m-%d', time.gmtime(now + 8 * 3600))
            c = db()
            c.execute('INSERT INTO visits(ts,day,ip,country,region,city,lat,lon,asn_org,ua,device,os,browser,page,referrer,screen,lang,counted,bot,bot_reason) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
                      (now, day, str(d.get('ip', ''))[:64], str(d.get('country', ''))[:8], str(d.get('region', ''))[:60],
                       str(d.get('city', ''))[:60], d.get('lat'), d.get('lon'), str(d.get('asn_org', ''))[:120], ua,
                       device, os_, br, str(d.get('page', ''))[:200], str(d.get('referrer', ''))[:300],
                       str(d.get('screen', ''))[:30], str(d.get('lang', ''))[:30],
                       1 if d.get('counted') else 0, 1 if d.get('bot') else 0, str(d.get('bot_reason', ''))[:60]))
            c.commit(); c.close()
            return self.send_json({'ok': True})
        if u.path == '/setup':
            f = self.form()
            if CFGDATA.get('admin_hash'): return self.redirect('/login')
            if not hmac.compare_digest(f.get('token', [''])[0], CFGDATA['setup_token']):
                return self.send_html(page('设置', '<div class="wrap"><div class="panel login">令牌不对，<a href="/setup">重试</a></div></div>'))
            pw = f.get('password', [''])[0]
            if len(pw) < 8:
                return self.send_html(page('设置', '<div class="wrap"><div class="panel login">密码至少 8 位，<a href="/setup">重试</a></div></div>'))
            CFGDATA['salt'] = secrets.token_hex(16)
            CFGDATA['admin_hash'] = hashlib.pbkdf2_hmac('sha256', pw.encode(), bytes.fromhex(CFGDATA['salt']), 200000).hex()
            CFGDATA['setup_token'] = secrets.token_hex(8)
            save_cfg(CFGDATA)
            return self.redirect('/', {'Set-Cookie': f'va_session={session_cookie()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800'})
        if u.path == '/login':
            f = self.form()
            pw = f.get('password', [''])[0]
            ok = False
            if CFGDATA.get('admin_hash'):
                h = hashlib.pbkdf2_hmac('sha256', pw.encode(), bytes.fromhex(CFGDATA['salt']), 200000).hex()
                ok = hmac.compare_digest(h, CFGDATA['admin_hash'])
            if ok:
                return self.redirect('/', {'Set-Cookie': f'va_session={session_cookie()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800'})
            return self.send_html(page('登录', '<div class="wrap"><div class="panel login">密码不对，<a href="/login">重试</a></div></div>'))
        if u.path == '/reset-map':
            if not authed(self): return self.redirect('/login')
            req = urllib.request.Request('https://blog.83955506.xyz/api/visitors', method='DELETE',
                                         headers={'X-Ingest-Secret': CFGDATA['ingest_secret']})
            try:
                with urllib.request.urlopen(req, timeout=15) as r:
                    msg = '地图聚合数据已清零，从今天重新计。' if r.status == 200 else f'博客接口返回 {r.status}'
            except Exception as e:
                msg = '清零失败：' + html.escape(str(e))
            return self.send_html(page('访客后台', f'<div class="wrap"><div class="panel">{msg} <a href="/">回后台</a></div></div>'))
        self.send_html('not found', 404)

    def do_GET(self):
        u = urlparse(self.path)
        q = parse_qs(u.query)
        if u.path == '/health':
            return self.send_json({'ok': True, 'setup_done': bool(CFGDATA.get('admin_hash'))})
        if u.path == '/setup':
            if CFGDATA.get('admin_hash'): return self.redirect('/login')
            return self.send_html(page('首次设置', '''<div class="wrap"><div class="panel login">
              <h1>访客后台 · 首次设置</h1><p class="sub">输入安装时打印的一次性令牌，设置管理员密码（至少 8 位）。</p>
              <form method="post"><input name="token" placeholder="一次性令牌" autocomplete="off">
              <input name="password" type="password" placeholder="管理员密码" autocomplete="new-password">
              <button style="width:100%">设置并进入</button></form></div></div>'''))
        if u.path == '/login':
            if not CFGDATA.get('admin_hash'): return self.redirect('/setup')
            return self.send_html(page('登录', '''<div class="wrap"><div class="panel login">
              <h1>访客后台</h1><p class="sub">楠神的blog · 访客 IP 与设备记录</p>
              <form method="post"><input name="password" type="password" placeholder="管理员密码" autocomplete="current-password">
              <button style="width:100%">进入后台</button></form></div></div>'''))
        if u.path == '/logout':
            return self.redirect('/login', {'Set-Cookie': 'va_session=; Path=/; Max-Age=0'})
        if not authed(self): return self.redirect('/login' if CFGDATA.get('admin_hash') else '/setup')
        c = db()
        if u.path == '/export.csv':
            rows = c.execute('SELECT * FROM visits ORDER BY id DESC LIMIT 5000').fetchall()
            out = io.StringIO(); w = csv.writer(out)
            if rows: w.writerow(rows[0].keys())
            for r in rows: w.writerow([r[k] for k in r.keys()])
            b = ('\ufeff' + out.getvalue()).encode()
            self.send_response(200); self.send_header('Content-Type', 'text/csv; charset=utf-8')
            self.send_header('Content-Disposition', 'attachment; filename=visitors.csv')
            self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b); return
        today = time.strftime('%Y-%m-%d', time.gmtime(time.time() + 8 * 3600))
        def one(sql, *a):
            r = c.execute(sql, a).fetchone(); return r[0] if r and r[0] is not None else 0
        stats = [
            ('今日记录', one('SELECT COUNT(*) FROM visits WHERE day=?', today)),
            ('今日独立 IP', one('SELECT COUNT(DISTINCT ip) FROM visits WHERE day=? AND bot=0', today)),
            ('累计记录', one('SELECT COUNT(*) FROM visits')),
            ('累计独立 IP', one('SELECT COUNT(DISTINCT ip) FROM visits WHERE bot=0')),
            ('机器人/机房拦截', one('SELECT COUNT(*) FROM visits WHERE bot=1')),
            ('计入地图', one('SELECT COUNT(*) FROM visits WHERE counted=1')),
        ]
        def top(col, n=8):
            rows = c.execute(f"SELECT {col} k, COUNT(*) n FROM visits WHERE bot=0 AND {col}<>'' GROUP BY {col} ORDER BY n DESC LIMIT {n}").fetchall()
            return ''.join(f'<tr><td>{html.escape(str(r["k"]))}</td><td>{r["n"]}</td></tr>' for r in rows) or '<tr><td colspan="2">暂无</td></tr>'
        filt = q.get('f', ['all'])[0]
        where = {'bot': 'WHERE bot=1', 'real': 'WHERE bot=0', 'counted': 'WHERE counted=1'}.get(filt, '')
        kw = q.get('kw', [''])[0].strip()
        args = []
        if kw:
            where += (' AND ' if where else 'WHERE ') + '(ip LIKE ? OR region LIKE ? OR city LIKE ? OR page LIKE ? OR ua LIKE ?)'
            args = [f'%{kw}%'] * 5
        rows = c.execute(f'SELECT * FROM visits {where} ORDER BY id DESC LIMIT 200', args).fetchall()
        trs = ''
        for r in rows:
            t = time.strftime('%m-%d %H:%M:%S', time.gmtime(r['ts'] + 8 * 3600))
            place = ' '.join(x for x in [r['country'], r['region'], r['city']] if x)
            tag = '<span class="tag bot">机器人</span>' if r['bot'] else ('<span class="tag">已计入</span>' if r['counted'] else '<span class="tag no">未计入</span>')
            trs += (f'<tr><td>{t}</td><td>{html.escape(r["ip"] or "")}</td><td>{html.escape(place)}</td>'
                    f'<td>{html.escape(r["device"] or "")} · {html.escape(r["os"] or "")} · {html.escape(r["browser"] or "")}</td>'
                    f'<td>{html.escape(r["page"] or "")}</td><td>{tag} {html.escape(r["bot_reason"] or "")}</td>'
                    f'<td title="{html.escape(r["ua"] or "")}">{html.escape((r["asn_org"] or "")[:28])}</td></tr>')
        body = f'''<div class="wrap"><h1>访客地图后台</h1>
        <div class="sub">记录博客每次访客上报的 IP、设备、地区与页面；机器人与机房 IP 只记录、不计入地图。 <a href="/export.csv">导出 CSV</a> · <a href="/logout">退出</a></div>
        <div class="cards">{''.join(f'<div class="card"><b>{v}</b><span>{k}</span></div>' for k, v in stats)}</div>
        <div class="row">
          <a href="/?f=all"><button class="ghost">全部</button></a><a href="/?f=real"><button class="ghost">真实访客</button></a>
          <a href="/?f=bot"><button class="ghost">机器人/机房</button></a><a href="/?f=counted"><button class="ghost">已计入地图</button></a>
          <form method="get" class="row"><input name="kw" value="{html.escape(kw)}" placeholder="搜 IP / 地区 / 页面"><button>搜索</button></form>
          <form method="post" action="/reset-map" onsubmit="return confirm('清零博客访客地图的聚合计数？后台明细记录保留。')"><button class="ghost">清零地图计数</button></form>
        </div>
        <div class="panel"><table><tr><th>时间</th><th>IP</th><th>地区</th><th>设备</th><th>页面</th><th>状态</th><th>运营商/机房</th></tr>{trs or '<tr><td colspan="7">暂无记录，等第一位访客</td></tr>'}</table></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">
          <div class="panel"><h3>地区 Top</h3><table>{top('region')}</table></div>
          <div class="panel"><h3>设备</h3><table>{top('device')}</table></div>
          <div class="panel"><h3>浏览器</h3><table>{top('browser')}</table></div>
          <div class="panel"><h3>页面 Top</h3><table>{top('page')}</table></div>
        </div></div>'''
        c.close()
        self.send_html(page('访客地图后台', body))

if __name__ == '__main__':
    srv = ThreadingHTTPServer(('0.0.0.0', PORT), H)
    cert, key = os.path.join(BASE, 'cert.pem'), os.path.join(BASE, 'key.pem')
    if os.path.exists(cert) and os.path.exists(key) and not os.environ.get('VA_NO_SSL'):
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        ctx.load_cert_chain(cert, key)
        srv.socket = ctx.wrap_socket(srv.socket, server_side=True)
        print(f'visitor-admin https://0.0.0.0:{PORT}', flush=True)
    else:
        print(f'visitor-admin http://0.0.0.0:{PORT}', flush=True)
    srv.serve_forever()
