const STORAGE_KEY = "tt_tasks_v1"

export function getTasks(){

    const saved = localStorage.getItem(STORAGE_KEY)
    return saved ? JSON.parse(saved) : []

}

export function saveTasks(tasks){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}

export function addTask(title, color = "#0d9488"){

    const cleanTitle = title.trim()
    if(!cleanTitle) return getTasks()

    const newTask = {
        id: crypto.randomUUID() ? crypto.randomUUID() : String(Date.now()),
        title: cleanTitle,
        createdAt: Date.now(),
        color: color,
        totalSeconds: 0,
        isRunning: false,
        activeStartTime: null,
        sessions: []
    }

    const tasks = [newTask, ...getTasks()]
    saveTasks(tasks)

    return tasks

}

export function formatTime(seconds){

    const safe = Math.max(0, Math.floor(seconds))
    const h = String(Math.floor(safe / 3600)).padStart(2,"0")
    const m = String(Math.floor((safe % 3600) / 60)).padStart(2,"0")
    const s = String(safe % 60).padStart(2,"0")

    return `${h}:${m}:${s}`;
}

export function getCurrentTaskSeconds(task, now = Date.now()){

    if(!task.isRunning || !task.activeStartTime){
        return task.totalSeconds || 0
    }

    const elapsed = Math.max(0, Math.floor((now - task.activeStartTime) / 1000))
    return (task.totalSeconds || 0) + elapsed
}

function stopSingleTask(task, now){

    if(!task.isRunning || !task.activeStartTime) return task

    const elapsed = Math.max(0, Math.floor((now - task.activeStartTime) / 1000))

    const newSession = {
        startedAt: task.activeStartTime,
        endedAt: now,
        seconds: elapsed
    }

    return{
        ...task,
        totalSeconds: (task.totalSeconds || 0) + elapsed,
        isRunning: false,
        activeStartTime: null,
        sessions: [...(task.sessions || []), newSession] 
    }

}


export function startTimer(taskId){    

    const now = Date.now()
    const tasks = getTasks().map((task) => {

        if(task.id === taskId){
            return {
                ...task,
                isRunning: true,
                activeStartTime: now
            }
        }
        return stopSingleTask(task, now)
    })

    saveTasks(tasks)
    return tasks
        
}

export function stopTimer(taskId){
    const now = Date.now()
    const tasks = getTasks().map((task) => {

        if(task.id !== taskId) return task
        
        return stopSingleTask(task, now)
    })

    saveTasks(tasks)
    return tasks
}




export function deleteTask(taskId){
    const tasks = getTasks().filter((task) => task.id !== taskId)    
    saveTasks(tasks)
    return tasks    
}

export function renameTask(taskId, newTitle){

    const trimmed = newTitle.trim()
    if(!trimmed) return

    const tasks = getTasks()
    const task = tasks.find((task) => task.id === taskId)
    if(!task) return

    task.title = trimmed
    saveTasks(tasks)

}

export function addManualSession(taskId, minutes, dateStr){

    const numMiniutes = Number(minutes)
    if(!Number.isFinite(numMiniutes) || numMiniutes <= 0) return

    const tasks = getTasks()
    const task = tasks.find((t) => t.id === taskId)
    if(!task) return

    const durationSeconds = Math.round(numMiniutes * 60)
    const durationMs = durationSeconds * 1000

    const now = Date.now()
    let endedAt = now

    if(dateStr){
        const [y, m, d] = dateStr.split("-").map(Number)
        const selectedDay = new Date(y, m - 1, d, 12, 0, 0, 0).getTime()
        const todayStart = new Date().setHours(0, 0, 0, 0)
        const todayEnd = new Date().setHours(23, 59, 59, 999)

        endedAt = selectedDay >= todayStart && selectedDay <= todayEnd ? now : selectedDay 
    }

    const startedAt = endedAt - durationMs

    if(!Array.isArray(task.sessions)) {
        task.sessions = []
    }

    task.sessions.push({
        startedAt,
        endedAt,
        seconds: durationSeconds
    })

    task.totalSeconds = (task.totalSeconds || 0) + durationSeconds
    saveTasks(tasks)
}








