import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { SchoolData } from "../types";

// We use Gemini 2.5 Flash for the initial grounding search as it is fast and supports tools well.
const ANALYSIS_MODEL = "gemini-2.5-flash";

// We use Gemini 3 Pro for the chatbot to provide deep reasoning (Thinking Mode).
const CHAT_MODEL = "gemini-3-pro-preview";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeSchool = async (schoolName: string, userAddress?: string): Promise<SchoolData> => {
  let prompt = `"${schoolName}" okulu için detaylı bir araştırma yap ve Türkçe rapor hazırla.
  
  Raporu KESİNLİKLE aşağıdaki 3 ana başlık (##) altında topla. Başka ana başlık kullanma.

  ## İstatistikler
  Aşağıdaki bilgileri ara ve madde işaretiyle listele (Bulamazsan 'Belirtilmemiş' yaz):
  - **Öğretmen Sayısı**: Tahmini veya kesin sayı.
  - **Öğrenci Sayısı**: Kapasite veya mevcut sayı.
  - **Okul Türü/Seviyesi**: (Anadolu Lisesi, İlkokul vb.)
  - **Bağlı Olduğu İlçe**: İlçe adı ve varsa başarı sıralaması.
  - **Bölge Web Sitesi**: Varsa ilçe milli eğitim linki.

  ## Ulaşım
  Okulun tam açık adresini Google Haritalar'dan bul ve yaz.
  `;

  if (userAddress) {
    prompt += `
    Kullanıcı adresi: "${userAddress}".
    Bu adresten okula ulaşım süresini bulmak için Google Arama'yı kullan (Örn: "${userAddress} ile ${schoolName} arası kaç dk trafik").
    Google Haritalar aracı doğrudan rota vermeyebilir, bu yüzden Google Arama sonuçlarını yorumlayarak şunları yaz:
    - **Araba ile**: Tahmini mesafe ve trafikli sürüş süresi.
    - **Toplu Taşıma**: Varsa tahmini süre ve hat bilgisi.
    - **Yürüme**: Mesafe uygunsa tahmini süre.
    `;
  } else {
    prompt += `
    Kullanıcı adresi girilmediği için sadece okulun konumunu ve genel ulaşım imkanlarını (metro, otobüs duraklarına yakınlık) özetle.
    `;
  }

  prompt += `
  ## İnceleme ve Analiz
  Okul hakkındaki yorumları, forumları ve şikayetleri tarayarak detaylı bir analiz yap:
  - **Genel İtibar**: Yönetim, disiplin ve akademik başarı.
  - **Duygu Analizi**:
    - Genel Duygu: (Pozitif / Negatif / Nötr)
    - Puan: 10 üzerinden değerlendirme.
  - **Öne Çıkanlar**: En çok bahsedilen 3 olumlu ve 3 olumsuz özellik.
  `;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: ANALYSIS_MODEL,
      contents: prompt,
      config: {
        // Enable both Search and Maps grounding
        // We prioritize Search for routes/reviews and Maps for location verification
        tools: [
          { googleSearch: {} },
          { googleMaps: {} }
        ],
      },
    });

    // Extract grounding metadata
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    return {
      schoolName,
      markdownReport: response.text || "Bilgi bulunamadı.",
      groundingChunks: chunks,
    };

  } catch (error) {
    console.error("Error analyzing school:", error);
    throw error;
  }
};

export const createChatSession = (context?: string): Chat => {
  const systemInstruction = `Siz yeni bir öğretmene yardımcı olan uzman bir eğitim danışmanısınız.
  ${context ? `Kullanıcı şu anda bir okul raporunu inceliyor. İşte bağlam:\n${context}\n` : ''}
  Bu okul, öğretmenlik tavsiyeleri, sınıf yönetimi veya kariyer rehberliği hakkındaki soruları yanıtlayın.
  
  Cevaplarınızda düşünceli, teşvik edici ve gerçekçi olun. Türkçe cevap verin.`;

  return ai.chats.create({
    model: CHAT_MODEL,
    config: {
      systemInstruction,
      // Enable Thinking Mode for complex reasoning
      thinkingConfig: {
        thinkingBudget: 32768
      },
    },
  });
};

export const sendMessageToChat = async (chat: Chat, message: string) => {
  try {
    const response = await chat.sendMessageStream({ message });
    return response;
  } catch (error) {
    console.error("Error in chat:", error);
    throw error;
  }
};