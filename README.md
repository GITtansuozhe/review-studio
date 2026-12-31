<div align="center">
  <img src="assets/favicon.svg" width="68" height="68" alt="Review Studio 图标" />
  <h1>Review Studio · 评论工坊</h1>
  <p><strong>把一条评论，写出六种口吻。</strong><br />零依赖的英文商品评论生成器，为产品测试、界面演示与占位数据而作。</p>
  <p>纯前端 · 零依赖 · 不收集数据 · 可直接部署到 GitHub Pages</p>
</div>

![Review Studio 界面预览](docs/preview.png)

Review Studio 是一个打开即用的评论素材小工具：填好商品信息，选择评论风格、评分和 UTC 时间范围，就能生成一批自然的英文商品评论。六种口吻、随机英文姓名与邮箱、`YYYY-MM-DD HH:mm:ss UTC` 时间，支持一键下载 **9 列评论导入表格（CSV）**，也可导出 JSON / TXT。

上传到 GitHub 后，可以直接用 GitHub Pages 分享给同事，不需要服务器、数据库或构建步骤；也可以把整个文件夹发给同事，双击 `index.html` 离线使用。

> 仅用于产品测试、演示和占位数据，请勿用于伪造真实用户评价或误导消费者。  
> 所有姓名与邮箱均为虚构；邮箱只使用 `example.com` / `example.net` / `example.org` 保留域名，不会指向真实邮箱。

---

## 功能亮点

- **六种评论风格**：口语、官方、热情、简洁、幽默、专业测评，可单选或多选；多选时自动均匀混搭。
- **英文姓名与邮箱**：从 64 个名字 × 64 个姓氏中随机组合，同一批内不重复；邮箱自动生成并限定为保留域名。
- **评分与语气一致**：
  - 可选「随机」或固定 1 至 5 星；好评、中立、差评分别使用对应的标题与正文模板。
  - 随机模式按 5★ 42%、4★ 30%、3★ 16%、2★ 8%、1★ 4% 的权重搭配，一批里以好评为主，同时稳定保留少量中差评。
  - 4 星好评会附上一句轻微缺点（如包装、说明、到货时间），避免五星文案配四星评分的割裂感。
- **商品名称 / 链接识别**：可直接粘贴完整商品链接、`products/...` URL 标识符或裸 slug，自动还原成英文商品名；也支持手填英文名称。内置 9 个品类（含宠物用品），商品名与关键词会通过 `{product}`、`{feature}` 占位符嵌入文案。
- **UTC 时间**：在所选 UTC 日期范围内随机生成时、分、秒，固定输出为 `2026-12-11 06:08:22 UTC` 这种格式；结果按时间从新到旧排列。
- **评论表格导出**：点击「下载表格」即可导出 9 列 CSV。A 列为商品名称（`product_name`），B 列为商品标识（`product_handle`），其余列按原顺序排列。`verified_purchase` 固定为 `TRUE`，`photo_url` 可通过选填的图片链接自动填充。
- **附加格式**：一键复制全部 JSON、单条评论复制；「更多格式」可下载 JSON / TXT，CSV 带 UTF-8 BOM，Excel 打开不乱码。
- **1 至 50 条批量生成**：可一键「换一批」，或用 `⌘ + Enter` / `Ctrl + Enter` 快速重新生成。
- **本地优先**：所有逻辑都在浏览器内完成，不上传、不保存、不统计；没有外链字体、CDN 或第三方脚本，断网也能用。
- **移动端适配**：桌面、平板和手机都能使用；手机上点击生成后会定位到结果区域。

### 六种风格

| 风格 ID | 中文名 | 英文名 | 语气 | 标题示例 |
| --- | --- | --- | --- | --- |
| `casual` | 口语自然 | Casual | 像朋友聊天 | Honestly, it's a keeper |
| `formal` | 官方严谨 | Formal | 克制、专业 | A well-made product that delivers |
| `enthusiastic` | 热情种草 | Enthusiastic | 有感染力的夸 | Okay, I'm obsessed! |
| `concise` | 简洁干练 | Concise | 短句直给 | Exactly what I needed |
| `humorous` | 幽默轻松 | Humorous | 带点小机智 | Consider me pleasantly surprised |
| `analytical` | 专业测评 | Analytical | 有依据地拆解 | Strong performance for the price |

### 商品名称 / 链接识别

「商品名称 / 链接」输入框可以直接粘贴下面任意一种形式：

```text
https://marlovena.com/products/self-warming-cordless-pet-bed-mat
products/self-warming-cordless-pet-bed-mat
self-warming-cordless-pet-bed-mat
```

