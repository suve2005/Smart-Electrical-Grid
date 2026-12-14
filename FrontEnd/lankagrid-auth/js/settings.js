import { auth, onAuthStateChanged } from "./auth.js";
import { updateProfile } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";
import {
  doc,
  getDoc,
  getFirestore,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

const db = getFirestore(auth.app);
const defaults = window.LankaGridMockData.settingsDefaults;
const storageKeys = {
  notifications: "lankagrid-settings-notifications",
  thresholds: "lankagrid-settings-thresholds",
  display: "lankagrid-settings-display",
};

const saveButton = document.querySelector("[data-save-settings]");
const cancelButton = document.querySelector("[data-cancel-settings]");
const saveStatus = document.querySelector("[data-save-status]");
const profileStatus = document.querySelector("[data-profile-status]");
const authMessage = document.querySelector("[data-profile-auth-message]");
const profileName = document.querySelector("[data-profile-name]");
const profileEmail = document.querySelector("[data-profile-email]");
const profileRole = document.querySelector("[data-profile-role]");

let activeTab = "profile";
let currentUser = null;
let profileDocumentExists = false;
let profileLoaded = false;
let profileOriginalName = "";
let saveInProgress = false;
let profileRequestId = 0;
let localSettings = loadLocalSettings();
if (window.LankaGridTheme) {
  localSettings.display.theme = window.LankaGridTheme.getTheme();
}

function setStatus(element, message, kind = "") {
  element.textContent = message;
  element.classList.toggle("is-success", kind === "success");
  element.classList.toggle("is-error", kind === "error");
  element.classList.toggle("is-warning", kind === "warning");
}

function readStoredSettings(group) {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKeys[group]) || "null");
    if (!stored || typeof stored !== "object" || Array.isArray(stored)) return {};
    return stored;
  } catch {
    return {};
  }
}

function loadLocalSettings() {
  return {
    notifications: { ...defaults.notifications, ...readStoredSettings("notifications") },
    thresholds: { ...defaults.thresholds, ...readStoredSettings("thresholds") },
    display: { ...defaults.display, ...readStoredSettings("display") },
  };
}

function populateSettings() {
  document.querySelectorAll("[data-setting]").forEach((input) => {
    const [group, key] = input.dataset.setting.split(".");
    const value = localSettings[group][key];
    if (input.type === "checkbox") input.checked = Boolean(value);
    else input.value = String(value);
  });
}

function syncThemeSetting(event) {
  const theme = event.detail?.theme;
  if (theme !== "dark" && theme !== "light") return;
  localSettings.display.theme = theme;
  const selector = document.querySelector('[data-setting="display.theme"]');
  if (selector) selector.value = theme;
}

function setProfileAvailability() {
  const canEdit = Boolean(currentUser && profileDocumentExists && profileLoaded && !saveInProgress);
  profileName.disabled = !canEdit;
  saveButton.disabled = saveInProgress || (activeTab === "profile" && !canEdit);
}

function clearValidation() {
  document.querySelectorAll(".field-error").forEach((field) => { field.textContent = ""; });
}

function clearPasswordFields() {
  document.querySelectorAll("[data-password-current], [data-password-new], [data-password-confirm]")
    .forEach((input) => { input.value = ""; });
}

function setActiveTab(tabId) {
  activeTab = tabId;
  document.querySelectorAll("[data-settings-tab]").forEach((tab) => {
    const selected = tab.dataset.settingsTab === tabId;
    tab.classList.toggle("is-active", selected);
    tab.setAttribute("aria-selected", String(selected));
  });
  document.querySelectorAll("[data-settings-pane]").forEach((pane) => {
    pane.hidden = pane.dataset.settingsPane !== tabId;
  });
  setStatus(saveStatus, "");
  clearValidation();
  setProfileAvailability();
}

function presentProfileError(error) {
  if (error?.code === "permission-denied" || error?.code === "firestore/permission-denied") {
    return "Firestore denied the profile operation. Check the users/{uid} rules; no success was reported.";
  }
  if (error?.code === "unavailable" || error?.code === "firestore/unavailable") {
    return "Firestore is unavailable. Check your connection and try again.";
  }
  return error?.message || "Could not load or update your Firestore profile.";
}

