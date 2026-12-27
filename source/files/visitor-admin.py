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

# 中文地名字典：国家 / 省州 / 城市（Cloudflare 返回英文，显示时翻译）
COUNTRY_CN = {
 'CN':'中国','HK':'中国香港','TW':'中国台湾','MO':'中国澳门','US':'美国','JP':'日本','KR':'韩国','SG':'新加坡',
 'GB':'英国','DE':'德国','FR':'法国','CA':'加拿大','AU':'澳大利亚','IN':'印度','RU':'俄罗斯','BR':'巴西',
 'NL':'荷兰','SE':'瑞典','CH':'瑞士','ES':'西班牙','IT':'意大利','MY':'马来西亚','TH':'泰国','VN':'越南',
 'ID':'印度尼西亚','PH':'菲律宾','NZ':'新西兰','AT':'奥地利','BE':'比利时','DK':'丹麦','FI':'芬兰','NO':'挪威',
 'IE':'爱尔兰','PL':'波兰','CZ':'捷克','HU':'匈牙利','PT':'葡萄牙','GR':'希腊','TR':'土耳其','UA':'乌克兰',
 'MX':'墨西哥','AR':'阿根廷','CL':'智利','CO':'哥伦比亚','PE':'秘鲁','DO':'多米尼加','ZA':'南非','EG':'埃及',
 'NG':'尼日利亚','KE':'肯尼亚','IL':'以色列','AE':'阿联酋','SA':'沙特阿拉伯','QA':'卡塔尔','KW':'科威特',
 'PK':'巴基斯坦','BD':'孟加拉国','LK':'斯里兰卡','NP':'尼泊尔','MM':'缅甸','KH':'柬埔寨','LA':'老挝',
 'MN':'蒙古','KZ':'哈萨克斯坦','UZ':'乌兹别克斯坦','IR':'伊朗','IQ':'伊拉克','RO':'罗马尼亚','BG':'保加利亚',
 'HR':'克罗地亚','SK':'斯洛伐克','SI':'斯洛文尼亚','LT':'立陶宛','LV':'拉脱维亚','EE':'爱沙尼亚','IS':'冰岛',
 'LU':'卢森堡','MT':'马耳他','CY':'塞浦路斯','AL':'阿尔巴尼亚','RS':'塞尔维亚','BA':'波黑','ME':'黑山',
 'MK':'北马其顿','GE':'格鲁吉亚','AM':'亚美尼亚','AZ':'阿塞拜疆','BY':'白俄罗斯','MD':'摩尔多瓦','VE':'委内瑞拉',
 'EC':'厄瓜多尔','BO':'玻利维亚','PY':'巴拉圭','UY':'乌拉圭','GT':'危地马拉','CU':'古巴','JM':'牙买加',
 'PA':'巴拿马','CR':'哥斯达黎加','PR':'波多黎各','MA':'摩洛哥','DZ':'阿尔及利亚','TN':'突尼斯','GH':'加纳',
}
REGION_CN = {
 # 中国省份
 'Beijing':'北京','Shanghai':'上海','Tianjin':'天津','Chongqing':'重庆','Hebei':'河北','Shanxi':'山西',
 'Liaoning':'辽宁','Jilin':'吉林','Heilongjiang':'黑龙江','Jiangsu':'江苏','Zhejiang':'浙江','Anhui':'安徽',
 'Fujian':'福建','Jiangxi':'江西','Shandong':'山东','Henan':'河南','Hubei':'湖北','Hunan':'湖南','Guangdong':'广东',
 'Hainan':'海南','Sichuan':'四川','Guizhou':'贵州','Yunnan':'云南','Shaanxi':'陕西','Gansu':'甘肃','Qinghai':'青海',
 'Taiwan':'台湾','Inner Mongolia':'内蒙古','Guangxi':'广西','Tibet':'西藏','Ningxia':'宁夏','Xinjiang':'新疆',
 'Hong Kong':'香港','Macau':'澳门',
 # 美国州
 'Alabama':'阿拉巴马州','Alaska':'阿拉斯加州','Arizona':'亚利桑那州','Arkansas':'阿肯色州','California':'加利福尼亚州',
 'Colorado':'科罗拉多州','Connecticut':'康涅狄格州','Delaware':'特拉华州','Florida':'佛罗里达州','Georgia':'佐治亚州',
 'Hawaii':'夏威夷州','Idaho':'爱达荷州','Illinois':'伊利诺伊州','Indiana':'印第安纳州','Iowa':'艾奥瓦州',
 'Kansas':'堪萨斯州','Kentucky':'肯塔基州','Louisiana':'路易斯安那州','Maine':'缅因州','Maryland':'马里兰州',
 'Massachusetts':'马萨诸塞州','Michigan':'密歇根州','Minnesota':'明尼苏达州','Mississippi':'密西西比州',
 'Missouri':'密苏里州','Montana':'蒙大拿州','Nebraska':'内布拉斯加州','Nevada':'内华达州','New Hampshire':'新罕布什尔州',
 'New Jersey':'新泽西州','New Mexico':'新墨西哥州','New York':'纽约州','North Carolina':'北卡罗来纳州',
 'North Dakota':'北达科他州','Ohio':'俄亥俄州','Oklahoma':'俄克拉何马州','Oregon':'俄勒冈州','Pennsylvania':'宾夕法尼亚州',
 'Rhode Island':'罗得岛州','South Carolina':'南卡罗来纳州','South Dakota':'南达科他州','Tennessee':'田纳西州',
 'Texas':'得克萨斯州','Utah':'犹他州','Vermont':'佛蒙特州','Virginia':'弗吉尼亚州','Washington':'华盛顿州',
 'West Virginia':'西弗吉尼亚州','Wisconsin':'威斯康星州','Wyoming':'怀俄明州','District of Columbia':'哥伦比亚特区',
 # 日本都道府县（常见）
 'Tokyo':'东京都','Osaka':'大阪府','Kyoto':'京都府','Kanagawa':'神奈川县','Chiba':'千叶县','Saitama':'埼玉县',
 'Aichi':'爱知县','Hokkaido':'北海道','Fukuoka':'福冈县','Hyogo':'兵库县','Shizuoka':'静冈县','Ibaraki':'茨城县',
 'Tochigi':'栃木县','Gunma':'群马县','Niigata':'新潟县','Nagano':'长野县','Gifu':'岐阜县','Mie':'三重县',
 'Shiga':'滋贺县','Nara':'奈良县','Wakayama':'和歌山县','Okayama':'冈山县','Hiroshima':'广岛县','Yamaguchi':'山口县',
 'Kagawa':'香川县','Ehime':'爱媛县','Kochi':'高知县','Saga':'佐贺县','Nagasaki':'长崎县','Kumamoto':'熊本县',
 'Oita':'大分县','Miyazaki':'宫崎县','Kagoshima':'鹿儿岛县','Okinawa':'冲绳县','Aomori':'青森县','Iwate':'岩手县',
 'Miyagi':'宫城县','Akita':'秋田县','Yamagata':'山形县','Fukushima':'福岛县','Yamanashi':'山梨县','Toyama':'富山县',
 'Ishikawa':'石川县','Fukui':'福井县','Tottori':'鸟取县','Shimane':'岛根县','Tokushima':'德岛县',
 # 其他常见地区
 'England':'英格兰','Scotland':'苏格兰','Wales':'威尔士','Northern Ireland':'北爱尔兰',
 'Île-de-France':'法兰西岛','Grand Est':'大东部区','Provence-Alpes-Côte d\'Azur':'普罗旺斯','Occitanie':'奥克西塔尼',
 'Auvergne-Rhône-Alpes':'奥弗涅-罗讷-阿尔卑斯','Nouvelle-Aquitaine':'新阿基坦','Hauts-de-France':'上法兰西',
 'Bavaria':'巴伐利亚州','Hesse':'黑森州','North Rhine-Westphalia':'北莱茵-威斯特法伦州','Baden-Württemberg':'巴登-符腾堡州',
 'Lower Saxony':'下萨克森州','Berlin':'柏林','Hamburg':'汉堡','Saxony':'萨克森州','Rhineland-Palatinate':'莱茵兰-普法尔茨州',
 'Vienna':'维也纳','Quebec':'魁北克省','Ontario':'安大略省','British Columbia':'不列颠哥伦比亚省','Alberta':'艾伯塔省',
 'Manitoba':'曼尼托巴省','Saskatchewan':'萨斯喀彻温省','Nova Scotia':'新斯科舍省',
 'São Paulo':'圣保罗州','Rio de Janeiro':'里约热内卢州','Santiago Province':'圣地亚哥省','Meta Department':'梅塔省',
 'Jakarta':'雅加达','Seoul':'首尔','Busan':'釜山','Incheon':'仁川','Gyeonggi-do':'京畿道',
 'New South Wales':'新南威尔士州','Victoria':'维多利亚州','Queensland':'昆士兰州','Western Australia':'西澳大利亚州',
 'South Australia':'南澳大利亚州','Tasmania':'塔斯马尼亚州','Catalonia':'加泰罗尼亚','Madrid':'马德里',
 'Lombardy':'伦巴第','Lazio':'拉齐奥','North Holland':'北荷兰省','South Holland':'南荷兰省','Stockholm':'斯德哥尔摩',
 'Moscow':'莫斯科','Saint Petersburg':'圣彼得堡','Maharashtra':'马哈拉施特拉邦','Delhi':'德里','Karnataka':'卡纳塔克邦',
 'Tamil Nadu':'泰米尔纳德邦','West Bengal':'西孟加拉邦','Uttar Pradesh':'北方邦','Gujarat':'古吉拉特邦',
 'Selangor':'雪兰莪州','Kuala Lumpur':'吉隆坡','Bangkok':'曼谷','Ho Chi Minh':'胡志明市','Hanoi':'河内',
}
CITY_CN = {
 # 中国城市（拼音）
 'Beijing':'北京','Shanghai':'上海','Tianjin':'天津','Chongqing':'重庆','Guangzhou':'广州','Shenzhen':'深圳',
 'Hangzhou':'杭州','Nanjing':'南京','Wuhan':'武汉','Chengdu':'成都','Xi\'an':'西安','Xian':'西安','Suzhou':'苏州',
 'Huzhou':'湖州','Jiaxing':'嘉兴','Ningbo':'宁波','Wenzhou':'温州','Shaoxing':'绍兴','Jinhua':'金华','Taizhou':'台州',
 'Quzhou':'衢州','Lishui':'丽水','Zhoushan':'舟山','Hefei':'合肥','Fuzhou':'福州','Xiamen':'厦门','Nanchang':'南昌',
 'Jinan':'济南','Qingdao':'青岛','Zhengzhou':'郑州','Changsha':'长沙','Kunming':'昆明','Guiyang':'贵阳',
 'Nanning':'南宁','Haikou':'海口','Sanya':'三亚','Lanzhou':'兰州','Xining':'西宁','Yinchuan':'银川',
 'Urumqi':'乌鲁木齐','Hohhot':'呼和浩特','Harbin':'哈尔滨','Changchun':'长春','Shenyang':'沈阳','Dalian':'大连',
 'Shijiazhuang':'石家庄','Taiyuan':'太原','Dongguan':'东莞','Foshan':'佛山','Zhuhai':'珠海','Zhongshan':'中山',
 'Huizhou':'惠州','Shantou':'汕头','Wuxi':'无锡','Changzhou':'常州','Nantong':'南通','Xuzhou':'徐州','Yangzhou':'扬州',
 'Luoyang':'洛阳','Kaifeng':'开封','Tangshan':'唐山','Baoding':'保定','Handan':'邯郸','Yantai':'烟台','Weifang':'潍坊',
 'Linyi':'临沂','Zibo':'淄博','Jining':'济宁','Mianyang':'绵阳','Deyang':'德阳','Leshan':'乐山','Yibin':'宜宾',
 'Zunyi':'遵义','Quanzhou':'泉州','Zhangzhou':'漳州','Putian':'莆田','Ganzhou':'赣州','Jiujiang':'九江','Shangrao':'上饶',
 'Yichang':'宜昌','Xiangyang':'襄阳','Zhuzhou':'株洲','Xiangtan':'湘潭','Hengyang':'衡阳','Yueyang':'岳阳',
 'Changde':'常德','Wuhu':'芜湖','Anqing':'安庆','Bengbu':'蚌埠','Huainan':'淮南','Maanshan':'马鞍山','Lu\'an':'六安',
 'Hong Kong':'香港','Taipei':'台北','Kaohsiung':'高雄','Taichung':'台中','Tainan':'台南','Macau':'澳门',
 # 世界城市
 'Tokyo':'东京','Osaka':'大阪','Kyoto':'京都','Nagoya':'名古屋','Yokohama':'横滨','Kobe':'神户','Fukuoka':'福冈',
 'Sapporo':'札幌','Sendai':'仙台','Seoul':'首尔','Busan':'釜山','Incheon':'仁川','Singapore':'新加坡',
 'New York':'纽约','Los Angeles':'洛杉矶','Chicago':'芝加哥','Houston':'休斯顿','Phoenix':'凤凰城','Philadelphia':'费城',
 'San Antonio':'圣安东尼奥','San Diego':'圣迭戈','Dallas':'达拉斯','San Jose':'圣何塞','Austin':'奥斯汀',
 'Jacksonville':'杰克逊维尔','Columbus':'哥伦布','Charlotte':'夏洛特','San Francisco':'旧金山','Indianapolis':'印第安纳波利斯',
 'Seattle':'西雅图','Denver':'丹佛','Boston':'波士顿','Portland':'波特兰','Las Vegas':'拉斯维加斯','Memphis':'孟菲斯',
 'Baltimore':'巴尔的摩','Milwaukee':'密尔沃基','Albuquerque':'阿尔伯克基','Tucson':'图森','Sacramento':'萨克拉门托',
 'Atlanta':'亚特兰大','Miami':'迈阿密','Minneapolis':'明尼阿波利斯','Cleveland':'克利夫兰','Wichita':'威奇托',
 'London':'伦敦','Paris':'巴黎','Berlin':'柏林','Munich':'慕尼黑','Hamburg':'汉堡','Frankfurt':'法兰克福',
 'Cologne':'科隆','Stuttgart':'斯图加特','Dusseldorf':'杜塞尔多夫','Düsseldorf':'杜塞尔多夫','Vienna':'维也纳',
 'Zurich':'苏黎世','Geneva':'日内瓦','Amsterdam':'阿姆斯特丹','Rotterdam':'鹿特丹','Brussels':'布鲁塞尔',
 'Madrid':'马德里','Barcelona':'巴塞罗那','Rome':'罗马','Milan':'米兰','Naples':'那不勒斯','Lisbon':'里斯本',
 'Stockholm':'斯德哥尔摩','Oslo':'奥斯陆','Copenhagen':'哥本哈根','Helsinki':'赫尔辛基','Dublin':'都柏林',
 'Warsaw':'华沙','Prague':'布拉格','Budapest':'布达佩斯','Athens':'雅典','Istanbul':'伊斯坦布尔','Moscow':'莫斯科',
 'Toronto':'多伦多','Vancouver':'温哥华','Montreal':'蒙特利尔','Calgary':'卡尔加里','Ottawa':'渥太华',
 'Sydney':'悉尼','Melbourne':'墨尔本','Brisbane':'布里斯班','Perth':'珀斯','Auckland':'奥克兰','Wellington':'惠灵顿',
 'Bangkok':'曼谷','Kuala Lumpur':'吉隆坡','Jakarta':'雅加达','Manila':'马尼拉','Ho Chi Minh City':'胡志明市',
 'Hanoi':'河内','Mumbai':'孟买','Delhi':'德里','New Delhi':'新德里','Bangalore':'班加罗尔','Chennai':'金奈',
 'Kolkata':'加尔各答','Hyderabad':'海得拉巴','Dubai':'迪拜','Riyadh':'利雅得','Doha':'多哈','Tel Aviv':'特拉维夫',
 'Cairo':'开罗','Lagos':'拉各斯','Nairobi':'内罗毕','Johannesburg':'约翰内斯堡','São Paulo':'圣保罗',
 'Rio de Janeiro':'里约热内卢','Buenos Aires':'布宜诺斯艾利斯','Santiago':'圣地亚哥','Lima':'利马',
 'Bogotá':'波哥大','Bogota':'波哥大','Mexico City':'墨西哥城',
}
def ref_domain(ref):
    r = (ref or '').strip()
    if not r: return '直接访问'
    try: host = urlparse(r).netloc
    except Exception: host = ''
    if not host: host = r.split('/')[0]
    return host.lower() or '直接访问'
