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
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDay() + 6, 23, 59, 59, 999)

    return{
      start: monday,
      end: sunday,
      label: `Nedeljni opseg: ${monday.toLocaleDateString("sr-RS")} — ${sunday.toLocaleDateString("sr-RS")}`
    }

  }  

  const start = new Date(y, m - 1, d, 0, 0, 0, 0).getTime()
  const end = new Date(y, m - 1, d, 23, 59, 59, 999).getTime()
  return {
    start,
    end,
    label: `Mesečni opseg: ${base.toLocaleDateString("sr-RS", { month: "long", year: "numeric" })}`
  }

}

function getTaskSecondsInRande(task, startMs, endMs, nowMs){

  let seconds = 0
  let sessionCount = 0
  
  for(const session of task.session || []){

    const overlapStart = Math.max(session.startedAt, startMs)
    const overlapEnd = Math.min(session.endedAt, endMs)
    if(overlapEnd > overlapStart){
      seconds += Math.floor((overlapEnd - overlapStart) / 1000)
      sessionCount += 1
    }

  }

  if(task.isRunning || task.activeStartTime){

    const overlapStart = Math.max(task.activeStartTime, startMs)
    const overlapEnd = Math.min(nowMs, endMs)
    if(overlapEnd > overlapStart){
      seconds += Math.floor((overlapEnd - overlapStart) / 1000)
      sessionCount += 1
    }

  }

  return { seconds, sessionCount}
}
