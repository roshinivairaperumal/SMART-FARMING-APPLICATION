/* ============================================
   FARMING HUB - GROQ AI CHATBOT
   Multi-language, Voice Input/Output, Sensors
   ============================================ */

// ═══════════════════════════════════════════
// LANGUAGE SYSTEM
// ═══════════════════════════════════════════
let currentLang = localStorage.getItem('farm_lang') || 'en';
let voiceRecognitionLang = 'en-IN';

const LANGS = {
    en: {
        flag:'🇬🇧', label:'English', voice:'en-IN', tts:'en-IN',
        placeholder:'Ask anything about farming in English...',
        hint:'🎤 Tap mic to speak · Enter to send · Groq AI Free',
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
        hint:'🎤 மைக் அழுத்தி பேசுங்கள் · Enter அனுப்ப · Groq AI இலவசம்',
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
        hint:'🎤 माइक दबाएं और बोलें · Enter भेजने के लिए · Groq AI मुफ्त',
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
    },
    auto: {
        flag:'🌐', label:'Auto Detect', voice:'en-IN', tts:'en-IN',
        placeholder:'Ask in English, தமிழ் or हिंदी...',
        hint:'🎤 Speak in any language · Auto-detected · Groq AI Free',
        listening:'Listening... Speak in any language',
        questions: {
            disease_q:'My paddy leaves are turning yellow with brown spots. What disease is this?',
            irrigation_q:'What is the best irrigation schedule for cotton?',
            fertilizer_q:'Give complete NPK fertilizer schedule for paddy.',
            soil_q:'How to test soil and improve soil health?',
            scheme_q:'What government schemes are available for farmers in 2025?',
            market_q:'What are MSP rates for major crops?',
            organic_q:'How to do organic farming with Jeevamrutha and Beejamrutha?',
            crop_q:'Which crops are best for black cotton soil?',
            pest_q:'How to control fall armyworm in maize?',
            pmkisan_q:'How to register for PM-KISAN and get KCC loan?',
            drip_q:'How to get drip irrigation subsidy from government?',
            harvest_q:'How to safely store harvested paddy?'
        },
        sysPrompt:`You are KrishiAI, an expert agricultural advisor for Indian farmers. Detect the language of the user's message and ALWAYS respond in the SAME language they wrote in (English, Tamil, or Hindi). Give detailed, practical advice with exact quantities. Cover crops, diseases, fertilizers, irrigation, government schemes, MSP prices, organic farming. Be warm and encouraging.`
    }
};

function t(key) {
    return LANGS[currentLang]?.questions[key] || LANGS.en.questions[key];
}

function setLang(code, flag, label) {
    currentLang = code;
    localStorage.setItem('farm_lang', code);
    const L = LANGS[code];
    document.getElementById('langFlag').textContent = flag;
    document.getElementById('langLabel').textContent = label;
    document.getElementById('langMenu').classList.remove('open');
    voiceRecognitionLang = L.voice;
    document.getElementById('ui').placeholder = L.placeholder;
    
    document.querySelectorAll('.lang-opt').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.lang-opt').forEach(el => {
        if (el.textContent.includes(label)) el.classList.add('active');
    });
}

function toggleLangMenu() {
    document.getElementById('langMenu').classList.toggle('open');
}

document.addEventListener('click', e => {
    if (!document.getElementById('langPicker').contains(e.target)) {
        document.getElementById('langMenu').classList.remove('open');
    }
});

// ═══════════════════════════════════════════
// API KEY
// ═══════════════════════════════════════════
let GROQ_KEY = localStorage.getItem('groq_key') || '';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

window.onload = () => {
    if (GROQ_KEY) document.getElementById('apiModal').style.display = 'none';
    const L = LANGS[currentLang];
    setLang(currentLang, L.flag, L.label);
    updateSensors();
    setInterval(updateSensors, 6000);
    checkVoiceSupport();
};

function saveKey() {
    const key = document.getElementById('groqKeyInput').value.trim();
    if (!key.startsWith('gsk_')) { 
        alert('Please enter a valid Groq API key (starts with gsk_)'); 
        return; 
    }
    GROQ_KEY = key;
    localStorage.setItem('groq_key', key);
    document.getElementById('apiModal').style.display = 'none';
}

// ═══════════════════════════════════════════
// SENSORS (Simulated)
// ═══════════════════════════════════════════
let sd = {};

function updateSensors() {
    const temp = (22 + Math.random() * 13).toFixed(1);
    const moist = Math.floor(35 + Math.random() * 45);
    const hum = Math.floor(45 + Math.random() * 35);
    let risk = 'Low';
    if (temp > 30 && hum > 70) risk = 'High';
    else if (temp > 27 || hum > 60) risk = 'Medium';
    
    sd = { temp, moist, hum, risk };
    
    document.getElementById('sT').textContent = temp + '°C';
    document.getElementById('sT').className = 'sv' + (temp > 32 ? ' warn' : '');
    document.getElementById('sM').textContent = moist + '%';
    document.getElementById('sM').className = 'sv' + (moist < 40 ? ' warn' : moist > 75 ? ' bad' : '');
    document.getElementById('sH').textContent = hum + '%';
    document.getElementById('sR').textContent = risk;
    document.getElementById('sR').className = 'sv' + (risk === 'High' ? ' bad' : risk === 'Medium' ? ' warn' : '');
}

