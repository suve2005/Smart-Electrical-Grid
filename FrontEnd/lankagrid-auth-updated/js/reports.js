const reportTypes = window.LankaGridMockData.reportTypes;
const reports = window.LankaGridMockData.reports.map((report) => ({ ...report }));
const rowsElement = document.querySelector("[data-report-rows]");
const emptyElement = document.querySelector("[data-reports-empty]");
const searchElement = document.querySelector("[data-report-search]");
const typeFilter = document.querySelector("[data-report-type]");
const dateFilter = document.querySelector("[data-date-range]");
const reportTypeNames = new Map(reportTypes.map((type) => [type.id, type.label]));
const reportTypeSelect = document.querySelector("[data-generate-type]");

function createTextCell(text, className) {
  const cell = document.createElement("td");
  if (className) cell.className = className;
  cell.textContent = text;
  return cell;
}

function formatDate(value) {
  return new Date(`${value}T12:00:00`).toLocaleDateString(undefined, {
    year: "numeric", month: "short", day: "numeric",
  });
}

function populateTypeSelect(select, includeAll) {
  reportTypes.forEach((type) => {
    const option = document.createElement("option");
    option.value = type.id;
    option.textContent = type.label;
    select.append(option);
  });
  if (!includeAll) select.value = reportTypes[0].id;
}

function updateSummary() {
  const now = new Date();
  const thisMonth = reports.filter((report) => {
    const date = new Date(`${report.created}T12:00:00`);
    return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
  }).length;
  document.querySelector("[data-total-reports]").textContent = String(reports.length);
  document.querySelector("[data-month-reports]").textContent = String(thisMonth);
  document.querySelector("[data-scheduled-reports]").textContent =
    String(window.LankaGridMockData.scheduledReports.length);
}

function matchesDate(report, range) {
  if (range === "all") return true;
  const created = new Date(`${report.created}T23:59:59`);
  const now = new Date();
  if (range === "year") return created.getFullYear() === now.getFullYear();
  const earliest = new Date(now);
  earliest.setDate(now.getDate() - Number(range));
  earliest.setHours(0, 0, 0, 0);
  return created >= earliest && created <= now;
}

function createActionButton(label, reportId, action, iconPath) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "report-action";
  button.dataset.reportAction = action;
  button.dataset.reportId = reportId;
  const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", iconPath);
  icon.append(path);
  button.append(icon, document.createTextNode(label));
  return button;
}

function renderReports() {
  const query = searchElement.value.trim().toLocaleLowerCase();
  const type = typeFilter.value;
  const range = dateFilter.value;
  const filtered = reports.filter((report) => (
    (type === "all" || report.type === type)
    && matchesDate(report, range)
    && `${report.name} ${reportTypeNames.get(report.type) || ""}`.toLocaleLowerCase().includes(query)
  )).sort((a, b) => b.created.localeCompare(a.created));

  rowsElement.replaceChildren();
  filtered.forEach((report) => {
    const row = document.createElement("tr");
    const nameCell = createTextCell(report.name, "report-name");
    nameCell.title = report.name;
    row.append(nameCell);

    const typeCell = document.createElement("td");
    const typePill = document.createElement("span");
    typePill.className = "report-type-pill";
    typePill.textContent = (reportTypeNames.get(report.type) || "Report").replace(/\s*\([^)]*\)/, "");
    typeCell.append(typePill);
    row.append(typeCell);
    row.append(createTextCell(`${formatDate(report.periodStart)} – ${formatDate(report.periodEnd)}`));
    row.append(createTextCell(formatDate(report.created)));

    const statusCell = document.createElement("td");
    const statusPill = document.createElement("span");
    statusPill.className = "report-status";
    statusPill.textContent = report.status;
    statusCell.append(statusPill);
    row.append(statusCell);

    const actionsCell = document.createElement("td");
    const actions = document.createElement("div");
    actions.className = "report-actions";
    actions.append(
      createActionButton("View", report.id, "view", "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"),
      createActionButton("Download", report.id, "download", "M12 3v12m0 0 4-4m-4 4-4-4M5 17v3h14v-3"),
    );
    actionsCell.append(actions);
    row.append(actionsCell);
    rowsElement.append(row);
  });

  emptyElement.hidden = filtered.length !== 0;
  document.querySelector(".reports-table-wrap").hidden = filtered.length === 0;
  document.querySelector("[data-filtered-count]").textContent = `${filtered.length} ${filtered.length === 1 ? "report" : "reports"}`;
  document.querySelector("[data-reports-footer]").textContent = `Showing ${filtered.length} of ${reports.length} reports`;
  updateSummary();
}

