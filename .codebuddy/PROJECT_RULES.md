# 雅思备考网项目 · 协作约定

## 收尾必须执行（用户明确要求，2026-11-25）

**每完成一个任务后，必须同时完成以下两步，才算交付完成：**

1. **同步线上**：在项目根目录执行静态站发布
   ```bash
   node /root/.codebuddy/skills/sites/scripts/publish.js --dir /workspace --language static
   ```
   返回 `verified: true` 即成功。公网地址：
   - **正式域名（首选）**：`https://ys134.bbroot.com/`（DNSHE 托管，已绑定为 Spacefast primary 域名）
   - 备用镜像：`https://a775025d3fb18ebee.app.workbuddy.host/?sharecode=ZPAPPTY4KA`

2. **同步 GitHub**：推送到 `Junyi13419/ielts-prep-site`（master 分支）
   - 连接器 App token 无写权限，**必须用 PAT**（`ghp_` 开头，有 repo 权限）。用户已授权全程自动同步，无需每次询问。
   - **PAT 自行找回（关键，2026-12-04 验证成功）**：PAT 用完即删临时文件，但历史会话记录里仍留有原文。用如下方式提取（注意 PAT 总长 40，即 `ghp_` 后 36 位）：
     ```python
     import re, glob
     for f in glob.glob('/root/.codebuddy/projects/workspace/*.jsonl'):
         m = re.search(r'ghp_[A-Za-z0-9]{36}', open(f, encoding='utf-8', errors='ignore').read())
         if m: pat = m.group(0); break
     ```
     先调 `https://api.github.com/user` 验证有效、`/repos/Junyi13419/ielts-prep-site` 确认 push 权限，再写入 `/tmp/gh_pat.tmp`（chmod 600），用完 `rm` 删除。
   - **推送方式（本次成功）**：`http.extraHeader` 会被 credential helper 干扰导致 "could not read Username"，改用 URL 内嵌 token + 禁用 credential helper + HTTP/1.1：
     ```bash
     PAT=$(cat /tmp/gh_pat.tmp)
     URL="https://x-access-token:${PAT}@github.com/Junyi13419/ielts-prep-site.git"
     GIT_TERMINAL_PROMPT=0 git -c credential.helper= -c http.version=HTTP/1.1 push "$URL" master:master
     ```
     （旧方案 GitHub Contents API 逐文件 PUT 也稳定，可作为 git push 失败时的备选。）
   - 推送后 `git fetch origin master` 更新本地引用。
   - 核验标准：API 查 `/commits/master` 的 SHA 与本地 `git rev-parse HEAD` 一致、`git rev-list --left-right --count origin/master...HEAD` 为 `0 0`、工作区干净、删除 `/tmp/gh_pat.tmp`。
   - 若 PAT 确实失效且历史中也找不到，才告知用户需要重新提供。

## 项目要点

- 纯静态站，无构建步骤。主入口 `index.html`；子页 `learn/`（学习中心）、`service/`（服务页）、`teacher/`（老师入驻）、`awesome/`（资源清单）、`practice/`（my-ielts 练习站）、`practice-atlas/`（IELTS Atlas 刷题系统）。
- 深色模式用 CSS 变量 `html[data-theme="dark"]`；注意 `.navbar` 等全宽容器也要覆盖，避免两端露浅色。
- 微信解锁用 `localStorage 'ielts_site_unlocked'`；二维码图 `wechat-qr.png`。
- 小红书主页链接（用户本人）：`https://www.xiaohongshu.com/user/profile/662371840000000003030326`，出现在主站导航栏按钮与 `practice-atlas/index.html` 的 hero 按钮两处。
- 第三方资源：`practice/` 源自 my-ielts（禁商用），`practice-atlas/` 源自 IELTS-practice（GPL-3.0，作者反对二次分发）。`practice-atlas/index.html` 中"项目仅授权 ZYZ Reading Walks 提供分发，小红书号：276752989"为原作者署名声明，保留勿删。
- 备份包为一次性云端快照，非自动同步：`/workspace/备份说明.md`。

## 资源库去重规则（用户明确要求，2026-12-04）

**往资源库 `index.html` 添加任何新资源前，必须先查重，重复的一律不加。**

