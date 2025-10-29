import { GoogleGenAI, Type } from "@google/genai";
import { type Question, type PlayerAnswer, QuestionType, type QuizContent } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const QUIZ_SCHEMA = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      type: {
        type: Type.STRING,
        enum: Object.values(QuestionType),
        description: 'Loại câu hỏi.'
      },
      question: {
        type: Type.STRING,
        description: 'Câu hỏi. Đối với dạng điền vào chỗ trống, sử dụng "___" cho phần trống.'
      },
      options: {
        type: Type.ARRAY,
        description: 'Mảng chứa 4 lựa chọn trả lời. BẮT BUỘC cho câu hỏi trắc nghiệm (MULTIPLE_CHOICE).',
        items: { type: Type.STRING }
      },
      correctAnswer: {
        type: Type.STRING,
        description: 'Đáp án đúng. Là một chuỗi cho các loại trắc nghiệm, điền vào chỗ trống, trả lời ngắn. Là chuỗi "true" hoặc "false" cho câu hỏi Đúng/Sai.'
      },
      explanation: {
        type: Type.STRING,
        description: 'Giải thích ngắn gọn, rõ ràng tại sao đáp án đó là đúng.'
      }
    },
    required: ['type', 'question', 'correctAnswer', 'explanation']
  }
};

export const generateQuiz = async (content: QuizContent, numQuestions: number, questionTypes: QuestionType[]): Promise<Question[]> => {
  try {
    const typeMapping = {
        [QuestionType.MULTIPLE_CHOICE]: 'Trắc nghiệm (có 4 lựa chọn)',
        [QuestionType.TRUE_FALSE]: 'Đúng/Sai (mệnh đề đúng hoặc sai)',
        [QuestionType.FILL_IN_THE_BLANK]: 'Điền vào chỗ trống (dùng "___" cho chỗ trống)',
        [QuestionType.SHORT_ANSWER]: 'Trả lời ngắn (câu hỏi mở)',
    };
    const allowedTypes = questionTypes.map(t => typeMapping[t]).join(', ');

     const commonInstructions = `
      Trộn đều các dạng câu hỏi sau: ${allowedTypes}.
      
      Yêu cầu cho từng loại:
      - ${typeMapping[QuestionType.MULTIPLE_CHOICE]}: Thuộc tính "options" phải là một mảng 4 chuỗi.
      - ${typeMapping[QuestionType.TRUE_FALSE]}: "correctAnswer" phải là chuỗi "true" hoặc "false".
      - ${typeMapping[QuestionType.FILL_IN_THE_BLANK]}: "question" phải có "___". "correctAnswer" là từ/cụm từ cần điền.
      - ${typeMapping[QuestionType.SHORT_ANSWER]}: "correctAnswer" là một câu trả lời mẫu lý tưởng.

      Đảm bảo các câu hỏi phù hợp với trình độ học sinh và có độ khó tăng dần nếu có thể.`;

    let contentsPayload;

    if (content.file) {
        const promptText = `Dựa vào nội dung trong hình ảnh này, hãy tạo một bài kiểm tra gồm ${numQuestions} câu hỏi bằng tiếng Việt.${commonInstructions}`;
        contentsPayload = {
            parts: [
                { text: promptText },
                { inlineData: { mimeType: content.file.mimeType, data: content.file.data } }
            ]
        };
    } else if (content.text) {
        const promptText = `Dựa vào chủ đề hoặc nội dung sau đây: "${content.text}", hãy tạo một bài kiểm tra gồm ${numQuestions} câu hỏi bằng tiếng Việt.${commonInstructions}`;
        contentsPayload = promptText;
    } else {
        throw new Error("No content was provided to generate the quiz.");
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contentsPayload,
      config: {
        responseMimeType: "application/json",
        responseSchema: QUIZ_SCHEMA
      }
    });
    const jsonText = response.text.trim();
    const rawQuizData: any[] = JSON.parse(jsonText);

    if (!Array.isArray(rawQuizData) || rawQuizData.length === 0) {
        throw new Error("AI did not return a valid quiz array.");
    }

    const quizData = rawQuizData.map((item: any): Question | null => {
        switch (item.type) {
            case QuestionType.MULTIPLE_CHOICE:
                if (Array.isArray(item.options) && item.options.length > 0) {
                    return item as Question;
                }
                return null;
            case QuestionType.TRUE_FALSE:
                return { ...item, correctAnswer: item.correctAnswer.toLowerCase() === 'true' };
            case QuestionType.FILL_IN_THE_BLANK:
            case QuestionType.SHORT_ANSWER:
                return item as Question;
            default:
                return null;
        }
    }).filter((q): q is Question => q !== null);

    return quizData;

  } catch (error) {
    console.error("Error generating quiz:", error);
    throw new Error("Không thể tạo bài kiểm tra. Vui lòng thử lại.");
  }
};

