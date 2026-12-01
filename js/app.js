import { addManualSession, addTask, deleteTask, formatTime, getCurrentTaskSeconds, getTasks, renameTask, startTimer, stopTimer } from "./storage.js";


const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const container = document.getElementById("tasks-container");
const colorInput = document.getElementById("task-color");
const defaultTitle = document.title


function getTodayDateString(){
    const now = new Date()
    const y = now.getFullYear()
    const m = String(now.getMonth() + 1).padStart(2, "0")
    const d = String(now.getDate()).padStart(2, "0")
    return `${y}-${m}-${d}`;
}

function updateDocumentTitle(tasks, now = Date.now()){

    const runningTask = tasks.find((task) => task.isRunning)

    if(!runningTask){
        document.title = defaultTitle
        return
    }

    const seconds = getCurrentTaskSeconds(runningTask, now)
    document.title = `${formatTime(seconds)} - ${runningTask.title}`

}

function render() {

    const tasks = getTasks()
    const now = Date.now()

    if (tasks.length === 0) {
        container.innerHTML = `
            <p class="text-center text-sm text-slate-400 bg-white border border-dashed border-slate-200 rounded-xl p-6">
                Još uvek nema zadataka. Unesi prvi zadatak iznad!
            </p>
            `;
        return;
    }


    container.innerHTML = tasks.map((task) => {

        const seconds = getCurrentTaskSeconds(task, now)
        const taskColor = task.color || "#0d9488"; 

        return `

           <div class="bg-white border border-slate-200 rounded-xl p-4">
                <div class="flex items-center justify-between">
                    <div class="min-w-0 flex-1 pr-3 flex items-center gap-3">
                        <span
                            class="w-3.5 h-3.5 rounded-full shrink-0 border border-black/10"
                            style="background-color: ${taskColor};"
                            aria-hidden="true"
                        ></span>
                        <div class="min-w-0 flex-1">
                            <h2 class="font-semibold text-slate-900 break-words">${task.title}</h2>
                            <p data-time-id="${task.id}" class="font-mono text-lg text-teal-600 font-bold">
                                ${formatTime(seconds)}
                            </p>
                        </div>
                    </div>

                    <div class="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            data-action="${task.isRunning ? "stop" : "start"}"
                            data-id="${task.id}"
                            class="px-3.5 py-1.5 rounded-lg text-sm font-semibold text-white cursor-pointer ${
                                task.isRunning ? "bg-amber-600 hover:bg-amber-700" : "bg-teal-600 hover:bg-teal-700"
                            }"
                        >
                            ${task.isRunning ? "Stop" : "Start"}
                        </button>

                        <button
                            type="button"
                            data-action="rename"
                            data-id="${task.id}"
                            class="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-sm font-medium cursor-pointer"
                        >
                            Izmeni
                        </button>

                        <button
                            type="button"
                            data-action="delete"
                            data-id="${task.id}"
                            class="px-3 py-1.5 rounded-lg border border-rose-200 hover:bg-rose-50 text-rose-600 text-sm font-medium cursor-pointer"
                        >
                            Obriši
                        </button>
                    </div>
                </div>

                <div data-role="rename-box" data-id="${task.id}" class="hidden mt-3 pt-3 border-t border-slate-100 space-y-2">
                    <div class="flex flex-col sm:flex-row gap-2">
                        <input
                            type="text"
                            data-role="rename-input"
                            data-id="${task.id}"
                            value="${task.title.replace(/"/g, "&quot;")}"
                            placeholder="Naziv zadatka"
                            class="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />

                        <input
                            type="number"
                            min="0"
                            step="1"
                            placeholder="+ Minuti (opciono)"
                            data-role="extra-minutes"
                            data-id="${task.id}"
                            class="w-full sm:w-40 px-3 py-1.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />

                        <input
                            type="date"
                            value="${getTodayDateString()}"
                            data-role="extra-date"
                            data-id="${task.id}"
                            class="px-3 py-1.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                    </div>

                    <div class="flex justify-end gap-2">
                        <button
                            type="button"
                            data-action="confirm-rename"
                            data-id="${task.id}"
                            class="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium cursor-pointer"
                        >
                            Sačuvaj
                        </button>

                        <button
                            type="button"
                            data-action="cancel-rename"
                            data-id="${task.id}"
                            class="px-3 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-sm font-medium cursor-pointer"
                        >
                            Otkaži
                        </button>
                    </div>
                </div>

                <div data-role="delete-box" data-id="${task.id}" class="hidden mt-3 pt-3 border-t border-rose-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-rose-50/60 p-3 rounded-lg">
                    <span class="text-sm text-rose-700">
                        Obrisati zadatak <strong>${task.title}</strong>?
                    </span>

                    <div class="flex gap-2">
                        <button
                            type="button"
                            data-action="confirm-delete"
                            data-id="${task.id}"
                            class="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium cursor-pointer"
                        >
                            Obriši
                        </button>

                        <button
                            type="button"
                            data-action="cancel-delete"
                            data-id="${task.id}"
                            class="px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-sm font-medium cursor-pointer"
                        >
                            Otkaži
                        </button>
                    </div>
                </div>
            </div>
        
        `

    }).join("")


    updateDocumentTitle(tasks, now)
}