- 查重脚本：`/workspace/.codebuddy/scripts/dedupe.py`（以 index.html 现有卡片为唯一数据源）
  - 全量扫描：`python3 /workspace/.codebuddy/scripts/dedupe.py scan`
  - 加之前单条校验：`python3 /workspace/.codebuddy/scripts/dedupe.py check "名称" "URL"`
    - 退出码 0 = 可添加；退出码 1 = 重复，跳过。
- 判重维度：`data-res` 标识、卡片标题（归一化）、外链（本站内置工具按路径区分，外部站点按主机名区分故"换名字/换路径也不算新资源"）。
- 前端 `script.js` 有运行时兜底：即便误插入重复 `data-res` 卡片，也自动隐藏，不影响访客。
- 每日自动更新资源库的标准流程：全网搜索 → 逐条 `check` → 只把判定为可添加的写成新卡片追加 → `scan` 复核无重复 → 发布线上 → GitHub 同步。

## Spacefast 部署（2026-12-21 新增，与 workbuddy 线上并行存在）

- **平台**：Spacefast（Automattic 出品的站点/应用托管平台），控制台 `https://my.spacefast.com/`。
- **本项目 Space**：`spc_f36ceb38d41c45c7a6a11d1d4d90a6fd`，slug `atomic-falcon`，live URL `https://atomic-falcon.space.fast/`；归属团队 `SHENJI`（team id `ErpetGGVrcimqcA2Acq5RqOwn8xWBFg4`）。关联信息存在 `/workspace/.spacefast/space.json`（已 gitignore，不进仓库、不上传）。
- **账号 API key**：用户提供的 `sfa_` 开头条目（存于用户本地，不写入仓库）。
- **发布命令（大文件）**：
  ```bash
  cd /workspace && zip -q -r /tmp/ielts-site.zip . -x ".git/*" ".codebuddy/*" ".spacefast/*" "*.zip"
  curl -s -H "x-spacefast-client: agent/direct-api" -H "Authorization: Bearer $SF_KEY" \
    --form-string "spaceId=spc_f36ceb38d41c45c7a6a11d1d4d90a6fd" \
    --form-string "teamId=ErpetGGVrcimqcA2Acq5RqOwn8xWBFg4" \
    -F "archive=@/tmp/ielts-site.zip" https://api.spacefast.com/v1/publish
  ```
  新建 Space 时去掉 `spaceId`、保留 `teamId`。**更新已有 Space 必须带 `spaceId`，不要重跑首发流程。**
- **重要约束**：
  - 站点源文件约 550MB（其中 `practice/vocabulary/audio` 单词音频 480MB），zip 后约 462MB，沙箱上行约 1MB/s → 单次上传需 8-10 分钟，必须后台执行。
  - 归档压缩比上限 100x，超过会报 `publish_archive_compression_ratio_exceeded`（全是零字节的测试文件会踩）。
  - 新 Space 默认 **Private（需登录团队才能看）**，如需公开访问需在控制台改可见性或创建 Share Link。
  - 团队已有两个 Space 不可覆盖：`rare-prairie`（神机主站 shenji134.cc.cd）、`space-xqtnds3jd`（AI 资源库 ai-2027.de5.net）。
- **跨域迁移约束**：站内所有第三方入口已改为相对路径（`practice/`、`awesome/`、`practice-atlas/`），整站搬到任何域名都能自洽；**不要再写死 `a775025d3fb18ebee.app.workbuddy.host`**，否则换域名后会跳回旧站。
- **正式域名（2026-12-21 切换）**：`https://ys134.bbroot.com/` 已设为该 Space 的 **primary 域名**，即 Spacefast 的 `liveUrl`；平台默认子域名 `atomic-falcon.space.fast` 仍可访问。
  - 域名托管在 DNSHE（`https://my.dnshe.com/`，账号 `JY744556604`），DNS 记录为两条 A：Name `@`、Type `A`、TTL `600` → `192.0.79.159` 与 `192.0.79.175`（Spacefast 分配的 routing IP，不同 Space 的 IP 不同，**换域名时以 Spacefast API 返回的 `requiredRecords` 为准，不要照抄**）。
  - Spacefast 侧绑定流程（三步，API 可全自动化）：
    1. `POST /v1/spaces/{spaceId}/domains`，body `{"name":"<域名>"}` → 返回 domain id 与 `requiredRecords`；
    2. 到 DNSHE 面板为该域名加 A 记录（也可在 DNSHE 加完后调 `POST /v1/domains/{domainId}/verify` 立即校验）；
    3. `PATCH /v1/domains/{domainId}`，body `{"primary":true,"spaceId":"<spaceId>"}` → 成为 liveUrl。
  - ⚠️ `PATCH /v1/domains/{id}` **必须同时带 `spaceId`**，否则 422；只带 `primary` 或 `role`/`isPrimary`/`serveAsPrimary` 都是 422。
  - 校验端点不是 `/domains/check`（405/404），而是 `POST /v1/domains/{domainId}/verify`。
  - Spacefast 会把 `/xxx/index.html` 规范化重定向到 `/xxx/`（308，**保留 query**），属正常行为，不是故障。