function roleLabel(role) {
  const labels = {
    "grid-operator": "Grid Operator",
    engineer: "Engineer",
    analyst: "Analyst",
    viewer: "Viewer",
  };
  return labels[role] || (typeof role === "string" && role ? role : "Not set");
}

async function loadProfile(user) {
  const requestId = ++profileRequestId;
  currentUser = user;
  profileLoaded = false;
  profileDocumentExists = false;
  profileName.value = "";
  profileEmail.value = user?.email || "";
  profileRole.value = "Not available";
  authMessage.hidden = Boolean(user);
  setStatus(profileStatus, user ? "Loading profile from Firestore…" : "");
  setProfileAvailability();
  if (!user) return;

  try {
    const profileRef = doc(db, "users", user.uid);
    const snapshot = await getDoc(profileRef);
    if (requestId !== profileRequestId) return;
    profileLoaded = true;
    if (!snapshot.exists()) {
      setStatus(
        profileStatus,
        "No Firestore profile document was found. Registration currently stores profile data through FastAPI, not Firestore.",
        "warning",
      );
      setProfileAvailability();
      return;
    }

    profileDocumentExists = true;
    const data = snapshot.data();
    profileName.value = typeof data.name === "string" ? data.name : (user.displayName || "");
    profileOriginalName = typeof data.name === "string" ? data.name : "";
    profileEmail.value = typeof data.email === "string" ? data.email : (user.email || "Not set");
    profileRole.value = roleLabel(data.role);
    const missingFields = ["name", "email", "role"].filter((field) => !(field in data));
    setStatus(
      profileStatus,
      missingFields.length
        ? `Profile loaded; missing fields: ${missingFields.join(", ")}.`
        : "Profile loaded from Firestore.",
      missingFields.length ? "warning" : "",
    );
    setProfileAvailability();
  } catch (error) {
    if (requestId !== profileRequestId) return;
    profileLoaded = true;
    setStatus(profileStatus, presentProfileError(error), "error");
    setProfileAvailability();
  }
}

function validateProfile() {
  const name = profileName.value.trim();
  const error = document.querySelector("[data-profile-name-error]");
  error.textContent = "";
  if (!name) error.textContent = "Enter your name.";
  else if (name.length > 80) error.textContent = "Name must be 80 characters or fewer.";
  return !error.textContent;
}

function validateThresholds() {
  let valid = true;
  const values = {};
  const bounds = {
    minimumVoltage: [0.5, 1.5],
    maximumVoltage: [0.5, 1.5],
    phaseImbalanceLimit: [0, 100],
    transformerLoadingLimit: [1, 100],
  };
  Object.entries(bounds).forEach(([key, [minimum, maximum]]) => {
    const input = document.querySelector(`[data-setting="thresholds.${key}"]`);
    const error = document.querySelector(`[data-error-for="${key}"]`);
    const value = Number(input.value);
    error.textContent = "";
    if (input.value.trim() === "" || !Number.isFinite(value) || value < minimum || value > maximum) {
      error.textContent = `Enter a value from ${minimum} to ${maximum}.`;
      valid = false;
    } else {
      values[key] = value;
    }
  });
  if (valid && values.minimumVoltage >= values.maximumVoltage) {
    document.querySelector('[data-error-for="maximumVoltage"]').textContent =
      "Maximum voltage must be greater than minimum voltage.";
    valid = false;
  }
  return { valid, values };
}

function readGroupValues(group) {
  const values = {};
  document.querySelectorAll(`[data-setting^="${group}."]`).forEach((input) => {
    const key = input.dataset.setting.slice(group.length + 1);
    values[key] = input.type === "checkbox" ? input.checked : input.value;
  });
  return values;
}

function validatePasswordForm() {
  const current = document.querySelector("[data-password-current]").value;
  const next = document.querySelector("[data-password-new]").value;
  const confirm = document.querySelector("[data-password-confirm]").value;
  const errors = {
    passwordCurrent: current ? "" : "Enter your current password.",
    passwordNew: next.length >= 8 ? "" : "Use at least 8 characters for the new password.",
    passwordConfirm: confirm && confirm === next ? "" : "The confirmation does not match.",
  };
  Object.entries(errors).forEach(([key, message]) => {
    document.querySelector(`[data-error-for="${key}"]`).textContent = message;
  });
  return Object.values(errors).every((message) => !message);
}