function showPreview(report) {
  const panel = document.querySelector("[data-report-preview]");
  document.querySelector("[data-preview-title]").textContent = report.name;
  document.querySelector("[data-preview-meta]").textContent =
    `${reportTypeNames.get(report.type)} · ${formatDate(report.periodStart)} – ${formatDate(report.periodEnd)}`;

  const figures = document.querySelector("[data-preview-figures]");
  figures.replaceChildren();
  report.figures.forEach((figure) => {
    const item = document.createElement("div");
    item.className = "preview-figure";
    const label = document.createElement("span");
    label.textContent = figure.label;
    const value = document.createElement("strong");
    value.textContent = figure.value;
    item.append(label, value);
    figures.append(item);
  });

  const chart = document.querySelector("[data-preview-chart]");
  chart.replaceChildren();
  const namespace = "http://www.w3.org/2000/svg";
  [24, 66, 108, 150].forEach((y) => {
    const gridline = document.createElementNS(namespace, "line");
    gridline.setAttribute("x1", "25");
    gridline.setAttribute("x2", "345");
    gridline.setAttribute("y1", String(y));
    gridline.setAttribute("y2", String(y));
    gridline.setAttribute("class", "chart-gridline");
    chart.append(gridline);
  });
  const data = report.chart || [];
  const max = Math.max(1, ...data.map((point) => point.value));
  const slot = 310 / Math.max(data.length, 1);
  data.forEach((point, index) => {
    const height = Math.max(4, (point.value / max) * 112);
    const x = 35 + (index * slot) + ((slot - 28) / 2);
    const bar = document.createElementNS(namespace, "rect");
    bar.setAttribute("x", String(x));
    bar.setAttribute("y", String(145 - height));
    bar.setAttribute("width", "28");
    bar.setAttribute("height", String(height));
    bar.setAttribute("rx", "4");
    bar.setAttribute("class", "chart-bar");
    chart.append(bar);
    const valueText = document.createElementNS(namespace, "text");
    valueText.setAttribute("x", String(x + 14));
    valueText.setAttribute("y", String(138 - height));
    valueText.setAttribute("class", "chart-value");
    valueText.textContent = String(point.value);
    chart.append(valueText);
    const labelText = document.createElementNS(namespace, "text");
    labelText.setAttribute("x", String(x + 14));
    labelText.setAttribute("y", "162");
    labelText.setAttribute("class", "chart-label");
    labelText.textContent = point.label;
    chart.append(labelText);
  });

  panel.hidden = false;
  panel.setAttribute("aria-hidden", "false");
  document.querySelector("[data-close-preview].preview-backdrop").hidden = false;
}

function closePreview() {
  const panel = document.querySelector("[data-report-preview]");
  panel.hidden = true;
  panel.setAttribute("aria-hidden", "true");
  document.querySelector("[data-close-preview].preview-backdrop").hidden = true;
}

function downloadReport(report) {
  const csvEscape = (value) => `"${String(value).replaceAll('"', '""')}"`;
  const content = [
    ["Name", "Type", "Period start", "Period end", "Created", "Status"],
    [report.name, reportTypeNames.get(report.type), report.periodStart, report.periodEnd, report.created, report.status],
    [],
    ["Metric", "Value"],
    ...report.figures.map((figure) => [figure.label, figure.value]),
  ].map((row) => row.map(csvEscape).join(",")).join("\r\n");
  const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${report.id}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  window.showAppToast("Sample report CSV downloaded.");
}

populateTypeSelect(typeFilter, true);
populateTypeSelect(reportTypeSelect, false);
renderReports();

[searchElement, typeFilter, dateFilter].forEach((control) => {
  control.addEventListener(control === searchElement ? "input" : "change", renderReports);
});

rowsElement.addEventListener("click", (event) => {
  const button = event.target.closest("[data-report-action]");
  if (!button) return;
  const report = reports.find((item) => item.id === button.dataset.reportId);
  if (!report) return;
  if (button.dataset.reportAction === "view") showPreview(report);
  if (button.dataset.reportAction === "download") downloadReport(report);
});

document.querySelectorAll("[data-close-preview]").forEach((button) => button.addEventListener("click", closePreview));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePreview();
});

const dialog = document.querySelector("[data-generate-dialog]");
const generateForm = document.querySelector("[data-generate-form]");
const startInput = document.querySelector("[data-generate-start]");
const endInput = document.querySelector("[data-generate-end]");
const submitButton = document.querySelector("[data-generate-submit]");
const generateStatus = document.querySelector("[data-generate-status]");

document.querySelector("[data-open-generate]").addEventListener("click", () => {
  generateForm.reset();
  startInput.value = "";
  endInput.value = "";
  document.querySelectorAll("[data-error-for]").forEach((error) => { error.textContent = ""; });
  generateStatus.textContent = "";
  generateStatus.className = "dialog-status";
  dialog.showModal();
});

document.querySelectorAll("[data-close-generate]").forEach((button) => button.addEventListener("click", () => {
  if (!submitButton.disabled) dialog.close();
}));

generateForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const start = startInput.value;
  const end = endInput.value;
  const startError = document.querySelector('[data-error-for="start"]');
  const endError = document.querySelector('[data-error-for="end"]');
  startError.textContent = start ? "" : "Choose a start date.";
  endError.textContent = end ? "" : "Choose an end date.";
  if (start && end && start > end) endError.textContent = "End date must be on or after the start date.";
  if (!start || !end || (start && end && start > end)) return;

  submitButton.disabled = true;
  submitButton.classList.add("is-loading");
  submitButton.textContent = "Generating...";
  generateStatus.textContent = "Preparing a sample report...";
  window.setTimeout(() => {
    const selectedType = reportTypeSelect.value;
    const source = window.LankaGridMockData.reports.find((report) => report.type === selectedType);
    const typeLabel = reportTypeNames.get(selectedType);
    const created = new Date().toISOString().slice(0, 10);
    const generated = {
      id: `report-${Date.now()}`,
      name: `${typeLabel.replace(/\s*\([^)]*\)/, "")} — ${start} to ${end}`,
      type: selectedType,
      periodStart: start,
      periodEnd: end,
      created,
      status: "Ready",
      figures: source ? source.figures.map((figure) => ({ ...figure })) : [{ label: "Sample result", value: "Generated" }],
      chart: source ? source.chart.map((point) => ({ ...point })) : [],
    };
    reports.unshift(generated);
    renderReports();
    submitButton.disabled = false;
    submitButton.classList.remove("is-loading");
    submitButton.textContent = "Generate Report";
    generateStatus.textContent = "Report generated.";
    generateStatus.classList.add("is-success");
    dialog.close();
    window.showAppToast("Sample report generated.");
  }, 650);
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog && !submitButton.disabled) dialog.close();
});
