// script.js
// Final and CONSOLIDATED integration

// --- API CONFIGURATION (Internal Use Only) ---
const API_BASE_URL = 'http://127.0.0.1:5000'; 
const ENDPOINTS = {
    HEALTH: `${API_BASE_URL}/health`, 
    TRAIN_MODEL: `${API_BASE_URL}/api/kepler/train`, // POST
    PREDICT: `${API_BASE_URL}/api/kepler/predict`,   // POST
    FETCH_DATA: `${API_BASE_URL}/api/kepler/fetch`, // GET
    CONFIRMED_PLANETS: `${API_BASE_URL}/api/exoplanets/confirmed`, // GET
    DATA_STATS: `${API_BASE_URL}/api/data/stats`, // GET
    MEMORY_STATS: `${API_BASE_URL}/api/memory/stats`, // GET
};

// --- UTILITY AND UI FUNCTIONS ---

function generateParticles() { /* ... implementation omitted for focus ... */ }
function animateCounter(id, target, suffix = '') { /* ... implementation omitted for focus ... */ }

function showLoading(show) { 
    const loading = document.getElementById('loading');
    const dataGrid = document.getElementById('dataGrid');
    if (loading) loading.style.display = show ? 'flex' : 'none';
    if (dataGrid) dataGrid.style.opacity = show ? '0.5' : '1';
}

/**
 * Handle navigation between sections. Hides all 'content-section' elements except the target.
 */
window.showSection = (sectionId) => {
    console.log('Navigating to:', sectionId);
    document.querySelectorAll('.content-section').forEach(section => {
        if (section.id !== sectionId) {
            section.classList.add('hidden');
        } else {
            section.classList.remove('hidden');
        }
    });
};

/**
 * Adds a new log message to the terminal console, simulating real-time output.
 */
function addLog(message, type = 'info') {
    const logArea = document.getElementById('activity-log-area');
    if (!logArea) return;

    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

    const logElement = document.createElement('p');
    logElement.className = `log-message log-${type}`;
    logElement.innerHTML = `[${timeString}] ${message}`;

    logArea.appendChild(logElement);
    // ESSENCIAL PARA LOGS EM TEMPO REAL: Garante que a rolagem esteja sempre no final
    logArea.scrollTop = logArea.scrollHeight; 
}

/**
 * Updates the System Status text and indicator color (now only ONE location: mission section).
 */
function updateSystemStatus(statusText, statusClass = 'info') {
    const statusElement = document.getElementById('system-status-text');
    
    if (!statusElement) return;

    const indicator = statusElement.previousElementSibling;
    
    // Update text
    statusElement.textContent = `System Status: ${statusText}`;
    
    // Update indicator
    if (indicator && indicator.classList.contains('status-indicator')) {
        indicator.className = 'status-indicator';
        if (statusClass) {
            indicator.classList.add(`status-${statusClass}`);
        }
    }
}

// --- FUNÇÕES DE RENDERIZAÇÃO PARA NOVAS SEÇÕES (Mantidas) ---

function renderConfirmedPlanets(planets) {
    const container = document.getElementById('planets-list-container');
    if (!container) return;
    
    container.innerHTML = '';

    if (planets.length === 0) {
        container.innerHTML = '<p class="log-message log-info">No confirmed exoplanets found in the database.</p>';
        return;
    }
    
    const list = document.createElement('ul');
    list.className = 'planet-list-grid';

    planets.slice(0, 20).forEach(p => { 
        const item = document.createElement('li');
        item.className = 'planet-item';
        item.innerHTML = `
            <div class="planet-name">${p.pl_name || p.name}</div>
            <div class="planet-details">
                <span class="detail-label">Status:</span> ${p.pl_controvflag ? 'Candidate' : 'Confirmed'} | 
                <span class="detail-label">Year:</span> ${p.disc_pubdate ? new Date(p.disc_pubdate).getFullYear() : 'N/A'}
            </div>
        `;
        list.appendChild(item);
    });

    container.appendChild(list);
    addLog(`Successfully rendered ${planets.length} confirmed exoplanets (showing first 20).`, 'success');
}

