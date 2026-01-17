const TelegramBot = require('node-telegram-bot-api');
const fs = require('fs');
const path = require('path');

// Bot tokeningizni shu yerga qo'ying
const TOKEN = process.env.TELEGRAM_BOT_TOKEN || '6797616952:AAEPj9veqp0eTrhYixNlgWm5We52sB3To-w';

const bot = new TelegramBot(TOKEN, { polling: true });

// Ma'lumotlarni saqlash uchun fayl
const DATA_FILE = path.join(__dirname, 'data.json');

// Ma'lumotlarni yuklash
function loadData() {
    try {
        if (fs.existsSync(DATA_FILE)) {
            return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        }
    } catch (err) {
        console.error('Ma\'lumotlarni yuklashda xato:', err);
    }
    return {};
}

// Ma'lumotlarni saqlash
function saveData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// Foydalanuvchi ma'lumotlarini olish
function getUserData(userId) {
    const data = loadData();
    if (!data[userId]) {
        data[userId] = {
            namoz: {
                bomdod: 0,
                peshin: 0,
                asr: 0,
                shom: 0,
                xufton: 0
            },
            rejalar: []
        };
        saveData(data);
    }
    return data[userId];
}

// Foydalanuvchi ma'lumotlarini yangilash
function updateUserData(userId, userData) {
    const data = loadData();
    data[userId] = userData;
    saveData(data);
}

// Asosiy klaviaturani yaratish
function getMainKeyboard(userId) {
    const userData = getUserData(userId);
    const namoz = userData.namoz;
    
    const keyboard = {
        inline_keyboard: [
            [
                { text: '➖', callback_data: 'minus_bomdod' },
                { text: `Bomdod (${namoz.bomdod})`, callback_data: 'info_bomdod' },
                { text: '➕', callback_data: 'plus_bomdod' }
            ],
            [
                { text: '➖', callback_data: 'minus_peshin' },
                { text: `Peshin (${namoz.peshin})`, callback_data: 'info_peshin' },
                { text: '➕', callback_data: 'plus_peshin' }
            ],
            [
                { text: '➖', callback_data: 'minus_asr' },
                { text: `Asr (${namoz.asr})`, callback_data: 'info_asr' },
                { text: '➕', callback_data: 'plus_asr' }
            ],
            [
                { text: '➖', callback_data: 'minus_shom' },
                { text: `Shom (${namoz.shom})`, callback_data: 'info_shom' },
                { text: '➕', callback_data: 'plus_shom' }
            ],
            [
                { text: '➖', callback_data: 'minus_xufton' },
                { text: `Xufton (${namoz.xufton})`, callback_data: 'info_xufton' },
                { text: '➕', callback_data: 'plus_xufton' }
            ]
        ]
    };
    
    // Rejalarni qo'shish
    if (userData.rejalar && userData.rejalar.length > 0) {
        keyboard.inline_keyboard.push([{ text: '━━━━━ REJALAR ━━━━━', callback_data: 'divider' }]);
        
        userData.rejalar.forEach((reja, index) => {
            keyboard.inline_keyboard.push([
                { text: `${index + 1}. ${reja} ✅`, callback_data: `reja_${index}` }
            ]);
        });
    }
    
    return keyboard;
}

// Asosiy xabar matnini yaratish
function getMainMessage(userId) {
    const userData = getUserData(userId);
    const jami = Object.values(userData.namoz).reduce((a, b) => a + b, 0);
    
    let text = `📿 *Qazo namozlar hisobi*\n\n`;
    text += `Jami qazo: *${jami}* ta\n\n`;
    text += `_Tugmalardan foydalaning:_\n`;
    text += `➕ - qazo qo'shish\n`;
    text += `➖ - qazo ayirish\n\n`;
    
    if (userData.rejalar && userData.rejalar.length > 0) {
        text += `📋 *Rejalaringiz:* ${userData.rejalar.length} ta\n`;
        text += `_Bajarilgan rejani bosing_\n\n`;
    }
    
    text += `💡 _Yangi reja qo'shish uchun shunchaki yozing_`;
    
    return text;
}