工具会在输入框下显示识别结果，并统一还原成：

```text
Self-Warming Cordless Pet Bed Mat
```

生成评论时使用的就是这个可读名称，不会把整段 URL 或 `products/` 写进评论正文。识别规则如下：

- 完整链接会忽略协议、域名、查询参数和 `#` 锚点，优先取 `products/` 后面的商品名称片段；没有 `products/` 时尝试取最后一个有意义的路径片段。
- URL 标识符支持 `products/xxx`、`/products/xxx`、`collections/.../products/xxx`，也兼容斜杠两侧带空格的 `products/ xxx`。
- 裸 slug 需为纯小写形式：由连字符连接且至少 3 段（如 `self-warming-cordless-pet-bed-mat`），或包含下划线（如 `bed_for_dogs`）；普通的英文商品名会保持原样。
- 连字符会按商品标题方式处理：`self-warming`、`anti-slip`、`USB-C`、`3-in-1` 等常见复合词保留连字符，连接词（`for`、`with`、`and` 等）保持小写，其余单词首字母大写。
- 识别只基于链接里的名称片段，**不会联网抓取页面标题、图片、价格或规格**；无法从链接取得名称时会提示，并退回通用描述 `this product`。如果自动还原的名称不合心意，直接改成完整英文商品名即可。
- 斜杠后带空格的 `products/ self-warming-cordless-pet-bed-mat` 也可直接粘贴，同样会被识别为 `Self-Warming Cordless Pet Bed Mat`。

### 工作区预览

![工作区预览](docs/workspace.png)

## 版本下载与回退

