/**
 * Tower of Hanoi - Structural Implementation
 */

// --- MANDATORY STATE ---
let rods = {
    A: [3, 2, 1],
    B: [],
    C: []
};

let selectedRod = null;
let totalDisks = 3;
let moveCount = 0;
let timerStarted = false;
let timeElapsed = 0;
let timerInterval = null;
let sessionIndex = -1; // To track current game record

const MOVE_LIMITS = {
    3: 9,
    4: 18,
    5: 27
};

// --- INITIALIZATION ---
window.onload = () => {
    // Attach click events precisely to rod elements
    ["A", "B", "C"].forEach(id => {
        const el = document.getElementById(id);
        el.addEventListener("click", () => handleRodClick(id));
    });
    renderRods();
    initializeSession();
    updateRulesText();
    showRules("GAME RULES");
};

// --- SESSION TRACKING ---
function initializeSession() {
    const username = localStorage.getItem("username") || "Guest";
    let users = JSON.parse(localStorage.getItem("users")) || [];
    
    // Create new session entry
    const newSession = {
        username: username,
        completed: false,
        moves: 0,
        time: "00:00",
        timestamp: new Date().toISOString()
    };
    
    users.push(newSession);
    sessionIndex = users.length - 1;
    localStorage.setItem("users", JSON.stringify(users));
}

// --- MAIN LOGIC (EXACT IMPLEMENTATION) ---
function handleRodClick(rodName) {
    // Step 1: If no rod selected → select it
    if (selectedRod === null) {
        if (rods[rodName].length === 0) return; // cannot select empty rod

        selectedRod = rodName;
        highlightRod(rodName);
        return;
    }

    // Step 2: If same rod clicked → deselect
    if (selectedRod === rodName) {
        selectedRod = null;
        removeHighlight();
        return;
    }

    // Step 3: Attempt move
    let from = selectedRod;
    let to = rodName;

    let fromRod = rods[from];
    let toRod = rods[to];

    let movingDisk = fromRod[fromRod.length - 1];
    let topDest = toRod[toRod.length - 1];

    // VALID MOVE
    if (!topDest || movingDisk < topDest) {
        toRod.push(fromRod.pop());
        moveCount++;
        document.getElementById('move-count').textContent = moveCount;

        if (!timerStarted) startTimer();

        renderRods();
        updateSession(false); // Update move count during gameplay
        
        // CHECK MOVE LIMIT
        if (moveCount >= MOVE_LIMITS[totalDisks]) {
            setTimeout(() => {
                showMaxMovesOverlay();
            }, 300);
            return;
        }

        checkWin();
    } else {
        // INVALID MOVE
        shakeRod(to);
    }

    selectedRod = null;
    removeHighlight();
}

// --- RENDER FUNCTION ---
function renderRods() {
    ["A", "B", "C"].forEach(rod => {
        let rodDiv = document.getElementById(rod);
        rodDiv.innerHTML = "";

        rods[rod].forEach(size => {
            let disk = document.createElement("div");
            disk.className = "disk disk-" + size;
            // No need for inner text to keep it clean, but class handles size
            rodDiv.appendChild(disk);
        });
    });
}

// --- VISUAL FEEDBACK ---
function highlightRod(rod) {
    document.getElementById(rod).classList.add("selected");
}

function removeHighlight() {
    document.querySelectorAll(".rod").forEach(r => r.classList.remove("selected"));
}

function shakeRod(rod) {
    const el = document.getElementById(rod);
    el.classList.add("shake");
    setTimeout(() => el.classList.remove("shake"), 300);
}

// --- WIN CONDITION ---
function checkWin() {
    if (rods.C.length === totalDisks) {
        clearInterval(timerInterval);
        
        // Update Session to Completed
        updateSession(true);

        setTimeout(() => {
            alert("🎉 You solved it in " + moveCount + " moves!");
        }, 100);
    }
}

function updateSession(isCompleted) {
    if (sessionIndex === -1) return;
    
    let users = JSON.parse(localStorage.getItem("users")) || [];
    if (users[sessionIndex]) {
        users[sessionIndex].completed = isCompleted;
        users[sessionIndex].moves = moveCount;
        users[sessionIndex].time = document.getElementById('timer').textContent;
        localStorage.setItem("users", JSON.stringify(users));
    }
}

// --- TIMER ---
function startTimer() {
    timerStarted = true;
    timerInterval = setInterval(() => {
        timeElapsed++;
        let m = String(Math.floor(timeElapsed / 60)).padStart(2, '0');
        let s = String(timeElapsed % 60).padStart(2, '0');
        document.getElementById('timer').textContent = `${m}:${s}`;
    }, 1000);
}

// --- RESET ---
function resetGame() {
    // Re-initialize based on current totalDisks
    rods = { A: [], B: [], C: [] };
    for (let i = totalDisks; i > 0; i--) rods.A.push(i);
    
    selectedRod = null;
    moveCount = 0;
    timerStarted = false;
    timeElapsed = 0;
    clearInterval(timerInterval);
    
    document.getElementById('move-count').textContent = '0';
    document.getElementById('timer').textContent = '00:00';
    
    renderRods();
    removeHighlight();
}

// --- HELPERS ---
function changeDifficulty(val) {
    totalDisks = parseInt(val);
    updateRulesText();
    resetGame();
    // Show rules again when difficulty changes
    showRules("GAME RULES");
}

function updateRulesText() {
    const limit = MOVE_LIMITS[totalDisks];
    const ruleElement = document.getElementById('move-limit-rule');
    if (ruleElement) {
        ruleElement.innerHTML = `<span class="step">4</span> For ${totalDisks} disks, only ${limit} moves are available.`;
    }
}

function showRules(title) {
    const overlay = document.getElementById('rules-overlay');
    const titleEl = document.getElementById('rules-title');
    overlay.classList.remove('hidden');
    overlay.classList.remove('max-moves-reached');
    titleEl.textContent = title;
}

function showMaxMovesOverlay() {
    const overlay = document.getElementById('rules-overlay');
    const titleEl = document.getElementById('rules-title');
    overlay.classList.remove('hidden');
    overlay.classList.add('max-moves-reached');
    titleEl.textContent = "MAXIMUM MOVES REACHED";
    
    // Stop timer
    clearInterval(timerInterval);
    timerStarted = false;
}

window.closeRules = () => {
    document.getElementById('rules-overlay').classList.add('hidden');
    if (document.getElementById('rules-title').textContent === "MAXIMUM MOVES REACHED") {
        resetGame();
    }
};