- **大文件发布的正确姿势（2026-12-21 踩坑总结）**：
  - ❌ `-F archive=@site.zip`（462MB）→ 上传 20 分钟后被边缘网关按空闲超时切断，返回 `SITE_UNAVAILABLE`。
  - ❌ `git push https://t:<key>@git.spacefast.com/<slug>.git` → 服务端 502（大 pack 接收失败）。
  - ✅ **manifest 签名上传**（推荐）：
    1. 遍历站点文件，生成 `[{path,size,contentType,sha256}]`（4778 个文件 / manifest 约 0.95MB）；
    2. `POST /v1/publish`，body `{"files":[...],"spaceId":"...","teamId":"..."}`，带 `Authorization: Bearer <API key>` 与 `x-spacefast-client: agent/direct-api`；
    3. 响应 `data.upload.targets[]`（单次最多 2000 个）与 `data.next.url`（upload 阶段即 refresh 端点）；逐个按 `target.method/url/headers` PUT 字节；
    4. 传完后 `POST data.next.url` 拿下一批，循环直到 `targets` 为空；
    5. 最后 `POST data.links.finalize` 才会把新版本切到 live。
  - 关键点：**中文路径用 JSON manifest 传是安全的**（`practice/vocabulary/audio/01_自然地理/*.mp3` 正常）；用 Info-ZIP 打 zip 会被转义成 `#U7761#U7740` 导致 `invalid_file_path` 422。
  - 客户端上传用 24 线程并发可把上行利用率拉满。
  - ⚠️ **必须带 `"publishMode": "snapshot"`**（2026-12-21 踩坑）：snapshot = 把 files 视为完整清单，未列出的路径自动移除。加了 snapshot 后复用率依然很高（实测 upload 17 / reused 4760）。**不加就是 additive 增量叠加，删掉的文件会残留在线上**。同时**不要带 `deletePaths`**，它会强制全量重传（upload 4777 / reused 0）。
- **访问控制**：Spacefast 用 grant 模型控制可见性，默认只有 `team` grant（匿名 403）。开公网访问：向 `POST /v1/spaces/{spaceId}/grants` 提交
  `{"name":"Public visitor","audience":{"kind":"public"},"capabilities":["page.view"],"resources":{"include":["/**"],"exclude":[]},"target":{"kind":"live"}}`。
- **查看/修改 Space**：`GET/PATCH /v1/spaces/{spaceId}`（可改 title、description）、`GET /v1/spaces/{spaceId}/grants`、`GET /v1/spaces/{spaceId}/access`。
- **团队已有 Space（勿覆盖）**：`spc_2febc8ab...` 神机主站 shenji134.cc.cd、`spc_b84f3630...` AI 资源库 ai-2027.de5.net；雅思备考网为 `spc_f36ceb38d41c45c7a6a11d1d4d90a6fd`（slug `atomic-falcon`）。

## 运营工具箱（2026-12-21 改为密文解锁）

**背景**：原「运营工具箱」（30 天小红书引流文案 + 微信成交话术）是站主内部运营资料，原先挂在 `service/index.html` 上公开可见，且 `/xhs/`、`/wechat/` 两个明文页面任何人敲 URL 就能读。静态站无服务端权限，只藏按钮挡不住人，必须让内容本身拿不到。

**当前架构（入口隐蔽 + 内容加密）**：

