(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./review-data.js"));
  } else {
    root.ReviewGenerator = factory(root.ReviewData);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (data) {
  "use strict";

  const FIELDS = [
    "reviewer_name",
    "email",
    "rating",
    "title",
    "review",
    "style",
    "created_at",
    "product_handle",
    "photo_url",
    "verified_purchase",
  ];
  const CSV_FIELDS = [
    "product_name",
    "product_handle",
    "rating",
    "author",
    "email",
    "body",
    "created_at",
    "photo_url",
    "verified_purchase",
  ];
  const SENTIMENTS = ["positive", "neutral", "negative"];
  const RATING_WEIGHTS = [
    { rating: 5, weight: 42 },
    { rating: 4, weight: 30 },
    { rating: 3, weight: 16 },
    { rating: 2, weight: 8 },
    { rating: 1, weight: 4 },
  ];
  const LIMITS = {
    minCount: 1,
    maxCount: 50,
    minYear: 2000,
    maxYear: 2099,
  };
  const DAY_MS = 24 * 60 * 60 * 1000;
  const MINOR_TITLE_WORDS = new Set([
    "a",
    "an",
    "and",
    "as",
    "at",
    "but",
    "by",
    "for",
    "from",
    "in",
    "into",
    "nor",
    "of",
    "on",
    "onto",
    "or",
    "over",
    "per",
    "the",
    "to",
    "up",
    "via",
    "with",
    "without",
  ]);
  const TOKEN_CASE = {
    usb: "USB",
    led: "LED",
    rgb: "RGB",
    wifi: "WiFi",
    bluetooth: "Bluetooth",
    dc: "DC",
    ac: "AC",
    uv: "UV",
    iphone: "iPhone",
    ipad: "iPad",
    airpods: "AirPods",
  };
  const COMPOUND_PREFIXES = new Set([
    "self",
    "anti",
    "non",
    "pre",
    "post",
    "multi",
    "auto",
    "co",
    "re",
    "ultra",
    "micro",
    "mini",
    "over",
    "under",
    "all",
    "semi",
    "sub",
    "super",
    "eco",
    "no",
    "wi",
    "e",
    "t",
    "x",
  ]);
  const NUMERIC_LINK_WORDS = new Set([
    "in",
    "to",
    "by",
    "pack",
    "packs",
    "piece",
    "pieces",
    "pcs",
    "ct",
    "count",
    "way",
    "step",
    "layer",
    "tier",
    "pair",
    "pairs",
  ]);
  const GENERIC_PATH_SEGMENTS = new Set([
    "products",
    "product",
    "collections",
    "collection",
    "pages",
    "page",
    "shop",
    "store",
    "cart",
    "checkout",
    "search",
    "account",
    "login",
    "en",
    "us",
    "uk",
    "zh",
    "en-us",
    "en-gb",
    "zh-cn",
    "zh-tw",
    "fr",
    "de",
    "es",
    "it",
    "ja",
  ]);

  class ReviewGeneratorError extends Error {
    constructor(code, message) {
      super(message);
      this.name = "ReviewGeneratorError";
      this.code = code;
    }
  }

  function fail(code, message) {
    throw new ReviewGeneratorError(code, message);
  }

  function hashSeed(seed) {
    const text = String(seed);
    let hash = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  function createRandom(seed) {
    let state = hashSeed(seed);
    return function random() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createSeed() {
    const cryptoObject = typeof globalThis !== "undefined" ? globalThis.crypto : null;
    if (cryptoObject && typeof cryptoObject.getRandomValues === "function") {
      const values = new Uint32Array(2);
      cryptoObject.getRandomValues(values);
      return `${values[0].toString(36)}${values[1].toString(36)}`;
    }
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
  }

  function pick(list, random) {
    return list[Math.floor(random() * list.length)];
  }

  function pickInt(min, max, random) {
    return min + Math.floor(random() * (max - min + 1));
  }

  function pickLeastUsed(list, usage, random) {
    let minUse = Infinity;
    for (const item of list) {
      minUse = Math.min(minUse, usage.get(item) || 0);
    }
    const candidates = list.filter((item) => (usage.get(item) || 0) === minUse);
    const chosen = candidates[Math.floor(random() * candidates.length)];
    usage.set(chosen, (usage.get(chosen) || 0) + 1);
    return chosen;
  }

  function shuffle(list, random) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      const current = copy[i];
      copy[i] = copy[j];
      copy[j] = current;
    }
    return copy;
  }

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function formatTimestamp(value) {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) {
      fail("INVALID_TIMESTAMP", "无法格式化无效的时间。");
    }
    const year = String(date.getUTCFullYear()).padStart(4, "0");
    return `${year}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())} ${pad2(
      date.getUTCHours()
    )}:${pad2(date.getUTCMinutes())}:${pad2(date.getUTCSeconds())} UTC`;
  }

  function formatDateInput(date) {
    const year = date.getUTCFullYear();
    const month = pad2(date.getUTCMonth() + 1);
    const day = pad2(date.getUTCDate());
    return `${String(year).padStart(4, "0")}-${month}-${day}`;
  }

  function getDefaultDateRange(now) {
    const reference = now instanceof Date ? now : new Date();
    const end = new Date(
      Date.UTC(reference.getUTCFullYear(), reference.getUTCMonth(), reference.getUTCDate())
    );
    const start = new Date(end.getTime() - 29 * DAY_MS);
    return {
      startDate: formatDateInput(start),
      endDate: formatDateInput(end),
    };
  }

  function parseUTCDate(value, label) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      fail("INVALID_DATE", `${label}格式不正确，请使用 YYYY-MM-DD。`);
    }
    const year = Number(value.slice(0, 4));
    const month = Number(value.slice(5, 7));
    const day = Number(value.slice(8, 10));
    if (year < LIMITS.minYear || year > LIMITS.maxYear) {
      fail("DATE_OUT_OF_RANGE", `${label}需在 ${LIMITS.minYear} 至 ${LIMITS.maxYear} 年之间。`);
    }
    const timestamp = Date.UTC(year, month - 1, day);
    const date = new Date(timestamp);
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      fail("INVALID_DATE", `${label}不是有效的日期。`);
    }
    return { timestamp, date };
  }

  function decodeUrlPart(value) {
    const text = String(value).replace(/\+/g, " ");
    try {
      return decodeURIComponent(text);
    } catch (error) {
      return text;
    }
  }

  function titleCaseProductSlug(slug) {
    const words = [];
    const hyphenBefore = [];
    for (const chunk of String(slug).split(/[\s_]+/)) {
      const tokens = chunk.split("-").filter(Boolean);
      tokens.forEach((token, index) => {
        if (index > 0) {
          hyphenBefore[words.length] = true;
        }
        words.push(token);
      });
    }
    if (words.length === 0) {
      return "";
    }

    // 保留常见复合词中的连字符（如 self-warming、USB-C、3-in-1），
    // 其余连字符还原为空格；无法确定的词用户可直接粘贴完整英文商品名。
    const keepHyphen = new Array(words.length).fill(false);
    for (let i = 1; i < words.length; i += 1) {
      if (hyphenBefore[i] !== true) {
        continue;
      }
      const left = words[i - 1].toLowerCase();
      const right = words[i].toLowerCase();
      if (
        COMPOUND_PREFIXES.has(left) ||
        (right.length === 1 && /[a-z]/.test(right)) ||
        (/^\d+$/.test(left) && NUMERIC_LINK_WORDS.has(right)) ||
        (NUMERIC_LINK_WORDS.has(left) &&
          /^\d+$/.test(right) &&
          i >= 2 &&
          /^\d+$/.test(words[i - 2])) ||
        (/^\d+$/.test(left) && /^\d+$/.test(right)) ||
        (MINOR_TITLE_WORDS.has(left) && keepHyphen[i - 1])
      ) {
        keepHyphen[i] = true;
      }
    }

    let result = "";
    words.forEach((word, index) => {
      if (index > 0) {
        result += keepHyphen[index] ? "-" : " ";
      }
      const lower = word.toLowerCase();
      let output;
      if (Object.prototype.hasOwnProperty.call(TOKEN_CASE, lower)) {
        output = TOKEN_CASE[lower];
      } else if (index > 0 && index < words.length - 1 && MINOR_TITLE_WORDS.has(lower)) {
        output = lower;
      } else if (/[A-Z\u00C0-\u00DE]/.test(word)) {
        output = word;
      } else {
        output = word.charAt(0).toUpperCase() + word.slice(1);
      }
      result += output;
    });
    return result;
  }

  function stripLeadingArticle(name) {
    return String(name == null ? "" : name)
      .replace(/^(?:the|a|an)\s+/i, "")
      .trim();
  }

  function cleanPlainProductName(input) {
    return String(input == null ? "" : input)
      .replace(/\s+/g, " ")
      .trim()
      .replace(/[.;]+$/g, "")
      .trim();
  }

  function slugifyProductName(name) {
    return String(name == null ? "" : name)
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/&/g, " and ")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function toProductHandle(slug) {
    const decoded = decodeUrlPart(slug).trim();
    return decoded.replace(/\s+/g, "-").replace(/^-+|-+$/g, "").toLowerCase();
  }

  /**
   * 将手填商品名、裸 slug、URL 标识符或完整商品链接解析成可读商品名。
   * 纯本地解析，不发起任何网络请求。
   *
   * @param {string} input
   * @returns {{ name: string|null, source: "plain"|"slug"|"identifier"|"url"|"empty", handle: string|null }}
   */
  function resolveProductName(input) {
    const raw = String(input == null ? "" : input)
      .replace(/\u00a0/g, " ")
      .trim();
    if (!raw) {
      return { name: null, source: "empty", handle: null };
    }

    // 允许 "products/ self-warming-..." 这样斜杠两侧带空格的粘贴结果。
    const compact = raw.replace(/\s*\/\s*/g, "/");
    const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(compact);
    const hostLike = /^(?:www\.)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:\/|$)/i.test(compact);
    const looksLikeUrl = hasScheme || hostLike;

    if (looksLikeUrl) {
      let pathname = "";
      if (hasScheme) {
        try {
          pathname = new URL(compact).pathname;
        } catch (error) {
          pathname = "";
        }
      }
      if (!pathname) {
        const withoutOrigin = compact
          .replace(/^[a-z][a-z0-9+.-]*:\/\//i, "")
          .replace(/^(?:www\.)?(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?/i, "");
        pathname = withoutOrigin.split(/[?#]/)[0] || "";
      }
      pathname = pathname.split(/[?#]/)[0];

      const productMatch = /(?:^|\/)products\/([^/]+)/i.exec(pathname);
      let slug = productMatch ? productMatch[1] : "";
      if (!slug) {
        const segments = pathname.split("/").filter(Boolean);
        const last = segments[segments.length - 1] || "";
        if (
          last &&
          /[a-z]/i.test(last) &&
          !/^\d+$/.test(last) &&
          !GENERIC_PATH_SEGMENTS.has(last.toLowerCase()) &&
          (segments.length > 2 || /[-_]/.test(last))
        ) {
          slug = last;
        }
      }
      const handle = slug ? toProductHandle(slug) : "";
      const name = handle ? titleCaseProductSlug(handle) : "";
      return { name: name || null, source: "url", handle: handle || null };
    }

    const cleanPath = compact.split(/[?#]/)[0];
    const productPathMatch = /(?:^|\/)products\/([^/]+)/i.exec(cleanPath);
    if (productPathMatch || /^\/?products(?:\/|$)/i.test(compact)) {
      const handle = productPathMatch ? toProductHandle(productPathMatch[1]) : "";
      const name = handle ? titleCaseProductSlug(handle) : "";
      return { name: name || null, source: "identifier", handle: handle || null };
    }

    const withoutQuery = cleanPath.replace(/[.,;]+$/g, "");
    const looksLikeSlug =
      /^[a-z0-9]+(?:-[a-z0-9]+){2,}$/.test(withoutQuery) ||
      /^[a-z0-9]+(?:_[a-z0-9]+)+$/.test(withoutQuery);
    if (looksLikeSlug) {
      const handle = toProductHandle(withoutQuery);
      const name = handle ? titleCaseProductSlug(handle) : "";
      return { name: name || null, source: "slug", handle: handle || null };
    }

    const cleaned = cleanPlainProductName(raw);
    return {
      name: cleaned || null,
      source: cleaned ? "plain" : "empty",
      handle: cleaned ? slugifyProductName(cleaned) || null : null,
    };
  }

  function normalizeKeywords(input) {
    const seen = new Set();
    const keywords = [];
    const parts = String(input == null ? "" : input).split(/[,，;；\n]+/);
    for (const part of parts) {
      const cleaned = part
        .replace(/\s+/g, " ")
        .trim()
        .replace(/^(?:the|a|an)\s+/i, "")
        .replace(/[.;]+$/g, "")
        .trim();
      if (!cleaned) {
        continue;
      }
      const key = cleaned.toLowerCase();
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      keywords.push(cleaned);
      if (keywords.length >= 8) {
        break;
      }
    }
    return keywords;
  }

  function normalizePhotoUrls(input) {
    if (input == null || input === "") {
      return [];
    }
    const parts = Array.isArray(input) ? input : String(input).split(/[\r\n,，]+/);
    const seen = new Set();
    const urls = [];
    for (const part of parts) {
      const url = String(part == null ? "" : part).trim();
      if (!url) {
        continue;
      }
      if (!/^https?:\/\/\S+$/i.test(url)) {
        fail(
          "INVALID_PHOTO_URL",
          "评论配图链接格式不正确，请填写以 http:// 或 https:// 开头的图片链接，每行一个。"
        );
      }
      if (!seen.has(url)) {
        seen.add(url);
        urls.push(url);
      }
      if (urls.length >= 20) {
        break;
      }
    }
    return urls;
  }

  function validateOptions(options, rawStyles) {
    const count = options.count === undefined ? 10 : Number(options.count);
    if (!Number.isInteger(count) || count < LIMITS.minCount || count > LIMITS.maxCount) {
      fail("INVALID_COUNT", `生成数量需在 ${LIMITS.minCount} 到 ${LIMITS.maxCount} 之间。`);
    }

    const styleIds = data.styles.map((style) => style.id);
    const styles = [];
    for (const style of rawStyles) {
      if (!styleIds.includes(style)) {
        fail("INVALID_STYLE", "包含不支持的评论风格。");
      }
      if (!styles.includes(style)) {
        styles.push(style);
      }
    }

    let rating = options.rating;
    if (rating === undefined || rating === null || rating === "" || rating === "random") {
      rating = "random";
    } else {
      rating = Number(rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        fail("INVALID_RATING", "评分需为 1 到 5，或选择随机。");
      }
    }

    const categoryId = options.category === undefined ? "general" : options.category;
    const category = data.categories.find((item) => item.id === categoryId);
    if (!category) {
      fail("INVALID_CATEGORY", "不支持的评论品类。");
    }

    const defaults = getDefaultDateRange();
    const startDate = options.startDate === undefined ? defaults.startDate : options.startDate;
    const endDate = options.endDate === undefined ? defaults.endDate : options.endDate;
    const start = parseUTCDate(startDate, "开始日期");
    const end = parseUTCDate(endDate, "结束日期");
    if (start.timestamp > end.timestamp) {
      fail("INVALID_DATE_RANGE", "结束日期不能早于开始日期。");
    }

    const productInfo = resolveProductName(options.productName);
    const photoUrls = normalizePhotoUrls(options.photoUrls);

    return {
      count,
      styles,
      rating,
      category,
      start,
      end,
      productName: productInfo.name,
      productHandle: productInfo.handle || "",
      photoUrls,
      keywords: normalizeKeywords(options.keywords),
    };
  }

  function makeEmail(first, last, random) {
    const firstLower = first.toLowerCase().replace(/[^a-z0-9]/g, "");
    const lastLower = last.toLowerCase().replace(/[^a-z0-9]/g, "");
    const domain = pick(data.emailDomains, random);
    const shortNumber = pickInt(1, 99, random);
    const patterns = [
      `${firstLower}.${lastLower}`,
      `${firstLower}${lastLower}${shortNumber}`,
      `${firstLower[0]}${lastLower}${shortNumber}`,
      `${firstLower}.${lastLower}${shortNumber}`,
      `${firstLower}_${lastLower}`,
    ];
    return `${pick(patterns, random)}@${domain}`;
  }

  function buildReviewers(count, random) {
    const reviewers = [];
    const usedNames = new Set();
    const usedEmails = new Set();
    let guard = 0;
    const maxAttempts = Math.max(2000, count * 400);

    while (reviewers.length < count && guard < maxAttempts) {
      guard += 1;
      const first = pick(data.firstNames, random);
      const last = pick(data.lastNames, random);
      const name = `${first} ${last}`;
      if (usedNames.has(name.toLowerCase())) {
        continue;
      }
      const email = makeEmail(first, last, random);
      if (usedEmails.has(email)) {
        continue;
      }
      usedNames.add(name.toLowerCase());
      usedEmails.add(email);
      reviewers.push({ name, email });
    }

    if (reviewers.length < count) {
      fail("REVIEWER_POOL_EXHAUSTED", "无法生成足够多的不重复姓名与邮箱，请减少生成数量。");
    }
    return reviewers;
  }

  function buildTemplateBags(random) {
    const bags = {};
    for (const style of data.styles) {
      for (const sentiment of SENTIMENTS) {
        const group = data.templates[style.id] && data.templates[style.id][sentiment];
        if (
          !group ||
          !Array.isArray(group.titles) ||
          !Array.isArray(group.bodies) ||
          !Array.isArray(group.closers) ||
          group.titles.length === 0 ||
          group.bodies.length === 0 ||
          group.closers.length === 0
        ) {
          fail("INVALID_TEMPLATE", `缺少 ${style.id}/${sentiment} 的评论模板。`);
        }
        const combos = [];
        for (const title of group.titles) {
          for (const body of group.bodies) {
            for (const closer of group.closers) {
              combos.push({ title, body, closer });
            }
          }
        }
        const titleUsage = new Map(group.titles.map((title) => [title, 0]));
        const bodyUsage = new Map(group.bodies.map((body) => [body, 0]));
        let deck = [];
        bags[`${style.id}:${sentiment}`] = {
          draw() {
            if (deck.length === 0) {
              deck = shuffle(combos, random);
            }
            // 轮换标题与正文，避免同一批评论里出现大量重复句式。
            let minTitleUse = Infinity;
            for (const combo of deck) {
              minTitleUse = Math.min(minTitleUse, titleUsage.get(combo.title) || 0);
            }
            let candidates = deck.filter(
              (combo) => (titleUsage.get(combo.title) || 0) === minTitleUse
            );
            let minBodyUse = Infinity;
            for (const combo of candidates) {
              minBodyUse = Math.min(minBodyUse, bodyUsage.get(combo.body) || 0);
            }
            candidates = candidates.filter(
              (combo) => (bodyUsage.get(combo.body) || 0) === minBodyUse
            );
            const chosen = candidates[Math.floor(random() * candidates.length)];
            deck.splice(deck.indexOf(chosen), 1);
            titleUsage.set(chosen.title, (titleUsage.get(chosen.title) || 0) + 1);
            bodyUsage.set(chosen.body, (bodyUsage.get(chosen.body) || 0) + 1);
            return chosen;
          },
        };
      }
    }
    return bags;
  }

  function pickRating(random) {
    const total = RATING_WEIGHTS.reduce((sum, item) => sum + item.weight, 0);
    let roll = random() * total;
    for (const item of RATING_WEIGHTS) {
      roll -= item.weight;
      if (roll < 0) {
        return item.rating;
      }
    }
    return RATING_WEIGHTS[RATING_WEIGHTS.length - 1].rating;
  }

  function buildRatingSequence(count, rating, random) {
    if (rating !== "random") {
      return new Array(count).fill(rating);
    }
    // 小批量按权重逐条随机；5 条及以上按最大余数法分配，保证一批里既有
    // 足够的好评，也稳定保留少量中差评，而不是偶尔整批跑偏。
    if (count < 5) {
      return Array.from({ length: count }, () => pickRating(random));
    }
    const totalWeight = RATING_WEIGHTS.reduce((sum, item) => sum + item.weight, 0);
    const allocation = RATING_WEIGHTS.map((item) => {
      const exact = (count * item.weight) / totalWeight;
      return {
        rating: item.rating,
        weight: item.weight,
        count: Math.floor(exact),
        remainder: exact - Math.floor(exact),
      };
    });
    let remaining = count - allocation.reduce((sum, item) => sum + item.count, 0);
    const byRemainder = allocation
      .slice()
      .sort((left, right) => right.remainder - left.remainder || right.weight - left.weight);
    for (let i = 0; remaining > 0; i += 1) {
      byRemainder[i % byRemainder.length].count += 1;
      remaining -= 1;
    }
    const sequence = [];
    for (const item of allocation) {
      for (let i = 0; i < item.count; i += 1) {
        sequence.push(item.rating);
      }
    }
    return shuffle(sequence, random);
  }

  function sentimentFor(rating) {
    if (rating >= 4) {
      return "positive";
    }
    if (rating === 3) {
      return "neutral";
    }
    return "negative";
  }

  function buildStyleSequence(count, styles, random) {
    const sequence = [];
    while (sequence.length < count) {
      const cycle = shuffle(styles, random);
      for (const style of cycle) {
        if (sequence.length < count) {
          sequence.push(style);
        }
      }
    }
    return sequence;
  }

  function fillTemplate(template, values) {
    return template.replace(/\{(product|feature)\}/g, (match, key) => {
      return Object.prototype.hasOwnProperty.call(values, key) ? values[key] : match;
    });
  }

  function cleanSentence(text) {
    return text.replace(/\s+/g, " ").trim();
  }

  function capitalizeSentences(text) {
    return text.replace(/(^|[.!?]\s+)([a-z])/g, (match, prefix, letter) => {
      return `${prefix}${letter.toUpperCase()}`;
    });
  }

  function renderPiece(template, values) {
    return capitalizeSentences(cleanSentence(fillTemplate(template, values)));
  }

  /**
   * 生成一批英文商品评论。
   *
   * @param {object} [options]
   * @param {number} [options.count=10] 1-50 条
   * @param {string[]} [options.styles=["casual"]] 风格 id，可多选
   * @param {"random"|1|2|3|4|5} [options.rating="random"] 评分
   * @param {string} [options.productName] 英文商品名、商品链接或 products/... URL 标识符，可留空
   * @param {string} [options.category="general"] 品类 id
   * @param {string} [options.keywords] 英文卖点名词短语，逗号分隔
   * @param {string|string[]} [options.photoUrls] 评论配图链接，可留空
   * @param {string} [options.startDate] UTC 起始日期 YYYY-MM-DD
   * @param {string} [options.endDate] UTC 结束日期 YYYY-MM-DD
   * @param {string|number} [options.seed] 可选随机种子，便于复现
   * @returns {object[]} 按 created_at 从新到旧排序的评论记录
   */
  function generateReviews(options) {
    const input = options == null ? {} : options;
    if (typeof input !== "object" || Array.isArray(input)) {
      fail("INVALID_OPTIONS", "生成参数格式不正确。");
    }

    let rawStyles = input.styles;
    if (rawStyles === undefined) {
      rawStyles = [data.styles[0].id];
    } else if (typeof rawStyles === "string") {
      rawStyles = [rawStyles];
    }
    if (!Array.isArray(rawStyles) || rawStyles.length === 0) {
      fail("INVALID_STYLE", "请至少选择一种评论风格。");
    }

    const validated = validateOptions(input, rawStyles);
    const seed =
      input.seed === undefined || input.seed === null || input.seed === ""
        ? createSeed()
        : input.seed;
    const random = createRandom(seed);
    const reviewers = buildReviewers(validated.count, random);
    const bags = buildTemplateBags(random);
    const styleSequence = buildStyleSequence(validated.count, validated.styles, random);
    const featurePool =
      validated.keywords.length > 0 ? validated.keywords : validated.category.features;
    const productCore = validated.productName
      ? stripLeadingArticle(validated.productName) || validated.productName
      : "";
    const productRef = productCore ? `the ${productCore}` : "this product";
    const featureUsage = new Map(featurePool.map((feature) => [feature, 0]));
    const caveatUsage = new Map(data.miniCaveats.map((caveat) => [caveat, 0]));
    const photoUsage = new Map(validated.photoUrls.map((url) => [url, 0]));

    const startSecond = Math.floor(validated.start.timestamp / 1000);
    const endSecond = Math.floor(validated.end.timestamp / 1000) + 86399;
    const ratingSequence = buildRatingSequence(validated.count, validated.rating, random);

    const entries = [];
    for (let i = 0; i < validated.count; i += 1) {
      const styleId = styleSequence[i];
      const rating = ratingSequence[i];
      const sentiment = sentimentFor(rating);
      const reviewer = reviewers[i];
      const feature = pickLeastUsed(featurePool, featureUsage, random);
      const photoUrl =
        validated.photoUrls.length > 0
          ? pickLeastUsed(validated.photoUrls, photoUsage, random)
          : "";
      const combo = bags[`${styleId}:${sentiment}`].draw();
      const values = { product: productRef, feature };

      const title = renderPiece(combo.title, values);
      const parts = [renderPiece(combo.body, values)];
      if (rating === 4) {
        parts.push(cleanSentence(pickLeastUsed(data.miniCaveats, caveatUsage, random)));
      }
      parts.push(renderPiece(combo.closer, values));
      const review = parts.join(" ").replace(/\s+/g, " ").trim();

      const timestampMs = pickInt(startSecond, endSecond, random) * 1000;
      entries.push({
        timestampMs,
        record: {
          reviewer_name: reviewer.name,
          email: reviewer.email,
          rating,
          title,
          review,
          style: styleId,
          created_at: formatTimestamp(timestampMs),
          product_handle: validated.productHandle,
          photo_url: photoUrl,
          verified_purchase: true,
        },
      });
    }

    entries.sort((left, right) => right.timestampMs - left.timestampMs);
    return entries.map(({ record }) => {
      // 随这批评论保留生成时的商品名。非枚举属性不会改变 JSON 导出或单条复制。
      Object.defineProperty(record, "product_name", { value: validated.productName || "" });
      return record;
    });
  }

  function toJSON(records) {
    if (!Array.isArray(records)) {
      fail("INVALID_RECORDS", "导出内容必须是评论记录数组。");
    }
    return `${JSON.stringify(records, null, 2)}\n`;
  }

  function csvCell(value) {
    const text = value == null ? "" : String(value);
    if (/[",\r\n]/.test(text) || /^\s|\s$/.test(text)) {
      return `"${text.replace(/"/g, '""')}"`;
    }
    return text;
  }

  function toCSV(records, options) {
    if (!Array.isArray(records)) {
      fail("INVALID_RECORDS", "导出内容必须是评论记录数组。");
    }
    const config = options == null ? {} : options;
    const lines = [CSV_FIELDS.map(csvCell).join(",")];
    for (const record of records) {
      const verified =
        record.verified_purchase === undefined || record.verified_purchase === null
          ? true
          : record.verified_purchase !== false &&
            String(record.verified_purchase).toUpperCase() !== "FALSE";
      const row = {
        product_name: record.product_name ?? titleCaseProductSlug(record.product_handle || ""),
        product_handle: record.product_handle || "",
        rating: record.rating,
        author: record.reviewer_name || record.author || "",
        email: record.email || "",
        body: record.review || record.body || "",
        created_at: record.created_at || "",
        photo_url: record.photo_url || "",
        verified_purchase: verified ? "TRUE" : "FALSE",
      };
      lines.push(CSV_FIELDS.map((field) => csvCell(row[field])).join(","));
    }
    const body = `${lines.join("\r\n")}\r\n`;
    return config.bom ? `\uFEFF${body}` : body;
  }

  function toTXT(records) {
    if (!Array.isArray(records)) {
      fail("INVALID_RECORDS", "导出内容必须是评论记录数组。");
    }
    return `${records
      .map((record, index) => {
        return [
          `${index + 1}. ${record.reviewer_name} <${record.email}>`,
          `Rating: ${record.rating}/5 | Style: ${record.style} | Created: ${record.created_at}`,
          `Title: ${record.title}`,
          `Review: ${record.review}`,
        ].join("\n");
      })
      .join("\n\n")}\n`;
  }

  return {
    generateReviews,
    resolveProductName,
    formatTimestamp,
    getDefaultDateRange,
    toJSON,
    toCSV,
    toTXT,
    fields: FIELDS,
    csvFields: CSV_FIELDS,
    limits: LIMITS,
    ratingWeights: RATING_WEIGHTS,
    ReviewGeneratorError,
  };
});
