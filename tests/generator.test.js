"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const data = require("../assets/review-data.js");
const generator = require("../assets/review-generator.js");

const BASE_RANGE = {
  startDate: "2026-12-01",
  endDate: "2026-12-30",
};

function generate(overrides) {
  return generator.generateReviews({
    count: 12,
    styles: ["casual", "formal"],
    rating: "random",
    productName: "Aurora Desk Lamp",
    category: "home",
    keywords: "long battery life, compact design",
    seed: "test-seed",
    ...BASE_RANGE,
    ...overrides,
  });
}

test("模板库完整，占位符与字段合法", () => {
  const styleIds = data.styles.map((style) => style.id);
  assert.deepEqual(styleIds, [
    "casual",
    "formal",
    "enthusiastic",
    "concise",
    "humorous",
    "analytical",
  ]);
  assert.equal(new Set(styleIds).size, styleIds.length);

  const allowedPlaceholders = new Set(["product", "feature"]);
  for (const styleId of styleIds) {
    for (const sentiment of ["positive", "neutral", "negative"]) {
      const group = data.templates[styleId][sentiment];
      assert.ok(group, `${styleId}/${sentiment} exists`);
      for (const key of ["titles", "bodies", "closers"]) {
        const items = group[key];
        assert.ok(items.length >= 3, `${styleId}/${sentiment}/${key} has variety`);
        assert.equal(new Set(items).size, items.length, `${styleId}/${sentiment}/${key} unique`);
        for (const item of items) {
          assert.ok(item.trim().length > 0);
          assert.match(item, /^[\x00-\x7F]+$/, "template copy is plain ASCII English");
          for (const match of item.matchAll(/\{([^}]+)\}/g)) {
            assert.ok(allowedPlaceholders.has(match[1]), `unsupported placeholder ${match[0]}`);
          }
        }
      }
      for (const body of group.bodies) {
        assert.ok(body.includes("{feature}"), `${styleId}/${sentiment} body uses feature`);
      }
    }
  }
});

test("姓名、邮箱域名与品类数据有效", () => {
  assert.ok(data.firstNames.length >= 60);
  assert.ok(data.lastNames.length >= 60);
  assert.equal(new Set(data.firstNames).size, data.firstNames.length);
  assert.equal(new Set(data.lastNames).size, data.lastNames.length);
  assert.ok(data.firstNames.every((name) => /^[A-Za-z]+$/.test(name)));
  assert.ok(data.lastNames.every((name) => /^[A-Za-z]+$/.test(name)));
  assert.deepEqual(data.emailDomains, ["example.com", "example.net", "example.org"]);
  assert.equal(data.miniCaveats.length, 6);
  assert.equal(new Set(data.miniCaveats).size, data.miniCaveats.length);
  assert.equal(new Set(data.categories.map((category) => category.id)).size, data.categories.length);
  assert.deepEqual(
    data.categories.find((category) => category.id === "pets"),
    {
      id: "pets",
      name: "宠物用品",
      features: ["softness", "warmth", "ease of cleaning", "size", "durability"],
    }
  );
  for (const category of data.categories) {
    assert.ok(category.features.length >= 4);
    assert.equal(new Set(category.features).size, category.features.length);
  }
});

test("formatTimestamp 输出 YYYY-MM-DD HH:mm:ss UTC", () => {
  assert.equal(
    generator.formatTimestamp(Date.UTC(2026, 11, 11, 6, 8, 22)),
    "2026-12-11 06:08:22 UTC"
  );
  assert.equal(
    generator.formatTimestamp(new Date(Date.UTC(2026, 0, 2, 3, 4, 5))),
    "2026-01-02 03:04:05 UTC"
  );
  assert.equal(
    generator.formatTimestamp(Date.UTC(2026, 11, 11, 6, 8, 22)),
    "2026-12-11 06:08:22 UTC"
  );
  assert.throws(
    () => generator.formatTimestamp("not-a-date"),
    (error) => error.code === "INVALID_TIMESTAMP"
  );
});