function askSensor() {
    const msgs = {
        en: `My farm sensors show: Temperature ${sd.temp}°C, Soil Moisture ${sd.moist}%, Humidity ${sd.hum}%, Disease Risk: ${sd.risk}. Analyze and tell me exactly what to do right now.`,
        ta: `என் விவசாய சென்சார்கள்: வெப்பநிலை ${sd.temp}°C, மண் ஈரப்பதம் ${sd.moist}%, ஆர்த்திரை ${sd.hum}%, நோய் ஆபத்து: ${sd.risk}. இப்போது என்ன செய்ய வேண்டும் என்று சொல்லுங்கள்.`,
        hi: `मेरे खेत के सेंसर: तापमान ${sd.temp}°C, मिट्टी नमी ${sd.moist}%, आर्द्रता ${sd.hum}%, रोग जोखिम: ${sd.risk}. अभी क्या करना चाहिए बताएं।`,
        auto: `Farm sensors: Temperature ${sd.temp}°C, Soil Moisture ${sd.moist}%, Humidity ${sd.hum}%, Disease Risk: ${sd.risk}. What should I do right now?`
    };
    ask(msgs[currentLang] || msgs.en);
}

// ═══════════════════════════════════════════
// VOICE INPUT (Web Speech API)
// ═══════════════════════════════════════════
let recognition = null;
let isRecording = false;

function checkVoiceSupport() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
        document.getElementById('micBtn').style.display = 'none';
    }
}

function toggleVoice() {
    if (isRecording) stopVoice();
    else startVoice();
}

function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) { 
        alert('Voice not supported in this browser. Try Chrome.'); 
        return; 
    }

    recognition = new SpeechRecognition();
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
        document.getElementById('ui').value = final || interim;
        ar(document.getElementById('ui'));
        if (final) stopVoice();
    };

    recognition.onerror = e => {
        stopVoice();
        if (e.error !== 'no-speech') alert('Voice error: ' + e.error);
    };

    recognition.onend = () => stopVoice();
    recognition.start();
}

function stopVoice() {
    isRecording = false;
    if (recognition) { try { recognition.stop(); } catch(e){} }
    document.getElementById('micBtn').classList.remove('recording');
    document.getElementById('micIcon').className = 'fas fa-microphone';
    document.getElementById('voiceBar').classList.remove('show');
    
    const val = document.getElementById('ui').value.trim();
    if (val) setTimeout(() => send(), 300);
}

// ═══════════════════════════════════════════
// TEXT-TO-SPEECH
// ═══════════════════════════════════════════
let currentUtterance = null;

function speakText(text, btn) {
    if (!window.speechSynthesis) return;
    
    if (currentUtterance) {
        window.speechSynthesis.cancel();
        document.querySelectorAll('.speak-btn').forEach(b => b.classList.remove('speaking'));
        if (btn.dataset.speaking === 'true') {
            btn.dataset.speaking = 'false';
            currentUtterance = null;
            return;
        }
    }
    
    const clean = text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    const utt = new SpeechSynthesisUtterance(clean);
    utt.lang = LANGS[currentLang].tts;
    utt.rate = 0.9;
    utt.pitch = 1;
    
    utt.onstart = () => { 
        btn.classList.add('speaking'); 
        btn.dataset.speaking = 'true'; 
        btn.innerHTML = '<i class="fas fa-stop"></i> Stop'; 
    };
    utt.onend = utt.onerror = () => { 
        btn.classList.remove('speaking'); 
        btn.dataset.speaking = 'false'; 
        btn.innerHTML = '<i class="fas fa-volume-up"></i> Listen'; 
        currentUtterance = null; 
    };
    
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

function ar(el) { 
    el.style.height='auto'; 
    el.style.height=Math.min(el.scrollHeight,120)+'px'; 
}

function hk(e) { 
    if(e.key==='Enter'&&!e.shiftKey){
        e.preventDefault();
        send();
    } 
}

function esc(s) { 
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); 
}

function ask(q) { 
    document.getElementById('ui').value = q; 
    ar(document.getElementById('ui')); 
    send(); 
}