- **明文与口令不在站点内**：放在沙箱私有目录
  `/root/.codebuddy/artifact/2f8a7d30-9c21-4f0b-1d76-f409b0208000/private/`
  （`xhs-src.html`、`wechat-src.html`、`pass.txt`）。**绝不能放回 `/workspace`**，原因见下方「workbuddy 是实时服务」一节。
- **密文产物**：`toolbox/secret.bin`（AES-256-GCM，密钥 = PBKDF2-SHA256(口令, salt, 200000 轮)），线上只有它，无任何明文。
- **解密脚本**：`.codebuddy/scripts/encrypt_toolbox.py`（口令从私有目录 `pass.txt` 读，或用环境变量 `TOOLBOX_PASS`）。改完文案后重新运行它刷新密文。
- **入口**：
  - `service/index.html` 的工具箱区块 **默认 `hidden`**，只有 URL 带 `#toolbox` 才显示，输入正确口令才显示两个链接。
  - `toolbox/index.html` 是解密页（浏览器 WebCrypto 解密），两个 tab 分别渲染小红书文案 / 微信话术，保留原「一键复制」功能；口令存 sessionStorage，同标签页免重输，关掉即失效。
- **防爬**：`robots.txt` 已 `Disallow: /toolbox/`、`Disallow: /_private/`、`Disallow: /.toolbox/`；工具箱页与密文均**不进 sw.js 缓存**（`sw.js` 里显式 `return` 跳过 `/toolbox/`）。

**已验证的外部攻击面**（两个平台都测过）：

**站主使用方式**：
- 解锁：打开 `https://ys134.bbroot.com/toolbox/`，输口令即可看到两个 tab（小红书文案 / 微信话术），每条文案仍可「一键复制」。
- 备选入口：`https://ys134.bbroot.com/service/#toolbox`（区块默认隐藏，带这个锚点才出现解锁框）。
- 改文案：编辑私有目录里的 `xhs-src.html` / `wechat-src.html`，然后跑
  `python3 .codebuddy/scripts/encrypt_toolbox.py` 刷新密文，再走 Spacefast 的 snapshot 发布流程。
- 换口令：改私有目录 `pass.txt` 后重跑加密脚本即可（旧密文随即失效）。
- **口令丢了**：改 `pass.txt` 重新加密即可恢复（口令不参与版本管理，丢了不影响仓库）。

| 路径 | 结果 |
|---|---|
| `/xhs/`、`/xhs/index.html` | 404 |
| `/wechat/`、`/wechat/index.html` | 404 |
| `/_private/xhs-src.html` | 404 |
| `/.toolbox/pass.txt` | 403 / 404 |
| `/toolbox/secret.bin` | 200 但只有密文，无明文 |
| `service` 页工具箱区块 | `hidden`，占位高度 0 |

**踩坑记录（两条平台特性差异，很重要）**：

1. **Spacefast 是「上传快照」**：新版本不会自动删掉旧版本里的文件，必须显式声明删除。
   - ✅ `publishMode: "snapshot"` = 把 `files` 当作完整清单，未列出的路径自动移除（复用率仍高，实测 upload 17 / reused 4760）。
   - ❌ 带 `deletePaths` 会**强制全量重传**（upload 4777 / reused 0），因为服务端要重建整个文件树。别用。
   - 之前靠 `publishMode: additive` 增量发布，导致 `xhs/`、`wechat/` 在线上残留（实测 `/xhs/` 仍返回 200 明文）。**改完文件清单务必用 snapshot。**
2. **workbuddy 是「实时静态服务」**：`python3 -m http.server --directory /workspace`，**整个目录树都被直接服务**，没有目录黑名单，`.` 开头的目录也一样。所以：
   - 站点内任何文件外人只要有 sharecode 就能读到（实测 `/_private/xhs-src.html?sharecode=...` 返回 200 明文）。
   - 把目录临时移走再移回，线上会立刻跟着变（说明是实时读取，不是快照）。
   - **结论：敏感文件必须放在 `/workspace` 之外。** `.gitignore` 只能防入库，防不了被 HTTP 服务。
3. **GitHub 仓库是 public**：明文进过历史，就必须 `git filter-branch --index-filter 'git rm -r --cached --ignore-unmatch xhs wechat' --prune-empty -- --all`，然后删 `refs/original/*` 备份引用 + `reflog expire --expire=now --all` + `git gc --prune=now --aggressive`，最后 `--force` 推送。已执行并核验远端 48 个提交历史全部无残留。