test("默认时间范围为最近 30 个 UTC 日", () => {
  assert.deepEqual(generator.getDefaultDateRange(new Date(Date.UTC(2026, 11, 30, 23, 59))), {
    startDate: "2026-12-01",
    endDate: "2026-12-30",
  });
  assert.deepEqual(generator.getDefaultDateRange(new Date(Date.UTC(2024, 2, 1, 0, 1))), {
    startDate: "2024-02-01",
    endDate: "2024-03-01",
  });
});

test("生成记录字段、排序、姓名邮箱、UTC 时间与范围均正确", () => {
  const records = generate({ count: 12, seed: "schema-check" });
  assert.equal(records.length, 12);
  for (const record of records) {
    assert.deepEqual(Object.keys(record), generator.fields);
    assert.deepEqual(Object.keys(record), [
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
    ]);
    assert.match(record.reviewer_name, /^[A-Z][a-z]+ [A-Z][a-z]+$/);
    assert.match(record.email, /^[a-z0-9._]+@example\.(com|net|org)$/);
    assert.ok([1, 2, 3, 4, 5].includes(record.rating));
    assert.ok(["casual", "formal"].includes(record.style));
    assert.match(record.created_at, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2} UTC$/);
    assert.match(record.title, /^[A-Z0-9]/);
    assert.ok(record.title.length > 4);
    assert.ok(record.review.length > 60);
    assert.equal(record.product_handle, "aurora-desk-lamp");
    assert.equal(record.photo_url, "");
    assert.equal(record.verified_purchase, true);
    assert.ok(!/\{(product|feature)\}/.test(record.title + record.review));
    assert.ok(!/[.!?]\s+[a-z]/.test(record.review), "sentences start with uppercase");
    assert.ok(record.review.includes("long battery life") || record.review.includes("compact design"));
    assert.ok(
      record.created_at >= "2026-12-01 00:00:00 UTC" &&
        record.created_at <= "2026-12-30 23:59:59 UTC"
    );
  }
  assert.equal(new Set(records.map((record) => record.reviewer_name)).size, 12);
  assert.equal(new Set(records.map((record) => record.email)).size, 12);
  assert.ok(records.some((record) => record.review.includes("the Aurora Desk Lamp")));
  for (let i = 1; i < records.length; i += 1) {
    assert.ok(records[i - 1].created_at >= records[i].created_at, "newest first");
  }
});

test("多选风格均匀混搭，所选风格之外不会出现", () => {
  const records = generate({
    count: 14,
    styles: ["formal", "casual", "humorous"],
    seed: "style-mix",
  });
  const counts = { formal: 0, casual: 0, humorous: 0 };
  for (const record of records) {
    counts[record.style] += 1;
  }
  assert.deepEqual(Object.values(counts).sort(), [4, 5, 5]);

  const single = generate({ count: 8, styles: ["concise"], seed: "single-style" });
  assert.ok(single.every((record) => record.style === "concise"));
});

test("固定评分与文案情绪一致，4 星包含小缺点", () => {
  const positiveTitles = new Set(
    ["casual", "formal", "enthusiastic", "concise", "humorous", "analytical"].flatMap(
      (style) => data.templates[style].positive.titles
    )
  );
  const neutralTitles = new Set(
    ["casual", "formal", "enthusiastic", "concise", "humorous", "analytical"].flatMap(
      (style) => data.templates[style].neutral.titles
    )
  );
  const negativeTitles = new Set(
    ["casual", "formal", "enthusiastic", "concise", "humorous", "analytical"].flatMap(
      (style) => data.templates[style].negative.titles
    )
  );

  for (const rating of [1, 2, 3, 4, 5]) {
    const records = generate({ count: 10, styles: ["casual"], rating, seed: `fixed-${rating}` });
    assert.ok(records.every((record) => record.rating === rating));
    for (const record of records) {
      const titleSet =
        rating >= 4 ? positiveTitles : rating === 3 ? neutralTitles : negativeTitles;
      assert.ok(titleSet.has(record.title), `rating ${rating} title matches sentiment`);
      const hasCaveat = data.miniCaveats.some((caveat) => record.review.includes(caveat));
      if (rating === 4) {
        assert.ok(hasCaveat, "4-star review includes a minor caveat");
      } else {
        assert.equal(hasCaveat, false, "only 4-star reviews include the caveat block");
      }
    }
  }
});

