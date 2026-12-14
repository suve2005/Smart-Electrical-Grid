const editor = document.getElementById("dsl-editor");
const resultsTable = document.querySelector("[data-results-table]");
const runButton = document.querySelector("[data-run-simulation]");
const runLabel = document.querySelector("[data-run-label]");
const approvalButton = document.querySelector("[data-request-approval]");
const resultStatus = document.querySelector("[data-result-status]");
const resultCaption = document.querySelector("[data-results-caption]");
const solutionStatus = document.querySelector("[data-solution-status]");
let simulationTimer;
let simulationHasRun = false;
let selectedMode = "Simulator";
let selectedScenarioTitle = "Colombo North Load Balance";
const sessionStorageKey = "lankagrid-workbench-session";

const sampleScenarios = {
  load: `scenario "Colombo North Load Balance" {
  network: "western-province"
  time_window: "18:00-20:00"

  constraints {
    voltage_range: [0.95, 1.05]
    max_transformer_load: 0.90
  }

  action: balance_load(feeder: "F-12")
  objective: minimize_voltage_deviation
}`,
  voltage: `scenario "Voltage Support - Gampaha" {
  network: "western-province"
  time_window: "14:00-16:00"

  constraints {
    voltage_range: [0.95, 1.05]
    reactive_power_limit: 0.85
  }

  action: add_voltage_support(zone: "Gampaha")
  objective: stabilize_voltage_profile
}`,
  transformer: `scenario "Transformer Load Relief" {
  network: "western-province"
  time_window: "17:00-19:00"

  constraints {
    max_transformer_load: 0.90
    voltage_range: [0.95, 1.05]
  }

  action: redistribute_load(transformer: "T-04")
  objective: reduce_thermal_loading
}`,
};

function renderSampleResults() {
  resultsTable.innerHTML = window.LankaGridMockData.simulationResults.map((item) => `
    <tr>
      <td>${item.bus}</td>
      <td class="value-before">${item.before}</td>
      <td class="value-after">${item.after}</td>
      <td class="value-change">${item.change}</td>
      <td><span class="table-status">${item.status}</span></td>
    </tr>
  `).join("");
  resultStatus.textContent = "Completed";
  resultStatus.classList.add("is-complete");
  resultCaption.textContent = `${selectedScenarioTitle} · Demo results generated just now`;
  solutionStatus.textContent = "Ready for review";
  solutionStatus.classList.add("is-ready");
  approvalButton.disabled = false;
  document.querySelector("[data-results-pane-state]").hidden = true;
  const summary = document.querySelector("[data-results-summary]");
  summary.hidden = false;
  summary.innerHTML = `
    <div class="summary-stat"><span>Simulation status</span><strong>Completed</strong></div>
    <div class="summary-stat"><span>Buses analysed</span><strong>5</strong></div>
    <div class="summary-stat"><span>Voltage violations</span><strong>0</strong></div>
    <div class="summary-stat"><span>Scenario</span><strong>${selectedScenarioTitle}</strong></div>
    <div class="summary-stat"><span>Recommendation</span><strong>Ready for review</strong></div>
  `;
  simulationHasRun = true;
}

document.querySelectorAll("[data-mode]").forEach((tab) => {
  tab.addEventListener("click", () => {
    selectedMode = { simulator: "Simulator", sil: "SIL Testing", hil: "HIL Testing" }[tab.dataset.mode];
    document.querySelectorAll("[data-mode]").forEach((candidate) => {
      const selected = candidate === tab;
      candidate.classList.toggle("is-active", selected);
      candidate.setAttribute("aria-selected", String(selected));
    });
    document.querySelector("[data-mode-status]").textContent = `${selectedMode} ready`;
  });
});

