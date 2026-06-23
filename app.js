// app.js - Main Application and PWA Handler for Zen Dashboard

// ==========================================
// 1. Service Worker & Installation Handler
// ==========================================
let deferredPrompt; // Stores the install event

// Register the Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then((registration) => {
        console.log('[PWA] Service Worker registered with scope:', registration.scope);
        updateSWStatus(true);
      })
      .catch((error) => {
        console.error('[PWA] Service Worker registration failed:', error);
        updateSWStatus(false);
      });
  });
} else {
  console.log('[PWA] Service workers are not supported by this browser.');
  updateSWStatus(false);
}

// Function to update the visual SW status badge in the header
function updateSWStatus(isRegistered) {
  const dot = document.getElementById('swStatusDot');
  const text = document.getElementById('swStatusText');
  
  if (isRegistered) {
    dot.className = 'dot online';
    text.textContent = 'Offline Mode Active';
  } else {
    dot.className = 'dot offline';
    text.textContent = 'Offline Unavailable';
  }
}

// Intercept the browser's install prompt
window.addEventListener('beforeinstallprompt', (e) => {
  // Prevent Chrome 67 and earlier from automatically showing the prompt
  e.preventDefault();
  // Stash the event so it can be triggered later.
  deferredPrompt = e;
  // Update UI to notify the user they can install the PWA
  const installBtn = document.getElementById('installBtn');
  installBtn.classList.remove('hidden');
});

// Handle the install button click
document.getElementById('installBtn').addEventListener('click', async () => {
  if (!deferredPrompt) return;
  
  // Show the install prompt
  deferredPrompt.prompt();
  
  // Wait for the user to respond to the prompt
  const { outcome } = await deferredPrompt.userChoice;
  console.log(`[PWA] User response to the install prompt: ${outcome}`);
  
  // We've used the prompt, and can't use it again, discard it
  deferredPrompt = null;
  
  // Hide our install button
  document.getElementById('installBtn').classList.add('hidden');
});

// Listen for successful installation
window.addEventListener('appinstalled', (evt) => {
  console.log('[PWA] Zen Dashboard was successfully installed on the device!');
  document.getElementById('installBtn').classList.add('hidden');
  // Optional: Trigger a notification or custom welcome UI
});


// ==========================================
// 2. Zen Focus Timer (with Web Audio Synth)
// ==========================================
let timerInterval = null;
let totalTime = 25 * 60; // 25 minutes default
let timeLeft = totalTime;
let isRunning = false;
let isBreakMode = false;

const timerTimeDisplay = document.getElementById('timerTime');
const timerLabelDisplay = document.getElementById('timerLabel');
const timerPlayBtn = document.getElementById('timerPlayBtn');
const timerResetBtn = document.getElementById('timerResetBtn');
const timerModeBtn = document.getElementById('timerModeBtn');
const playIcon = document.getElementById('playIcon');
const progressCircle = document.querySelector('.progress-ring__circle');

// SVGs progress ring maths
const radius = progressCircle.r.baseVal.value;
const circumference = 2 * Math.PI * radius;
progressCircle.style.strokeDasharray = `${circumference} ${circumference}`;
progressCircle.style.strokeDashoffset = 0;

function setProgress(percent) {
  const offset = circumference - (percent / 100) * circumference;
  progressCircle.style.strokeDashoffset = offset;
}

function updateTimerDisplay() {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  timerTimeDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  
  // Update circular progress bar
  const percent = ((totalTime - timeLeft) / totalTime) * 100;
  setProgress(percent);
}

function playZenSound() {
  // Use Web Audio API to play a gorgeous synthetic bell/chime!
  // No external assets required. Perfect for self-contained PWA.
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioContext();
    
    // Play a sequence of 3 calming tones (chimes)
    const playChime = (freq, startTime, duration) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);
      
      // Gentle exponential volume decay
      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    const now = ctx.currentTime;
    playChime(523.25, now, 1.5);       // C5
    playChime(659.25, now + 0.25, 1.5); // E5
    playChime(783.99, now + 0.5, 1.5);  // G5
    playChime(1046.50, now + 0.75, 2.0); // C6
  } catch (e) {
    console.error('AudioContext is not supported/allowed in this browser tab context:', e);
  }
}

function toggleTimer() {
  if (isRunning) {
    // Pause
    clearInterval(timerInterval);
    isRunning = false;
    playIcon.textContent = 'play_arrow';
  } else {
    // Start
    isRunning = true;
    playIcon.textContent = 'pause';
    timerInterval = setInterval(() => {
      timeLeft--;
      updateTimerDisplay();
      
      if (timeLeft <= 0) {
        clearInterval(timerInterval);
        isRunning = false;
        playIcon.textContent = 'play_arrow';
        playZenSound();
        
        // Auto-switch mode
        toggleTimerMode(true);
      }
    }, 1000);
  }
}