test("随机评分按权重搭配，不会出现整批跑偏", () => {
  const ten = generate({ count: 10, seed: "random-ten" });
  const tenCounts = Object.fromEntries([1, 2, 3, 4, 5].map((rating) => [rating, 0]));
  ten.forEach((record) => (tenCounts[record.rating] += 1));
  assert.deepEqual(tenCounts, { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4 });

  const fifty = generate({ count: 50, seed: "random-fifty" });
  const fiftyCounts = Object.fromEntries([1, 2, 3, 4, 5].map((rating) => [rating, 0]));
  fifty.forEach((record) => (fiftyCounts[record.rating] += 1));
  assert.deepEqual(fiftyCounts, { 1: 2, 2: 4, 3: 8, 4: 15, 5: 21 });
  const average = fifty.reduce((sum, record) => sum + record.rating, 0) / fifty.length;
  assert.ok(average >= 3.8 && average <= 4.2, "batch average hovers around 4 stars");
});

test("相同的 seed 可复现，不同 seed 产生不同结果", () => {
  const a = generate({ count: 8, seed: "repeatable" });
  const b = generate({ count: 8, seed: "repeatable" });
  const c = generate({ count: 8, seed: "different" });
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  const zeroSeed = generate({ count: 5, seed: 0 });
  assert.equal(zeroSeed.length, 5);
  const numericSeed = generate({ count: 5, seed: 123456 });
  assert.equal(numericSeed.length, 5);
});

test("productName 与 keywords 的清理、回退和注入", () => {
  const named = generate({
    count: 6,
    styles: ["formal"],
    productName: "  The   Aurora   Desk Lamp. ",
    keywords: " The long battery life. , compact design ;  LONG BATTERY LIFE ",
    seed: "clean-inputs",
  });
  assert.ok(named.some((record) => record.review.includes("the Aurora Desk Lamp")));
  assert.ok(named.every((record) => !record.review.includes("the The")));
  assert.ok(named.every((record) => !record.review.includes("The   Aurora")));
  assert.ok(
    named.every(
      (record) =>
        record.review.includes("long battery life") || record.review.includes("compact design")
    )
  );
  const used = new Set();
  named.forEach((record) => {
    if (record.review.includes("long battery life")) used.add("long battery life");
    if (record.review.includes("compact design")) used.add("compact design");
  });
  assert.equal(used.size, 2, "both keywords are used");

  const fallback = generate({
    count: 6,
    styles: ["enthusiastic"],
    productName: "",
    keywords: "",
    category: "software",
    seed: "fallback-inputs",
  });
  assert.ok(fallback.every((record) => !/\{(product|feature)\}/.test(record.review)));
  assert.ok(fallback.some((record) => record.review.includes("this product")));
  assert.ok(
    fallback.every((record) =>
      data.categories
        .find((category) => category.id === "software")
        .features.some((feature) => record.review.includes(feature))
    )
  );
});