| 版本 | CSV 表格 | 下载 |
| --- | --- | --- |
| v1.3.0 | 9 列，A 列为商品名称，B 列为商品标识 | [下载 v1.3.0](https://github.com/GITtansuozhe/review-studio/releases/download/v1.3.0/review-studio-v1.3.0.zip) |
| v1.2.0 | 8 列，A 列为商品标识 | [下载 v1.2.0](https://github.com/GITtansuozhe/review-studio/releases/download/v1.2.0/review-studio-v1.2.0.zip) |

将两个版本解压到不同文件夹，双击对应的 `index.html` 即可切换。切换前请先下载需要保留的结果，页面刷新后会重新生成示例。

## 快速开始

### 方式一：直接打开

下载仓库后，双击 `index.html` 即可使用。页面会随机生成 10 条示例评论，直接改设置再生成即可。

### 方式二：本地预览服务（推荐）

需要 Node.js 18 或更高版本。项目没有任何 npm 依赖，**不需要先执行 `npm install`**。

```bash
# 在 review-studio 目录下
npm start

# 浏览器打开
# http://127.0.0.1:4173
```

默认端口为 `4173`，如果被占用可以换一个：

```bash
npm start -- --port 4174
```

### 使用步骤

1. **商品信息 / 链接**（可选）：填写英文商品名，或直接粘贴商品链接 / `products/...` URL 标识符 / 裸 slug；输入框下会显示识别出的商品名与表格使用的 `product_handle`。再选择品类（含「宠物用品」），并按需填写英文卖点名词短语（逗号分隔，最多 8 个）；留空时按所选品类自动挑选卖点。
2. **评论风格**：至少选一种，可多选；多选时按所选风格均匀分配。默认选中「口语自然」。
3. **评分与数量**：评分选「随机」或固定 1 至 5 星；数量支持 1 至 50 条。
4. **评论时间（UTC）**：选择开始和结束日期。默认最近 30 个 UTC 日；同一日期内会随机生成 00:00:00 至 23:59:59 之间的时间。
5. **评论配图链接**（可选）：在「评论配图链接」中每行粘贴一个 `http(s)` 图片链接（最多 20 个），生成时会均匀填入表格的 `photo_url` 列；留空则 `photo_url` 为空。
6. 点击 **「生成 N 条评论」**。在结果区可以：
   - 点 **「下载表格」** 直接下载 9 列 CSV 表格（字段与列顺序见下方）；
   - 点 **「更多格式」** 菜单下载 JSON / CSV / TXT；
   - 点 **「复制 JSON」** 复制整批记录，或点每条评论右上角的复制按钮复制单条 JSON；
   - 点 **「换一批」** 保持当前设置不变，重新随机一批。

macOS 使用 `⌘ + Enter`，Windows / Linux 使用 `Ctrl + Enter`，在页面任意位置（弹窗打开时除外）都能重新生成。点击右上角「使用说明」可查看页内快速指南。

## 导出格式

### 评论表格（CSV，主格式）

点击结果区的 **「下载表格」**，即可导出 9 列 CSV。A 列记录生成这批评论时使用的商品名称，B 列保留商品标识。生成后如果只修改输入框，已生成的记录仍使用原来的商品名称。

```text
product_name,product_handle,rating,author,email,body,created_at,photo_url,verified_purchase
```

| 列 | 来源 | 说明 |
| --- | --- | --- |
| `product_name` | 手填商品名或从商品链接、URL 标识符、裸 slug 识别出的名称 | 每条评论都写入可读的商品名。未填写或无法识别时留空。 |
| `product_handle` | 商品名称 / 商品链接 / URL 标识符 / 裸 slug | 优先使用链接中的真实 handle；只填普通英文商品名时自动生成小写 slug（如 `Aurora Desk Lamp` → `aurora-desk-lamp`）。导入前请确认它与店铺商品的 handle 完全一致。 |
| `rating` | 评分 | 1 至 5 的整数。 |
| `author` | `reviewer_name` | 随机英文姓名，如 `Carter Hayes`。 |
| `email` | `email` | 随机邮箱，只使用 `example.com` / `example.net` / `example.org` 保留域名。 |
| `body` | `review` | 评论正文；表格不包含评论标题（`title`）和风格（`style`）。 |
| `created_at` | `created_at` | UTC 时间，固定为 `YYYY-MM-DD HH:mm:ss UTC`。 |
| `photo_url` | 「评论配图链接」输入 | 选填；每行一个图片链接，最多 20 个，生成时均匀分配。留空时该列为空。 |
| `verified_purchase` | 固定值 | 固定输出 `TRUE`，与截图模板一致。 |

CSV 示例（取一行展示）：

```csv
product_name,product_handle,rating,author,email,body,created_at,photo_url,verified_purchase
Self-Warming Cordless Pet Bed Mat,self-warming-cordless-pet-bed-mat,4,Carter Hayes,chayes49@example.com,"I have used the Self-Warming Cordless Pet Bed Mat regularly for the past three weeks, and it has performed consistently. The warmth is particularly impressive and reflects careful attention to detail. The product arrived in excellent condition and was ready to use with minimal preparation. I wish the instructions were a touch clearer, but it did not take long to figure out. Overall, this is a reliable choice.",2026-12-29 16:53:43 UTC,https://cdn.example.com/reviews/pet-bed-1.jpg,TRUE
```

文件特征与注意事项：

- 通过页面「下载表格」得到的文件是 **UTF-8 带 BOM、CRLF 换行** 的 CSV；字段中的逗号、双引号和换行按 RFC 4180 规则转义，Excel / WPS 双击即可打开。
- 下载文件为 **CSV 表格**。若导入系统仅接受原有的 8 个字段，可在导入副本中删除 A 列。`email`、`photo_url` 是否显示成蓝色可点击超链接，取决于 Excel 或导入系统的自动识别行为，单元格内容本身是完整纯文本。
- `photo_url` 留空时该列为空（`...,,TRUE`）；如果评论系统要求每条评论必须带图，请在生成前把真实图片链接填进「评论配图链接」。
- 记录按 `created_at` 从新到旧排列；同一批内姓名与邮箱均不重复。
- 若导入平台需要额外列（如 `reply`、`product_id`、`title` 等），可在 `assets/review-generator.js` 的 `CSV_FIELDS` 与 `toCSV()` 中扩展；当前严格输出上述 9 列。

### JSON / TXT（附加格式）

点「更多格式」菜单可以下载 JSON、CSV、TXT；「复制 JSON」复制的是完整记录数组。商品名称列 `product_name` 仅用于 CSV。JSON 每条记录仍包含 `title` 与 `style` 等 10 个字段。

| JSON 字段 | 对应表格列 | 说明 |
| --- | --- | --- |
| `reviewer_name` | `author` | 随机英文姓名 |
| `email` | `email` | 随机邮箱（`example.*` 保留域名） |
| `rating` | `rating` | 1 至 5 的整数 |
| `title` | — | 评论标题，仅 JSON / TXT 保留 |
| `review` | `body` | 评论正文 |
| `style` | — | 风格 ID，仅 JSON / TXT 保留 |
| `created_at` | `created_at` | `YYYY-MM-DD HH:mm:ss UTC` |
| `product_handle` | `product_handle` | 商品 handle |
| `photo_url` | `photo_url` | 选填配图链接，未填时为空字符串 |
| `verified_purchase` | `verified_purchase`（CSV 中为 `TRUE`） | JSON 中为布尔值 `true` |

JSON 示例：

```json
[
  {
    "reviewer_name": "Carter Hayes",
    "email": "chayes49@example.com",
    "rating": 4,
    "title": "A dependable choice",
    "review": "I have used the Self-Warming Cordless Pet Bed Mat regularly for the past three weeks, and it has performed consistently. The warmth is particularly impressive and reflects careful attention to detail. The product arrived in excellent condition and was ready to use with minimal preparation. I wish the instructions were a touch clearer, but it did not take long to figure out. Overall, this is a reliable choice.",
    "style": "formal",
    "created_at": "2026-12-29 16:53:43 UTC",
    "product_handle": "self-warming-cordless-pet-bed-mat",
    "photo_url": "https://cdn.example.com/reviews/pet-bed-1.jpg",
    "verified_purchase": true
  }
]
```

TXT 仍按可读文本块输出，便于贴进文档或聊天窗口：

```text
1. Carter Hayes <chayes49@example.com>
Rating: 4/5 | Style: formal | Created: 2026-12-29 16:53:43 UTC
Title: A dependable choice
Review: I have used the Self-Warming Cordless Pet Bed Mat regularly ...
```

若在脚本中调用 `ReviewGenerator.toCSV(records)`，默认不添加 BOM；需要给 Excel 使用时传入 `{ bom: true }`。

### 时间与随机规则

- 开始和结束日期均按 **UTC 日期**解释，不会按浏览器所在时区换算；时、分、秒在区间内随机生成，格式固定为 `YYYY-MM-DD HH:mm:ss UTC`。
- 开始日期与结束日期可以相同，此时所有评论都落在当天 00:00:00 至 23:59:59（UTC）之间。
- 支持 2000 至 2099 年；结束日期不能早于开始日期，非法日期会在表单内给出提示。
- 随机评分在 5 条及以上时按权重比例分配（最大余数法），保证一批评分稳定围绕 4 星；1 至 4 条时按权重逐条随机。
- 每次生成使用新的随机种子。需要复现同一批数据时，可以在控制台或脚本里传入 `seed`（见下方「脚本调用」）。
- 随机姓名与邮箱均为虚构数据；`verified_purchase` 按截图模板固定输出 `TRUE`，请仅在测试、演示或占位数据场景使用。

## 部署到 GitHub Pages

整个项目是纯静态站点，不需要构建，也不需要配置环境变量或服务端。

1. 在 GitHub 新建一个仓库（Public 最省事）。
2. 把 `review-studio` **文件夹里的内容**上传到仓库根目录。上传完成后，仓库根目录应直接能看到 `index.html`、`assets/`、`README.md` 等文件，而不是再套一层 `review-studio/`。
3. 打开仓库的 **Settings → Pages**。
4. 在 **Build and deployment** 下，Source 选择 **Deploy from a branch**，Branch 选择 `main`，目录选择 `/ (root)`，点击 **Save**。
5. 等待约 1 至 2 分钟，访问 `https://<你的用户名>.github.io/<仓库名>/`。如果仓库名是 `<你的用户名>.github.io`，地址就是 `https://<你的用户名>.github.io/`。

也可以先在本地初始化 Git 再推送（把占位符替换成自己的仓库地址）：

```bash
cd review-studio
git init
git add .
git commit -m "feat: add review studio"
git branch -M main
git remote add origin https://github.com/<your-name>/<repo>.git
git push -u origin main
```

`.nojekyll` 已包含在项目中，用来告诉 GitHub Pages 不要走 Jekyll 处理。`.github/workflows/test.yml` 只负责在推送和 PR 时自动跑单元测试，不参与部署；部署仍由上面的 Pages 分支设置完成。

## 自定义指南

### 项目结构

```text
review-studio/
├── index.html                  # 页面结构、弹窗与评论卡片模板
├── assets/
│   ├── review-data.js          # 风格、品类、姓名库、标题/正文/结尾模板
│   ├── review-generator.js     # 随机生成、校验与 JSON / CSV / TXT 序列化
│   ├── app.js                  # 页面交互、复制、下载与弹窗
│   ├── styles.css              # 视觉样式与响应式规则
│   └── favicon.svg             # 站点图标
├── scripts/
│   └── serve.js                # 零依赖本地预览服务器
├── tests/
│   └── generator.test.js       # Node.js 单元测试
├── docs/
│   ├── preview.png             # 首页截图
│   └── workspace.png           # 工作区截图
├── .github/workflows/test.yml  # CI：自动运行 npm test
├── .gitignore
├── .nojekyll
├── LICENSE
├── package.json
└── README.md
```

### 添加或修改风格

1. 在 `assets/review-data.js` 的 `styles` 数组中加一项，例如：

   ```js
   { id: "friendly", name: "亲切友好", en: "Friendly", desc: "像客服一样耐心", accent: "green" }
   ```

2. 在 `templates` 中增加同名键，并分别提供 `positive`、`neutral`、`negative` 三组文案。每组需要 `titles`、`bodies`、`closers` 三个数组；正文里可使用 `{product}` 和 `{feature}` 两个占位符。
3. 如需新的头像/徽章配色，在 `assets/styles.css` 中仿照 `.review-card[data-accent="green"]` 追加一组 `--accent` 与 `--accent-soft` 即可。

页面上的风格卡片由 `styles` 自动渲染，生成器也会自动遍历 `templates`，无需改 `app.js`。

### 添加品类或卖点

在 `assets/review-data.js` 的 `categories` 数组中追加 `{ id, name, features }`，页面下拉框会自动出现该品类；`features` 是留空关键词时随机使用的英文名词短语。4 星专属的「小缺点」统一放在 `miniCaveats`，如需按品类区分可以自行扩展。

### 调整评分权重与数量上限

`assets/review-generator.js` 中的 `RATING_WEIGHTS` 控制随机评分权重，`LIMITS` 控制生成数量与年份范围。如果改动数量上限或年份范围，记得同步：

- `index.html` 中 `#reviewCount` 的 `min` / `max` 属性；
- `index.html` 中两个日期输入的 `min` / `max` 属性。

### 脚本调用

页面加载后，`ReviewGenerator` 和 `ReviewData` 会挂在 `window` 上，也可以在 Node.js 里通过 `require` 使用：

```js
const generator = require("./assets/review-generator.js");

const records = generator.generateReviews({
  count: 3,
  styles: ["casual", "formal"],
  rating: 4,
  productName: "https://marlovena.com/products/self-warming-cordless-pet-bed-mat",
  category: "pets",
  keywords: "softness, warmth",
  photoUrls: ["https://cdn.example.com/reviews/pet-bed-1.jpg"],
  startDate: "2026-12-01",
  endDate: "2026-12-30",
  seed: "my-demo-seed",
});

console.log(generator.toJSON(records));
console.log(generator.toCSV(records, { bom: true }));

// 单独解析商品链接 / URL 标识符 / slug，不发起网络请求
console.log(
  generator.resolveProductName(
    "https://marlovena.com/products/self-warming-cordless-pet-bed-mat"
  )
);
// => {
//   name: "Self-Warming Cordless Pet Bed Mat",
//   source: "url",
//   handle: "self-warming-cordless-pet-bed-mat",
// }
```

`generateReviews(options)` 返回记录数组；`options` 可省略，此时默认生成 10 条 `casual` 风格评论，日期范围为最近 30 个 UTC 日。`photoUrls` 可传数组或用换行/逗号分隔的字符串。`seed` 可传字符串或数字，便于复现和自动化测试。`toCSV(records)` 输出的是 9 列导入表格。

## 测试

```bash
npm test
```

测试使用 Node.js 内置的 `node:test` 与 `node:assert`，不需要安装任何依赖。测试覆盖以下内容。

- 六种风格文案与占位符完整性；
- 姓名、邮箱域名与品类数据；
- 时间格式、默认日期范围及跨时区一致性；
- 字段结构、排序、唯一性、风格均衡混搭；
- 固定 / 随机评分分布、4 星小缺点；
- `productName`、`keywords` 的清理、回退与注入；
- 完整商品链接、`products/...` URL 标识符、裸 slug 与普通英文名的识别和还原；
- `product_handle` 提取、`photoUrls` 分配与校验、`verified_purchase` 布尔值；
- 随机种子复现与参数校验错误码；
- JSON、9 列导入表 CSV（商品名称、列映射、BOM 与转义）、TXT 序列化。

页面交互（下载 CSV 表格、复制、校验、弹窗、移动端布局）已在 Chrome 159 的桌面与移动视口中实测通过。页面使用 `<dialog>`、`replaceChildren` 等现代浏览器 API，面向近两年的 Chrome、Edge、Firefox 和 Safari；如果在单位统一使用的旧浏览器里打开，建议先试用一次。

## 使用边界

- 本工具生成的是**虚构的英文评论素材**，仅用于产品测试、界面演示、占位数据和教学示例。
- 请勿把生成内容当作真实用户评价发布，或用于误导消费者、刷单、虚假宣传等用途。
- 邮箱只使用 RFC 2606 保留的 `example.*` 域名，姓名由常见英文名随机组合；它们都不对应真实个人。
- 工具完全在本地浏览器运行，不联网、不保存，也不收集任何输入。刷新页面会恢复默认设置。

## License

[MIT](LICENSE)
