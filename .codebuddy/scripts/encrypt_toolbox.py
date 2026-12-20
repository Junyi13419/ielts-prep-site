#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
运营工具箱内容加密器。

用途：把 xhs / wechat 两个内部文案页的正文加密成一份密文（toolbox/secret.bin），
上线后只有知道口令的人才能在站内解密查看；不知道口令的人即使拿到密文文件
也只能看到随机字节。

口令不写进代码、不写进仓库、不上线：
  - 存在沙箱私有目录 .toolbox/pass.txt（站点根目录之外，不会被静态服务暴露）
  - 或通过环境变量 TOOLBOX_PASS 传入
用法：
  python3 .codebuddy/scripts/encrypt_toolbox.py
"""
import base64
import hashlib
import json
import os
import pathlib
import sys

# 私有数据目录：必须在站点根目录（/workspace）之外。
# 原因：workbuddy 线上用的是 `python3 -m http.server --directory /workspace`，
# 整个目录树都会被直接服务，站点内任何文件（含 . 开头的目录）外人只要
# 知道 sharecode 就能读到。所以明文与口令一律不放站点内。
PRIVATE = pathlib.Path(
    os.environ.get(
        "TOOLBOX_PRIVATE_DIR",
        "/root/.codebuddy/artifact/2f8a7d30-9c21-4f0b-1d76-f409b0208000/private",
    )
)
ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / "toolbox" / "secret.bin"
PASS_FILE = PRIVATE / "pass.txt"

# 固定盐值：口令本身是强度来源，盐公开无妨（盐的作用是防彩虹表预计算，
# 对短口令而言真正的防线仍是 PBKDF2 迭代次数 + 口令强度）。
SALT = b"ielts-toolbox-v1-salt"

PBKDF2_ROUNDS = 200_000


def get_password() -> str:
    env = os.environ.get("TOOLBOX_PASS")
    if env:
        return env.strip()
    if PASS_FILE.exists():
        p = PASS_FILE.read_text(encoding="utf-8").strip()
        if p:
            return p
    raise SystemExit(
        "未找到口令。请创建 %s 写入口令，或设置环境变量 TOOLBOX_PASS。" % PASS_FILE
    )

def derive_key(password: str) -> bytes:
    return hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), SALT, PBKDF2_ROUNDS, dklen=32)


def main() -> int:
    if not PRIVATE.exists():
        raise SystemExit("缺少 %s 目录（原始文案源）" % PRIVATE)

    payload = {}
    for name, fname in (("xhs", "xhs-src.html"), ("wechat", "wechat-src.html")):
        src = PRIVATE / fname
        if not src.exists():
            raise SystemExit("缺少源文件 %s" % src)
        payload[name] = src.read_text(encoding="utf-8")

    # 只打包 <body> 内部内容，剔除页面外壳（标题/样式/脚本在 toolbox 页里已重写）
    bodies = {}
    for name, html in payload.items():
        low = html.lower()
        i = low.find("<body")
        j = low.find(">", i)
        k = low.rfind("</body>")
        inner = html[j + 1: k] if (i != -1 and j != -1 and k > j) else html
        bodies[name] = inner.strip()

    raw = json.dumps(bodies, ensure_ascii=False, separators=(",", ":")).encode("utf-8")

    from cryptography.hazmat.primitives.ciphers.aead import AESGCM

    key = derive_key(get_password())
    nonce = os.urandom(12)
    cipher = AESGCM(key)
    ciphertext = cipher.encrypt(nonce, raw, b"ielts-toolbox-v1")

    OUT.parent.mkdir(parents=True, exist_ok=True)
    blob = {
        "v": 1,
        "alg": "AES-256-GCM",
        "kdf": "PBKDF2-SHA256",
        "rounds": PBKDF2_ROUNDS,
        "salt": base64.b64encode(SALT).decode(),
        "nonce": base64.b64encode(nonce).decode(),
        "data": base64.b64encode(ciphertext).decode(),
    }
    OUT.write_text(json.dumps(blob, ensure_ascii=False), encoding="utf-8")
    print("已生成 %s（%d 字节密文）" % (OUT, OUT.stat().st_size))
    print("明文长度：xhs %d 字符 / wechat %d 字符" % (len(bodies["xhs"]), len(bodies["wechat"])))
    return 0


if __name__ == "__main__":
    sys.exit(main())
