import { formatTime, getCurrentTaskSeconds, getTasks } from "./storage.js";

const periodButtons = document.querySelectorAll(".period-btn");
const dateInput = document.getElementById("report-date");
const totalTimeEl = document.getElementById("total-period-time");
const rangeLabelEl = document.getElementById("range-label");
const rowsEl = document.getElementById("report-rows");

let activePeriod = "day"; // Podrazumevano: "day", "week" ili "month"

function getTodayInputValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}