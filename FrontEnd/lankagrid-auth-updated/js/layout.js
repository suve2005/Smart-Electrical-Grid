const iconPaths = {
  devices: '<circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 0 0 0 7m7-7a5 5 0 0 1 0 7M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>',
  twin: '<path d="M3 19V9l9-5 9 5v10"/><path d="M7 19v-5h10v5M9 10h.01M15 10h.01M12 14v5"/><path d="M2 21h20"/>',
  analytics: '<path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/><path d="M17 6h3v3"/>',
  notifications: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
  workbench: '<path d="M4 7h16v13H4z"/><path d="M9 7V4h6v3M4 12h16M9 12v2h6v-2"/>',
  reports: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.8 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.8-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.8-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.8 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z"/>',
};

const navigation = [
  ["dashboard", "Dashboard", "dashboard-preview.html"],
  ["twin", "Digital Twin", "digital-twin.html"],
  ["analytics", "Analytics", "analytics.html"],
  ["devices", "Device Health", "device-health.html"],
  ["notifications", "Notifications", "notifications.html"],
  ["workbench", "Engineering Workbench", "workbench.html"],
  ["reports", "Reports", "reports.html"],
  ["settings", "Settings", "settings.html"],
];

document.querySelectorAll("[data-app-sidebar]").forEach((sidebar) => {
  const currentPage = sidebar.dataset.current;
  sidebar.innerHTML = `
    <a class="sidebar-brand" href="${sidebar.dataset.current === "dashboard" && document.getElementById("dashboard-content") ? "dashboard.html" : "dashboard-preview.html"}" aria-label="LankaGrid home">
      <img src="assets/logo.svg" alt="">
      <span>LankaGrid<small>GRID OPERATIONS</small></span>
    </a>
    <div class="sidebar-label">Grid Operations</div>
    <nav class="sidebar-nav" aria-label="Main navigation">
      ${navigation.map(([id, label, href]) => `
        ${id === "workbench" ? '<div class="sidebar-label" style="padding-top:12px">Engineering</div>' : ""}
        <a class="nav-link" href="${id === "dashboard" && document.getElementById("dashboard-content") ? "dashboard.html" : href}" ${id === currentPage ? 'aria-current="page"' : ""}>
          <svg class="nav-icon" viewBox="0 0 24 24" aria-hidden="true">${iconPaths[id]}</svg>
          <span class="nav-text">${label}</span>
          ${id === "notifications" ? '<span class="nav-count" data-sidebar-notification-count>3</span>' : ""}
        </a>
      `).join("")}
    </nav>
    <div class="sidebar-spacer"></div>
    <div class="sidebar-footer"><span class="sidebar-status" aria-hidden="true"></span><span>Local demo workspace</span></div>
  `;
});

document.querySelectorAll("[data-app-topbar]").forEach((topbar) => {
  const status = document.createElement("span");
  status.className = "workspace-badge";
  status.innerHTML = '<span class="workspace-badge-dot" aria-hidden="true"></span>';
  const label = document.createElement("span");
  label.textContent = "Local workspace";
  status.append(label);
  topbar.append(status);
});

document.querySelectorAll(".header-actions").forEach((header) => {
  if (header.querySelector("[data-theme-toggle]")) return;
  const button = document.createElement("button");
  button.className = "theme-toggle header-icon-button";
  button.type = "button";
  button.dataset.themeToggle = "";
  button.setAttribute("aria-label", "Switch to light mode");
  button.setAttribute("title", "Switch to light mode");
  button.innerHTML = `
    <svg class="icon i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
    <svg class="icon i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>
  `;
  header.prepend(button);
});

const toast = document.querySelector("[data-toast]");
let toastTimer;

window.showAppToast = (message) => {
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { toast.hidden = true; }, 2800);
};

document.addEventListener("DOMContentLoaded", () => {
  const notifications = window.LankaGridMockData?.notifications;
  if (!notifications) return;
  const unreadCount = notifications.filter((item) => !item.read).length;
  document.querySelectorAll("[data-sidebar-notification-count]").forEach((node) => {
    node.textContent = String(unreadCount);
    node.hidden = unreadCount === 0;
  });
});

document.querySelectorAll('.sidebar-nav a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    window.showAppToast(`${link.textContent.trim()} workspace is coming soon.`);
  });
});