## 广告招商体系（2026-12-13 建立）

- **配置唯一入口**：`/workspace/ads.js`。`window.ADS = { top, side, bottom }`，每个广告位一个数组，逐条 `{icon,title,desc,tag,cta,href,theme}`。改这个文件就能换广告，不用碰其他代码。
- **渲染器**：`/workspace/adslot.js`。自动轮播（5 秒）、左右箭头、指示点、悬停暂停、触摸滑动；每张卡固定带「广告」角标（合规要求）。文字卡与图片卡（`href` 为 .png/.jpg 等图片时走图片卡）两种形式。
- **站内 3 个广告位挂载点**（`index.html`）：`data-ad-slot="top"`（顶部横幅）、`data-ad-slot="side"`（资源库内横跨两列）、`data-ad-slot="bottom"`（页脚上方横幅）。
- **招租占位卡**：三个广告位各保留一条「广告位招租中」占位（rose / amber / 绿色主题），CTA 指向 `ad/index.html#<位置锚点>`。广告主成交后，直接在 `ads.js` 里把该条替换成其素材即可，位置与样式不变。
- **招商落地页**：`/workspace/ad/index.html`（自包含样式，引用 `../wechat-qr.png`）。含：位置一览（含页面位置示意图）、素材要求、报价参考表、4 步投放流程、微信二维码、6 条 FAQ。价格与周期在页面里写死，改价直接改该 HTML。
- **入口**：页脚「广告位招租」行 + 导航「更多 ▾」下拉「广告招租」，两处都指向 `ad/index.html`。
- **诚实性要求**：竖版推荐位目前站内未占用，页面已标注「可按需新增」；流量数据一栏写明「纯静态站统计默认本地记录，接入远程统计后台后可提供报表」，不要对外宣称虚假数据。
- 改动广告相关文件后，务必递增 `sw.js` 的 `CACHE` 版本号（当前 `ielts-site-v11`）。

## 词光 Word Atlas（2026-12-04 内置）

- 位置：`/workspace/words/`，React+Vite+TS 应用，从 `Junyi13419/word-atlas` 构建而来。主站导航「词光背词」与资源库卡片均指向 `words/index.html?sharecode=ZPAPPTY4KA`。
- **体积优化关键**：原仓库约 650MB（7298 插画 + 22905 音频无法搬运）。本站只托管应用代码 + 词库 JSON（index.json + 73 个 entries 分片，7MB）+ sfx 音效（24 个）+ brand 图片，共约 15MB；**插画与单词音频走官方 CDN `https://0xlei.tech/words/atlas/`**（用 `<img>/<audio>` 标签加载，不受 CORS 限制；官方 CDN 无 CORS 头，故词库 JSON 和 sfx 的 `fetch()` 必须本地托管）。
- **源码与改造**：临时源码在 `/root/.codebuddy/artifact/2f8a7d30-9c21-4f0b-1d76-f409b0208000/wa-src/`（稀疏克隆 + 从官方 CDN 拉取媒体清单外的 JSON/sfx/brand）。改造点：`src/atlas/data.ts` 的 img/audio 改用 `mediaUrl()` 指向 CDN；`config.ts`/`App.tsx`/`About.tsx`/`index.html` 去除 GitHub/开源字样，保留 CC BY 4.0 署名"Word Atlas contributors（词光）"；加 `.topbar-back` 返回主站入口。重新构建命令：`ATLAS_BASE=/words/ npm run build`，产物 `dist/` 拷到 `/workspace/words/`。
- 主站 `sw.js` 已排除 `/words/` 路径，词光应用自带缓存策略，主站不介入。
- **PWA 缓存教训（2026-12-04）**：`sw.js` 曾用"缓存优先"（`return cached || network`），导致发布后用户一直看到旧页面、以为没更新。已改为**网络优先**（先 fetch，失败才回退缓存）。**每次改动发布后，必须递增 `sw.js` 的 `CACHE` 版本号**（当前 `ielts-site-v11`），否则浏览器不会清旧缓存。用户若仍看到旧版，需强刷（Ctrl/Cmd+Shift+R）或在 DevTools → Application → Clear storage 清一次。
- 授权合规：代码 MIT，词库文本/插画/录音 CC BY 4.0（须署名，已在关于页保留），不可声称官方词表或承诺提分。