document.querySelectorAll("[data-workspace-tab]").forEach((tab) => {
  tab.addEventListener("click", () => {
    const selectedPane = tab.dataset.workspaceTab;
    document.querySelectorAll("[data-workspace-tab]").forEach((candidate) => {
      const selected = candidate === tab;
      candidate.classList.toggle("is-active", selected);
      candidate.setAttribute("aria-selected", String(selected));
    });
    document.querySelectorAll("[data-workspace-pane]").forEach((pane) => {
      pane.hidden = pane.dataset.workspacePane !== selectedPane;
    });
  });
});

document.querySelectorAll("[data-scenario]").forEach((choice) => {
  choice.addEventListener("click", () => {
    document.querySelectorAll("[data-scenario]").forEach((candidate) => {
      candidate.classList.toggle("is-selected", candidate === choice);
    });
    editor.value = sampleScenarios[choice.dataset.scenario];
    selectedScenarioTitle = choice.querySelector("strong").textContent;
    window.showAppToast("Scenario loaded into the editor.");
  });
});

document.querySelector("[data-save-session]").addEventListener("click", () => {
  try {
    localStorage.setItem(sessionStorageKey, JSON.stringify({
      editorText: editor.value,
      selectedMode,
      selectedScenarioTitle,
    }));
    window.showAppToast("Session saved in this browser.");
  } catch (error) {
    console.error("Could not save the workbench session.", error);
    window.showAppToast("Could not save the session in this browser.");
  }
});

runButton.addEventListener("click", () => {
  if (runButton.disabled) return;
  window.clearTimeout(simulationTimer);
  runButton.disabled = true;
  runButton.classList.add("is-simulating");
  document.querySelector(".workbench-toolbar").classList.add("is-simulating");
  runLabel.textContent = "Running simulation...";
  resultStatus.textContent = "Running";
  resultStatus.classList.remove("is-complete");
  solutionStatus.textContent = "Simulation in progress";
  solutionStatus.classList.remove("is-ready");
  approvalButton.disabled = true;
  simulationTimer = window.setTimeout(() => {
    renderSampleResults();
    runButton.disabled = false;
    runButton.classList.remove("is-simulating");
    document.querySelector(".workbench-toolbar").classList.remove("is-simulating");
    runLabel.textContent = "Run Simulation";
    document.querySelector("[data-mode-status]").textContent = `${selectedMode} complete`;
    window.showAppToast("Simulation complete. Sample results are ready for review.");
  }, 900);
});

approvalButton.addEventListener("click", () => {
  if (!simulationHasRun || approvalButton.disabled) return;
  solutionStatus.textContent = "Approval requested";
  solutionStatus.classList.remove("is-ready");
  solutionStatus.classList.add("is-requested");
  approvalButton.disabled = true;
  approvalButton.innerHTML = 'Approval Requested <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>';
  window.showAppToast("Approval request submitted for engineering review.");
});

document.querySelector('[aria-label="Expand network preview"]').addEventListener("click", () => {
  window.showAppToast("Network preview is already shown at full panel size.");
});
document.querySelector('[aria-label="Editor options"]').addEventListener("click", () => {
  window.showAppToast("Editor options are not available in this demo.");
});

try {
  const savedSession = JSON.parse(localStorage.getItem(sessionStorageKey) || "null");
  if (savedSession && typeof savedSession.editorText === "string") {
    editor.value = savedSession.editorText;
    if (typeof savedSession.selectedScenarioTitle === "string") {
      selectedScenarioTitle = savedSession.selectedScenarioTitle;
    }
    if (["Simulator", "SIL Testing", "HIL Testing"].includes(savedSession.selectedMode)) {
      selectedMode = savedSession.selectedMode;
      const modeId = { Simulator: "simulator", "SIL Testing": "sil", "HIL Testing": "hil" }[selectedMode];
      document.querySelector(`[data-mode="${modeId}"]`).click();
    }
  }
} catch (error) {
  console.error("Could not restore the workbench session.", error);
  window.showAppToast("Could not restore the saved session.");
}