test("商品名支持完整链接、URL 标识符、裸 slug 与普通英文名", () => {
  const expected = {
    name: "Self-Warming Cordless Pet Bed Mat",
    handle: "self-warming-cordless-pet-bed-mat",
  };
  const recognizedCases = [
    ["https://marlovena.com/products/self-warming-cordless-pet-bed-mat", "url"],
    [
      "https://marlovena.com/products/self-warming-cordless-pet-bed-mat/?variant=42#reviews",
      "url",
    ],
    ["marlovena.com/products/self-warming-cordless-pet-bed-mat", "url"],
    [
      "https://marlovena.com/collections/pet-beds/products/self-warming-cordless-pet-bed-mat",
      "url",
    ],
    ["products/self-warming-cordless-pet-bed-mat", "identifier"],
    ["products/ self-warming-cordless-pet-bed-mat", "identifier"],
    ["/products/self-warming-cordless-pet-bed-mat", "identifier"],
    ["self-warming-cordless-pet-bed-mat", "slug"],
  ];
  for (const [input, source] of recognizedCases) {
    assert.deepEqual(
      generator.resolveProductName(input),
      { ...expected, source },
      `resolve ${input}`
    );
  }

  assert.deepEqual(generator.resolveProductName("https://marlovena.com/p/self-warming-pet-bed"), {
    name: "Self-Warming Pet Bed",
    source: "url",
    handle: "self-warming-pet-bed",
  });
  assert.deepEqual(generator.resolveProductName("https://marlovena.com/products/caf%C3%A9-bed"), {
    name: "Café Bed",
    source: "url",
    handle: "café-bed",
  });
  assert.deepEqual(generator.resolveProductName("usb-c-cable"), {
    name: "USB-C Cable",
    source: "slug",
    handle: "usb-c-cable",
  });
  assert.equal(generator.resolveProductName("3-in-1-pet-bed").name, "3-in-1 Pet Bed");
  assert.equal(generator.resolveProductName("bed-for-dogs").name, "Bed for Dogs");
  assert.deepEqual(generator.resolveProductName("self_warming_pet_bed"), {
    name: "Self Warming Pet Bed",
    source: "slug",
    handle: "self_warming_pet_bed",
  });

  // 普通英文名保持原样，不做标题化。
  assert.deepEqual(generator.resolveProductName("Aurora Desk Lamp"), {
    name: "Aurora Desk Lamp",
    source: "plain",
    handle: "aurora-desk-lamp",
  });
  assert.deepEqual(generator.resolveProductName("Coca-Cola"), {
    name: "Coca-Cola",
    source: "plain",
    handle: "coca-cola",
  });
  assert.deepEqual(generator.resolveProductName("coca-cola"), {
    name: "coca-cola",
    source: "plain",
    handle: "coca-cola",
  });
  assert.deepEqual(generator.resolveProductName("  The   Aurora   Desk Lamp. "), {
    name: "The Aurora Desk Lamp",
    source: "plain",
    handle: "the-aurora-desk-lamp",
  });
  assert.deepEqual(generator.resolveProductName(""), {
    name: null,
    source: "empty",
    handle: null,
  });
  assert.deepEqual(generator.resolveProductName(null), {
    name: null,
    source: "empty",
    handle: null,
  });

  // 没有商品名称片段的链接不会把整段 URL 写进评论。
  assert.deepEqual(generator.resolveProductName("https://marlovena.com/"), {
    name: null,
    source: "url",
    handle: null,
  });
  assert.deepEqual(generator.resolveProductName("https://marlovena.com/products/"), {
    name: null,
    source: "url",
    handle: null,
  });
  assert.deepEqual(generator.resolveProductName("products/"), {
    name: null,
    source: "identifier",
    handle: null,
  });
});

test("粘贴商品链接后评论使用还原后的商品名与宠物卖点", () => {
  const productUrl = "https://marlovena.com/products/self-warming-cordless-pet-bed-mat";
  const records = generate({
    count: 8,
    styles: ["casual", "formal"],
    rating: 5,
    productName: productUrl,
    category: "pets",
    keywords: "",
    seed: "pet-url",
  });
  const petFeatures = data.categories.find((category) => category.id === "pets").features;
  assert.ok(
    records.some((record) => record.review.includes("the Self-Warming Cordless Pet Bed Mat")),
    "resolved product name is injected"
  );
  assert.ok(
    records.every((record) => petFeatures.some((feature) => record.review.includes(feature))),
    "pet category features are used"
  );
  for (const record of records) {
    assert.ok(!record.review.includes("https://"));
    assert.ok(!record.review.includes("products/"));
    assert.ok(!record.review.includes("self-warming-cordless"));
    assert.equal(record.product_handle, "self-warming-cordless-pet-bed-mat");
    assert.equal(record.photo_url, "");
    assert.equal(record.verified_purchase, true);
  }

  const fallback = generate({
    count: 5,
    styles: ["casual"],
    rating: 5,
    productName: "https://marlovena.com/",
    keywords: "softness",
    seed: "url-without-slug",
  });
  assert.ok(fallback.some((record) => record.review.includes("this product")));
  assert.ok(fallback.every((record) => !record.review.includes("https://")));
  assert.ok(fallback.every((record) => record.product_handle === ""));
});

