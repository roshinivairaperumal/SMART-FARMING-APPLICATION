/* ============================================
   FARMING HUB - GROQ AI CHATBOT
   Multi-language, Voice Input/Output, Sensors
   ============================================ */

// ═══════════════════════════════════════════
// GROQ CONFIG
// ═══════════════════════════════════════════
const GROQ_KEY = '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';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL    = 'llama-3.3-70b-versatile';

// ═══════════════════════════════════════════
// LANGUAGE SYSTEM
// ═══════════════════════════════════════════
let currentLang = localStorage.getItem('farm_lang') || 'en';
let voiceRecognitionLang = 'en-IN';

const LANGS = {
    en: {
        flag:'🇬🇧', label:'English', voice:'en-IN', tts:'en-IN',
        placeholder:'Ask anything about farming in English...',
        hint:'🎤 Tap mic to speak · Enter to send',
        listening:'Listening... Speak in English',
        questions: {
            disease_q:'My paddy leaves are turning yellow with brown spots. What disease is this and how to treat it with exact doses?',
            irrigation_q:'What is the best irrigation schedule for cotton crop in summer?',
            fertilizer_q:'Give me a complete NPK fertilizer schedule for paddy from sowing to harvest with exact quantities.',
            soil_q:'How do I test my soil and improve soil health for better crop yield?',
            scheme_q:'What government schemes and subsidies are available for farmers in Tamil Nadu in 2025?',
            market_q:'What are the current MSP rates for major crops and where can I sell at best price?',
            organic_q:'How to do organic farming using Jeevamrutha and Beejamrutha? Give step by step method.',
            crop_q:'Which crops are best for black cotton soil in semi-arid Tamil Nadu climate?',
            pest_q:'How to control fall armyworm in maize crop both organically and chemically?',
            pmkisan_q:'How to register for PM-KISAN scheme and apply for Kisan Credit Card? What documents are needed?',
            drip_q:'How does drip irrigation work and how to get government subsidy for it in Tamil Nadu?',
            harvest_q:'How to safely store harvested paddy and groundnut to prevent losses?'
        },
        sysPrompt:`You are KrishiAI, an expert agricultural advisor for Indian farmers. Respond ONLY in English. Give detailed, practical advice with exact quantities (kg/acre, ml/litre). Cover crops, diseases, fertilizers, irrigation, government schemes (PM-KISAN, KCC, PMFBY, PMKSY), MSP prices, organic farming, and post-harvest. Be warm and encouraging.`
    },
    ta: {
        flag:'🇮🇳', label:'தமிழ்', voice:'ta-IN', tts:'ta-IN',
        placeholder:'விவசாயம் பற்றி தமிழில் கேளுங்கள்...',
        hint:'🎤 மைக் அழுத்தி பேசுங்கள் · Enter அனுப்ப',
        listening:'கேட்கிறேன்... தமிழில் பேசுங்கள்',
        questions: {
            disease_q:'என் நெல் இலைகள் மஞ்சளாகி பழுப்பு புள்ளிகள் வருகின்றன. என்ன நோய்? எப்படி சரிசெய்வது?',
            irrigation_q:'கோடையில் பருத்தி பயிருக்கு சிறந்த நீர்ப்பாசன அட்டவணை என்ன?',
            fertilizer_q:'நெல் சாகுபடிக்கு விதைப்பு முதல் அறுவடை வரை NPK உர அட்டவணை கொடுங்கள்.',
            soil_q:'மண் பரிசோதனை எப்படி செய்வது? மண் ஆரோக்கியத்தை எப்படி மேம்படுத்துவது?',
            scheme_q:'2025-ல் தமிழ்நாடு விவசாயிகளுக்கு என்ன அரசு திட்டங்களும் மானியங்களும் உள்ளன?',
            market_q:'முக்கிய பயிர்களுக்கான MSP விலை என்ன? சிறந்த விலையில் எங்கு விற்பது?',
            organic_q:'ஜீவாமிர்தம் மற்றும் பீஜாமிர்தம் எப்படி தயாரிப்பது? இயற்கை வேளாண்மை முறை விவரிக்கவும்.',
            crop_q:'தமிழ்நாட்டில் கரிசல் மண்ணுக்கு ஏற்ற சிறந்த பயிர்கள் எவை?',
            pest_q:'சோளத்தில் Fall Armyworm கட்டுப்படுத்த இயற்கை மற்றும் இரசாயன வழிகள் என்ன?',
            pmkisan_q:'PM-KISAN திட்டத்தில் எப்படி பதிவு செய்வது? கிசான் கிரெடிட் கார்டு விண்ணப்பிப்பது எப்படி?',
            drip_q:'தமிழ்நாட்டில் சொட்டு நீர்ப்பாசனத்திற்கு அரசு மானியம் எப்படி பெறுவது?',
            harvest_q:'நெல் மற்றும் வேர்க்கடலை பாதுகாப்பாக சேமிப்பது எப்படி?'
        },
        sysPrompt:`நீங்கள் KrishiAI, இந்திய விவசாயிகளுக்கான நிபுணர் வேளாண் ஆலோசகர். தமிழில் மட்டும் பதிலளிக்கவும். பயிர்கள், நோய்கள், உரங்கள், நீர்ப்பாசனம், அரசு திட்டங்கள் (PM-KISAN, KCC, PMFBY), MSP விலைகள், இயற்கை வேளாண்மை பற்றி விரிவான, நடைமுறை ஆலோசனை தரவும். தமிழ்நாட்டு விவசாயிகளுக்கு ஏற்ற குறிப்புகள் தரவும்.`
    },
    hi: {
        flag:'🇮🇳', label:'हिंदी', voice:'hi-IN', tts:'hi-IN',
        placeholder:'खेती के बारे में हिंदी में पूछें...',
        hint:'🎤 माइक दबाएं और बोलें · Enter भेजने के लिए',
        listening:'सुन रहा हूं... हिंदी में बोलें',
        questions: {
            disease_q:'मेरे धान की पत्तियां पीली हो रही हैं और भूरे धब्बे आ रहे हैं। कौन सी बीमारी है और कैसे ठीक करें?',
            irrigation_q:'गर्मियों में कपास की फसल के लिए सबसे अच्छा सिंचाई कार्यक्रम क्या है?',
            fertilizer_q:'धान की बुवाई से कटाई तक पूरी NPK उर्वरक तालिका दें।',
            soil_q:'मिट्टी परीक्षण कैसे करें और फसल के लिए मिट्टी को कैसे सुधारें?',
            scheme_q:'2025 में किसानों के लिए कौन सी सरकारी योजनाएं और सब्सिडी उपलब्ध हैं?',
            market_q:'प्रमुख फसलों का MSP क्या है और सबसे अच्छी कीमत पर कहां बेचें?',
            organic_q:'जीवामृत और बीजामृत से जैविक खेती कैसे करें? चरण-दर-चरण बताएं।',
            crop_q:'काली मिट्टी के लिए कौन सी फसलें सबसे उपयुक्त हैं?',
            pest_q:'मक्के में Fall Armyworm को कैसे नियंत्रित करें - जैविक और रासायनिक दोनों तरीके?',
            pmkisan_q:'PM-KISAN योजना में पंजीकरण कैसे करें? किसान क्रेडिट कार्ड के लिए आवेदन कैसे करें?',
            drip_q:'ड्रिप सिंचाई पर सरकारी सब्सिडी कैसे मिलती है?',
            harvest_q:'धान और मूंगफली को सुरक्षित रूप से कैसे संग्रहीत करें?'
        },
        sysPrompt:`आप KrishiAI हैं, भारतीय किसानों के लिए एक विशेषज्ञ कृषि सलाहकार। केवल हिंदी में जवाब दें। फसलों, बीमारियों, उर्वरकों, सिंचाई, सरकारी योजनाओं (PM-KISAN, KCC, PMFBY, PMKSY), MSP कीमतों, जैविक खेती के बारे में विस्तृत और व्यावहारिक सलाह दें। सटीक मात्रा (किलो/एकड़, मिली/लीटर) बताएं।`
    }
};