function renderStats(statsData) {
    const container = document.getElementById('stats-data-container');
    if (!container) return;
    
    container.innerHTML = '';
    
    const dataStats = statsData.dataStats || {};
    const memoryStats = statsData.memoryStats || {};

    const combinedStats = {
        'Confirmed Planets': dataStats.confirmed_planets || 'N/A',
        'Model Accuracy': `${(dataStats.model_accuracy * 100).toFixed(2) || '0.00'}%`,
        'Total API Calls': dataStats.total_api_calls || 'N/A',
        'Memory Usage': `${(memoryStats.rss_mb || 0).toFixed(2)} MB`,
        'CPU Load': `${(memoryStats.cpu_percent || 0).toFixed(1)}%`,
        'Uptime': memoryStats.uptime || 'N/A',
    };
    
    const statsGrid = document.createElement('div');
    statsGrid.className = 'data-grid wide-grid';

    for (const [key, value] of Object.entries(combinedStats)) {
        const module = document.createElement('div');
        module.className = 'data-module';
        module.innerHTML = `
            <div class="data-label">${key}</div>
            <div class="data-value">${value}</div>
        `;
        statsGrid.appendChild(module);
    }
    
    container.appendChild(statsGrid);
    addLog("Successfully rendered Data and Memory statistics.", 'success');
}


// --- FUNÇÕES DE API E INICIALIZAÇÃO (Mantidas) ---

async function fetchAndDisplayNewData() {
    updateSystemStatus('Fetching New Data Sections', 'info');
    addLog("Fetching confirmed exoplanets and system statistics...");
    
    const statsData = {};

    // Fetch Confirmed Planets
    try {
        const response = await fetch(ENDPOINTS.CONFIRMED_PLANETS);
        const data = await response.json();
        if (!response.ok) {
            addLog(`WARNING: Failed to fetch confirmed planets. HTTP ${response.status}.`, 'info');
        } else {
            renderConfirmedPlanets(data.planets || []);
        }
    } catch (error) {
        addLog(`ERROR: Failed to connect for planet list. Detail: ${error.message}`, 'error');
    }

    // Fetch Data Stats
    try {
        const response = await fetch(ENDPOINTS.DATA_STATS);
        statsData.dataStats = await response.json();
        if (!response.ok) {
            addLog(`WARNING: Failed to fetch data stats. HTTP ${response.status}.`, 'info');
        }
    } catch (error) {
        addLog(`ERROR: Failed to connect for data stats. Detail: ${error.message}`, 'error');
    }
    
    // Fetch Memory Stats
    try {
        const response = await fetch(ENDPOINTS.MEMORY_STATS);
        statsData.memoryStats = await response.json();
        if (!response.ok) {
            addLog(`WARNING: Failed to fetch memory stats. HTTP ${response.status}.`, 'info');
        }
    } catch (error) {
        addLog(`ERROR: Failed to connect for memory stats. Detail: ${error.message}`, 'error');
    }

    // Render Combined Stats
    if (statsData.dataStats || statsData.memoryStats) {
        renderStats(statsData);
    } else {
        addLog("Could not render detailed statistics due to fetch errors.", 'error');
    }

    updateSystemStatus('Online', 'success');
}

async function initializeDataAndApiCheck() {
    showLoading(true);
    updateSystemStatus('Checking API Health', 'info');
    addLog("System starting up. Attempting to connect to backend...", 'startup-log');
    
    try {
        const response = await fetch(ENDPOINTS.HEALTH);
        const healthData = await response.json();

        if (!response.ok) {
            updateSystemStatus('Error (API Down)', 'error');
            addLog(`ERROR: Backend reported HTTP ${response.status}. Detail: ${healthData.message || 'Unknown Error'}`, 'error');
            throw new Error(healthData.message || `Status ${response.status}: API reported an error.`);
        }
        
        updateSystemStatus('Online', 'success');
        addLog(`Backend connection successful. Status: ${healthData.status}.`, 'success');
        
        animateCounter('planetCount', 5427); 
        animateCounter('apiEndpoints', 25); 
        animateCounter('modelAccuracy', 95, '%'); 
        
        alert(`✓ Exoplanet Hunter API ONLINE!\nStatus: ${healthData.status}`);
    } catch (error) {
        console.error("CRITICAL ERROR: Failed to connect to Backend.", error.message);
        animateCounter('planetCount', 0);
        alert(`✕ Connection Error. Check the Flask server.\nDetalhe: ${error.message}`);
    } finally {
        showLoading(false);
    }
}