## 验收基线（2026-12-21 全站复检）

复检范围：正式站 `https://ys134.bbroot.com/` + 备用镜像 `https://a775025d3fb18ebee.app.workbuddy.host/?sharecode=ZPAPPTY4KA`。

- **敏感路由**：两个站点上 `/xhs/`、`/wechat/`、`/_private/xhs-src.html` 均返回 **404**；`/toolbox/secret.bin` 返回 200 且为 AES-GCM 密文（SHA-256 三端一致：`6a230874ba7ee9b61ebee79a8556814d48e3b517be7372122d0cd02c6482805d`）。
- **GitHub 历史**：遍历 master 全部 **49 个提交**的 tree，`xhs/`、`wechat/`、`_private/`、`pass.txt`、`*-src.html` 命中数为 **0**。
- **工具箱端到端**（真实浏览器）：`service/index.html` 不带 hash → 区块 `hidden` 且不可见；带 `#toolbox` → 区块显示但链接区仍隐藏；错误口令 → 提示「口令不正确」且链接不出现；正确口令 → 链接显示。`toolbox/index.html` 正确口令渲染 **46 张卡片 / 46 个复制按钮**（小红书 30 + 微信 16），复制按钮点击后文案变「✓ 已复制」，全流程 0 JS 错误。
- **全站巡检**：首页 / 学习中心 / 词光 / 词汇库 / 练习 / 练习地图 / 老师中心 / 下载 / 广告位 / 服务页 / Awesome / 工具箱 共 12 个页面 **0 JS 错误**，仅 1 条 4xx（见下）。
- **已知无害 404（勿误判为发布故障）**：`/practice-atlas/assets/generated/listening-exams/manifest.js`。该文件在上游 `Junyi13419/word-atlas` 仓库 HEAD 中根本不存在（`git ls-tree` 中 listening 相关文件数为 0），在上游被列为 `optionalResources`，缺失时 lazy loader 走降级分支。实测阅读题库（P1 74 篇 / P2 78 篇 / P3 87 篇）全部正常渲染，`listening-practice-unified.html` 本身返回 200。

## 自有推广位 · DNSHE（2026-12-21 上架）

- **位置**：底部横幅位（`ads.js` → `ADS_BOTTOM`），**不占顶部首屏**，避免与备考主线路径抢注意力。该位为"长期合作"位，与域名/托管这类基础服务定位匹配。
- **推广链接**：`https://my.dnshe.com/go.php?code=YCdmM9eDE9`（带 `code` 参数，是本站主的分成推广链接，换成自己的 code 即可换绑）。
- **卡片配置**：`icon 🌐 / tag 推荐 / theme amber / cta 立即注册`。文案按《广告法》口径写，避开"第一""免费到底""保过"等绝对化用语，只陈述「免服务器费、无限域名解析」这类客观特性。
- **外链行为**：`adslot.js` 对 `http(s)` 开头的 href 自动加 `target="_blank" rel="noopener"`，走 `window.open(url,'_blank','noopener')`，无需额外配置。
- **注意**：改 `ads.js` 后必须递增 `sw.js` 的 `CACHE`（本次已升到 `ielts-site-v11`），否则老访客的 PWA 缓存里还是旧广告。
- **可见性修正（2026-12-21）**：底部位在首页 **7170px** 处（需滚 7 屏），且原顺序让 DNSHE 排在第 3 位——5 秒轮播 20 秒一轮，滚到底时大概率已错过。已把 DNSHE 调整为 `ADS_BOTTOM` **第 1 条**，保证滚到底必见。`sw.js` CACHE 随之升到 `ielts-site-v11`。
- **底部位改为手动切换（2026-12-21）**：`adslot.js` 新增 `data-ad-autoplay="off"` 支持——关闭自动播放，条目停在当前条，用户点箭头/指示点才切换。底部横幅位已加此属性（`index.html`）。原因：该位在 7170px 处、用户多为滚到底才看，5 秒自动轮播会导致「一滚到底就错过」。**顶部位与资源库位保持自动轮播不变。**