test("评论配图按顺序分配，留空时为空，非法链接会报错", () => {
  const photoA = "https://cdn.example.com/reviews/a.jpg";
  const photoB = "https://cdn.example.com/reviews/b.jpg";
  const records = generate({
    count: 4,
    styles: ["casual", "formal"],
    rating: 5,
    productName: "https://marlovena.com/products/self-warming-cordless-pet-bed-mat",
    category: "pets",
    keywords: "softness",
    photoUrls: `${photoA}\n${photoB}`,
    seed: "photo-assignment",
  });
  assert.ok(records.every((record) => record.photo_url === photoA || record.photo_url === photoB));
  assert.equal(records.filter((record) => record.photo_url === photoA).length, 2);
  assert.equal(records.filter((record) => record.photo_url === photoB).length, 2);
  assert.ok(records.every((record) => record.verified_purchase === true));
  assert.ok(
    records.every((record) => record.product_handle === "self-warming-cordless-pet-bed-mat")
  );

  const noPhotos = generate({ count: 3, seed: "no-photos" });
  assert.ok(noPhotos.every((record) => record.photo_url === ""));

  const commaSeparated = generate({
    count: 2,
    photoUrls: `${photoA},${photoB}`,
    seed: "photos-comma",
  });
  assert.deepEqual(
    new Set(commaSeparated.map((record) => record.photo_url)),
    new Set([photoA, photoB])
  );

  const arrayInput = generate({ count: 2, photoUrls: [photoA, photoB], seed: "photos-array" });
  assert.deepEqual(
    new Set(arrayInput.map((record) => record.photo_url)),
    new Set([photoA, photoB])
  );

  for (const invalid of ["not-a-url", "javascript:alert(1)", `${photoA}\nftp://example.com/a.jpg`]) {
    assert.throws(
      () => generate({ count: 2, photoUrls: invalid }),
      (error) => error.code === "INVALID_PHOTO_URL"
    );
  }
});

test("小批量随机与单日时间范围仍保持合法", () => {
  const one = generate({ count: 1, rating: "random", seed: "one", startDate: "2026-12-11", endDate: "2026-12-11" });
  assert.equal(one.length, 1);
  assert.ok(one[0].rating >= 1 && one[0].rating <= 5);
  assert.ok(one[0].created_at.startsWith("2026-12-11 "));

  const small = generate({ count: 3, rating: "random", seed: "three" });
  assert.equal(small.length, 3);
  assert.ok(small.every((record) => record.rating >= 1 && record.rating <= 5));

  const singleDay = generate({
    count: 50,
    styles: ["casual"],
    rating: 5,
    startDate: "2026-12-11",
    endDate: "2026-12-11",
    seed: "single-day",
  });
  assert.equal(singleDay.length, 50);
  assert.ok(singleDay.every((record) => record.created_at.startsWith("2026-12-11 ")));
});

test("50 条评论的姓名、邮箱与标题正文组合不重复", () => {
  const records = generate({
    count: 50,
    styles: ["formal"],
    rating: 5,
    keywords: "",
    seed: "fifty-unique",
  });
  assert.equal(new Set(records.map((record) => record.reviewer_name)).size, 50);
  assert.equal(new Set(records.map((record) => record.email)).size, 50);
  assert.equal(
    new Set(records.map((record) => `${record.title}|${record.review}`)).size,
    50
  );
});

