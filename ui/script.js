const micBtn = document.getElementById('mic-btn');
const micIcon = document.getElementById('mic-icon');
const statusEl = document.getElementById('status');
const userBubble = document.getElementById('user-bubble');
const assistantBubble = document.getElementById('assistant-bubble');

let recognition;
let isRecording = false;
let currentLang = 'ru-RU';
let preferFemale = localStorage.getItem('voiceGender') !== 'male'; // по умолчанию женский

const API_URL = "http://localhost:8000/search";

// === Анимация текста ===
function showBubble(element, text) {
    element.textContent = text || '…';
    element.style.opacity = '0';
    element.style.transform = 'translateY(30px)';
    setTimeout(() => {
        element.style.transition = 'all 0.7s ease';
        element.style.opacity = '1';
        element.style.transform = 'translateY(0)';
    }, 50);
}

// === Выбор пола голоса ===
function updateVoiceButtons() {
    document.getElementById('voice-female').classList.toggle('active', preferFemale);
    document.getElementById('voice-male').classList.toggle('active', !preferFemale);
}
updateVoiceButtons();

document.getElementById('voice-female').onclick = () => {
    preferFemale = true;
    localStorage.setItem('voiceGender', 'female');
    updateVoiceButtons();
};
document.getElementById('voice-male').onclick = () => {
    preferFemale = false;
    localStorage.setItem('voiceGender', 'male');
    updateVoiceButtons();
};

// === Распознавание ===
if ('webkitSpeechRecognition' in window) {
    recognition = new webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.lang = currentLang;

    recognition.serviceURI = 'https://speech.googleapis.com/v1/speech:recognize';
    try { recognition.extra = 'ru-RU,en-US'; } catch(e) {}

    recognition.onstart = () => {
        isRecording = true;
        micBtn.classList.add('recording');
        micIcon.textContent = 'recording';
        statusEl.textContent = 'Слушаю внимательно…';
    };

    recognition.onresult = async (event) => {
        const transcript = event.results[0][0].transcript.trim();
        showBubble(userBubble.querySelector('span'), transcript);
        statusEl.textContent = 'Думаю над ответом…';

        try {
            const resp = await fetch(`${API_URL}?prompt=${encodeURIComponent(transcript)}`);
            if (!resp.ok) throw new Error('Сервер не отвечает');

            let answer = await resp.text();
            answer = answer.trim().replace(/^"|"$/g, '').replace(/\\n/g, '\n').replace(/\\"/g, '"');

            showBubble(assistantBubble.querySelector('span'), answer);
            const speakLang = /[а-яё]/i.test(transcript) ? 'ru-RU' : 'en-US';
            speak(answer, speakLang);

            statusEl.textContent = 'Готов к следующему вопросу';
        } catch (err) {
            showBubble(assistantBubble.querySelector('span'), 'Ошибка связи с сервером');
            speak('Извини, не смог ответить', 'ru-RU');
            statusEl.textContent = 'Ошибка';
        }
    };

    recognition.onerror = (e) => {
        statusEl.textContent = 'Ошибка микрофона: ' + e.error;
        stopRecording();
    };
    recognition.onend = stopRecording;

} else {
    statusEl.textContent = 'Браузер не поддерживает распознавание речи';
}

// === Управление ===
micBtn.onclick = () => isRecording ? recognition.stop() : recognition.start();

function stopRecording() {
    isRecording = false;
    micBtn.classList.remove('recording');
    micIcon.textContent = 'microphone';
    if (!statusEl.textContent.includes('Ошибка')) statusEl.textContent = 'Нажмите и говорите';
}

// === Язык ===
document.getElementById('lang-ru').onclick = () => {
    currentLang = 'ru-RU'; recognition.lang = currentLang;
    document.getElementById('lang-ru').classList.add('active');
    document.getElementById('lang-en').classList.remove('active');
};
document.getElementById('lang-en').onclick = () => {
    currentLang = 'en-US'; recognition.lang = currentLang;
    document.getElementById('lang-en').classList.add('active');
    document.getElementById('lang-ru').classList.remove('active');
};

// === Озвучка ===
function speak(text, lang = 'ru-RU') {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = 0.94;
    utter.pitch = preferFemale ? 1.15 : 0.9;

    const voices = speechSynthesis.getVoices();
    const langCode = lang.slice(0,2);

    let candidates = voices.filter(v => v.lang.startsWith(langCode));
    if (preferFemale) {
        candidates = candidates.filter(v => !v.name.toLowerCase().includes('male'));
    } else {
        candidates = candidates.filter(v => v.name.toLowerCase().includes('male') || /maxim|arthur|дмитрий|алекс/i.test(v.name));
    }

    const best = candidates.find(v => /google|microsoft|yandex/i.test(v.name)) || candidates[0] || voices[0];
    if (best) {
        utter.voice = best;
        utter.lang = best.lang;
    }

    utter.onend = () => statusEl.textContent = 'Готов к следующему вопросу';
    speechSynthesis.speak(utter);
}

speechSynthesis.onvoiceschanged = () => {};