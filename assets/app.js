(function () {
  "use strict";

  const data = window.ReviewData;
  const generator = window.ReviewGenerator;

  if (!data || !generator) {
    const banner = document.createElement("div");
    banner.className = "noscript-banner";
    banner.textContent = "生成器脚本加载失败，请刷新页面重试。";
    document.body.prepend(banner);
    return;
  }

  const styleById = new Map(data.styles.map((style) => [style.id, style]));
  const state = {
    records: [],
    rating: "random",
    copyAllTimer: null,
    toastHideTimer: null,
    toastRemoveTimer: null,
  };
  const copyTimers = new WeakMap();

  const ICONS = {
    success:
      '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.5"/><path d="m6.2 10.2 2.5 2.5 4.9-5.1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    error:
      '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.5"/><path d="M10 5.8v4.9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="10" cy="13.85" r=".95" fill="currentColor"/></svg>',
    recognize:
      '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M8.1 11.9 11.9 8.1M7.4 5.7l1.2-1.2a3.2 3.2 0 0 1 4.5 4.5L12 10.2M12.6 14.3l-1.2 1.2a3.2 3.2 0 0 1-4.5-4.5l1.1-1.2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  const els = {
    form: document.getElementById("reviewForm"),
    productName: document.getElementById("productName"),
    productHint: document.getElementById("productHint"),
    category: document.getElementById("category"),
    keywords: document.getElementById("keywords"),
    photoUrls: document.getElementById("photoUrls"),
    styleGrid: document.getElementById("styleGrid"),
    styleError: document.getElementById("styleError"),
    ratingRow: document.getElementById("ratingRow"),
    ratingHint: document.getElementById("ratingHint"),
    reviewCount: document.getElementById("reviewCount"),
    countOutput: document.getElementById("countOutput"),
    startDate: document.getElementById("startDate"),
    endDate: document.getElementById("endDate"),
    formError: document.getElementById("formError"),
    generateButton: document.getElementById("generateButton"),
    generateLabel: document.getElementById("generateLabel"),
    shortcutHint: document.getElementById("shortcutHint"),
    resetButton: document.getElementById("resetButton"),
    refreshButton: document.getElementById("refreshButton"),
    copyAllButton: document.getElementById("copyAllButton"),
    copyAllLabel: document.getElementById("copyAllLabel"),
    downloadCsvButton: document.getElementById("downloadCsvButton"),
    exportButton: document.getElementById("exportButton"),
    exportMenu: document.getElementById("exportMenu"),
    exportWrap: document.querySelector(".export-wrap"),
    resultsPanel: document.querySelector(".results-panel"),
    resultsMeta: document.getElementById("resultsMeta"),
    resultCount: document.getElementById("resultCount"),
    liveStatus: document.getElementById("liveStatus"),
    reviewList: document.getElementById("reviewList"),
    reviewCardTemplate: document.getElementById("reviewCardTemplate"),
    guideDialog: document.getElementById("guideDialog"),
    openGuide: document.getElementById("openGuide"),
    closeGuide: document.getElementById("closeGuide"),
    closeGuidePrimary: document.getElementById("closeGuidePrimary"),
    toastRegion: document.getElementById("toastRegion"),
  };

  function isNarrowViewport() {
    return window.matchMedia("(max-width: 920px)").matches;
  }

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function initialize() {
    populateCategories();
    renderStyleOptions();
    bindEvents();
    setDefaults();
    els.shortcutHint.textContent = /Mac|iPhone|iPad|iPod/i.test(
      navigator.platform || navigator.userAgent || ""
    )
      ? "⌘ ↵"
      : "Ctrl ↵";
    runGeneration({ source: "initial" });
  }

  function populateCategories() {
    for (const category of data.categories) {
      const option = document.createElement("option");
      option.value = category.id;
      option.textContent = category.name;
      els.category.appendChild(option);
    }
  }

  function renderStyleOptions() {
    const checkIcon =
      '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="m2.4 6.2 2.3 2.3 4.9-5" stroke="#fffdf8" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    for (const [index, style] of data.styles.entries()) {
      const label = document.createElement("label");
      label.className = "style-card";

      const input = document.createElement("input");
      input.type = "checkbox";
      input.name = "styles";
      input.value = style.id;
      input.id = `style-${style.id}`;
      input.className = "style-input sr-only";

      const content = document.createElement("span");
      content.className = "style-content";

      const top = document.createElement("span");
      top.className = "style-content-top";

      const number = document.createElement("span");
      number.className = "style-number";
      number.textContent = String(index + 1).padStart(2, "0");

      const check = document.createElement("span");
      check.className = "style-check";
      check.setAttribute("aria-hidden", "true");
      check.innerHTML = checkIcon;

      const name = document.createElement("span");
      name.className = "style-name";
      name.textContent = style.name;

      const desc = document.createElement("span");
      desc.className = "style-desc";
      desc.textContent = `${style.en} · ${style.desc}`;

      top.append(number, check);
      content.append(top, name, desc);
      label.append(input, content);
      els.styleGrid.appendChild(label);
    }
  }

  function getSelectedStyles() {
    return Array.from(
      els.styleGrid.querySelectorAll('input[name="styles"]:checked'),
      (input) => input.value
    );
  }

  function setCheckedStyles(styleIds) {
    for (const input of els.styleGrid.querySelectorAll('input[name="styles"]')) {
      input.checked = styleIds.includes(input.value);
    }
  }

  function updateRatingUI() {
    for (const button of els.ratingRow.querySelectorAll(".rating-chip")) {
      button.setAttribute("aria-pressed", String(button.dataset.rating === state.rating));
    }
    if (state.rating === "random") {
      els.ratingHint.textContent = "随机模式按权重搭配评分，以 4 至 5 星为主，并保留少量中差评。";
      return;
    }
    const rating = Number(state.rating);
    if (rating === 5) {
      els.ratingHint.textContent = "所有评论固定为 5 星好评。";
    } else if (rating === 4) {
      els.ratingHint.textContent = "所有评论固定为 4 星好评，并会附上一句轻微缺点。";
    } else if (rating === 3) {
      els.ratingHint.textContent = "所有评论固定为 3 星中立评价。";
    } else {
      els.ratingHint.textContent = `所有评论固定为 ${rating} 星差评。`;
    }
  }

  function updateCountUI() {
    const count = Number(els.reviewCount.value);
    const min = Number(els.reviewCount.min);
    const max = Number(els.reviewCount.max);
    const progress = ((count - min) / (max - min)) * 100;
    els.reviewCount.style.setProperty("--range-progress", `${progress}%`);
    els.countOutput.textContent = `${count} 条`;
    els.generateLabel.textContent = `生成 ${count} 条评论`;
  }

  function setDefaults() {
    els.productName.value = "";
    els.category.value = "general";
    els.keywords.value = "";
    els.photoUrls.value = "";
    setCheckedStyles(["casual"]);
    state.rating = "random";
    els.reviewCount.value = "10";
    const range = generator.getDefaultDateRange();
    els.startDate.value = range.startDate;
    els.endDate.value = range.endDate;
    clearErrors();
    updateRatingUI();
    updateCountUI();
    updateProductHint();
  }

  function updateProductHint() {
    const raw = els.productName.value.trim();
    const result = generator.resolveProductName(raw);
    if (!raw || result.source === "plain" || result.source === "empty") {
      els.productHint.hidden = true;
      els.productHint.replaceChildren();
      els.productHint.classList.remove("is-warning");
      return;
    }

    let message;
    if (result.name) {
      const prefix =
        result.source === "url"
          ? "已从商品链接识别"
          : result.source === "identifier"
            ? "已从 URL 标识符识别"
            : "已从商品标识识别";
      message = `${prefix}：${result.name}`;
    } else {
      message = "未能从链接中识别商品名，将使用通用描述；也可以直接填写英文商品名。";
    }

    const icon = document.createElement("span");
    icon.className = "product-hint-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.innerHTML = result.name ? ICONS.recognize : ICONS.error;
    const content = document.createElement("span");
    content.className = "product-hint-content";
    const mainLine = document.createElement("span");
    mainLine.textContent = message;
    content.appendChild(mainLine);
    if (result.name && result.handle) {
      const handleLine = document.createElement("span");
      handleLine.className = "product-handle";
      handleLine.textContent = `product_handle：${result.handle}`;
      content.appendChild(handleLine);
    }
    els.productHint.replaceChildren(icon, content);
    els.productHint.classList.toggle("is-warning", !result.name);
    els.productHint.hidden = false;
  }

  function clearFormError() {
    els.formError.hidden = true;
    els.formError.textContent = "";
    els.startDate.removeAttribute("aria-invalid");
    els.endDate.removeAttribute("aria-invalid");
    els.photoUrls.removeAttribute("aria-invalid");
  }

  function hideStyleError() {
    els.styleError.hidden = true;
    els.styleGrid.classList.remove("has-error");
  }

  function showStyleError() {
    els.styleError.hidden = false;
    els.styleGrid.classList.add("has-error");
  }

  function clearErrors() {
    clearFormError();
    hideStyleError();
  }

  function buildOptions(styles) {
    return {
      count: Number(els.reviewCount.value),
      styles,
      rating: state.rating,
      productName: els.productName.value,
      category: els.category.value,
      keywords: els.keywords.value,
      photoUrls: els.photoUrls.value,
      startDate: els.startDate.value,
      endDate: els.endDate.value,
    };
  }

  function focusInvalidDateField(error, message) {
    if (!error) {
      return null;
    }
    if (
      error.code === "INVALID_DATE" ||
      error.code === "DATE_OUT_OF_RANGE" ||
      error.code === "INVALID_DATE_RANGE"
    ) {
      const startsWithStart = message.startsWith("开始日期");
      let field = els.endDate;
      if (error.code !== "INVALID_DATE_RANGE" && startsWithStart) {
        field = els.startDate;
      }
      field.setAttribute("aria-invalid", "true");
      return field;
    }
    return null;
  }

  function scrollToResults() {
    if (!isNarrowViewport()) {
      return;
    }
    els.resultsPanel.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }

  function runGeneration(context) {
    const options = context || {};
    const source = options.source || "form";
    clearErrors();

    const styles = getSelectedStyles();
    if (styles.length === 0) {
      showStyleError();
      const firstStyle = els.styleGrid.querySelector('input[name="styles"]');
      if (firstStyle) {
        firstStyle.focus();
      }
      if (source === "refresh" || source === "shortcut") {
        showToast("请至少选择一种评论风格。", "error");
      }
      return false;
    }

    let records;
    try {
      records = generator.generateReviews(buildOptions(styles));
    } catch (error) {
      const message =
        error && error.message ? error.message : "生成失败，请检查设置后再试一次。";
      els.formError.textContent = message;
      els.formError.hidden = false;
      let invalidField = focusInvalidDateField(error, message);
      let shouldToast = source === "refresh" || source === "shortcut";
      if (error && error.code === "INVALID_PHOTO_URL") {
        els.photoUrls.setAttribute("aria-invalid", "true");
        invalidField = els.photoUrls;
        shouldToast = true;
      }
      if (invalidField && source !== "refresh") {
        invalidField.focus();
      }
      if (shouldToast) {
        showToast(message, "error");
      }
      return false;
    }

    state.records = records;
    renderResults(records);

    if (source === "initial") {
      els.liveStatus.textContent = "";
    } else {
      els.liveStatus.textContent = buildSummarySentence(records);
    }

    if (
      (source === "form" || source === "shortcut") &&
      isNarrowViewport()
    ) {
      scrollToResults();
    }

    if (source === "reset") {
      showToast("已恢复默认设置，并生成一批新评论。");
    } else if (source === "refresh") {
      showToast("已生成新的一批评论。");
    }
    return true;
  }

  function buildSummarySentence(records) {
    const average = averageRating(records);
    const styleCount = new Set(records.map((record) => record.style)).size;
    return `已生成 ${records.length} 条评论，平均评分 ${average.toFixed(
      1
    )} 星，覆盖 ${styleCount} 种风格。`;
  }

  function averageRating(records) {
    if (records.length === 0) {
      return 0;
    }
    return records.reduce((sum, record) => sum + Number(record.rating || 0), 0) / records.length;
  }

  function initialsFor(name) {
    const parts = String(name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (parts.length === 0) {
      return "?";
    }
    return `${parts[0].charAt(0)}${parts.length > 1 ? parts[parts.length - 1].charAt(0) : ""}`
      .toUpperCase();
  }

  function toDateTimeAttribute(createdAt) {
    const match = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}) UTC$/.exec(createdAt || "");
    return match ? `${match[1]}T${match[2]}Z` : "";
  }

  function createReviewCard(record, index) {
    const style = styleById.get(record.style) || {
      name: record.style || "Review",
      en: record.style || "Review",
      desc: "",
      accent: "slate",
    };
    const fragment = els.reviewCardTemplate.content.cloneNode(true);
    const card = fragment.querySelector(".review-card");
    card.dataset.accent = style.accent || "slate";
    card.dataset.style = record.style;
    card.dataset.index = String(index);
    card.style.setProperty("--card-delay", `${Math.min(index, 8) * 38}ms`);

    card.querySelector(".reviewer-name").textContent = record.reviewer_name;
    card.querySelector(".reviewer-email").textContent = record.email;
    card.querySelector(".avatar").textContent = initialsFor(record.reviewer_name);

    const copyButton = card.querySelector(".card-copy");
    copyButton.title = `复制 ${record.reviewer_name} 的评论（JSON）`;
    copyButton.querySelector(".sr-only").textContent = `复制 ${record.reviewer_name} 的评论（JSON）`;

    const stylePill = card.querySelector(".style-pill");
    stylePill.setAttribute("title", `${style.en}${style.desc ? ` · ${style.desc}` : ""}`);
    stylePill.querySelector(".style-pill-text").textContent = style.name;

    const rating = Math.min(5, Math.max(1, Number(record.rating) || 0));
    const stars = card.querySelector(".stars");
    for (let i = 1; i <= 5; i += 1) {
      const star = document.createElement("span");
      star.className = `star${i <= rating ? " is-on" : ""}`;
      star.textContent = "★";
      stars.appendChild(star);
    }
    const ratingBlock = card.querySelector(".rating-block");
    ratingBlock.setAttribute("role", "img");
    ratingBlock.setAttribute("aria-label", `评分：${rating} 星，满分 5 星`);
    card.querySelector(".rating-number").textContent = `${rating}.0`;

    const time = card.querySelector(".review-time");
    time.textContent = record.created_at;
    const dateTime = toDateTimeAttribute(record.created_at);
    if (dateTime) {
      time.dateTime = dateTime;
    }

    card.querySelector(".review-title").textContent = record.title;
    card.querySelector(".review-body").textContent = record.review;
    return fragment;
  }

  function makeMetaChip(parts) {
    const chip = document.createElement("span");
    chip.className = "meta-chip";
    for (const part of parts) {
      if (typeof part === "string") {
        chip.appendChild(document.createTextNode(part));
      } else if (part) {
        chip.appendChild(part);
      }
    }
    return chip;
  }

  function makeStrong(text) {
    const strong = document.createElement("strong");
    strong.textContent = text;
    return strong;
  }

  function renderMeta(records) {
    els.resultsMeta.replaceChildren();
    if (records.length === 0) {
      return;
    }

    const countChip = makeMetaChip(["共 ", makeStrong(String(records.length)), " 条评论"]);

    const star = document.createElement("span");
    star.className = "meta-star";
    star.setAttribute("aria-hidden", "true");
    star.textContent = "✦";
    const ratingChip = makeMetaChip([
      star,
      "平均评分 ",
      makeStrong(averageRating(records).toFixed(1)),
    ]);

    const dot = document.createElement("span");
    dot.className = "meta-dot";
    dot.setAttribute("aria-hidden", "true");
    const styleCount = new Set(records.map((record) => record.style)).size;
    const styleChip = makeMetaChip([
      dot,
      "覆盖 ",
      makeStrong(String(styleCount)),
      " 种风格",
    ]);

    els.resultsMeta.append(countChip, ratingChip, styleChip);
  }

  function updateActionAvailability() {
    const hasRecords = state.records.length > 0;
    els.copyAllButton.disabled = !hasRecords;
    els.downloadCsvButton.disabled = !hasRecords;
    els.exportButton.disabled = !hasRecords;
    if (!hasRecords) {
      setExportMenu(false);
    }
  }

  function renderResults(records) {
    els.reviewList.replaceChildren();
    const fragment = document.createDocumentFragment();
    records.forEach((record, index) => {
      fragment.appendChild(createReviewCard(record, index));
    });
    els.reviewList.appendChild(fragment);
    els.resultCount.textContent = `${records.length} 条`;
    renderMeta(records);
    updateActionAvailability();
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        // Fall through to the selection-based fallback below.
      }
    }

    const textarea = document.createElement("textarea");
    const activeElement = document.activeElement;
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);

    let succeeded = false;
    try {
      succeeded = document.execCommand("copy");
    } catch (error) {
      succeeded = false;
    }
    textarea.remove();
    if (activeElement && typeof activeElement.focus === "function") {
      activeElement.focus({ preventScroll: true });
    }
    return succeeded;
  }

  function showToast(message, type) {
    clearTimeout(state.toastHideTimer);
    clearTimeout(state.toastRemoveTimer);
    els.toastRegion.replaceChildren();

    const toast = document.createElement("div");
    toast.className = "toast";
    if (type === "error") {
      toast.dataset.type = "error";
    }
    toast.innerHTML = type === "error" ? ICONS.error : ICONS.success;
    const text = document.createElement("span");
    text.textContent = message;
    toast.appendChild(text);
    els.toastRegion.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.add("is-visible");
    });

    state.toastHideTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
      state.toastRemoveTimer = window.setTimeout(() => {
        if (toast.parentNode === els.toastRegion) {
          toast.remove();
        }
      }, 260);
    }, 2600);
  }

  function flashCopyAllLabel(succeeded) {
    clearTimeout(state.copyAllTimer);
    els.copyAllLabel.textContent = succeeded ? "已复制" : "复制失败";
    state.copyAllTimer = window.setTimeout(() => {
      els.copyAllLabel.textContent = "复制 JSON";
    }, 1600);
  }

  async function handleCopyAll() {
    if (state.records.length === 0) {
      return;
    }
    const succeeded = await copyText(generator.toJSON(state.records));
    flashCopyAllLabel(succeeded);
    if (succeeded) {
      showToast(`已复制 ${state.records.length} 条评论（JSON）。`);
    } else {
      showToast("复制失败，请改用“下载”导出文件。", "error");
    }
  }

  async function handleCardCopy(button) {
    const card = button.closest(".review-card");
    if (!card) {
      return;
    }
    const record = state.records[Number(card.dataset.index)];
    if (!record) {
      return;
    }

    const succeeded = await copyText(`${JSON.stringify(record, null, 2)}\n`);
    if (!succeeded) {
      showToast("复制失败，请手动选择文本或使用下载导出。", "error");
      return;
    }

    button.classList.add("is-copied");
    const srLabel = button.querySelector(".sr-only");
    if (srLabel) {
      srLabel.textContent = "已复制";
    }
    clearTimeout(copyTimers.get(button));
    copyTimers.set(
      button,
      window.setTimeout(() => {
        button.classList.remove("is-copied");
        if (srLabel) {
          srLabel.textContent = `复制 ${record.reviewer_name} 的评论（JSON）`;
        }
      }, 1600)
    );
    showToast("已复制这条评论（JSON）。");
  }

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function utcFileStamp() {
    const now = new Date();
    return `${now.getUTCFullYear()}${pad2(now.getUTCMonth() + 1)}${pad2(
      now.getUTCDate()
    )}-${pad2(now.getUTCHours())}${pad2(now.getUTCMinutes())}${pad2(
      now.getUTCSeconds()
    )}-UTC`;
  }

  function downloadExport(kind) {
    if (state.records.length === 0) {
      return;
    }
    const exports = {
      json: {
        content: generator.toJSON(state.records),
        mime: "application/json;charset=utf-8",
      },
      csv: {
        content: generator.toCSV(state.records, { bom: true }),
        mime: "text/csv;charset=utf-8",
      },
      txt: {
        content: generator.toTXT(state.records),
        mime: "text/plain;charset=utf-8",
      },
    };
    const selected = exports[kind];
    if (!selected) {
      return;
    }

    const blob = new Blob([selected.content], { type: selected.mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `review-studio-${utcFileStamp()}.${kind}`;
    link.rel = "noopener";
    link.style.display = "none";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(
      kind === "csv"
        ? `已开始下载 CSV 表格（${generator.csvFields.length} 列），A 列为商品名称。`
        : `已开始下载 ${kind.toUpperCase()} 文件。`
    );
  }

  function setExportMenu(open, options) {
    const config = options || {};
    const shouldOpen = Boolean(open) && state.records.length > 0;
    els.exportMenu.hidden = !shouldOpen;
    els.exportButton.setAttribute("aria-expanded", String(shouldOpen));
    if (shouldOpen && config.focusFirst) {
      const firstItem = els.exportMenu.querySelector('[role="menuitem"]');
      if (firstItem) {
        firstItem.focus();
      }
    }
  }

  function openGuide() {
    if (!els.guideDialog.open) {
      els.guideDialog.showModal();
      document.body.classList.add("is-dialog-open");
    }
  }

  function closeGuide() {
    if (els.guideDialog.open) {
      els.guideDialog.close();
    }
  }

  function bindEvents() {
    els.form.addEventListener("submit", (event) => {
      event.preventDefault();
      setExportMenu(false);
      runGeneration({ source: "form" });
    });

    els.reviewCount.addEventListener("input", () => {
      updateCountUI();
    });

    els.productName.addEventListener("input", updateProductHint);

    els.ratingRow.addEventListener("click", (event) => {
      const button = event.target.closest(".rating-chip");
      if (!button || !els.ratingRow.contains(button)) {
        return;
      }
      state.rating = button.dataset.rating;
      updateRatingUI();
    });

    els.styleGrid.addEventListener("change", () => {
      if (getSelectedStyles().length > 0) {
        hideStyleError();
      } else {
        showStyleError();
      }
    });

    for (const dateInput of [els.startDate, els.endDate]) {
      dateInput.addEventListener("input", () => {
        dateInput.removeAttribute("aria-invalid");
        clearFormError();
      });
      dateInput.addEventListener("change", () => {
        dateInput.removeAttribute("aria-invalid");
        clearFormError();
      });
    }

    els.photoUrls.addEventListener("input", () => {
      els.photoUrls.removeAttribute("aria-invalid");
      clearFormError();
    });

    els.resetButton.addEventListener("click", () => {
      setDefaults();
      setExportMenu(false);
      runGeneration({ source: "reset" });
    });

    els.refreshButton.addEventListener("click", () => {
      setExportMenu(false);
      runGeneration({ source: "refresh" });
    });

    els.copyAllButton.addEventListener("click", handleCopyAll);

    els.downloadCsvButton.addEventListener("click", () => {
      setExportMenu(false);
      downloadExport("csv");
    });

    els.reviewList.addEventListener("click", (event) => {
      const button = event.target.closest(".card-copy");
      if (button && els.reviewList.contains(button)) {
        handleCardCopy(button);
      }
    });

    els.exportButton.addEventListener("click", () => {
      setExportMenu(els.exportMenu.hidden);
    });

    els.exportButton.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setExportMenu(true, { focusFirst: true });
      }
    });

    els.exportMenu.addEventListener("click", (event) => {
      const item = event.target.closest('[role="menuitem"]');
      if (!item) {
        return;
      }
      const kind = item.dataset.export;
      setExportMenu(false);
      downloadExport(kind);
    });

    els.exportMenu.addEventListener("keydown", (event) => {
      const items = Array.from(els.exportMenu.querySelectorAll('[role="menuitem"]'));
      const currentIndex = items.indexOf(document.activeElement);
      if (event.key === "Escape") {
        event.preventDefault();
        setExportMenu(false);
        els.exportButton.focus();
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        items[(currentIndex + 1 + items.length) % items.length].focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        items[(currentIndex - 1 + items.length) % items.length].focus();
      } else if (event.key === "Home") {
        event.preventDefault();
        items[0].focus();
      } else if (event.key === "End") {
        event.preventDefault();
        items[items.length - 1].focus();
      }
    });

    els.exportMenu.addEventListener("focusout", (event) => {
      const next = event.relatedTarget;
      if (next && !els.exportMenu.contains(next) && next !== els.exportButton) {
        setExportMenu(false);
      }
    });

    document.addEventListener("pointerdown", (event) => {
      if (
        !els.exportMenu.hidden &&
        !els.exportWrap.contains(event.target)
      ) {
        setExportMenu(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !els.exportMenu.hidden) {
        setExportMenu(false);
        els.exportButton.focus();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (!(event.metaKey || event.ctrlKey) || event.key !== "Enter") {
        return;
      }
      if (els.guideDialog.open) {
        return;
      }
      event.preventDefault();
      setExportMenu(false);
      runGeneration({ source: "shortcut" });
    });

    els.openGuide.addEventListener("click", openGuide);
    els.closeGuide.addEventListener("click", closeGuide);
    els.closeGuidePrimary.addEventListener("click", closeGuide);

    els.guideDialog.addEventListener("close", () => {
      document.body.classList.remove("is-dialog-open");
      els.openGuide.focus();
    });

    els.guideDialog.addEventListener("click", (event) => {
      if (event.target === els.guideDialog) {
        closeGuide();
      }
    });
  }

  initialize();
})();