form.addEventListener("submit", (e) => {
    e.preventDefault()

    addTask(input.value, colorInput ? colorInput.value : "#0d9488")
    input.value = ""
    input.focus()
    render()
})


setInterval(() => {
    const tasks = getTasks()
    const now = Date.now()

    tasks.forEach((task) => {
        const timeEl = container.querySelector(`[data-time-id="${task.id}"]`)
        if (timeEl) {
            timeEl.textContent = formatTime(getCurrentTaskSeconds(task, now))
        }
    })

    updateDocumentTitle(tasks, now)
}, 1000);

function toggleTaskBox(taskId, role, show) {
    const box = container.querySelector(`div[data-role="${role}"][data-id="${taskId}"]`)
    if (!box) return
    box.classList.toggle("hidden", !show)
}

container.addEventListener("click", (e) => {

    const btn = e.target.closest("button[data-action]")
    if (!btn) return

    const { action, id } = btn.dataset
    if (action === "start") {
        startTimer(id)
        render()
    }

    else if (action === "stop") {
        stopTimer(id)
        render()

    }

    else if (action === "rename") {
        toggleTaskBox(id, "delete-box", false)
        toggleTaskBox(id, "rename-box", true)

        const renameInput = container.querySelector(`input[data-role="rename-input"][data-id="${id}"]`)

        if (renameInput) {
            renameInput.focus()
            renameInput.select()
        }

    } else if (action === "cancel-rename") {
        toggleTaskBox(id, "rename-box", false)
    } else if (action === "confirm-rename") {
        const extraMinutes = container.querySelector(`input[data-role="extra-minutes"][data-id="${id}"]`);
        const extraDate = container.querySelector(`input[data-role="extra-date"][data-id="${id}"]`);

        const renameInput = container.querySelector(`input[data-role="rename-input"][data-id="${id}"]`)
        if (renameInput) {
            renameTask(id, renameInput.value)
        }

        const minutesVal = extraMinutes ? Number(extraMinutes.value) : 0
        if(minutesVal > 0){
            addManualSession(id, extraMinutes.value, extraDate ? extraDate.value : "")
        }

        render()
    }

    else if (action === "delete") {
        toggleTaskBox(id, "delete-box", true)
        toggleTaskBox(id, "rename-box", false)

    } else if (action === "cancel-delete") {
        toggleTaskBox(id, "delete-box", false)
    } else if (action === "confirm-delete") {
        deleteTask(id)
        render()
    }
})


document.addEventListener("visibilitychange", () => {
    if(!document.hidden){
        const now = Date.now()
        const tasks = getTasks()

        tasks.forEach((task) => {
            const timeEl = document.querySelector(`[data-time-id="${task.id}"]`)
            if(timeEl){
                timeEl.textContent = formatTime(getCurrentTaskSeconds(task, now))
            }
        })

        updateDocumentTitle(tasks, now)
    }
})


render()




