async function saveProfile() {
  if (!currentUser || !profileDocumentExists || !profileLoaded || !validateProfile()) return;
  const name = profileName.value.trim();
  const changedFields = {};
  if (name !== profileOriginalName) changedFields.name = name;
  if (Object.keys(changedFields).length === 0) {
    setStatus(saveStatus, "No profile changes to save.", "warning");
    return;
  }

  saveInProgress = true;
  setProfileAvailability();
  setStatus(saveStatus, "Saving profile…");
  let firestoreWriteSucceeded = false;
  try {
    await updateDoc(doc(db, "users", currentUser.uid), changedFields);
    firestoreWriteSucceeded = true;
    profileOriginalName = name;
    if (Object.hasOwn(changedFields, "name")) {
      await updateProfile(currentUser, { displayName: changedFields.name });
    }
    setStatus(profileStatus, "Profile loaded from Firestore.");
    setStatus(saveStatus, "Saved.", "success");
    window.showAppToast("Profile saved.");
  } catch (error) {
    setStatus(
      saveStatus,
      firestoreWriteSucceeded
        ? "Firestore profile was updated, but Firebase Auth display name could not be updated. Reload to verify the profile."
        : presentProfileError(error),
      "error",
    );
  } finally {
    saveInProgress = false;
    setProfileAvailability();
  }
}

function saveLocalGroup(group) {
  let values;
  if (group === "thresholds") {
    const result = validateThresholds();
    if (!result.valid) return;
    values = result.values;
  } else {
    values = readGroupValues(group);
  }

  try {
    localStorage.setItem(storageKeys[group], JSON.stringify(values));
    localSettings[group] = { ...localSettings[group], ...values };
    setStatus(saveStatus, "Saved on this device.", "success");
    window.showAppToast("Settings saved on this device.");
  } catch {
    setStatus(saveStatus, "Could not save settings in this browser. Check local storage permissions.", "error");
  }
}

document.addEventListener("lg-theme-change", syncThemeSetting);
document.querySelector('[data-setting="display.theme"]').addEventListener("change", (event) => {
  window.LankaGridTheme?.setTheme(event.currentTarget.value);
});

document.querySelectorAll("[data-settings-tab]").forEach((tab) => {
  tab.id = `tab-${tab.dataset.settingsTab}`;
  document.querySelector(`[data-settings-pane="${tab.dataset.settingsTab}"]`)
    .setAttribute("aria-labelledby", tab.id);
  tab.addEventListener("click", () => setActiveTab(tab.dataset.settingsTab));
});

saveButton.addEventListener("click", async () => {
  clearValidation();
  setStatus(saveStatus, "");
  if (activeTab === "profile") {
    await saveProfile();
  } else if (activeTab === "notifications" || activeTab === "thresholds" || activeTab === "display") {
    saveLocalGroup(activeTab);
  } else if (activeTab === "security") {
    if (!validatePasswordForm()) return;
    clearPasswordFields();
    setStatus(saveStatus, "Password changes are not enabled. Password was not saved.", "warning");
  }
});

cancelButton.addEventListener("click", () => {
  clearValidation();
  setStatus(saveStatus, "Changes discarded.", "warning");
  if (activeTab === "profile") {
    profileName.value = profileOriginalName || currentUser?.displayName || "";
  } else if (activeTab === "notifications" || activeTab === "thresholds" || activeTab === "display") {
    localSettings = loadLocalSettings();
    localSettings.display.theme = window.LankaGridTheme?.getTheme() || "dark";
    populateSettings();
  } else {
    clearPasswordFields();
  }
});

profileName.addEventListener("input", validateProfile);
populateSettings();
setActiveTab(activeTab);

onAuthStateChanged(auth, (user) => {
  loadProfile(user);
}, (error) => {
  profileLoaded = true;
  setStatus(profileStatus, presentProfileError(error), "error");
  setProfileAvailability();
});
