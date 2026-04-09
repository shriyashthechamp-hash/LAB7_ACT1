/**
 * API PLAYGROUND // THE CINEMATIC EXPERIENCE
 */

// --- Global Setup ---
const state = {
    dogUrl: null,
};

// --- Initialization ---
window.addEventListener('DOMContentLoaded', () => {
    initIntersectionObserver();
    initScrollTracker();
    
    // Initial data fetch
    getGames();
    getDog();
    getJoke();
    getWeather();
    getUser();
    
    showToast('SYSTEMS ONLINE // ARCHIVE READY');
});

// --- Cinematic Navigation ---
function scrollToSection(id) {
    const element = document.getElementById(id);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
    }
}

function initScrollTracker() {
    const sections = document.querySelectorAll('section');
    const dots = document.querySelectorAll('.dot');
    
    window.addEventListener('scroll', () => {
        let current = "";
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (pageYOffset >= sectionTop - 60) {
                current = section.getAttribute('id');
            }
        });

        dots.forEach(dot => {
            dot.classList.remove('active');
            if (dot.getAttribute('onclick').includes(current)) {
                dot.classList.add('active');
            }
        });
    });
}

// --- Smooth Reveal Animations ---
function initIntersectionObserver() {
    const observerOptions = {
        threshold: 0.3
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal');
            }
        });
    }, observerOptions);

    document.querySelectorAll('section').forEach(section => {
        observer.observe(section);
    });
}

// --- Global UI Components ---
function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = `// ${message}`;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 500);
    }, 4000);
}

// Fetch Wrapper
async function apiFetch(url, options = {}) {
    try {
        const response = await fetch(url, options);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Fetch Error:', error);
        showToast(`ERROR: ${error.message.toUpperCase()}`);
        return null;
    }
}

// --- API Implementation ---

/**
 * 01 // PLAY (GAMES)
 */
async function getGames() {
    const container = document.getElementById('games-container');
    container.classList.add('skeleton'); // Simple visual cue
    
    const data = await apiFetch('https://corsproxy.io/?https://www.freetogame.com/api/games');
    
    if (data) {
        container.innerHTML = '';
        container.classList.remove('skeleton');
        
        // Horizontal Cinematic Cards
        data.slice(0, 10).forEach(game => {
            const card = document.createElement('div');
            card.className = 'game-card';
            card.innerHTML = `
                <img src="${game.thumbnail}" alt="${game.title}">
                <div class="game-card-info">
                    <span style="font-size: 0.7rem; color: var(--accent-games); font-weight: 700; text-transform: uppercase;">${game.genre}</span>
                    <h4 style="font-size: 1.2rem; margin-top: 5px;">${game.title}</h4>
                    <p style="font-size: 0.8rem; color: var(--text-muted);">${game.platform}</p>
                </div>
            `;
            container.appendChild(card);
        });
        showToast('GAME CATALOG SYNCED');
    }
}

/**
 * 02 // EXPLORE (DOGS)
 */
async function getDog() {
    const breedInput = document.getElementById('dog-search-input').value.toLowerCase().trim();
    let url = 'https://dog.ceo/api/breeds/image/random';
    
    if (breedInput) {
        url = `https://dog.ceo/api/breed/${breedInput}/images/random`;
    }

    const data = await apiFetch(url);
    
    if (data && data.status === 'success') {
        const preview = document.getElementById('dog-preview');
        const display = document.getElementById('dog-breed-display');
        const copyBtn = document.getElementById('copy-dog-btn');
        
        state.dogUrl = data.message;
        const breedName = state.dogUrl.split('/')[4].replace('-', ' ');
        
        preview.innerHTML = `<img src="${state.dogUrl}" alt="Dog Image" style="width: 100%; height: 100%; object-fit: cover;">`;
        display.textContent = breedName.toUpperCase();
        copyBtn.disabled = false;
        
        showToast(`CANINE MATCH: ${breedName.toUpperCase()}`);
    } else if (breedInput) {
        showToast('BREED NOT FOUND IN ARCHIVE');
    }
}

function copyDogUrl() {
    if (state.dogUrl) {
        navigator.clipboard.writeText(state.dogUrl);
        showToast('SOURCE URL COPIED');
    }
}

/**
 * 03 // LAUGH (JOKES)
 */
async function getJoke() {
    const setup = document.getElementById('joke-setup');
    const punchline = document.getElementById('joke-punchline');
    
    setup.textContent = '...LOADING WIT...';
    punchline.classList.remove('visible');
    punchline.textContent = '';

    const data = await apiFetch('https://v2.jokeapi.dev/joke/Any');
    
    if (data) {
        if (data.type === 'single') {
            setup.textContent = data.joke;
        } else {
            setup.textContent = data.setup;
            setTimeout(() => {
                punchline.textContent = data.delivery;
                punchline.classList.add('visible');
            }, 1500); // Cinematic delay
        }
    }
}

/**
 * 04 // SURVIVE (WEATHER)
 */
async function getWeather() {
    const city = document.getElementById('weather-search').value.trim() || 'London';
    
    const coords = {
        "London": { lat: 51.5, lon: -0.12 },
        "Madrid": { lat: 40.41, lon: -3.7 },
        "New York": { lat: 40.71, lon: -74.0 },
        "Tokyo": { lat: 35.67, lon: 139.65 },
        "Paris": { lat: 48.85, lon: 2.35 }
    };

    const loc = coords[city] || { lat: 51.5074, lon: 0.1278 };

    const data = await apiFetch(`https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current_weather=true`);
    
    if (data && data.current_weather) {
        const weather = data.current_weather;
        document.getElementById('dash-temp').textContent = Math.round(weather.temperature);
        document.getElementById('dash-wind').textContent = weather.windspeed;
        document.getElementById('dash-condition').textContent = weather.weathercode <= 3 ? 'ATMOSPHERE: CLEAR' : 'ATMOSPHERE: UNSTABLE';
        showToast(`WEATHER DATA ACQUIRED: ${city.toUpperCase()}`);
    }
}

/**
 * 05 // DISCOVER (USERS)
 */
async function getUser() {
    const data = await apiFetch('https://randomuser.me/api/');
    
    if (data && data.results.length > 0) {
        const user = data.results[0];
        document.getElementById('dash-user-avatar').src = user.picture.large;
        document.getElementById('dash-user-name').textContent = `${user.name.first} ${user.name.last}`;
        document.getElementById('dash-user-email').textContent = user.email.toLowerCase();
        document.getElementById('dash-user-location').textContent = `${user.location.city.toUpperCase()} // ${user.location.country.toUpperCase()}`;
        showToast(`IDENTITY ENCRYPTED: ${user.name.last.toUpperCase()}`);
    }
}