function t(key) {
    return LANGS[currentLang]?.questions[key] || LANGS.en.questions[key];
}

function setLang(code, flag, label) {
    currentLang = code;
    localStorage.setItem('farm_lang', code);
    const L = LANGS[code];

    // Update navbar lang button
    const flagEl  = document.getElementById('langFlag');
    const labelEl = document.getElementById('langLabel');
    if (flagEl)  flagEl.textContent  = flag;
    if (labelEl) labelEl.textContent = label;

    // Close dropdown
    document.getElementById('langMenu')?.classList.remove('open');

    // Update voice lang
    voiceRecognitionLang = L.voice;

    // Update input placeholder
    const inp = document.getElementById('messageInput');
    if (inp) inp.placeholder = L.placeholder;

    // Update input hint
    const hint = document.querySelector('.input-hint');
    if (hint) hint.textContent = L.hint;

    // Update voiceBar status text
    const vs = document.getElementById('voiceStatus');
    if (vs) vs.textContent = L.listening;

    // Update all [data-i18n] elements
    const i18nMap = {
        app_title:    { en:'Farming Hub AI',           ta:'Farming Hub AI',              hi:'Farming Hub AI' },
        ai_badge:     { en:'AI Assistant',             ta:'AI உதவியாளர்',                hi:'AI सहायक' },
        back_btn:     { en:'Back',                     ta:'பின்செல்',                    hi:'वापस' },
        quick_topics: { en:'QUICK TOPICS',             ta:'விரைவு தலைப்புகள்',           hi:'त्वरित विषय' },
        topic_disease:{ en:'Crop Disease',             ta:'பயிர் நோய்',                  hi:'फसल रोग' },
        topic_irrigation:{ en:'Irrigation',            ta:'நீர்ப்பாசனம்',               hi:'सिंचाई' },
        topic_fertilizer:{ en:'Fertilizers',           ta:'உரங்கள்',                     hi:'उर्वरक' },
        topic_soil:   { en:'Soil Health',              ta:'மண் ஆரோக்கியம்',             hi:'मिट्टी स्वास्थ्य' },
        topic_schemes:{ en:'Govt Schemes',             ta:'அரசு திட்டங்கள்',            hi:'सरकारी योजनाएं' },
        topic_market: { en:'Market & MSP',             ta:'சந்தை & MSP',                hi:'बाजार & MSP' },
        sensor_label: { en:'LIVE SENSOR DATA',         ta:'நேரடி சென்சார் தரவு',        hi:'लाइव सेंसर डेटा' },
        temp:         { en:'Temperature',              ta:'வெப்பநிலை',                  hi:'तापमान' },
        moisture:     { en:'Soil Moisture',            ta:'மண் ஈரப்பதம்',              hi:'मिट्टी नमी' },
        humidity:     { en:'Humidity',                 ta:'ஆர்த்திரை',                  hi:'आर्द्रता' },
        risk:         { en:'Disease Risk',             ta:'நோய் ஆபத்து',               hi:'रोग जोखिम' },
        analyze_btn:  { en:'🤖 Analyze My Farm Data', ta:'🤖 என் தரவை பகுப்பாய்',     hi:'🤖 मेरे फार्म डेटा का विश्लेषण' },
        clear_btn:    { en:'🗑 Clear Chat',            ta:'🗑 அரட்டையை அழி',           hi:'🗑 चैट साफ़ करें' },
        welcome_title:{ en:'Your AI Agriculture Expert', ta:'உங்கள் AI வேளாண் நிபுணர்', hi:'आपका AI कृषि विशेषज्ञ' },
        lang_notice:  { en:'Speak or type in English, தமிழ், or हिंदी', ta:'ஆங்கிலம், தமிழ் அல்லது हिंदी-ல் பேசுங்கள்', hi:'English, தமிழ் या हिंदी में बोलें या टाइप करें' },
        welcome_text: { en:'Ask me anything about farming! Use the 🎤 mic button to speak in your language.', ta:'விவசாயம் பற்றி எதையும் கேளுங்கள்! 🎤 மைக் பட்டனை பயன்படுத்தி பேசுங்கள்.', hi:'खेती के बारे में कुछ भी पूछें! 🎤 माइक बटन से अपनी भाषा में बोलें।' },
        qc1:          { en:'Diagnose Crop Disease',    ta:'பயிர் நோய் கண்டறி',         hi:'फसल रोग पहचानें' },
        qc2:          { en:'Govt Schemes & Loans',     ta:'அரசு திட்டங்கள் & கடன்',    hi:'सरकारी योजनाएं & लोन' },
        qc3:          { en:'Crop Recommendation',      ta:'பயிர் பரிந்துரை',            hi:'फसल सिफारिश' },
        qc4:          { en:'Fertilizer Schedule',      ta:'உர அட்டவணை',                hi:'उर्वरक कार्यक्रम' },
        listening:    { en:'Listening... Speak now',   ta:'கேட்கிறேன்... பேசுங்கள்',   hi:'सुन रहा हूं... बोलें' },
        stop_btn:     { en:'Stop',                     ta:'நிறுத்து',                   hi:'रोकें' },
        input_hint:   { en:'🎤 Tap mic to speak · Enter to send', ta:'🎤 மைக் அழுத்தி பேசுங்கள் · Enter அனுப்ப', hi:'🎤 माइक दबाएं · Enter भेजने के लिए' },
    };

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (i18nMap[key] && i18nMap[key][code]) {
            el.textContent = i18nMap[key][code];
        }
    });

    // Update placeholder separately (attribute)
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (i18nMap[key] && i18nMap[key][code]) {
            el.placeholder = i18nMap[key][code];
        }
    });

    // Mark active lang option
    document.querySelectorAll('.lang-opt').forEach(el => {
        el.classList.toggle('active', el.textContent.includes(label));
    });
}