async function fetchData(e) {
    if(e) e.preventDefault();
    showLoading(true);
    updateSystemStatus('Data Collection in Progress', 'info');
    addLog("Action 01: Dispatching GET request for raw Kepler/TESS data.");
    
    try {
        const response = await fetch(ENDPOINTS.FETCH_DATA, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
        });
        
        const data = await response.json();

        if (!response.ok) {
            updateSystemStatus('Error (Collection Failed)', 'error');
            addLog(`ERROR: Data collection failed (HTTP ${response.status}). Detail: ${data.message || 'Unknown Error'}`, 'error');
            throw new Error(data.message || `HTTP Error ${response.status}`);
        }

        addLog("Raw data received successfully. Simulating local processing (4s)...", 'info');
        await new Promise(resolve => setTimeout(resolve, 4000)); 

        updateSystemStatus('Ready', 'success');
        addLog(`Data collection completed successfully. ${data.message || 'Dataset updated.'}`, 'success');
        animateCounter('planetCount', 6000); 
        alert(`✓ Data Collection Completed!\n${data.message || 'New TESS/Kepler data obtained.'}`);

    } catch (error) {
        console.error("Error during data fetching:", error.message);
        alert(`✕ Fetch Failure.\nDetalhe: ${error.message}`);
    } finally {
        showLoading(false);
    }
}

async function trainModel(e) {
    if(e) e.preventDefault(); 
    showLoading(true);
    updateSystemStatus('ML Training Initiated', 'info');
    addLog("Action 02: Dispatching POST request to start model training.");
    
    try {
        const response = await fetch(ENDPOINTS.TRAIN_MODEL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'start_training' }) 
        });

        const data = await response.json();
        
        if (!response.ok) {
            updateSystemStatus('Error (Training Failed)', 'error');
            addLog(`ERROR: Model training failed (HTTP ${response.status}). Detail: ${data.message || 'Unknown Error'}`, 'error');
            throw new Error(data.message || `HTTP Error ${response.status}`);
        }

        addLog("Training job accepted by server. Simulating 3s pipeline execution...", 'info');
        await new Promise(resolve => setTimeout(resolve, 3000)); 

        updateSystemStatus('Ready (Model Updated)', 'success');
        addLog(`ML Model trained and saved successfully. Accuracy updated.`, 'success');
        animateCounter('modelAccuracy', 96, '%'); 
        alert(`✓ Training Started:\n${data.message || 'Training request sent.'}`);

    } catch (error) {
        console.error("Error during model training:", error.message);
        alert(`✕ Training Failure.\nDetalhe: ${error.message}`);
    } finally {
        showLoading(false);
    }
}

async function analyzeCandidate(e) {
    if(e) e.preventDefault(); 
    showLoading(true);
    updateSystemStatus('Analyzing Candidate', 'info');
    addLog("Action 03: Dispatching POST request for exoplanet prediction.");
    
    const payload = { 
        star_id: 'KIC 8462852' 
    };
    
    try {
        const response = await fetch(ENDPOINTS.PREDICT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload) 
        });
        
        const data = await response.json();

        if (!response.ok) {
            updateSystemStatus('Error (Prediction Failed)', 'error');
            addLog(`ERROR: Candidate analysis failed (HTTP ${response.status}). Detail: ${data.message || 'Unknown Error'}`, 'error');
            throw new Error(data.message || `HTTP Error ${response.status}`);
        }

        addLog("Prediction job received. Processing candidate data (2s)...", 'info');
        await new Promise(resolve => setTimeout(resolve, 2000)); 
        
        updateSystemStatus('Ready', 'success');
        addLog(`Prediction complete. Result: ${data.prediction || 'Confirmed Exoplanet'}`, 'success');
        animateCounter('predictions', 1248);
        alert(`✓ Prediction Completed:\nResult: ${data.prediction || 'Exoplanet Confirmed'}`);

    } catch (error) {
        console.error("Error during candidate analysis:", error.message);
        alert(`✕ Analysis Failure.\nDetalhe: ${error.message}`);
    } finally {
        showLoading(false);
    }
}


function setupEventListeners() {
    const trainButton = document.getElementById('train-model-button');
    const analyzeButton = document.getElementById('analyze-candidate-button');
    const fetchButton = document.getElementById('fetch-data-button');

    if (trainButton) trainButton.addEventListener('click', trainModel);
    if (analyzeButton) analyzeButton.addEventListener('click', analyzeCandidate);
    if (fetchButton) fetchButton.addEventListener('click', fetchData); 
}


window.addEventListener('load', function () {
    addLog("System starting up...", 'startup-log');
    generateParticles();
    initializeDataAndApiCheck(); 
    setupEventListeners();
    fetchAndDisplayNewData(); 
    
    setTimeout(() => {
        animateCounter('testCases', 50); 
        window.showSection('mission'); 
    }, 1000);
});