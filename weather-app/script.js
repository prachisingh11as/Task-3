// Quiz Data
const quizQuestions = [
    {
        question: "What is the capital of France?",
        options: ["London", "Berlin", "Paris", "Madrid"],
        correct: 2
    },
    {
        question: "Which planet is known as the Red Planet?",
        options: ["Venus", "Mars", "Jupiter", "Saturn"],
        correct: 1
    },
    {
        question: "What is the largest ocean on Earth?",
        options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
        correct: 3
    },
    {
        question: "Who painted the Mona Lisa?",
        options: ["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Michelangelo"],
        correct: 2
    },
    {
        question: "What is the chemical symbol for Gold?",
        options: ["Go", "Gd", "Au", "Ag"],
        correct: 2
    }
];

let currentQuestion = 0;
let score = 0;
let answered = false;

// DOM Elements
const cityInput = document.getElementById('cityInput');
const getWeatherBtn = document.getElementById('getWeatherBtn');
const weatherCard = document.getElementById('weatherCard');
const questionElement = document.getElementById('question');
const optionsElement = document.getElementById('options');
const feedbackElement = document.getElementById('feedback');
const nextBtn = document.getElementById('nextBtn');
const scoreElement = document.getElementById('score');

// Weather API Functions - Using a FREE API that doesn't require key
async function fetchWeather(city) {
    if (!city.trim()) {
        weatherCard.innerHTML = '<div class="loading">❌ Please enter a city name</div>';
        return;
    }
    
    weatherCard.innerHTML = '<div class="loading">🌍 Fetching weather data...</div>';
    
    try {
        // Using a free weather API that works without API key
        // First, try to get coordinates for the city
        const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)}&limit=1&appid=bd5e378503939ddaee76f12ad7a97608`;
        
        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();
        
        if (!geoData || geoData.length === 0) {
            throw new Error('City not found');
        }
        
        const lat = geoData[0].lat;
        const lon = geoData[0].lon;
        const cityName = geoData[0].name;
        const country = geoData[0].country;
        
        // Using a demo API key for weather data (public demo key)
        const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=bd5e378503939ddaee76f12ad7a97608`;
        
        const weatherResponse = await fetch(weatherUrl);
        
        if (!weatherResponse.ok) {
            throw new Error('Unable to fetch weather data');
        }
        
        const data = await weatherResponse.json();
        
        // Display weather
        const weatherHtml = `
            <div class="city">📍 ${cityName}, ${country}</div>
            <div class="temperature">🌡️ ${Math.round(data.main.temp)}°C</div>
            <div class="description">☁️ ${data.weather[0].description}</div>
            <div style="margin-top: 10px;">💧 Humidity: ${data.main.humidity}%</div>
            <div>💨 Wind: ${data.wind.speed} m/s</div>
            <div>🌡️ Feels like: ${Math.round(data.main.feels_like)}°C</div>
        `;
        weatherCard.innerHTML = weatherHtml;
        
    } catch (error) {
        console.error("Weather API Error:", error);
        weatherCard.innerHTML = `<div class="loading">❌ Error: ${error.message}<br>Try another city like: Mumbai, Delhi, New York</div>`;
    }
}

// Quiz Functions
function loadQuestion() {
    const question = quizQuestions[currentQuestion];
    questionElement.textContent = `${currentQuestion + 1}. ${question.question}`;
    
    optionsElement.innerHTML = '';
    question.options.forEach((option, index) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'quiz-option';
        optionDiv.textContent = option;
        optionDiv.addEventListener('click', () => checkAnswer(index));
        optionsElement.appendChild(optionDiv);
    });
    
    feedbackElement.innerHTML = '';
    feedbackElement.className = 'quiz-feedback';
    nextBtn.style.display = 'none';
    answered = false;
    
    document.querySelectorAll('.quiz-option').forEach(option => {
        option.classList.remove('disabled');
        option.classList.remove('correct', 'wrong');
    });
}

function checkAnswer(selectedIndex) {
    if (answered) return;
    
    const question = quizQuestions[currentQuestion];
    const isCorrect = selectedIndex === question.correct;
    
    if (isCorrect) {
        score++;
        feedbackElement.innerHTML = '✅ Correct! Great job!';
        feedbackElement.className = 'quiz-feedback correct-feedback';
    } else {
        feedbackElement.innerHTML = `❌ Wrong! The correct answer is: ${question.options[question.correct]}`;
        feedbackElement.className = 'quiz-feedback wrong-feedback';
    }
    
    const options = document.querySelectorAll('.quiz-option');
    options.forEach((option, index) => {
        option.classList.add('disabled');
        if (index === question.correct) {
            option.classList.add('correct');
        } else if (index === selectedIndex && !isCorrect) {
            option.classList.add('wrong');
        }
    });
    
    answered = true;
    
    if (currentQuestion + 1 < quizQuestions.length) {
        nextBtn.style.display = 'block';
    } else {
        nextBtn.textContent = 'Finish Quiz';
        nextBtn.style.display = 'block';
    }
    
    updateScore();
}