function formatReply(text) {
    return text
        .replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>')
        .replace(/\*(.*?)\*/g,'<em>$1</em>')
        .replace(/^### (.*?)$/gm,'<h4>$1</h4>')
        .replace(/^## (.*?)$/gm,'<h3>$1</h3>')
        .replace(/^# (.*?)$/gm,'<h3>$1</h3>')
        .replace(/^- (.*?)$/gm,'<li>$1</li>')
        .replace(/^\d+\. (.*?)$/gm,'<li>$1</li>')
        .replace(/(<li>[\s\S]*?<\/li>)/g,'<ul>$1</ul>')
        .replace(/<\/ul>\s*<ul>/g,'')
        .replace(/`(.*?)`/g,'<code>$1</code>')
        .replace(/---/g,'<hr>')
        .replace(/\n\n/g,'</p><p>')
        .replace(/\n/g,'<br>');
}

function addUserMsg(text) {
    document.getElementById('wc')?.remove();
    const area = document.getElementById('ma');
    const row = document.createElement('div');
    row.className = 'mr u';
    row.innerHTML = `<div class="mav uav"><i class="fas fa-user"></i></div>
        <div class="mbw"><div class="mb ub">${esc(text)}</div><div class="mt">${getTime()}</div></div>`;
    area.appendChild(row);
    area.scrollTop = area.scrollHeight;
}

function showTyping() {
    const area = document.getElementById('ma');
    const row = document.createElement('div');
    row.className='trow'; 
    row.id='typingRow';
    row.innerHTML=`<div class="mav bav">🌱</div><div class="tbbl"><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>`;
    area.appendChild(row);
    area.scrollTop = area.scrollHeight;
}

function hideTyping() { 
    document.getElementById('typingRow')?.remove(); 
}

function addBotMsg(text) {
    const area = document.getElementById('ma');
    const row = document.createElement('div');
    row.className = 'mr';
    const msgId = 'msg_' + Date.now();
    row.innerHTML = `<div class="mav bav">🌱</div>
        <div class="mbw">
            <div class="mb bb" id="${msgId}">${formatReply(text)}</div>
            <div style="display:flex;align-items:center;gap:8px;">
                <div class="mt">${getTime()}</div>
                <button class="speak-btn" onclick="speakText(document.getElementById('${msgId}').innerHTML, this)">
                    <i class="fas fa-volume-up"></i> Listen
                </button>
            </div>
        </div>`;
    area.appendChild(row);
    area.scrollTop = area.scrollHeight;
}

async function send() {
    const input = document.getElementById('ui');
    const text = input.value.trim();
    if (!text) return;
    if (!GROQ_KEY) { 
        document.getElementById('apiModal').style.display='flex'; 
        return; 
    }

    input.value = ''; 
    input.style.height = 'auto';
    document.getElementById('sbtn').disabled = true;

    addUserMsg(text);
    history.push({ role:'user', content:text });
    showTyping();

    try {
        const sysPrompt = LANGS[currentLang].sysPrompt || LANGS.en.sysPrompt;
        const resp = await fetch(GROQ_URL, {
            method:'POST',
            headers:{ 
                'Content-Type':'application/json', 
                'Authorization':`Bearer ${GROQ_KEY}` 
            },
            body: JSON.stringify({
                model: MODEL,
                messages: [{ role:'system', content: sysPrompt }, ...history],
                max_tokens: 1024,
                temperature: 0.7
            })
        });
        
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error?.message || 'API error ' + resp.status);

        const reply = data.choices[0].message.content;
        history.push({ role:'assistant', content:reply });
        if (history.length > 20) history = history.slice(-20);

        hideTyping();
        addBotMsg(reply);
    } catch(err) {
        hideTyping();
        let msg = err.message;
        if (msg.includes('401')) msg = 'Invalid API key. Click ⚙ Key to update.';
        if (msg.includes('429')) msg = 'Rate limit. Please wait a moment.';
        addBotMsg(`⚠️ **Error:** ${msg}`);
    }

    document.getElementById('sbtn').disabled = false;
    input.focus();
}

function clearChat() {
    history = [];
    window.speechSynthesis?.cancel();
    const L = LANGS[currentLang];
    document.getElementById('ma').innerHTML = `
        <div class="wcard" id="wc">
            <div class="wi">🌾</div>
            <h2>Your AI Agriculture Expert</h2>
            <div class="lang-notice"><i class="fas fa-globe"></i><span>Speak or type in English, தமிழ், or हिंदी</span></div>
            <p>Powered by <strong style="color:var(--g4)">Groq AI</strong> — Ask me anything about farming! Use the 🎤 mic button to ask by voice in your language.</p>
            <div class="qg">
                <div class="qc" onclick="ask(t('disease_q'))"><i class="fas fa-microscope"></i>Diagnose Crop Disease</div>
                <div class="qc" onclick="ask(t('scheme_q'))"><i class="fas fa-hand-holding-usd"></i>Govt Schemes & Loans</div>
                <div class="qc" onclick="ask(t('crop_q'))"><i class="fas fa-seedling"></i>Crop Recommendation</div>
                <div class="qc" onclick="ask(t('fertilizer_q'))"><i class="fas fa-flask"></i>Fertilizer Schedule</div>
            </div>
        </div>`;
}
