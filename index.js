const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

// Получаем ключ из секретных переменных (на Render.com)
const MISTRAL_API_KEY = process.env.MISTRAL_API_KEY;

// Защита: если ключ не задан — сервер не запустится
if (!MISTRAL_API_KEY) {
  console.error('❌ ОШИБКА: Не задан MISTRAL_API_KEY. Добавьте его в Environment Variables на Render.');
  process.exit(1);
}

// Обработка запроса от твоего сайта
app.post('/ask', async (req, res) => {
  try {
    const { problem } = req.body;

    if (!problem || problem.length < 2) {
      return res.status(400).json({ error: 'Проблема слишком короткая' });
    }

    const response = await axios.post(
      'https://api.mistral.ai/v1/chat/completions', // ← без пробелов!
      {
        model: 'mistral-small-latest',
        messages: [
          {
            role: 'system',
            content: 'Ты — эксперт по бизнес-системам и решению проблем. Отвечай чётко, по делу, на русском языке. Не используй списки, только сплошной текст. Максимум 300 слов.'
          },
          { role: 'user', content: problem }
        ],
        max_tokens: 800,
        temperature: 0.5
      },
      {
        headers: {
          'Authorization': `Bearer ${MISTRAL_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const answer = response.data.choices[0].message.content.trim();
    res.json({ answer });
  } catch (error) {
    console.error('Ошибка:', error.response?.data || error.message);
    res.status(500).json({ error: 'Не удалось получить ответ от ИИ' });
  }
});

// Запуск сервера
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Сервер запущен на порту ${PORT}`);
});
