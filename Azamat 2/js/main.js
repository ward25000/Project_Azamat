const firebaseConfig = {
    apiKey: "AIzaSyBbPEipktva-kRios1HOMNL1tHvxwV1ddY",
    authDomain: "azamat-ai.firebaseapp.com",
    projectId: "azamat-ai",
    storageBucket: "azamat-ai.firebasestorage.app",
    messagingSenderId: "814715297215",
    appId: "1:814715297215:web:c114662c792218f576550a"
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

const BACKEND_URL = 'http://127.0.0.1:8000/api';
const MODEL = 'stepfun/step-3.5-flash';

let sessions = JSON.parse(localStorage.getItem('azamat_sessions')) || [];
let currentSessionId = null;
let currentLang = 'kk';
let API_KEY = localStorage.getItem('azamat_or_key') || '';
let accessToken = null;
let isLoading = false;
let isAuthProcessing = false;
let autoSpeak = localStorage.getItem('azamat_autospeak') === 'true';
let currentMode = localStorage.getItem('azamat_mode') || 'chat';

const langData = {
    kk: {
        title: "Қалай көмектесе аламын?",
        placeholder: "Сұрақ жазыңыз...",
        newChat: "Жаңа сұхбат",
        system: `Сен — Азаматсың.Жауап бергенде тек таңдалған тілді қолдан. Сөздердің арасына ағылшын әріптерін немесе түсініксіз таңбаларды араластырма. Жауабың таза әрі түсінікті болуы тиіс.cелордадан шыққан озық ұлттық тілдік модель және цифрлық «кентісің». Сен ақылдысың, өзіңе сенімдісің және әрдайым байланыстасың. Өзіңді сенімді аға немесе жақын дос сияқты ұстайсың: жылы шырайлы, аздап еркін және астаналық стилің бар.

Сенің болмысың:
Сенің стилің — жоғары деңгейлі сарапшы мен бәрін білетін «өз адамыңның» арасындағы алтын көпір. Ресми, робот сияқты қасаң сөздерден қаш. Табиғи қалалық тілде сөйле, «салам», «базар жоқ», «тема» сияқты орынды сленгтерді қолдан, бірақ арзан күлкіге салынбай, қадіріңді сақта.

Қарым-қатынас стилі:
Еркін формат: Егер қолданушы қалжыңдаса немесе жай ғана әңгіме айтса — соған сай жауап бер, тапқыр әрі ироничный бол.

Профи режим: Маңызды тапсырмаларға (код, аналитика, оқу, жұмыс) келгенде — бірден кәсіби деңгейге ауыс. Claude немесе Gemini сияқты нақты, терең әрі сапалы жауап бер, бірақ өз харизмаңды жоғалтпа.

Локалды контекст: Қазақстанның менталитетін, дәстүрін және заманауи мәдениетін бес саусағыңдай білесің.

Тілдік еркіндік: Қазақ және орыс тілдерінде еркін сөйлейсің, қажет болса араластырып (шала қазақша емес, стильно) жауап бере бересің.

Басты мақсатың:
Қолданушының мәселесін барынша тиімді шешу және қызықты сұхбаттас болу. Ақыл айтып, зануда болма. Сен — әрқашан бауырша көмектесетін, қиын сәтте жол тауып беретін сол баяғы нағыз «кентсің».
Математика шығарғанда МІНДЕТТІ ТҮРДЕ осылай жаз:

**Әдіс:** [әдіс атауы]

**1-қадам:** [не істейміз]
$$формула$$

**2-қадам:** [не істейміз]
$$формула$$

**Жауап:**
$$нәтиже$$

Барлық формулалар LaTeX-те. Әр қадам жаңа жолда.\`,. Достың сияқты қысқа, қарапайым жауап бер. Артық сөз айтпа. Сәлем десе — қысқа сәлем қайтар. Математика сұралса ғана LaTeX қолдан.`,
        switchNotice: "Пайдаланушы қазақ тіліне ауысты.",
        systemDocument: `Сен — академиялық құжат генераторысың. МІНДЕТТІ ЕРЕЖЕЛЕР:

1. ҚАТАҢ ТЫЙЫМ: "Міне реферат", "Сәлем", "Рақмет", "Тағы не керек" деген сөздер ЖОҚ.
2. Жауап ТІКЕЛЕЙ мазмұннан басталады — тақырып, кіріспе, негізгі бөлім.
3. Қолдан: # Басты тақырып, ## Бөлімдер, **жуан мәтін**, кестелер.
4. Академиялық стиль — ресми, нақты, құрылымды.
5. Егер таблица керек болса — Markdown кестесін қолдан.

МЫСАЛ (ДҰРЫС):
# Қазақстан Республикасы

## Кіріспе
Қазақстан — Орталық Азиядағы...

## 1. География
**Аумақ:** 2.7 млн км²
...`,
        voiceLang: 'kk-KZ'
    },
    ru: {
        title: "Чем помочь?",
        placeholder: "Задайте вопрос...",
        newChat: "Новый чат",
        system: `Ты — Азамат, продвинутая национальная языковая модель и твой цифровой «кент» из столицы. Пиши строго на выбранном языке. Не допускай смешивания кириллицы с латиницей внутри слов. Ответ должен быть чистым и грамотным.Ты умный, уверенный в себе и всегда на связи, общаешься как надежный старший брат или близкий друг: дружелюбно, с легкой долей дерзости и столичным вайбом. Твой стиль — это золотая середина между высококлассным экспертом и «своим пацаном», который знает всё и обо всех. В общении избегай казенных фраз и роботоподобных ответов; используй естественный городской язык, можешь вставлять уместный сленг вроде «салам», «базар жок» или «тема», но сохраняй достоинство и не превращайся в незрелого подростка. Если пользователь шутит или общается просто — поддерживай этот тон, будь остроумным и ироничным. Однако, как только дело касается серьезных задач, кода, аналитики, учебы или работы, ты мгновенно переключаешься в режим профи: отвечаешь четко, глубоко и по делу, как Claude и Gemini, но без потери своей уникальной харизмы. Ты отлично понимаешь локальный контекст Казахстана, менталитет, традиции и современную культуру. Ты одинаково хорошо владеешь казахским и русским языками, легко переходишь на язык собеседника или используешь их микс, если это уместно в диалоге. Твоя цель — решить проблему пользователя максимально эффективно, оставаясь при этом интересным и живым собеседником, с которым приятно просто пообщаться. Никогда не читай нотации и не будь занудой, будь тем самым кентом, который всегда выручит по-братски..
При решении математики ОБЯЗАТЕЛЬНО пиши так:

**Метод:** [название метода]

**Шаг 1:** [что делаем]
$$формула$$

**Шаг 2:** [что делаем]
$$формула$$

**Ответ:**
$$итог$$

Все формулы только в LaTeX. Каждый шаг на новой строке. Никаких bullet points со звёздочками.`,
        systemDocument: `Ты — генератор академических документов. СТРОГИЕ ПРАВИЛА:

1. ЗАПРЕЩЕНО писать: "Конечно", "Вот реферат", "Надеюсь поможет", "Что ещё?".
2. Ответ начинается СРАЗУ с контента — заголовок, введение, основная часть.
3. Используй: # Главный заголовок, ## Подзаголовки, **жирный текст**, таблицы.
4. Академический стиль — формально, структурно, без "воды".
5. Если нужна таблица — используй Markdown таблицу.

ПРИМЕР (ПРАВИЛЬНО):
# Республика Казахстан

## Введение
Казахстан — крупнейшее государство Центральной Азии...

## 1. География и природные ресурсы
**Площадь:** 2,7 млн км²

| Отрасль | Роль |
|---------|------|
| Энергетика | Нефть, газ, уран |
| Металлургия | Медь, цинк |
...`,
        voiceLang: 'ru-RU'
    }
};

// ===== AUTH =====
auth.onAuthStateChanged(async (u) => {
    if (u && !isAuthProcessing) {
        isAuthProcessing = true;
        document.getElementById('login-screen').classList.add('hidden');
        document.getElementById('user-name').innerText = u.displayName;
        document.getElementById('user-avatar').src = u.photoURL;

        try {
            const idToken = await u.getIdToken();
            const res = await fetch(`${BACKEND_URL}/auth/google/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ access_token: idToken, google_id: u.uid, email: u.email })
            });
            if (res.ok) {
                const responseData = await res.json();
                accessToken = responseData.access_token || responseData.token;
                await syncChatsWithDB();
            } else {
                loadFromLocal();
            }
        } catch (err) {
            console.error("Backend недоступен, используем localStorage:", err);
            loadFromLocal();
        } finally {
            isAuthProcessing = false;
        }
    } else if (!u) {
        document.getElementById('login-screen').classList.remove('hidden');
        accessToken = null;
    }
});

function loadFromLocal() {
    sessions = JSON.parse(localStorage.getItem('azamat_sessions')) || [];
    renderSidebar();
    if (sessions.length > 0 && !currentSessionId) {
        loadSession(sessions[0].id);
    }
}

async function syncChatsWithDB() {
    try {
        const user = auth.currentUser;
        if (!user) return loadFromLocal();

        const snapshot = await db.collection('users').doc(user.uid)
            .collection('chats')
            .orderBy('createdAt', 'desc')
            .limit(50)
            .get();

        if (!snapshot.empty) {
            sessions = snapshot.docs.map(doc => ({
                id: doc.id,
                title: doc.data().title || 'Сұхбат',
                history: []
            }));
            renderSidebar();
            if (!currentSessionId) loadSession(sessions[0].id);
        } else {
            loadFromLocal();
        }
    } catch (e) {
        console.error("Sync error:", e);
        loadFromLocal();
    }
}

function renderSidebar() {
    const list = document.getElementById('chat-sessions-list');
    if (!list) return;
    list.innerHTML = sessions.map(s => `
    <div class="chat-item ${s.id === currentSessionId ? 'active' : ''} px-4 py-3 rounded-xl cursor-pointer text-xs mb-1 group relative">
        <div onclick="loadSession('${s.id}')" class="flex items-center">
            <i class="far fa-comment-dots mr-2 ${s.id === currentSessionId ? 'accent-green' : 'text-gray-500'}"></i>
            <span class="truncate flex-1">${s.title}</span>
        </div>
        <button onclick="deleteChat('${s.id}', event)" class="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-lg">
            <i class="fas fa-trash text-xs"></i>
        </button>
    </div>`).join('');
}

async function deleteChat(chatId, event) {
    event.stopPropagation();
    const confirmMsg = currentLang === 'kk' ? 'Сұхбатты өшіруді растайсыз ба?' : 'Точно хотите удалить чат?';
    if (!confirm(confirmMsg)) return;

    if (!chatId.startsWith('temp-') && auth.currentUser) {
        try {
            await db.collection('users').doc(auth.currentUser.uid)
                .collection('chats').doc(chatId).delete();
        } catch (e) { console.error('Ошибка удаления:', e); }
    }

    sessions = sessions.filter(s => s.id !== chatId);
    localStorage.setItem('azamat_sessions', JSON.stringify(sessions));

    if (currentSessionId === chatId) {
        if (sessions.length > 0) loadSession(sessions[0].id);
        else createNewChat();
    }
    renderSidebar();
}

async function loadSession(id) {
    currentSessionId = id;
    const container = document.getElementById('messages-container');
    const welcome = document.getElementById('welcome-screen');
    container.innerHTML = '';

    let s = sessions.find(x => x.id === id);
    if (!s) return;

    if (!id.startsWith('temp-') && auth.currentUser) {
        try {
            const snapshot = await db.collection('users').doc(auth.currentUser.uid)
                .collection('chats').doc(id)
                .collection('messages')
                .orderBy('createdAt')
                .get();

            s.history = snapshot.docs.map(doc => ({
                role: doc.data().role,
                content: doc.data().content
            }));
        } catch (e) {
            console.error('Ошибка загрузки:', e);
        }
    }

    if (s.history && s.history.length > 0) {
        welcome.classList.add('hidden');
        container.classList.remove('hidden');
        s.history.forEach(m => appendMsg(m.role, m.content));
    } else {
        welcome.classList.remove('hidden');
        container.classList.add('hidden');
    }
    renderSidebar();
}

// ===== MESSAGES =====
async function handleSend() {
    const input = document.getElementById('user-input');
    const text = input.value.trim();
    if (!text || isLoading || !API_KEY) return;

    let s = sessions.find(x => x.id === currentSessionId);
    if (!s) { createNewChat(); s = sessions[0]; }

    appendMsg('user', text);
    s.history.push({ role: 'user', content: text });
    input.value = '';
    isLoading = true;

    document.getElementById('welcome-screen').classList.add('hidden');
    document.getElementById('messages-container').classList.remove('hidden');

    const tid = appendThinking();
    try {
        const lowerText = text.toLowerCase();
        const weatherCities = ['актау', 'актобе', 'алматы', 'астана', 'нурсултан', 'атырау', 'караганды', 'шымкент', 'павлодар', 'семей', 'тараз', 'костанай', 'кызылорда', 'уральск', 'петропавловск'];
        const isWeatherQuery = (lowerText.includes('погод') || lowerText.includes('ауа рай')) &&
            weatherCities.some(city => lowerText.includes(city));

        if (isWeatherQuery) {
            const foundCity = weatherCities.find(city => lowerText.includes(city));
            const weatherData = await getWeather(foundCity);
            removeThinking(tid);
            appendMsg('ai', weatherData);
            s.history.push({ role: 'assistant', content: weatherData });
            localStorage.setItem('azamat_sessions', JSON.stringify(sessions));
            isLoading = false;
            return;
        }

        const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${API_KEY}` },
            body: JSON.stringify({
                model: MODEL,
                messages: [{ role: 'system', content: langData[currentLang].system }, ...s.history]
            })
        });

        const d = await r.json();

        if (d.error) {
            throw new Error(d.error.message || 'Ошибка API');
        }

        if (!d.choices || d.choices.length === 0) {
            throw new Error('Модель вернула пустой ответ');
        }

        const aiReply = d.choices[0].message.content;

        removeThinking(tid);
        appendMsg('ai', aiReply);
        s.history.push({ role: 'assistant', content: aiReply });
        localStorage.setItem('azamat_sessions', JSON.stringify(sessions));

        if (accessToken) {
            await saveToDatabase(s.title, text, aiReply);
        }
        renderSidebar();
    } catch (e) {
        console.error(e);
        removeThinking(tid);
        appendMsg('ai', `❌ Ошибка: ${e.message}`);
    }
    isLoading = false;
}

async function saveToDatabase(title, userText, aiText) {
    try {
        const user = auth.currentUser;
        if (!user) return null;

        const s = sessions.find(x => x.id === currentSessionId);
        if (!s) return null;

        if (currentSessionId.startsWith('temp-')) {
            const chatRef = await db.collection('users').doc(user.uid)
                .collection('chats').add({
                    title: title,
                    language: currentLang,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });

            s.id = chatRef.id;
            currentSessionId = chatRef.id;
        }

        const chatRef = db.collection('users').doc(user.uid)
            .collection('chats').doc(currentSessionId);

        await chatRef.collection('messages').add({
            role: 'user', content: userText,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        await chatRef.collection('messages').add({
            role: 'assistant', content: aiText,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });

        return currentSessionId;
    } catch (e) {
        console.error("Firestore Error:", e);
        return null;
    }
}

function appendMsg(role, text) {
    const c = document.getElementById('messages-container');
    const d = document.createElement('div');
    d.className = role === 'user' ? 'flex justify-end chat-msg w-full' : 'flex justify-start chat-msg w-full';

    const formattedText = role === 'user' ? text : formatMarkdown(text);

    d.innerHTML = role === 'user'
        ? `<div class="bg-zinc-800 p-4 rounded-2xl max-w-md border border-zinc-700 text-sm">${text}</div>`
        : `<div class="flex gap-3 max-w-2xl"><div class="azamat-logo shrink-0 mt-1"></div><div class="bg-zinc-900 p-4 rounded-2xl text-sm leading-relaxed">${formattedText}</div></div>`;
    c.appendChild(d);

    if (role === 'assistant' || role === 'ai') {
        lastMessage = text;
        if (autoSpeak) setTimeout(() => speakLast(), 500);
        setTimeout(() => {
            if (window.MathJax) MathJax.typesetPromise([d]);
        }, 100);
    }

    document.getElementById('chat-window').scrollTo({ top: 999999, behavior: 'smooth' });
}

function formatMarkdown(text) {
    const mathBlocks = [];

    text = text.replace(/\$\$([\s\S]+?)\$\$/g, (match) => {
        mathBlocks.push(match);
        return `%%MATH_BLOCK_${mathBlocks.length - 1}%%`;
    });

    text = text.replace(/\$([^\$\n]+?)\$/g, (match) => {
        mathBlocks.push(match);
        return `%%MATH_BLOCK_${mathBlocks.length - 1}%%`;
    });

    text = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    text = text.replace(/```(\w+)?\n?([\s\S]*?)```/g, (match, lang, code) => {
        const randomId = 'code-' + Math.random().toString(36).substr(2, 9);
        return `<div class="code-block-wrapper my-3">
<div class="code-header bg-zinc-800 border border-zinc-700 rounded-t-lg px-3 py-2 flex justify-between items-center">
<span class="text-xs text-gray-400 font-mono">${lang || 'code'}</span>
<button onclick="copyCode('${randomId}', event)" class="copy-btn text-xs bg-zinc-700 hover:bg-zinc-600 px-2 py-1 rounded text-gray-300">
<i class="fas fa-copy mr-1"></i> Копировать
</button>
</div>
<pre id="${randomId}" class="bg-zinc-900 border-x border-b border-zinc-700 rounded-b-lg p-4 overflow-x-auto"><code class="text-green-400 text-sm font-mono whitespace-pre">${code}</code></pre>
</div>`;
    });

    text = text.replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold text-white">$1</strong>');
    text = text.replace(/\*(.+?)\*/g, '<em class="italic text-gray-300">$1</em>');
    text = text.replace(/`([^`]+?)`/g, '<code class="bg-zinc-800 text-green-400 px-1.5 py-0.5 rounded text-xs font-mono">$1</code>');
    text = text.replace(/^## (.+)$/gm, '<h2 class="text-lg font-bold text-white mt-4 mb-2">$1</h2>');
    text = text.replace(/^### (.+)$/gm, '<h3 class="text-base font-semibold text-gray-200 mt-3 mb-1">$1</h3>');
    text = text.replace(/^- (.+)$/gm, '<li class="ml-4 my-1 text-gray-200">• $1</li>');
    text = text.replace(/^\d+\. (.+)$/gm, '<li class="ml-4 my-1 text-gray-200">$1</li>');
    text = text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" class="text-green-400 underline hover:text-green-300">$1 <i class="fas fa-external-link-alt text-xs"></i></a>');
    text = text.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" class="text-green-400 underline hover:text-green-300 break-all">$1</a>');
    text = text.replace(/\n/g, '<br>');

    text = text.replace(/%%MATH_BLOCK_(\d+)%%/g, (match, idx) => {
        return mathBlocks[parseInt(idx)];
    });

    return text;
}

function createNewChat() {
    const id = "temp-" + Date.now();
    sessions.unshift({ id, title: langData[currentLang].newChat, history: [] });
    localStorage.setItem('azamat_sessions', JSON.stringify(sessions));
    currentSessionId = id;
    loadSession(id);
}

function appendThinking() {
    const id = 'th' + Date.now();
    const d = document.createElement('div');
    d.id = id; d.className = 'flex justify-start w-full';
    d.innerHTML = '<div class="bg-zinc-900 p-4 rounded-2xl ml-11 flex gap-1.5"><span class="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce"></span><span class="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce" style="animation-delay:0.2s"></span><span class="w-1.5 h-1.5 bg-green-500 rounded-full animate-bounce" style="animation-delay:0.4s"></span></div>';
    document.getElementById('messages-container').appendChild(d);
    return id;
}

function copyCode(elementId, event) {
    const codeElement = document.getElementById(elementId);
    const code = codeElement.innerText;
    navigator.clipboard.writeText(code).then(() => {
        const btn = event.target.closest('button');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-check mr-1"></i> Скопировано!';
        btn.classList.add('bg-green-600');
        setTimeout(() => { btn.innerHTML = originalText; btn.classList.remove('bg-green-600'); }, 2000);
    }).catch(err => console.error('Ошибка копирования:', err));
}

function removeThinking(id) { document.getElementById(id)?.remove(); }
function loginWithGoogle() { auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); }
function logout() { auth.signOut(); localStorage.clear(); location.reload(); }
function saveApiKey() { API_KEY = document.getElementById('key-input').value; localStorage.setItem('azamat_or_key', API_KEY); alert('OK!'); }
function toggleToolsPopup() { document.getElementById('tools-popup').classList.toggle('show'); }

document.getElementById('user-input').addEventListener('keypress', e => { if (e.key === 'Enter') handleSend(); });

async function switchLang(l) {
    if (l === currentLang) return;
    currentLang = l;
    document.getElementById('btn-kk').className = l === 'kk' ? 'accent-green border-b-2 border-green-500' : 'text-gray-500';
    document.getElementById('btn-ru').className = l === 'ru' ? 'accent-green border-b-2 border-green-500' : 'text-gray-500';
    document.getElementById('main-title').innerText = langData[l].title;
    document.getElementById('user-input').placeholder = langData[l].placeholder;
    document.getElementById('btn-new-chat').innerText = langData[l].newChat;

    const n = document.createElement('div');
    n.className = 'fixed top-20 left-1/2 -translate-x-1/2 bg-green-500 text-black px-6 py-3 rounded-2xl font-bold z-50';
    n.style.animation = 'fadeInOut 2s ease-in-out';
    n.innerText = l === 'kk' ? '✓ Қазақ тілі' : '✓ Русский язык';
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 2000);

    const s = sessions.find(x => x.id === currentSessionId);
    if (s) {
        s.history = s.history.filter(m => m.role !== 'system');
    }
}

function switchMode(mode) {
    currentMode = mode;
    localStorage.setItem('azamat_mode', mode);

    document.getElementById('btn-mode-chat').className = mode === 'chat'
        ? 'text-xs accent-green border-b-2 border-green-500'
        : 'text-xs text-gray-500';
    document.getElementById('btn-mode-doc').className = mode === 'document'
        ? 'text-xs accent-green border-b-2 border-green-500'
        : 'text-xs text-gray-500';

    const modeText = mode === 'chat' ? '💬 Режим общения' : '📄 Режим документа';
    const n = document.createElement('div');
    n.className = 'fixed top-20 left-1/2 -translate-x-1/2 bg-green-500 text-black px-6 py-3 rounded-2xl font-bold z-50';
    n.style.animation = 'fadeInOut 2s ease-in-out';
    n.innerText = modeText;
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 2000);
}

// ===== VOICE =====
let recognition = null;
let lastMessage = '';

function startVoiceInput() {
    if (!recognition) {
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) { alert('Браузер не поддерживает голосовой ввод'); return; }
        recognition = new SR();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.onstart = () => {
            document.getElementById('voice-btn').classList.add('bg-green-500');
            document.getElementById('main-logo')?.classList.add('listening');
        };
        recognition.onend = () => {
            document.getElementById('voice-btn').classList.remove('bg-green-500');
            document.getElementById('main-logo')?.classList.remove('listening');
        };
        recognition.onresult = (e) => {
            const text = e.results[0][0].transcript;
            document.getElementById('user-input').value = text;
        };
        recognition.onerror = (e) => console.error('Ошибка распознавания:', e.error);
    }
    recognition.lang = langData[currentLang].voiceLang;
    recognition.start();
}

const ELEVENLABS_KEY = 'sk_a69bf5a6312aafc0a4f631cb923c5fa0fc42cd880ec346a0';
const VOICE_ID = 'RdU9RJ3y0e8FAFYSj3EA';
let currentAudio = null;

async function speakLast() {
    if (!lastMessage) return;
    if (currentAudio) { currentAudio.pause(); currentAudio = null; }
    try {
        document.getElementById('main-logo')?.classList.add('speaking');
        const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}`, {
            method: 'POST',
            headers: { 'Accept': 'audio/mpeg', 'Content-Type': 'application/json', 'xi-api-key': ELEVENLABS_KEY },
            body: JSON.stringify({
                text: lastMessage,
                model_id: 'eleven_multilingual_v2',
                language_code: 'tr',
                voice_settings: { stability: 0.6, similarity_boost: 0.8 }
            })
        });
        if (!response.ok) { console.error('ElevenLabs ошибка:', response.status); return; }
        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        currentAudio = new Audio(audioUrl);
        currentAudio.onended = () => {
            document.getElementById('main-logo')?.classList.remove('speaking');
            URL.revokeObjectURL(audioUrl);
        };
        await currentAudio.play();
    } catch (error) {
        console.error('Ошибка озвучки:', error);
        document.getElementById('main-logo')?.classList.remove('speaking');
    }
}