// /start komandasi
bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id.toString();
    
    getUserData(userId); // Foydalanuvchini yaratish
    
    await bot.sendMessage(chatId, getMainMessage(userId), {
        parse_mode: 'Markdown',
        reply_markup: getMainKeyboard(userId)
    });
});

// Callback query handler
bot.on('callback_query', async (query) => {
    const chatId = query.message.chat.id;
    const messageId = query.message.message_id;
    const userId = query.from.id.toString();
    const data = query.data;
    
    const userData = getUserData(userId);
    
    // Divider bosilsa hech narsa qilmaymiz
    if (data === 'divider' || data.startsWith('info_')) {
        await bot.answerCallbackQuery(query.id);
        return;
    }
    
    // Namoz plus/minus
    if (data.startsWith('plus_') || data.startsWith('minus_')) {
        const [action, namozType] = data.split('_');
        
        if (action === 'plus') {
            userData.namoz[namozType]++;
        } else if (action === 'minus' && userData.namoz[namozType] > 0) {
            userData.namoz[namozType]--;
        }
        
        updateUserData(userId, userData);
        
        await bot.editMessageText(getMainMessage(userId), {
            chat_id: chatId,
            message_id: messageId,
            parse_mode: 'Markdown',
            reply_markup: getMainKeyboard(userId)
        });
        
        await bot.answerCallbackQuery(query.id);
        return;
    }
    
    // Reja bosildi - tasdiqlash so'rash
    if (data.startsWith('reja_')) {
        const rejaIndex = parseInt(data.split('_')[1]);
        const rejaText = userData.rejalar[rejaIndex];
        
        await bot.editMessageText(
            `✅ *Reja bajarildi deb belgilanadimi?*\n\n"${rejaText}"`,
            {
                chat_id: chatId,
                message_id: messageId,
                parse_mode: 'Markdown',
                reply_markup: {
                    inline_keyboard: [
                        [
                            { text: '✅ Ha, bajarildi', callback_data: `confirm_${rejaIndex}` },
                            { text: '❌ Yo\'q', callback_data: 'cancel' }
                        ]
                    ]
                }
            }
        );
        
        await bot.answerCallbackQuery(query.id);
        return;
    }
    
    // Reja tasdiqlandi
    if (data.startsWith('confirm_')) {
        const rejaIndex = parseInt(data.split('_')[1]);
        const rejaText = userData.rejalar[rejaIndex];
        
        userData.rejalar.splice(rejaIndex, 1);
        updateUserData(userId, userData);
        
        await bot.editMessageText(getMainMessage(userId), {
            chat_id: chatId,
            message_id: messageId,
            parse_mode: 'Markdown',
            reply_markup: getMainKeyboard(userId)
        });
        
        await bot.answerCallbackQuery(query.id, {
            text: `"${rejaText}" - bajarildi! 🎉`,
            show_alert: false
        });
        return;
    }
    
    // Bekor qilish
    if (data === 'cancel') {
        await bot.editMessageText(getMainMessage(userId), {
            chat_id: chatId,
            message_id: messageId,
            parse_mode: 'Markdown',
            reply_markup: getMainKeyboard(userId)
        });
        
        await bot.answerCallbackQuery(query.id);
        return;
    }
});

// Oddiy xabar - reja sifatida qo'shiladi
bot.on('message', async (msg) => {
    // Komandalarni o'tkazib yuborish
    if (msg.text && msg.text.startsWith('/')) return;
    
    const chatId = msg.chat.id;
    const userId = msg.from.id.toString();
    const text = msg.text;
    
    if (!text || text.trim() === '') return;
    
    const userData = getUserData(userId);
    
    // Rejaga qo'shish
    userData.rejalar.push(text.trim());
    updateUserData(userId, userData);
    
    // Eski xabarni o'chirish (agar mavjud bo'lsa)
    try {
        await bot.deleteMessage(chatId, msg.message_id);
    } catch (err) {
        // Xato bo'lsa e'tibor bermaymiz
    }
    
    // Yangi asosiy xabar yuborish
    await bot.sendMessage(chatId, getMainMessage(userId), {
        parse_mode: 'Markdown',
        reply_markup: getMainKeyboard(userId)
    });
});

console.log('🤖 Bot ishga tushdi...');
