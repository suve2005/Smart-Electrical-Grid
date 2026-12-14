window.LankaGridMockData = {
  notifications: [
    {
      id: "n-104", type: "alert", icon: "⚡", title: "Voltage deviation detected",
      description: "Voltage on Feeder F-12 has dropped below the 0.95 p.u. operating threshold.",
      time: "2 min ago", badge: "Critical", read: false,
    },
    {
      id: "n-103", type: "alert", icon: "◉", title: "Transformer T-04 nearing capacity",
      description: "Current load has reached 92% of rated capacity. Review the evening demand forecast.",
      time: "18 min ago", badge: "Warning", read: false,
    },
    {
      id: "n-102", type: "info", icon: "↗", title: "Simulation completed successfully",
      description: "Load-balancing scenario “Colombo North · Peak 18:00” is ready for review.",
      time: "46 min ago", badge: "Info", read: false,
    },
    {
      id: "n-101", type: "update", icon: "✓", title: "Digital twin data synchronised",
      description: "All 128 grid assets are up to date with the latest telemetry snapshot.",
      time: "1 hour ago", badge: "System", read: true,
    },
    {
      id: "n-100", type: "info", icon: "◎", title: "Maintenance window scheduled",
      description: "Substation Kotte maintenance is planned for 22:00–23:30 tonight.",
      time: "2 hours ago", badge: "Info", read: true,
    },
    {
      id: "n-099", type: "update", icon: "↻", title: "Network model updated",
      description: "The Western Province network model now includes 3 recently commissioned assets.",
      time: "Yesterday", badge: "Update", read: true,
    },
    {
      id: "n-098", type: "alert", icon: "⌁", title: "Reactive power above threshold",
      description: "Reactive power at Galle substation briefly exceeded the configured limit.",
      time: "Yesterday", badge: "Resolved", read: true,
    },
  ],
  simulationResults: [
    { bus: "Bus 01 · Colombo North", before: "0.928", after: "0.991", change: "+6.8%", status: "Within limit" },
    { bus: "Bus 04 · Kelaniya", before: "0.941", after: "0.986", change: "+4.8%", status: "Within limit" },
    { bus: "Bus 08 · Ragama", before: "0.952", after: "0.984", change: "+3.4%", status: "Within limit" },
    { bus: "Bus 12 · Wattala", before: "0.936", after: "0.979", change: "+4.6%", status: "Within limit" },
    { bus: "Bus 16 · Ja-Ela", before: "0.961", after: "0.988", change: "+2.8%", status: "Within limit" },
  ],
  reportTypes: [
    { id: "reliability", label: "Reliability (SAIDI, SAIFI, CAIDI)" },
    { id: "voltage", label: "Voltage Violations" },
    { id: "losses", label: "Power Losses" },
    { id: "loading", label: "Feeder Loading" },
    { id: "simulation", label: "Simulation Results" },
  ],
  reports: [
    {
      id: "report-501", name: "Western Province Reliability — November",
      type: "reliability", periodStart: "2026-11-01", periodEnd: "2026-11-30",
      created: "2026-12-02", status: "Ready",
      figures: [{ label: "SAIDI", value: "1.42 h/customer" }, { label: "SAIFI", value: "0.83 interruptions/customer" }, { label: "CAIDI", value: "1.71 h/interruption" }],
      chart: [{ label: "Aug", value: 48 }, { label: "Sep", value: 58 }, { label: "Oct", value: 43 }, { label: "Nov", value: 67 }],
    },
    {
      id: "report-500", name: "Voltage Violations — Colombo North",
      type: "voltage", periodStart: "2026-12-01", periodEnd: "2026-12-14",
      created: "2026-12-14", status: "Ready",
      figures: [{ label: "Violation events", value: "12" }, { label: "Buses affected", value: "5" }, { label: "Minimum voltage", value: "0.928 p.u." }],
      chart: [{ label: "Mon", value: 32 }, { label: "Tue", value: 57 }, { label: "Wed", value: 42 }, { label: "Thu", value: 72 }, { label: "Fri", value: 49 }],
    },
    {
      id: "report-499", name: "Feeder Loading Summary — Western",
      type: "loading", periodStart: "2026-12-01", periodEnd: "2026-12-07",
      created: "2026-12-09", status: "Ready",
      figures: [{ label: "Feeders monitored", value: "34" }, { label: "Peak loading", value: "92%" }, { label: "Overloaded feeders", value: "2" }],
      chart: [{ label: "F-04", value: 55 }, { label: "F-08", value: 76 }, { label: "F-12", value: 92 }, { label: "F-16", value: 63 }],
    },
    {
      id: "report-498", name: "Network Power Losses — November",
      type: "losses", periodStart: "2026-11-01", periodEnd: "2026-11-30",
      created: "2026-12-04", status: "Ready",
      figures: [{ label: "Energy delivered", value: "48.2 GWh" }, { label: "Technical losses", value: "6.4%" }, { label: "Loss reduction", value: "0.3%" }],
      chart: [{ label: "Aug", value: 69 }, { label: "Sep", value: 61 }, { label: "Oct", value: 57 }, { label: "Nov", value: 51 }],
    },
    {
      id: "report-497", name: "Peak Load Scenario Results",
      type: "simulation", periodStart: "2026-12-10", periodEnd: "2026-12-10",
      created: "2026-12-10", status: "Ready",
      figures: [{ label: "Buses analysed", value: "5" }, { label: "Voltage violations", value: "0" }, { label: "Simulation duration", value: "4.2 seconds" }],
      chart: [{ label: "Before", value: 52 }, { label: "After", value: 84 }],
    },
  ],
  scheduledReports: [
    { name: "Weekly feeder loading", nextRun: "2026-12-21" },
    { name: "Monthly reliability", nextRun: "2027-01-01" },
  ],
  settingsDefaults: {
    notifications: {
      voltageViolations: true,
      faults: true,
      phaseImbalance: false,
      simulationCompleted: true,
      emailAlerts: false,
    },
    thresholds: {
      minimumVoltage: 0.95,
      maximumVoltage: 1.05,
      phaseImbalanceLimit: 3,
      transformerLoadingLimit: 90,
    },
    display: {
      timeFormat: "24",
      analyticsRange: "7d",
      refreshInterval: "60",
      theme: "dark",
    },
  },
};