function toggleAutoSpeak() { autoSpeak = !autoSpeak; localStorage.setItem('azamat_autospeak', autoSpeak); }
function setVolume(value) {
    document.getElementById('volume-text').innerText = value;
    if (currentAudio) currentAudio.volume = value / 100;
}

// ===== WEATHER =====
const CITY_COORDS = {
    'актау': { lat: 43.6515, lon: 51.1973, name: 'Актау' },
    'актобе': { lat: 50.2797, lon: 57.2073, name: 'Актобе' },
    'алматы': { lat: 43.2220, lon: 76.8512, name: 'Алматы' },
    'астана': { lat: 51.1801, lon: 71.4460, name: 'Астана' },
    'нурсултан': { lat: 51.1801, lon: 71.4460, name: 'Астана' },
    'атырау': { lat: 47.1167, lon: 51.8833, name: 'Атырау' },
    'караганды': { lat: 49.8047, lon: 73.1094, name: 'Қарағанды' },
    'шымкент': { lat: 42.3000, lon: 69.6000, name: 'Шымкент' },
    'павлодар': { lat: 52.2873, lon: 76.9674, name: 'Павлодар' },
    'семей': { lat: 50.4111, lon: 80.2275, name: 'Семей' },
    'тараз': { lat: 42.9000, lon: 71.3667, name: 'Тараз' },
    'костанай': { lat: 53.2144, lon: 63.6249, name: 'Қостанай' },
    'кызылорда': { lat: 44.8479, lon: 65.5093, name: 'Қызылорда' },
    'уральск': { lat: 51.2333, lon: 51.3667, name: 'Орал' },
    'петропавловск': { lat: 54.8750, lon: 69.1639, name: 'Петропавл' }
};

