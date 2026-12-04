#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
雅思备考网 · 资源库去重检查

单一数据源：/workspace/index.html —— 实时读取现有卡片，不维护第二份清单，
从根本上避免"清单和页面不同步"导致的重复。

用法：
  python3 dedupe.py scan                    扫描现有卡片，报告重复
  python3 dedupe.py check "名称" "URL"       检查候选资源是否重复
                                            退出码 0 = 可添加，1 = 重复

判重规则：
  - data-res 唯一
  - 卡片标题（归一化后）唯一
  - 外链唯一：本站 sharecode 域名按「路径」判（内置的不同工具不算重复），
    外部站点按「主机名（去 www）」判（同一网站换名字也算重复）
"""
import re
import sys
from urllib.parse import urlparse

SITE_HOST = "a775025d3fb18ebee.app.workbuddy.host"
INDEX = "/workspace/index.html"


def read_cards(path=INDEX):
    html = open(path, encoding="utf-8").read()
    cards = []
    for m in re.finditer(r'<article class="res-card[^"]*"([^>]*)>(.*?)</article>', html, re.S):
        attrs, body = m.group(1), m.group(2)
        rid = re.search(r'data-res="([^"]+)"', attrs)
        name = re.search(r"<h3>(.*?)</h3>", body, re.S)
        links = re.findall(r'<a href="(https?://[^"]+)"', body)
        cards.append({
            "id": rid.group(1) if rid else "",
            "name": re.sub(r"<[^>]+>", "", name.group(1)).strip() if name else "",
            "links": links,
        })
    return cards


def norm_name(n):
    return re.sub(r"[^a-z0-9\u4e00-\u9fff]", "", n.lower())


def norm_url(u):
    p = urlparse(u.strip())
    host = (p.hostname or "").lower()
    if host.startswith("www."):
        host = host[4:]
    if host == SITE_HOST:
        return "site:" + p.path.rstrip("/")   # 本站内置工具按路径区分
    return "host:" + host                      # 外部站点按主机名区分


def scan():
    cards = read_cards()
    print("现有资源卡片数：", len(cards))
    problems = []

    seen = {}
    for c in cards:
        if c["id"] in seen:
            problems.append("data-res 重复：%s（%s 与 %s）" % (c["id"], seen[c["id"]], c["name"]))
        else:
            seen[c["id"]] = c["name"]

    nm = {}
    for c in cards:
        k = norm_name(c["name"])
        if k in nm:
            problems.append("标题重复：%s（%s 与 %s）" % (c["name"], nm[k], c["name"]))
        else:
            nm[k] = c["name"]

    um = {}
    for c in cards:
        for link in c["links"]:
            k = norm_url(link)
            if k in um:
                problems.append("外链重复：%s（%s 与 %s）" % (k, um[k], c["name"]))
            else:
                um[k] = c["name"]

    if problems:
        print("发现重复：")
        for p in problems:
            print("  -", p)
        return 1
    print("OK — 无重复：data-res、标题、外链均唯一")
    return 0


def check(name, url):
    cards = read_cards()
    nn = norm_name(name)
    nu = norm_url(url)
    reasons = []
    for c in cards:
        if nn and norm_name(c["name"]) == nn:
            reasons.append("标题与已有资源「%s」相同" % c["name"])
        for link in c["links"]:
            if nu == norm_url(link):
                reasons.append("外链与已有资源「%s」相同（%s）" % (c["name"], link))
    reasons = list(dict.fromkeys(reasons))
    if reasons:
        print("DUPLICATE")
        for r in reasons:
            print("  -", r)
        return 1
    print("OK — 可添加")
    return 0


if __name__ == "__main__":
    if len(sys.argv) >= 2 and sys.argv[1] == "scan":
        sys.exit(scan())
    if len(sys.argv) >= 4 and sys.argv[1] == "check":
        sys.exit(check(sys.argv[2], sys.argv[3]))
    print(__doc__)
    sys.exit(2)