export const evaluateShortAnswer = async (question: string, studentAnswer: string, idealAnswer: string): Promise<{ isCorrect: boolean; feedback: string }> => {
    try {
        const prompt = `Một học sinh đang làm bài kiểm tra. Hãy đánh giá câu trả lời của học sinh một cách nghiêm khắc nhưng công bằng.
        - Câu hỏi: "${question}"
        - Câu trả lời mẫu (đáp án đúng): "${idealAnswer}"
        - Câu trả lời của học sinh: "${studentAnswer}"

        Phân tích xem câu trả lời của học sinh có đúng về mặt ngữ nghĩa so với câu trả lời mẫu không. Cho phép sự linh hoạt trong cách diễn đạt nhưng phải đảm bảo ý chính là chính xác.
        Trả về kết quả dưới dạng JSON theo schema đã cho.
        - "isCorrect": true nếu câu trả lời của học sinh về cơ bản là đúng, false nếu sai.
        - "feedback": Một câu giải thích NGẮN GỌN và trực tiếp tại sao câu trả lời đó đúng hoặc sai. Nếu sai, hãy cung cấp đáp án đúng.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        isCorrect: { type: Type.BOOLEAN },
                        feedback: { type: Type.STRING }
                    },
                    required: ['isCorrect', 'feedback']
                }
            }
        });

        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error evaluating answer:", error);
        return {
            isCorrect: false,
            feedback: "Rất tiếc, đã có lỗi xảy ra khi chấm câu trả lời này. Đáp án đúng là: " + idealAnswer
        };
    }
};


export const analyzeResults = async (quiz: Question[], answers: PlayerAnswer[]): Promise<string> => {
    try {
        const incorrectAnswers = answers.filter(a => !a.isCorrect);
        if (incorrectAnswers.length === 0) {
            return "Xuất sắc! Em đã trả lời đúng tất cả các câu hỏi. Hãy tiếp tục phát huy nhé!";
        }

        const prompt = `Một học sinh vừa hoàn thành bài kiểm tra và đã trả lời sai các câu sau:
        ${incorrectAnswers.map((ans, index) => {
            const question = quiz.find(q => q.question === ans.question);
            let correctAnswerText = '';
            if (question) {
                switch (question.type) {
                    case QuestionType.TRUE_FALSE:
                        correctAnswerText = question.correctAnswer ? 'Đúng' : 'Sai';
                        break;
                    case QuestionType.MULTIPLE_CHOICE:
                    case QuestionType.FILL_IN_THE_BLANK:
                    case QuestionType.SHORT_ANSWER:
                        correctAnswerText = question.correctAnswer;
                        break;
                }
            }
            return `
            Câu ${index + 1}: ${ans.question}
            - Lựa chọn sai: ${ans.answer}
            - Đáp án đúng: ${correctAnswerText}
            `;
        }).join('')}

        Dựa trên các lỗi sai này, hãy đưa ra một bản phân tích CỰC KỲ NGẮN GỌN về năng lực của học sinh, tập trung vào 2 điểm chính:
        1.  Lỗ hổng kiến thức: (Chỉ ra 1-2 điểm chính yếu nhất)
        2.  Gợi ý ôn tập: (Đưa ra 1-2 lời khuyên cụ thể, đi thẳng vào vấn đề)
        Viết với giọng văn khích lệ, nhưng súc tích và rõ ràng.`;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: prompt
        });
        
        return response.text;
    } catch (error) {
        console.error("Error analyzing results:", error);
        return "Không thể phân tích kết quả do có lỗi xảy ra.";
    }
};

export const getHint = async (questionText: string): Promise<string> => {
  try {
    const prompt = `Dựa vào câu hỏi sau đây: "${questionText}"
    
    Hãy đưa ra MỘT gợi ý ngắn gọn, thông minh để giúp học sinh suy luận ra câu trả lời.
    
    YÊU CẦU CỰC KỲ QUAN TRỌNG:
    1.  KHÔNG được tiết lộ trực tiếp đáp án.
    2.  Gợi ý phải kích thích tư duy, không phải là một định nghĩa khô khan.
    3.  Giữ gợi ý trong vòng 1-2 câu ngắn.
    
    Ví dụ:
    - Câu hỏi: "Thủ đô của nước Pháp là gì?" -> Gợi ý: "Đó là thành phố nổi tiếng với tháp Eiffel."
    - Câu hỏi: "Hành tinh nào gần Mặt Trời nhất?" -> Gợi ý: "Tên của hành tinh này cũng là tên của một vị thần đưa tin trong thần thoại La Mã."`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    
    return response.text.trim();
  } catch (error) {
    console.error("Error generating hint:", error);
    return "Rất tiếc, không thể tạo gợi ý lúc này.";
  }
};

export const generateBadge = async (questions: Question[], scorePercentage: number): Promise<{ title: string; icon: string; description: string; }> => {
    try {
        const topicSummary = questions.map(q => q.question).join('; ');
        const performanceTier = scorePercentage === 100 ? "xuất sắc (hoàn hảo)" : scorePercentage >= 80 ? "rất giỏi" : scorePercentage >= 50 ? "khá" : "cần cố gắng";

        const prompt = `Hãy đóng vai một nhà thiết kế game. Dựa trên nội dung của bài kiểm tra sau (tóm tắt từ các câu hỏi) và thành tích của người chơi, hãy tạo ra một huy hiệu vinh danh độc đáo bằng tiếng Việt.
        - Tóm tắt chủ đề bài kiểm tra: "${topicSummary}"
        - Thành tích người chơi: ${scorePercentage}% (${performanceTier})

        Trả về kết quả dưới dạng JSON theo schema.
        - "title": Một cái tên huy hiệu thật kêu và sáng tạo (ví dụ: "Chuyên Gia Triều Lý", "Bậc Thầy Hệ Mặt Trời").
        - "icon": MỘT biểu tượng emoji (string) phù hợp nhất với chủ đề.
        - "description": Một lời khen ngợi hoặc động viên ngắn gọn, súc tích, phù hợp với thành tích.`;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        icon: { type: Type.STRING },
                        description: { type: Type.STRING }
                    },
                    required: ['title', 'icon', 'description']
                }
            }
        });

        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error generating badge:", error);
        return {
            title: "Người Chơi Nỗ Lực",
            icon: "🌟",
            description: "Em đã hoàn thành thử thách! Hãy tiếp tục cố gắng ở những lần sau nhé."
        };
    }
};

// FIX: Added missing analyzeQuizForTeacher function
export const analyzeQuizForTeacher = async (quiz: Question[]): Promise<string> => {
    try {
        const quizSummary = quiz.map((q, i) => {
            let answerText = '';
            switch(q.type) {
                case QuestionType.TRUE_FALSE:
                    answerText = q.correctAnswer ? 'Đúng' : 'Sai';
                    break;
                case QuestionType.MULTIPLE_CHOICE:
                case QuestionType.FILL_IN_THE_BLANK:
                case QuestionType.SHORT_ANSWER:
                    answerText = q.correctAnswer;
                    break;
            }
            return `Câu ${i + 1} (${q.type}): ${q.question}\n   -> Đáp án: ${answerText}`;
        }).join('\n\n');

        const prompt = `Với vai trò là một chuyên gia sư phạm, hãy xem xét bộ câu hỏi sau đây được tạo ra cho học sinh.
        
        Bộ câu hỏi:
        ${quizSummary}

        Hãy đưa ra một bản phân tích ngắn gọn, chuyên nghiệp cho giáo viên, tập trung vào 3 điểm chính:
        1. **Đánh giá chung:** Các câu hỏi có phù hợp với chủ đề và đa dạng không? Độ khó có hợp lý và tăng dần không?
        2. **Chất lượng câu hỏi:** Có câu hỏi nào bị mơ hồ, dễ gây hiểu nhầm, hoặc có đáp án chưa thực sự chính xác không? Chỉ ra cụ thể nếu có.
        3. **Gợi ý cải thiện:** (Nếu cần) Đưa ra 1-2 gợi ý cụ thể để làm cho bộ đề tốt hơn.

        Viết với giọng văn chuyên nghiệp, súc tích và hữu ích, định dạng rõ ràng bằng markdown. Bắt đầu bằng một câu tóm tắt tổng thể.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: prompt,
        });

        return response.text;
    } catch (error) {
        console.error("Error analyzing quiz for teacher:", error);
        return "Không thể phân tích bộ đề do có lỗi xảy ra. Vui lòng kiểm tra lại thủ công.";
    }
};