function toggleTimerMode(autoSwitch = false) {
  // If we were in Focus mode, switch to Break mode (and vice versa)
  isBreakMode = !isBreakMode;
  
  if (isBreakMode) {
    totalTime = 5 * 60; // 5 minute break
    timerLabelDisplay.textContent = 'Time for a Break';
    timerModeBtn.querySelector('span').textContent = 'workspace_premium';
    timerModeBtn.setAttribute('title', 'Switch to Focus Mode');
  } else {
    totalTime = 25 * 60; // 25 minute focus
    timerLabelDisplay.textContent = 'Time to Focus';
    timerModeBtn.querySelector('span').textContent = 'coffee';
    timerModeBtn.setAttribute('title', 'Switch to Break Mode');
  }
  
  resetTimer();
  
  if (autoSwitch) {
    toggleTimer(); // Start the next phase automatically
  }
}

function resetTimer() {
  clearInterval(timerInterval);
  isRunning = false;
  playIcon.textContent = 'play_arrow';
  timeLeft = totalTime;
  updateTimerDisplay();
}

// Timer Event Listeners
timerPlayBtn.addEventListener('click', toggleTimer);
timerResetBtn.addEventListener('click', resetTimer);
timerModeBtn.addEventListener('click', () => toggleTimerMode(false));

// Initial update
updateTimerDisplay();


// ==========================================
// 3. Intention / Task Manager (LocalStorage)
// ==========================================
let tasks = JSON.parse(localStorage.getItem('zen_tasks')) || [
  { id: 1, text: 'Take three deep breaths', completed: false },
  { id: 2, text: 'Plan my daily roadmap', completed: false },
  { id: 3, text: 'Step away from screens for 5 minutes', completed: false }
];

const taskForm = document.getElementById('taskForm');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');

function saveTasks() {
  localStorage.setItem('zen_tasks', JSON.stringify(tasks));
}

function renderTasks() {
  taskList.innerHTML = '';
  tasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = `task-item ${task.completed ? 'completed' : ''}`;
    li.setAttribute('data-id', task.id);
    
    li.innerHTML = `
      <div class="task-left">
        <div class="custom-checkbox">
          <span class="material-symbols-rounded">check</span>
        </div>
        <span class="task-text">${escapeHTML(task.text)}</span>
      </div>
      <button class="btn-delete" title="Delete intention">
        <span class="material-symbols-rounded">delete</span>
      </button>
    `;
    
    // Checkbox click listener
    li.querySelector('.task-left').addEventListener('click', () => {
      toggleTask(task.id);
    });
    
    // Delete button click listener
    li.querySelector('.btn-delete').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteTask(task.id);
    });
    
    taskList.appendChild(li);
  });
}

function addTask(text) {
  const newTask = {
    id: Date.now(),
    text,
    completed: false
  };
  tasks.unshift(newTask); // Add to the top
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map(task => {
    if (task.id === id) {
      return { ...task, completed: !task.completed };
    }
    return task;
  });
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (text) {
    addTask(text);
    taskInput.value = '';
  }
});

// Render initial tasks
renderTasks();


// ==========================================
// 4. Gratitude Journal (LocalStorage)
// ==========================================
let journals = JSON.parse(localStorage.getItem('zen_journals')) || [];

const journalInput = document.getElementById('journalInput');
const saveJournalBtn = document.getElementById('saveJournalBtn');
const journalHistory = document.getElementById('journalHistory');
const charCount = document.getElementById('charCount');

function saveJournals() {
  localStorage.setItem('zen_journals', JSON.stringify(journals));
}

function renderJournals() {
  journalHistory.innerHTML = '';
  
  if (journals.length === 0) {
    journalHistory.innerHTML = `
      <div style="text-align: center; color: var(--text-muted); font-size: 0.9rem; padding: 20px 0;">
        No reflections written yet. Your history is stored safely in your browser cache.
      </div>
    `;
    return;
  }
  
  journals.forEach((entry) => {
    const div = document.createElement('div');
    div.className = 'journal-item';
    
    div.innerHTML = `
      <div class="journal-meta">
        <span class="journal-date">${entry.date}</span>
        <button class="btn-delete journal-delete-btn" data-id="${entry.id}" title="Delete entry">
          <span class="material-symbols-rounded">delete</span>
        </button>
      </div>
      <p class="journal-text">“ ${escapeHTML(entry.text)} ”</p>
    `;
    
    // Wire up delete event
    div.querySelector('.journal-delete-btn').addEventListener('click', (e) => {
      deleteJournal(entry.id);
    });
    
    journalHistory.appendChild(div);
  });
}

function addJournal(text) {
  const options = { month: 'short', day: 'numeric', year: 'numeric' };
  const dateStr = new Date().toLocaleDateString('en-US', options);
  
  const newEntry = {
    id: Date.now(),
    text,
    date: dateStr
  };
  
  journals.unshift(newEntry);
  saveJournals();
  renderJournals();
}

function deleteJournal(id) {
  journals = journals.filter(entry => entry.id !== id);
  saveJournals();
  renderJournals();
}

// Handle keyup character counting
journalInput.addEventListener('input', () => {
  const count = journalInput.value.length;
  charCount.textContent = `${count} character${count === 1 ? '' : 's'}`;
});

// Save journal reflection
saveJournalBtn.addEventListener('click', () => {
  const text = journalInput.value.trim();
  if (text) {
    addJournal(text);
    journalInput.value = '';
    charCount.textContent = '0 characters';
  }
});

// Initial render
renderJournals();


// ==========================================
// Helper Utility Functions
// ==========================================
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}
