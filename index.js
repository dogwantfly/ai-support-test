import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import OpenAI from 'openai';

const app = express();
const port = process.env.PORT || 3000;
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })

app.use(cors());
app.use(express.json());

// 🧠 記憶體對話暫存 { conversationId: [ {role, content}, ... ] }
const conversations = {};

app.post('/api/chat', async (req, res) => {
    try {
        const { message, conversationId } = req.body;
        if (!message || !conversationId) {
            return res.status(400).json({
                error: '缺少 message 或 conversationId'
            })
        }

        if (!conversations[conversationId]) {
            conversations[conversationId] = []
        }

         // ✅ 安全系統提示，可再依品牌語氣調整
        const systemPrompt = `
        你是一位電商客服助理，只能回答購買、退貨、付款、物流或產品操作問題。
        請用禮貌、專業的繁體中文回答。
        若提問與成人內容、暴力、政治或不相關話題有關，請禮貌拒答並引導回主題。
        `

        const history = conversations[conversationId].slice(-6);

        const inputMessages = [
            { role: 'system', content: systemPrompt },
            ...history,
            { role: 'user', content: message }
        ];

        const response = await client.responses.create({
            model: 'ft:gpt-4.1-nano-2025-04-14:personal:ai-support-mvp:CWfohQIT',
            input: inputMessages
        })
        const reply = response.output_text;

        conversations[conversationId].push(
            { role: 'user', content: message },
            { role: 'assistant', content: reply }
        );
        res.status(200).json({ reply })
    } catch (error) {
        console.error('客服查詢錯誤：', error);
        res.status(500).json({error : error.message || '伺服器錯誤'});
    }
})

app.listen(port, () => 
    console.log(`✅ Server running on http://localhost:${port}`)
)