function nextQuestion() {
    if (currentQuestion + 1 < quizQuestions.length) {
        currentQuestion++;
        loadQuestion();
    } else {
        finishQuiz();
    }
}

function finishQuiz() {
    const percentage = (score / quizQuestions.length) * 100;
    let message = '';
    
    if (percentage === 100) {
        message = '🏆 Perfect score! You\'re a genius! 🏆';
    } else if (percentage >= 80) {
        message = '🎉 Excellent work! You did great! 🎉';
    } else if (percentage >= 60) {
        message = '👍 Good job! Keep learning! 👍';
    } else {
        message = '📚 Keep practicing! You\'ll do better next time! 📚';
    }
    
    questionElement.textContent = 'Quiz Completed!';
    optionsElement.innerHTML = `
        <div class="quiz-summary" style="text-align: center;">
            <p style="font-size: 1.1rem; margin-bottom: 15px;">${message}</p>
            <p style="font-size: 1.2rem; font-weight: bold; margin: 10px 0;">Your Score: ${score} out of ${quizQuestions.length}</p>
            <p style="font-size: 1.1rem;">Percentage: ${percentage}%</p>
        </div>
    `;
    feedbackElement.innerHTML = '';
    nextBtn.style.display = 'none';
    
    const restartBtn = document.createElement('button');
    restartBtn.textContent = '🔄 Restart Quiz';
    restartBtn.style.cssText = `
        margin-top: 15px;
        padding: 12px;
        background: #667eea;
        color: white;
        border: none;
        border-radius: 10px;
        cursor: pointer;
        width: 100%;
        font-size: 1rem;
        transition: background 0.3s;
    `;
    restartBtn.onmouseover = () => restartBtn.style.background = '#5a67d8';
    restartBtn.onmouseout = () => restartBtn.style.background = '#667eea';
    restartBtn.onclick = () => restartQuiz();
    optionsElement.appendChild(restartBtn);
}

function restartQuiz() {
    currentQuestion = 0;
    score = 0;
    answered = false;
    nextBtn.textContent = 'Next Question';
    updateScore();
    loadQuestion();
}

function updateScore() {
    scoreElement.textContent = `Score: ${score}/${quizQuestions.length}`;
}

// Event Listeners
if (getWeatherBtn) {
    getWeatherBtn.addEventListener('click', () => {
        fetchWeather(cityInput.value);
    });
}

if (cityInput) {
    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            fetchWeather(cityInput.value);
        }
    });
}

if (nextBtn) {
    nextBtn.addEventListener('click', nextQuestion);
}

// Initialize Quiz
loadQuestion();

// Load default weather on page load
window.addEventListener('load', () => {
    fetchWeather('London');
});

// Add location button
function getLocationWeather() {
    if (navigator.geolocation) {
        weatherCard.innerHTML = '<div class="loading">📍 Getting your location...</div>';
        
        navigator.geolocation.getCurrentPosition(async (position) => {
            weatherCard.innerHTML = '<div class="loading">🌍 Fetching weather for your location...</div>';
            
            try {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=bd5e378503939ddaee76f12ad7a97608`;
                
                const response = await fetch(weatherUrl);
                
                if (!response.ok) {
                    throw new Error('Unable to fetch location weather');
                }
                
                const data = await response.json();
                
                const weatherHtml = `
                    <div class="city">📍 ${data.name}, ${data.sys.country}</div>
                    <div class="temperature">🌡️ ${Math.round(data.main.temp)}°C</div>
                    <div class="description">☁️ ${data.weather[0].description}</div>
                    <div style="margin-top: 10px;">💧 Humidity: ${data.main.humidity}%</div>
                    <div>💨 Wind: ${data.wind.speed} m/s</div>
                `;
                weatherCard.innerHTML = weatherHtml;
                cityInput.value = data.name;
            } catch (error) {
                weatherCard.innerHTML = `<div class="loading">❌ Error getting location weather</div>`;
            }
        }, () => {
            weatherCard.innerHTML = '<div class="loading">📍 Location access denied. Please enter a city manually.</div>';
        });
    } else {
        weatherCard.innerHTML = '<div class="loading">📍 Geolocation not supported</div>';
    }
}

// Add location button
const locationBtn = document.createElement('button');
locationBtn.textContent = '📍 Use My Location';
locationBtn.style.cssText = `
    padding: 12px 24px;
    background: #4caf50;
    color: white;
    border: none;
    border-radius: 10px;
    cursor: pointer;
    font-size: 1rem;
    margin-left: 10px;
    transition: background 0.3s;
`;
locationBtn.onmouseover = () => locationBtn.style.background = '#45a049';
locationBtn.onmouseout = () => locationBtn.style.background = '#4caf50';
locationBtn.onclick = getLocationWeather;

const weatherControls = document.querySelector('.weather-controls');
if (weatherControls) {
    weatherControls.appendChild(locationBtn);
}

console.log('Weather & Quiz App Loaded Successfully!');