test("参数校验返回明确的错误码", () => {
  assert.throws(() => generate({ count: 0 }), (error) => error.code === "INVALID_COUNT");
  assert.throws(() => generate({ count: 51 }), (error) => error.code === "INVALID_COUNT");
  assert.throws(() => generate({ count: 2.5 }), (error) => error.code === "INVALID_COUNT");
  assert.throws(() => generate({ count: "abc" }), (error) => error.code === "INVALID_COUNT");
  assert.throws(() => generate({ styles: [] }), (error) => error.code === "INVALID_STYLE");
  assert.throws(
    () => generate({ styles: ["casual", "pirate"] }),
    (error) => error.code === "INVALID_STYLE"
  );
  assert.throws(() => generate({ rating: 0 }), (error) => error.code === "INVALID_RATING");
  assert.throws(() => generate({ rating: 6 }), (error) => error.code === "INVALID_RATING");
  assert.throws(() => generate({ rating: "great" }), (error) => error.code === "INVALID_RATING");
  assert.throws(() => generate({ category: "unknown" }), (error) => error.code === "INVALID_CATEGORY");
  assert.throws(
    () => generate({ startDate: "2026/12/01" }),
    (error) => error.code === "INVALID_DATE"
  );
  assert.throws(
    () => generate({ startDate: "2026-02-30" }),
    (error) => error.code === "INVALID_DATE"
  );
  assert.throws(
    () => generate({ endDate: "2026-13-01" }),
    (error) => error.code === "INVALID_DATE"
  );
  assert.throws(
    () => generate({ startDate: "1999-12-31" }),
    (error) => error.code === "DATE_OUT_OF_RANGE"
  );
  assert.throws(
    () => generate({ endDate: "2100-01-01" }),
    (error) => error.code === "DATE_OUT_OF_RANGE"
  );
  assert.throws(
    () => generate({ startDate: "2026-12-20", endDate: "2026-12-10" }),
    (error) => error.code === "INVALID_DATE_RANGE"
  );
  assert.throws(
    () => generator.generateReviews([]),
    (error) => error.code === "INVALID_OPTIONS"
  );
  assert.throws(
    () => generator.generateReviews("not-an-object"),
    (error) => error.code === "INVALID_OPTIONS"
  );
});

test("默认参数与字符串形式参数兼容", () => {
  const records = generator.generateReviews({ seed: "defaults" });
  assert.equal(records.length, 10);
  assert.ok(records.every((record) => record.style === "casual"));
  assert.equal(new Set(records.map((record) => record.style)).size, 1);
  assert.equal(records[0].rating >= 1 && records[0].rating <= 5, true);

  const stringStyle = generator.generateReviews({
    count: 3,
    styles: "concise",
    rating: "5",
    seed: "string-options",
  });
  assert.equal(stringStyle.length, 3);
  assert.ok(stringStyle.every((record) => record.style === "concise" && record.rating === 5));

  const deduped = generator.generateReviews({
    count: 4,
    styles: ["casual", "casual", "casual"],
    seed: "dedupe-styles",
  });
  assert.ok(deduped.every((record) => record.style === "casual"));
});

test("JSON 导出可解析且与记录一致", () => {
  const records = generate({ count: 4, seed: "json-export" });
  const text = generator.toJSON(records);
  assert.ok(text.endsWith("\n"));
  assert.deepEqual(JSON.parse(text), records);
  assert.throws(() => generator.toJSON("not-array"), (error) => error.code === "INVALID_RECORDS");
});