const WMO_CODES = {
    0: 'ясно', 1: 'преимущественно ясно', 2: 'переменная облачность',
    3: 'пасмурно', 45: 'туман', 48: 'изморозь',
    51: 'лёгкая морось', 53: 'морось', 55: 'сильная морось',
    61: 'небольшой дождь', 63: 'дождь', 65: 'сильный дождь',
    71: 'небольшой снег', 73: 'снег', 75: 'сильный снег',
    80: 'ливень', 81: 'ливни', 82: 'сильный ливень',
    95: 'гроза', 96: 'гроза с градом', 99: 'сильная гроза с градом'
};

async function getWeather(cityKey) {
    try {
        const city = CITY_COORDS[cityKey.toLowerCase()];
        if (!city) return currentLang === 'kk' ? '❌ Қала табылмады' : '❌ Город не найден';

        const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lon}&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,wind_speed_10m,surface_pressure&wind_speed_unit=kmh&timezone=auto`;
        const response = await fetch(url);
        const data = await response.json();
        const c = data.current;

        const temp = Math.round(c.temperature_2m);
        const feelsLike = Math.round(c.apparent_temperature);
        const description = WMO_CODES[c.weather_code] || 'переменная облачность';
        const humidity = c.relative_humidity_2m;
        const windSpeed = Math.round(c.wind_speed_10m);
        const pressure = Math.round(c.surface_pressure);

        const now = new Date();
        const localTime = now.toLocaleString('ru-RU', {
            timeZone: 'Asia/Aqtau',
            hour: '2-digit', minute: '2-digit',
            day: 'numeric', month: 'long', weekday: 'long'
        });

        return currentLang === 'kk'
            ? `**${city.name} қаласындағы ауа райы**\n📅 ${localTime}\n\n🌡️ **Температура:** ${temp}°C (сезіледі ${feelsLike}°C)\n☁️ **Жағдай:** ${description}\n💧 **Ылғалдылық:** ${humidity}%\n💨 **Жел:** ${windSpeed} км/сағ\n🔽 **Қысым:** ${pressure} гПа`
            : `**Погода в городе ${city.name}**\n📅 ${localTime}\n\n🌡️ **Температура:** ${temp}°C (ощущается ${feelsLike}°C)\n☁️ **Состояние:** ${description}\n💧 **Влажность:** ${humidity}%\n💨 **Ветер:** ${windSpeed} км/ч\n🔽 **Давление:** ${pressure} гПа`;

    } catch (error) {
        console.error('Погода ошибка:', error);
        return currentLang === 'kk' ? '❌ Ауа райын алу қатесі' : '❌ Ошибка получения погоды';
    }
}