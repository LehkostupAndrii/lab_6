// server.js
const express = require('express');
const Mailjet = require('node-mailjet');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Мідлварі для обов'язкового розпаршування JSON та даних з HTML-форм
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Роздача статичних файлів контенту (HTML, CSS, JS) із папки public
app.use(express.static(path.join(__dirname, 'public')));

// Ініціалізація підключення до Mailjet API
const mailjet = Mailjet.apiConnect(
    process.env.MJ_APIKEY_PUBLIC,
    process.env.MJ_APIKEY_PRIVATE
);

// Ендпоінт для обробки форми зворотного зв'язку
app.post('/api/contact', async (req, res) => {
    const { name, email, phone, message } = req.body;

    // Валідація вхідних даних на сервері
    if (!name || !email || !message) {
        return res.status(400).json({ 
            success: false, 
            error: "Будь ласка, заповніть усі обов'язкові поля (Ім'я, Email, Повідомлення)." 
        });
    }

    try {
        // Відправка листа через SDK Mailjet
        const request = await mailjet.post('send', { version: 'v3.1' }).request({
            Messages: [
                {
                    From: {
                        Email: process.env.FROM_EMAIL, 
                        Name: "Сайт-Резюме Зворотний Зв'язок"
                    },
                    To: [
                        {
                            Email: process.env.TO_EMAIL || process.env.FROM_EMAIL,
                            Name: "Власник Сайту"
                        }
                    ],
                    Subject: `Нове повідомлення від ${name} (Лабораторна №6)`,
                    TextPart: `Ім'я: ${name}\nEmail: ${email}\nТелефон: ${phone || 'Не вказано'}\n\nПовідомлення:\n${message}`,
                    HTMLPart: `
                        <div style="font-family: sans-serif; padding: 20px; color: #333;">
                            <h2 style="color: #2563eb;">Нове повідомлення з форми сайту</h2>
                            <p><strong>Ім'я відправника:</strong> ${name}</p>
                            <p><strong>Email:</strong> ${email}</p>
                            <p><strong>Телефон:</strong> ${phone || 'Не вказано'}</p>
                            <hr style="border: 1px solid #eee;" />
                            <p><strong>Текст повідомлення:</strong></p>
                            <p style="background: #f4f6f8; padding: 15px; border-radius: 5px;">${message.replace(/\n/g, '<br>')}</p>
                        </div>
                    `
                }
            ]
        });

        console.log("Лист успішно надіслано:", request.body);
        return res.status(200).json({ success: true, message: "Повідомлення надіслано успішно!" });
    } catch (error) {
        console.error("Критична помилка Mailjet API:", error.statusCode, error.message);
        return res.status(500).json({ 
            success: false, 
            error: "Помилка сервера при відправці. Перевірте правильність API-ключів та верифікацію email в Mailjet." 
        });
    }
});

app.listen(PORT, () => {
    console.log(`Сервер успішно запущено на порту ${PORT}`);
    console.log(`Локальна сторінка доступна за адресою: http://localhost:${PORT}`);
});