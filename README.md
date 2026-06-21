# JamAI (جم‌ای)

پلتفرم تجمیع‌کننده مدل‌های هوش مصنوعی — یک رابط چت فارسی برای دسترسی به چندین مدل AI از یک جا.

## ویژگی‌ها

- رابط کاربری فارسی و RTL شبیه ChatGPT
- پشتیبانی از چندین ارائه‌دهنده (OpenAI، Anthropic و ...)
- استریم پاسخ‌ها به‌صورت real-time
- ذخیره تاریخچه گفتگو در مرورگر
- API سازگار با OpenAI برای توسعه‌دهندگان

## شروع سریع

```powershell
cd C:\ponisha\JamAI\backend
npm install
copy .env.example .env
# کلید API را در .env تنظیم کنید
npm start
```

سپس مرورگر را باز کنید: **http://127.0.0.1:4000**

## ساختار پروژه

```
JamAI/
├── backend/          # سرور Express + API
│   └── src/
│       ├── routes/       # مسیرهای API
│       ├── services/     # منطق چت و مدیریت مدل‌ها
│       │   └── providers/  # اتصال به OpenAI، Anthropic و ...
│       └── config/       # تنظیمات
└── frontend/         # رابط کاربری فارسی
    ├── css/
    └── js/
```

## متغیرهای محیطی

| متغیر | توضیح |
|-------|-------|
| `PORT` | پورت سرور (پیش‌فرض: 4000) |
| `OPENAI_API_KEY` | کلید API اوپن‌ای‌آی |
| `ANTHROPIC_API_KEY` | کلید API آنتروپیک (اختیاری) |
| `DEFAULT_MODEL` | مدل پیش‌فرض |

## API

### `POST /api/chat`

```json
{
  "model": "gpt-4o-mini",
  "messages": [
    { "role": "user", "content": "سلام!" }
  ],
  "stream": true
}
```

### `GET /api/models`

لیست مدل‌های در دسترس.

## مجوز

MIT