test("CSV 导出为 8 列评论导入表格并正确转义、支持 BOM", () => {
  const records = [
    {
      reviewer_name: 'Doe, "Jane"',
      email: "jane@example.com",
      rating: 5,
      title: "Line 1\nLine 2",
      review: 'Great, really "good"\nSecond line',
      style: "casual",
      created_at: "2026-12-11 06:08:22 UTC",
      product_handle: "self-warming-cordless-pet-bed-mat",
      photo_url: "https://cdn.example.com/reviews/a.jpg?w=800,fit=crop",
      verified_purchase: true,
    },
  ];
  const csv = generator.toCSV(records);
  const expected =
    'product_handle,rating,author,email,body,created_at,photo_url,verified_purchase\r\n' +
    'self-warming-cordless-pet-bed-mat,5,"Doe, ""Jane""",jane@example.com,"Great, really ""good""\nSecond line",2026-12-11 06:08:22 UTC,"https://cdn.example.com/reviews/a.jpg?w=800,fit=crop",TRUE\r\n';
  assert.equal(csv, expected);
  const withBom = generator.toCSV(records, { bom: true });
  assert.equal(withBom.charCodeAt(0), 0xfeff);
  assert.equal(withBom.slice(1), expected);

  assert.deepEqual(generator.csvFields, [
    "product_handle",
    "rating",
    "author",
    "email",
    "body",
    "created_at",
    "photo_url",
    "verified_purchase",
  ]);

  const normalRecords = generate({
    count: 3,
    seed: "csv-normal",
    productName: "https://marlovena.com/products/self-warming-cordless-pet-bed-mat",
    photoUrls: "https://cdn.example.com/reviews/a.jpg",
  });
  const normal = generator.toCSV(normalRecords);
  const lines = normal.trimEnd().split("\r\n");
  assert.equal(lines.length, 4);
  assert.equal(
    lines[0],
    "product_handle,rating,author,email,body,created_at,photo_url,verified_purchase"
  );
  assert.ok(
    lines.slice(1).every(
      (line) =>
        line.startsWith("self-warming-cordless-pet-bed-mat,") &&
        line.endsWith(",https://cdn.example.com/reviews/a.jpg,TRUE")
    )
  );
  assert.ok(!normal.includes("Line 1"));
  assert.ok(!normal.includes("casual"));

  const falseFlag = generator.toCSV([{ ...records[0], verified_purchase: false }]);
  assert.ok(falseFlag.trimEnd().split("\r\n")[1].endsWith(",FALSE"));
  const defaultFlag = generator.toCSV([{ ...records[0], verified_purchase: undefined }]);
  assert.ok(defaultFlag.trimEnd().split("\r\n")[1].endsWith(",TRUE"));
  assert.throws(() => generator.toCSV("not-array"), (error) => error.code === "INVALID_RECORDS");
});

test("CSV 的 A 列始终为商品标识，额外的商品名不会改变八列模板", () => {
  const handle = "kawaii-self-adhesive-cat-scratcher-mat-felt-pad";
  const records = generate({ count: 25, productName: handle });
  const lines = generator.toCSV(records).trimEnd().split("\r\n").slice(1);
  assert.equal(lines.length, 25);
  assert.ok(lines.every((line, index) => line.startsWith(`${handle},${records[index].rating},`)));

  const [manual] = generate({ count: 1, productName: 'The iPad Stand, "Mini"' });
  const [blank] = generate({ count: 1, productName: "" });
  const [unrecognized] = generate({ count: 1, productName: "https://example.com/" });
  const mixed = [manual, blank, unrecognized, records[0]];
  const rows = generator.toCSV(mixed).split("\r\n");
  assert.ok(rows[1].startsWith(`the-ipad-stand-mini,${manual.rating},`));
  assert.ok(rows[2].startsWith(`,${blank.rating},`));
  assert.ok(rows[3].startsWith(`,${unrecognized.rating},`));
  assert.equal(rows[4], lines[0]);
  const withNames = mixed.map((record) => ({ ...record, product_name: "Extra, Name" }));
  assert.equal(generator.toCSV(withNames), generator.toCSV(mixed));
  assert.ok(!generator.toJSON(mixed).includes('"product_name"'));
});

test("TXT 导出包含完整字段且编号连续", () => {
  const records = generate({ count: 3, seed: "txt-export" });
  const text = generator.toTXT(records);
  for (const [index, record] of records.entries()) {
    assert.ok(text.includes(`${index + 1}. ${record.reviewer_name} <${record.email}>`));
    assert.ok(
      text.includes(
        `Rating: ${record.rating}/5 | Style: ${record.style} | Created: ${record.created_at}`
      )
    );
    assert.ok(text.includes(`Title: ${record.title}`));
    assert.ok(text.includes(`Review: ${record.review}`));
  }
  assert.throws(() => generator.toTXT("not-array"), (error) => error.code === "INVALID_RECORDS");
});