function toggleLangMenu() {
    document.getElementById('langMenu').classList.toggle('open');
}

document.addEventListener('click', e => {
    const picker = document.querySelector('.lang-picker');
    if (picker && !picker.contains(e.target)) {
        document.getElementById('langMenu').classList.remove('open');
    }
});

// ═══════════════════════════════════════════
// SENSORS (Simulated Live Data)
// ═══════════════════════════════════════════
let sd = {};

function updateSensors() {
    const temp  = (22 + Math.random() * 13).toFixed(1);
    const moist = Math.floor(35 + Math.random() * 45);
    const hum   = Math.floor(45 + Math.random() * 35);
    let risk = 'Low';
    if (temp > 30 && hum > 70) risk = 'High';
    else if (temp > 27 || hum > 60) risk = 'Medium';

    sd = { temp, moist, hum, risk };

    const sT = document.getElementById('sensorTemp');
    const sM = document.getElementById('sensorMoist');
    const sH = document.getElementById('sensorHum');
    const sR = document.getElementById('sensorRisk');

    if (sT) { sT.textContent = temp + '°C'; sT.className = 'sensor-value' + (temp > 32 ? ' warn' : ''); }
    if (sM) { sM.textContent = moist + '%'; sM.className = 'sensor-value' + (moist < 40 ? ' warn' : moist > 75 ? ' bad' : ''); }
    if (sH) { sH.textContent = hum + '%'; sH.className = 'sensor-value'; }
    if (sR) { sR.textContent = risk; sR.className = 'sensor-value' + (risk === 'High' ? ' bad' : risk === 'Medium' ? ' warn' : ''); }
}

