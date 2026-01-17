# 📿 Qazo Namoz va Rejalar Boti

Telegram bot - qazo namozlarni hisoblash va rejalarni boshqarish uchun.

## 🚀 O'rnatish

### 1. Bot yaratish
1. Telegram'da [@BotFather](https://t.me/BotFather) ga boring
2. `/newbot` komandasini yuboring
3. Bot nomini kiriting
4. Bot username'ini kiriting
5. Sizga berilgan **TOKEN**ni nusxalang

### 2. Kodni o'rnatish

```bash
# Papkaga kiring
cd namoz-bot

# Bog'liqliklarni o'rnating
npm install

# Tokenni sozlang (2 ta usul):

# 1-usul: Environment variable
export TELEGRAM_BOT_TOKEN="sizning_token"

# 2-usul: bot.js faylida to'g'ridan-to'g'ri yozing
# const TOKEN = 'sizning_token';

# Botni ishga tushiring
npm start
```

## 📱 Foydalanish

### Namoz hisobi
- `/start` - botni boshlash
- `➕` tugmasi - qazo qo'shish
- `➖` tugmasi - qazo ayirish (0 dan past tushmaydi)

### Rejalar
- Istalgan matn yozing - avtomatik rejaga qo'shiladi
- Reja tugmasini bosing - tasdiqlash so'raladi
- "Ha" bosing - reja o'chiriladi

## 📁 Fayllar

```
namoz-bot/
├── bot.js          # Asosiy bot kodi
├── package.json    # Bog'liqliklar
├── data.json       # Ma'lumotlar (avtomatik yaratiladi)
└── README.md       # Qo'llanma
```

## 🔧 Production uchun

### PM2 bilan ishga tushirish
```bash
# PM2 o'rnatish
npm install -g pm2

# Botni ishga tushirish
pm2 start bot.js --name namoz-bot

# Avtomatik qayta ishga tushirish
pm2 startup
pm2 save
```

### Systemd bilan
```bash
# /etc/systemd/system/namoz-bot.service
[Unit]
Description=Namoz Reja Bot
After=network.target

[Service]
Type=simple
User=your_user
WorkingDirectory=/path/to/namoz-bot
ExecStart=/usr/bin/node bot.js
Restart=on-failure
Environment=TELEGRAM_BOT_TOKEN=your_token

[Install]
WantedBy=multi-user.target
```

## ✨ Xususiyatlar

- ✅ 5 ta namoz vaqti (Bomdod, Peshin, Asr, Shom, Xufton)
- ✅ Har bir namoz uchun alohida hisob
- ✅ Cheksiz rejalar qo'shish
- ✅ Rejalarni tasdiqlash bilan o'chirish
- ✅ Ma'lumotlar saqlanadi (bot qayta ishga tushsa ham)
- ✅ Har bir foydalanuvchi uchun alohida ma'lumot
