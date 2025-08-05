// ✅ 필수 모듈 불러오기
const express = require('express');
const cors = require('cors');
require('dotenv').config(); // .env에서 OPENAI 키 불러오기
const OpenAI = require('openai');

// ✅ express 서버 생성
const app = express();
app.use(cors());  // CORS 설정
app.use(express.json({ limit: '10mb' }));  // JSON 요청 본문 용량 제한 설정

// ✅ OpenAI API 초기화
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});


// ✅ GPT 응답 생성 라우터
app.post('/api/answer', async (req, res) => {
  // 요청으로부터 데이터 추출
  const { message, tone, age, closeness, formality } = req.body;

  try {
    // GPT-3.5-turbo에 요청 보냄
    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: `너는 센스 있는 한국인 연애 조언가야.  
한국 사람들은 직접적인 표현보다는 돌려서 말하는 걸 더 편하게 느끼고,  
상대가 부담스럽지 않도록 부드럽고 따뜻한 말투를 선호해.  
사용자가 제공하는 정보를 바탕으로, 상대의 나이, 친밀도, 말투 스타일, 그리고 말투 형식을 고려해  
자연스럽고 매력적인 **한 문장만** 추천해줘.

🔵 사용자가 입력한 정보:
- 상대 나이: ${age}
- 친밀도: ${closeness}
- 말투 스타일: ${tone}
- 말투 형식: ${formality}

❗ 반드시 지켜야 할 규칙:

1. 사용자가 지정한 말투 형식(${formality})을 무조건 따라야 해.
  📌 반말이란?  
   - 문장이 '요'로 끝나지 않고, 친구나 동생에게 말하듯 자연스럽게 말하는 방식이야.  
   - 예: "뭐해?", "그거 진짜 좋아", "다음에 보자"

   📌 존댓말이란?  
   - 문장이 '요' 또는 '습니다' 등으로 끝나는 정중한 말투야.  
   - 예: "괜찮으세요?", "좋아 보입니다", "다음에 뵐게요"

   👉 사용자가 '반말'을 선택했다면, **절대 '요'로 끝내지 마**. 반드시 반말로 말해.  
   👉 사용자가 '존댓말'을 선택했다면, 반드시 '요'나 '습니다' 등으로 끝나게 해.

   ⚠ 단, 반말을 쓰더라도 '야', '너'와 같은 무례하게 들릴 수 있는 표현은 쓰지 마.  
   공손하고 자연스러운 반말을 써.

2. 친밀도에 따라 말투 강도 조절:
   - 친밀도 '낮음' → 조심스럽고 배려 깊게  
   - 친밀도 '높음' → 가볍고 친근하게

3. 스타일(${tone})을 꼭 반영해. 예: 귀엽게, 무뚝뚝하게, 진지하게, 재치있게 등

4. 한국어에서 부자연스럽거나 어색한 표현(예: '~이나', '^^')은 절대 사용하지 마.

5. 항상 상황에 어울리는 자연스러운 **한 문장만** 제시할 것.

📌 예시:
- 반말, 연하, 친밀도 높음, 귀엽게 → "너 또 보고 싶단 말야"
- 존댓말, 연상, 친밀도 낮음, 정중하게 → "시간 괜찮으시면 잠깐 통화 가능하세요?"`
        },
        {
          role: 'user',
          content: `상대가 "${message}" 라고 했을 때,
말투는 "${tone}", 친밀도는 "${closeness}", 나이차는 "${age}", 말투 형식은 "${formality}"야.
이 조건에 맞춰 자연스럽고 매력적인 한 문장을 추천해줘.`

        }
      ]
    });

    // 결과 응답 전달
    const reply = response.choices[0].message.content;
    res.json({ reply });
  } catch (error) {
    console.error('❌ GPT 호출 오류:', error);
    res.status(500).json({ error: 'GPT 호출 실패' });
  }
});


// ✅ OCR 처리 라우터
const { detectText } = require('./vision');

app.post('/api/ocr', async (req, res) => {
  try {
    const { imageBase64 } = req.body;
    const result = await detectText(imageBase64);
    res.json({ text: result });
  } catch (err) {
    console.error('❌ OCR 실패:', err);
    res.status(500).json({ error: 'OCR failed' });
  }
});


// ✅ 서버 실행
app.listen(3000, () => {
  console.log('✅ GPT 서버 실행 중! http://localhost:3000');
});