function askSensor() {
    const msgs = {
        en: `My farm sensors show: Temperature ${sd.temp}°C, Soil Moisture ${sd.moist}%, Humidity ${sd.hum}%, Disease Risk: ${sd.risk}. Analyze and tell me exactly what to do right now.`,
        ta: `என் விவசாய சென்சார்கள்: வெப்பநிலை ${sd.temp}°C, மண் ஈரப்பதம் ${sd.moist}%, ஆர்த்திரை ${sd.hum}%, நோய் ஆபத்து: ${sd.risk}. இப்போது என்ன செய்ய வேண்டும்?`,
        hi: `मेरे खेत के सेंसर: तापमान ${sd.temp}°C, मिट्टी नमी ${sd.moist}%, आर्द्रता ${sd.hum}%, रोग जोखिम: ${sd.risk}. अभी क्या करना चाहिए?`
    };
    ask(msgs[currentLang] || msgs.en);
}

// ═══════════════════════════════════════════
// VOICE INPUT
// ═══════════════════════════════════════════
let recognition = null;
let isRecording  = false;

function checkVoiceSupport() {
    if (!window.SpeechRecognition && !window.webkitSpeechRecognition) {
        const btn = document.getElementById('micBtn');
        if (btn) btn.style.display = 'none';
    }
}

function toggleVoice() {
    if (isRecording) stopVoice();
    else startVoice();
}

function startVoice() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { alert('Voice not supported. Please use Chrome.'); return; }

    recognition = new SR();
    recognition.lang = LANGS[currentLang].voice;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
        isRecording = true;
        document.getElementById('micBtn').classList.add('recording');
        document.getElementById('micIcon').className = 'fas fa-stop';
        document.getElementById('voiceBar').classList.add('show');
        document.getElementById('voiceStatus').textContent = LANGS[currentLang].listening;
    };

    recognition.onresult = e => {
        let interim = '', final = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
            if (e.results[i].isFinal) final += e.results[i][0].transcript;
            else interim += e.results[i][0].transcript;
        }
        const inp = document.getElementById('messageInput');
        inp.value = final || interim;
        autoResize(inp);
        if (final) stopVoice();
    };

    recognition.onerror = e => { stopVoice(); if (e.error !== 'no-speech') alert('Voice error: ' + e.error); };
    recognition.onend   = () => stopVoice();
    recognition.start();
}

