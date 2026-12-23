#!/bin/bash
# 访客后台安装：888 端口、systemd 常驻、尽量配 Let's Encrypt 证书（sg1.83955506.xyz）
set -e
mkdir -p /opt/visitor-admin
curl -fsSL https://blog.83955506.xyz/files/visitor-admin.py -o /opt/visitor-admin/app.py
python3 -m py_compile /opt/visitor-admin/app.py

# 证书：优先用已有 acme.sh 走 webroot（80 端口 nginx 在跑时），失败则先 HTTP 跑起来
if [ ! -f /opt/visitor-admin/cert.pem ]; then
  ACME=""
  [ -x /root/.acme.sh/acme.sh ] && ACME=/root/.acme.sh/acme.sh
  [ -x "$HOME/.acme.sh/acme.sh" ] && ACME="$HOME/.acme.sh/acme.sh"
  if [ -n "$ACME" ]; then
    mkdir -p /var/www/html
    "$ACME" --issue --server letsencrypt -d sg1.83955506.xyz -w /var/www/html --keylength ec-384 || true
    "$ACME" --install-cert -d sg1.83955506.xyz --ecc \
      --fullchain-file /opt/visitor-admin/cert.pem \
      --key-file /opt/visitor-admin/key.pem \
      --reloadcmd "systemctl restart visitor-admin" || true
  fi
fi
[ -f /opt/visitor-admin/cert.pem ] && echo "CERT=ok" || echo "CERT=none-http"

cat > /etc/systemd/system/visitor-admin.service <<'UNIT'
[Unit]
Description=Visitor map admin
After=network.target
[Service]
ExecStart=/usr/bin/python3 /opt/visitor-admin/app.py
Restart=always
RestartSec=3
Environment=VA_PORT=888
[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable visitor-admin >/dev/null 2>&1 || true
systemctl restart visitor-admin
sleep 2
systemctl is-active visitor-admin
ss -tlnp | grep ':888 ' || true
echo "--- first-run secrets (only printed once) ---"
journalctl -u visitor-admin -n 30 --no-pager | grep -E 'INGEST_SECRET=|SETUP_TOKEN=' | tail -2 || true
echo "INSTALL_DONE"
