const list = document.querySelector("[data-notification-list]");
const emptyState = document.querySelector("[data-empty-state]");
const searchInput = document.getElementById("notification-search");
const notifications = window.LankaGridMockData.notifications.map((item) => ({ ...item }));
let activeFilter = "all";

const badgeClass = {
  Critical: "badge-critical",
  Warning: "badge-warning",
  Info: "badge-info",
  System: "badge-system",
  Update: "badge-update",
  Resolved: "badge-resolved",
};

function updateCounts() {
  const unread = notifications.filter((item) => !item.read).length;
  document.querySelector('[data-count="all"]').textContent = String(notifications.length);
  ["alert", "info", "update"].forEach((type) => {
    document.querySelector(`[data-count="${type}"]`).textContent =
      String(notifications.filter((item) => item.type === type).length);
  });
  document.querySelectorAll("[data-sidebar-notification-count]").forEach((node) => {
    node.textContent = String(unread);
    node.hidden = unread === 0;
  });
}

function renderNotifications() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const shown = notifications.filter((item) => {
    const matchesType = activeFilter === "all" || item.type === activeFilter;
    const matchesSearch = `${item.title} ${item.description} ${item.badge}`.toLocaleLowerCase().includes(query);
    return matchesType && matchesSearch;
  });

  list.innerHTML = shown.map((item) => `
    <article class="notification-row ${item.read ? "" : "is-unread"}" data-notification-id="${item.id}" tabindex="0" role="button" aria-label="${item.read ? "Read" : "Unread"} notification: ${item.title}">
      <span class="notification-icon notification-icon--${item.type}" aria-hidden="true">${item.icon}</span>
      <div class="notification-copy">
        <div class="notification-title-line"><strong class="notification-title">${item.title}</strong></div>
        <p class="notification-description">${item.description}</p>
      </div>
      <div class="notification-meta">
        <time class="notification-time">${item.time}</time>
        <span class="notification-badge ${badgeClass[item.badge]}">${item.badge}</span>
      </div>
    </article>
  `).join("");
  emptyState.hidden = shown.length > 0;
  list.hidden = shown.length === 0;
  document.querySelector("[data-list-summary]").textContent =
    `Showing ${shown.length} of ${notifications.length} notifications`;
  updateCounts();
}

function markRead(row) {
  const item = notifications.find((notification) => notification.id === row.dataset.notificationId);
  if (!item) return;
  item.read = true;
  renderNotifications();
}

document.querySelectorAll("[data-filter-tab]").forEach((tab) => {
  tab.addEventListener("click", () => {
    activeFilter = tab.dataset.filterTab;
    document.querySelectorAll("[data-filter-tab]").forEach((candidate) => {
      const selected = candidate === tab;
      candidate.classList.toggle("is-active", selected);
      candidate.setAttribute("aria-selected", String(selected));
    });
    renderNotifications();
  });
});

list.addEventListener("click", (event) => {
  const row = event.target.closest("[data-notification-id]");
  if (row) markRead(row);
});
list.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const row = event.target.closest("[data-notification-id]");
  if (!row) return;
  event.preventDefault();
  markRead(row);
});
searchInput.addEventListener("input", renderNotifications);
document.querySelector("[data-mark-all-read]").addEventListener("click", () => {
  notifications.forEach((item) => { item.read = true; });
  renderNotifications();
  window.showAppToast("All notifications marked as read.");
});
document.querySelector("[data-load-more]").addEventListener("click", () => {
  window.showAppToast("You’re viewing the latest notifications.");
});
document.querySelector('[aria-label="Help"]').addEventListener("click", () => {
  window.showAppToast("Notifications show grid alerts, information and system updates.");
});
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});

renderNotifications();