function stopVoice() {
    isRecording = false;
    if (recognition) { try { recognition.stop(); } catch(e){} }
    const micBtn  = document.getElementById('micBtn');
    const micIcon = document.getElementById('micIcon');
    const voiceBar = document.getElementById('voiceBar');
    if (micBtn)   micBtn.classList.remove('recording');
    if (micIcon)  micIcon.className = 'fas fa-microphone';
    if (voiceBar) voiceBar.classList.remove('show');

    const val = document.getElementById('messageInput').value.trim();
    if (val) setTimeout(() => send(), 300);
}

// ═══════════════════════════════════════════
// TEXT TO SPEECH
// ═══════════════════════════════════════════
let currentUtterance = null;

function speakText(text, btn) {
    if (!window.speechSynthesis) return;

    // If something is playing — stop it all
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
        currentUtterance = null;
        document.querySelectorAll('.speak-btn').forEach(b => {
            b.classList.remove('speaking');
            b.dataset.speaking = 'false';
            b.innerHTML = '<i class="fas fa-volume-up"></i> Listen';
        });
        if (btn.dataset.speaking === 'true') return;
    }

    const clean = text.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
    const utt   = new SpeechSynthesisUtterance(clean);
    utt.lang    = LANGS[currentLang].tts;
    utt.rate    = 0.9;
    utt.pitch   = 1;

    utt.onstart = () => {
        btn.classList.add('speaking');
        btn.dataset.speaking = 'true';
        btn.innerHTML = '<i class="fas fa-stop"></i> Stop';
    };

    const resetBtn = () => {
        btn.classList.remove('speaking');
        btn.dataset.speaking = 'false';
        btn.innerHTML = '<i class="fas fa-volume-up"></i> Listen';
        currentUtterance = null;
    };
    utt.onend   = resetBtn;
    utt.onerror = resetBtn;

    currentUtterance = utt;
    window.speechSynthesis.speak(utt);
}

// ═══════════════════════════════════════════
// CONVERSATION
// ═══════════════════════════════════════════
let history = [];

function getTime() {
    return new Date().toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });
}

function autoResize(el) {
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
}

function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
}