def zh_country(c): return COUNTRY_CN.get(c, c)
def zh_region(r): return REGION_CN.get(r, r)
def zh_city(c): return CITY_CN.get(c, c)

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
            ('今日真实访客', f"{one('SELECT COUNT(DISTINCT ip) FROM visits WHERE day=? AND bot=0', today)} 人"),
            ('总计真实访客', f"{one('SELECT COUNT(DISTINCT ip) FROM visits WHERE bot=0')} 人"),
            ('今日记录', one('SELECT COUNT(*) FROM visits WHERE day=?', today)),
            ('累计记录', one('SELECT COUNT(*) FROM visits')),
            ('机器人/机房拦截', one('SELECT COUNT(*) FROM visits WHERE bot=1')),
            ('计入地图', one('SELECT COUNT(*) FROM visits WHERE counted=1')),
        ]
        def top(col, n=8):
            rows = c.execute(f"SELECT {col} k, COUNT(*) n FROM visits WHERE bot=0 AND {col}<>'' GROUP BY {col} ORDER BY n DESC LIMIT {n}").fetchall()
            return ''.join(f'<tr><td>{html.escape(str(r["k"]))}</td><td>{r["n"]}</td></tr>' for r in rows) or '<tr><td colspan="2">暂无</td></tr>'
        def top_region():
            rows = c.execute("SELECT region k, COUNT(*) n FROM visits WHERE bot=0 AND region<>'' GROUP BY region").fetchall()
            agg = {}
            for r in rows: agg[zh_region(r['k'])] = agg.get(zh_region(r['k']), 0) + r['n']
            items = sorted(agg.items(), key=lambda x: -x[1])[:8]
            return ''.join(f'<tr><td>{html.escape(k)}</td><td>{v}</td></tr>' for k, v in items) or '<tr><td colspan="2">暂无</td></tr>'
        def top_referrer():
            rows = c.execute("SELECT referrer k, COUNT(*) n FROM visits WHERE bot=0 GROUP BY referrer").fetchall()
            agg = {}; total = 0
            for r in rows:
                d = ref_domain(r['k']); agg[d] = agg.get(d, 0) + r['n']; total += r['n']
            if not total: return '<tr><td colspan="3">暂无</td></tr>'
            items = sorted(agg.items(), key=lambda x: -x[1])[:10]
            return ''.join(f'<tr><td>{html.escape(k)}</td><td>{v}</td><td>{v * 100 / total:.1f}%</td></tr>' for k, v in items)
        filt = q.get('f', ['all'])[0]
        where = {'bot': 'WHERE bot=1', 'real': 'WHERE bot=0', 'counted': 'WHERE counted=1'}.get(filt, '')
        kw = q.get('kw', [''])[0].strip()
        args = []
        if kw:
            where += (' AND ' if where else 'WHERE ') + '(ip LIKE ? OR region LIKE ? OR city LIKE ? OR page LIKE ? OR ua LIKE ? OR referrer LIKE ?)'
            args = [f'%{kw}%'] * 6
        rows = c.execute(f'SELECT * FROM visits {where} ORDER BY id DESC LIMIT 200', args).fetchall()
        trs = ''
        for r in rows:
            t = time.strftime('%m-%d %H:%M:%S', time.gmtime(r['ts'] + 8 * 3600))
            place = ' '.join(x for x in [zh_country(r['country']), zh_region(r['region']), zh_city(r['city'])] if x)
            tag = '<span class="tag bot">机器人</span>' if r['bot'] else ('<span class="tag">已计入</span>' if r['counted'] else '<span class="tag no">未计入</span>')
            ref = (r['referrer'] or '').strip()
            ref_cell = (f'<td title="{html.escape(ref)}">{html.escape(ref_domain(ref))}</td>' if ref
                        else '<td><span class="tag no">直接访问</span></td>')
            trs += (f'<tr><td>{t}</td><td>{html.escape(r["ip"] or "")}</td><td>{html.escape(place)}</td>'
                    f'<td>{html.escape(r["device"] or "")} · {html.escape(r["os"] or "")} · {html.escape(r["browser"] or "")}</td>'
                    f'<td>{html.escape(r["page"] or "")}</td>{ref_cell}<td>{tag} {html.escape(r["bot_reason"] or "")}</td>'
                    f'<td title="{html.escape(r["ua"] or "")}">{html.escape((r["asn_org"] or "")[:28])}</td></tr>')
        body = f'''<div class="wrap"><h1>访客地图后台</h1>
        <div class="sub">记录博客每次访客上报的 IP、设备、地区、页面与来源；机器人与机房 IP 只记录、不计入地图。 <a href="/export.csv">导出 CSV</a> · <a href="/logout">退出</a></div>
        <div class="cards">{''.join(f'<div class="card"><b>{v}</b><span>{k}</span></div>' for k, v in stats)}</div>
        <div class="row">
          <a href="/?f=all"><button class="ghost">全部</button></a><a href="/?f=real"><button class="ghost">真实访客</button></a>
          <a href="/?f=bot"><button class="ghost">机器人/机房</button></a><a href="/?f=counted"><button class="ghost">已计入地图</button></a>
          <form method="get" class="row"><input name="kw" value="{html.escape(kw)}" placeholder="搜 IP / 地区 / 页面 / 来源"><button>搜索</button></form>
          <form method="post" action="/reset-map" onsubmit="return confirm('清零博客访客地图的聚合计数？后台明细记录保留。')"><button class="ghost">清零地图计数</button></form>
        </div>
        <div class="panel"><table><tr><th>时间</th><th>IP</th><th>地区</th><th>设备</th><th>页面</th><th>来源</th><th>状态</th><th>运营商/机房</th></tr>{trs or '<tr><td colspan="8">暂无记录，等第一位访客</td></tr>'}</table></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px">
          <div class="panel"><h3>来源 Top</h3><table><tr><th>来源域名</th><th>次数</th><th>占比</th></tr>{top_referrer()}</table></div>
          <div class="panel"><h3>地区 Top</h3><table>{top_region()}</table></div>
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
