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

function getPeriodBounds(period, dateStr){

  const [y, m ,d] = dateStr.split("-").map(Number)
  const base = new Date(y, m-1, d)

  if(period === "day"){

    const start = new Date(y, m-1, d, 0, 0, 0, 0).getTime()
    const end = new Date(y, m-1, d, 23, 59, 59, 999).getTime()
    return {
      start, 
      end,
      label: `Dnevni opseg: ${dateStr}`
    }
  }

  if(period === "week"){

    const dayOfWeek = base.getDay()
    const diffToMonday = dayOfWeek === 0 ? -6: 1 - dayOfWeek
    const monday = new Date(y, m - 1, d + diffToMonday, 0, 0, 0, 0)
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6, 23, 59, 59, 999)

    return{
      start: monday.getTime(),
      end: sunday.getTime(),
      label: `Nedeljni opseg: ${monday.toLocaleDateString("sr-RS")} — ${sunday.toLocaleDateString("sr-RS")}`
    }

  }  

  const start = new Date(y, m - 1, d, 0, 0, 0, 0).getTime()
  const end = new Date(y, m, d, 23, 59, 59, 999).getTime()
  return {
    start,
    end,
    label: `Mesečni opseg: ${base.toLocaleDateString("sr-RS", { month: "long", year: "numeric" })}`
  }

}

function getTaskSecondsInRange(task, startMs, endMs, nowMs){

  let seconds = 0
  let sessionCount = 0
  
  for(const session of task.sessions || []){

    const overlapStart = Math.max(session.startedAt, startMs)
    const overlapEnd = Math.min(session.endedAt, endMs)
    if(overlapEnd > overlapStart){
      seconds += Math.floor((overlapEnd - overlapStart) / 1000)
      sessionCount += 1
    }

  }

  if(task.isRunning && task.activeStartTime){

    const overlapStart = Math.max(task.activeStartTime, startMs)
    const overlapEnd = Math.min(nowMs, endMs)
    if(overlapEnd > overlapStart){
      seconds += Math.floor((overlapEnd - overlapStart) / 1000)
      sessionCount += 1
    }

  }

  return { seconds, sessionCount}
}


function updateActivePeriodButton(){

  periodButtons.forEach((button) => {

    const isSelected = button.dataset.period === activePeriod
    button.classList.toggle("bg-teal-600", isSelected);
    button.classList.toggle("text-white", isSelected);
    button.classList.toggle("text-slate-700", !isSelected);

  })

}

function renderReport(){

  const selectedDate = dateInput.value || getTodayInputValue()
  const {start, end, label} = getPeriodBounds(activePeriod, selectedDate)
  const now = Date.now()
  const tasks = getTasks()

  rangeLabelEl.textContent = label

  let grandTotal = 0
  const rows = []

  for(const task of tasks){

    const {seconds, sessionCount} = getTaskSecondsInRange(task, start, end, now)
    grandTotal += seconds
    if(seconds > 0 || sessionCount > 0){
      rows.push({title: task.title, color: task.color || "#0d9488",  sessionCount, seconds})
    }

  }

  totalTimeEl.textContent = formatTime(grandTotal)

  if(rows.length === 0){
    rowsEl.innerHTML = `
      <tr>
        <td colspan="3" class="py-6 px-4 text-center text-slate-400">
          Nema zabeleženog vremena za izabrani period.
        </td>
      </tr>
    `
    return
  }


  rowsEl.innerHTML = rows.map((row) => 
    `
      <tr>
        <td class="py-3 px-4 font-medium text-slate-900">
          <div class="flex items-center gap-2.5 min-w-0">
            <span
              class="w-3 h-3 rounded-full shrink-0 border border-black/10"
              style="background-color: ${row.color};"
              aria-hidden="true"
            ></span>
            <span class="break-words min-w-0">${row.title}</span>
          </div>
        </td>
        <td class="py-3 px-4 text-slate-500">${row.sessionCount}</td>
        <td class="py-3 px-4 text-right font-mono font-semibold text-teal-700">${formatTime(row.seconds)}</td>
      </tr>
    `
  ).join("")

}

periodButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activePeriod = btn.dataset.period
    updateActivePeriodButton()
    renderReport()
  })
})

dateInput.addEventListener("change", renderReport)

dateInput.value = getTodayInputValue()
updateActivePeriodButton()
renderReport()


