function esc(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function ask(q) {
    const inp = document.getElementById('messageInput');
    inp.value = q;
    autoResize(inp);
    send();
}

function formatReply(text) {
    return text
        .replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')
        .replace(/\*(.*?)\*/g,'<em>$1</em>')
        .replace(/^### (.*?)$/gm,'<h4 style="margin:.5rem 0 .25rem;color:#1a5c23">$1</h4>')
        .replace(/^## (.*?)$/gm,'<h3 style="margin:.5rem 0 .25rem;color:#1a5c23">$1</h3>')
        .replace(/^# (.*?)$/gm,'<h3 style="margin:.5rem 0 .25rem;color:#1a5c23">$1</h3>')
        .replace(/^[-•] (.*?)$/gm,'<li style="margin:.2rem 0 .2rem 1rem">$1</li>')
        .replace(/^\d+\. (.*?)$/gm,'<li style="margin:.2rem 0 .2rem 1rem">$1</li>')
        .replace(/(<li[\s\S]*?<\/li>)/g,'<ul style="margin:.4rem 0">$1</ul>')
        .replace(/<\/ul>\s*<ul[^>]*>/g,'')
        .replace(/`(.*?)`/g,'<code style="background:#e8f5e9;padding:.1rem .3rem;border-radius:4px;font-size:.85em">$1</code>')
        .replace(/---/g,'<hr style="border:none;border-top:1px solid #dde6dd;margin:.75rem 0">')
        .replace(/\n\n/g,'</p><p style="margin:.4rem 0">')
        .replace(/\n/g,'<br>');
}

function addUserMsg(text) {
    document.getElementById('welcomeCard')?.remove();
    const area = document.getElementById('msgArea');
    const row  = document.createElement('div');
    row.className = 'message user';
    row.innerHTML = `
        <div class="message-avatar"><i class="fas fa-user"></i></div>
        <div class="message-wrapper">
            <div class="message-bubble">${esc(text)}</div>
            <div class="message-time">${getTime()}</div>
        </div>`;
    area.appendChild(row);
    area.scrollTop = area.scrollHeight;
}

function showTyping() {
    const area = document.getElementById('msgArea');
    const row  = document.createElement('div');
    row.className = 'typing-row';
    row.id = 'typingRow';
    row.innerHTML = `
        <div class="message-avatar" style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#2e7d32,#4caf50);color:#fff;display:flex;align-items:center;justify-content:center">🌱</div>
        <div class="typing-bubble">
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        </div>`;
    area.appendChild(row);
    area.scrollTop = area.scrollHeight;
}

function hideTyping() {
    document.getElementById('typingRow')?.remove();
}

function addBotMsg(text) {
    const area  = document.getElementById('msgArea');
    const row   = document.createElement('div');
    row.className = 'message bot';
    const msgId = 'msg_' + Date.now();
    row.innerHTML = `
        <div class="message-avatar" style="width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#2e7d32,#4caf50);color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0">🌱</div>
        <div class="message-wrapper">
            <div class="message-bubble" style="background:#fff;border:1px solid #e0e0e0;border-top-left-radius:4px;color:#212121" id="${msgId}"><p style="margin:.4rem 0">${formatReply(text)}</p></div>
            <div class="message-time" style="display:flex;align-items:center;gap:.5rem">
                ${getTime()}
                <button class="speak-btn" onclick="speakText(document.getElementById('${msgId}').innerHTML,this)">
                    <i class="fas fa-volume-up"></i> Listen
                </button>
            </div>
        </div>`;
    area.appendChild(row);
    area.scrollTop = area.scrollHeight;
}

// ═══════════════════════════════════════════
// MAIN SEND — calls Groq API directly
// ═══════════════════════════════════════════
async function send() {
    const input = document.getElementById('messageInput');
    const text  = input.value.trim();
    if (!text) return;

    input.value = '';
    input.style.height = 'auto';
    document.getElementById('sendBtn').disabled = true;

    addUserMsg(text);
    history.push({ role:'user', content: text });
    showTyping();

    try {
        const sysPrompt = LANGS[currentLang]?.sysPrompt || LANGS.en.sysPrompt;

        const resp = await fetch(GROQ_URL, {
            method: 'POST',
            headers: {
                'Content-Type':  'application/json',
                'Authorization': `Bearer ${GROQ_KEY}`
            },
            body: JSON.stringify({
                model:      MODEL,
                messages:   [{ role:'system', content: sysPrompt }, ...history],
                max_tokens: 1024,
                temperature: 0.7
            })
        });

        const data = await resp.json();

        if (!resp.ok) throw new Error(data.error?.message || 'API error ' + resp.status);

        const reply = data.choices[0].message.content;
        history.push({ role:'assistant', content: reply });
        if (history.length > 20) history = history.slice(-20);

        hideTyping();
        addBotMsg(reply);

    } catch(err) {
        hideTyping();
        let msg = err.message;
        if (msg.includes('401')) msg = 'Invalid API key. Please check your Groq key.';
        if (msg.includes('429')) msg = 'Rate limit reached. Please wait a moment and try again.';
        addBotMsg(`⚠️ <strong>Error:</strong> ${msg}`);
    }

    document.getElementById('sendBtn').disabled = false;
    input.focus();
}

function clearChat() {
    history = [];
    window.speechSynthesis?.cancel();
    const area = document.getElementById('msgArea');
    area.innerHTML = `
        <div class="welcome-card" id="welcomeCard">
            <div class="welcome-icon">🌾</div>
            <h2>Your AI Agriculture Expert</h2>
            <div class="lang-notice"><i class="fas fa-globe"></i> Speak or type in English, தமிழ், or हिंदी</div>
            <p>Ask me anything about farming! Use the 🎤 mic button to speak in your language.</p>
            <div class="quick-grid">
                <div class="quick-card" onclick="ask(t('disease_q'))"><i class="fas fa-microscope"></i><span>Diagnose Crop Disease</span></div>
                <div class="quick-card" onclick="ask(t('scheme_q'))"><i class="fas fa-hand-holding-usd"></i><span>Govt Schemes & Loans</span></div>
                <div class="quick-card" onclick="ask(t('crop_q'))"><i class="fas fa-seedling"></i><span>Crop Recommendation</span></div>
                <div class="quick-card" onclick="ask(t('fertilizer_q'))"><i class="fas fa-flask"></i><span>Fertilizer Schedule</span></div>
            </div>
        </div>`;
}

// ═══════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════
window.onload = () => {
    const L = LANGS[currentLang];
    setLang(currentLang, L.flag, L.label);
    updateSensors();
    setInterval(updateSensors, 6000);
    checkVoiceSupport();
};