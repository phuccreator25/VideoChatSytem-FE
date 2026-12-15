export type LandingLanguageCode = "vi" | "en" | "ja" | "ko" | "zh" | "fr" | "es";

export type LandingTranslationItem = {
  code: LandingLanguageCode;
  shortCode: string;
  label: string;
  shortText: string;
  fullText: string;
};

export const LANDING_TRANSLATIONS: LandingTranslationItem[] = [
  {
    code: "vi",
    shortCode: "VI",
    label: "Vietnamese",
    shortText: "Ngày mai lúc 3 giờ chiều chúng ta bắt đầu gọi video nhé?",
    fullText:
      "Ngày mai lúc 3 giờ chiều chúng ta bắt đầu gọi video nhé? Tài liệu mình đã chia sẻ trong khung chat rồi.",
  },
  {
    code: "en",
    shortCode: "EN",
    label: "English",
    shortText: "Shall we start our video call tomorrow at 3 PM?",
    fullText:
      "Shall we start our video call tomorrow at 3 PM? I've already shared the documents in the chat.",
  },
  {
    code: "ja",
    shortCode: "JA",
    label: "Japanese",
    shortText: "明日の午後3時にビデオ通話を始めましょうか？",
    fullText:
      "明日の午後3時にビデオ通話を始めましょうか？資料はチャットで共有しました。",
  },
  {
    code: "ko",
    shortCode: "KO",
    label: "Korean",
    shortText: "내일 오후 3시에 화상 통화를 시작할까요?",
    fullText:
      "내일 오후 3시에 화상 통화를 시작할까요? 자료는 이미 채팅으로 공유했습니다.",
  },
  {
    code: "zh",
    shortCode: "ZH",
    label: "Chinese",
    shortText: "我们明天下午3点开始视频通话好吗？",
    fullText:
      "我们明天下午3点开始视频通话好吗？我已经把资料分享在聊天里了。",
  },
  {
    code: "fr",
    shortCode: "FR",
    label: "French",
    shortText: "Commençons-nous notre appel vidéo demain à 15h ?",
    fullText:
      "Commençons-nous notre appel vidéo demain à 15h ? J'ai déjà partagé les documents dans la discussion.",
  },
  {
    code: "es",
    shortCode: "ES",
    label: "Spanish",
    shortText: "¿Empezamos nuestra videollamada mañana a las 3 PM?",
    fullText:
      "¿Empezamos nuestra videollamada mañana a las 3 PM? Ya compartí los documentos en el chat.",
  },
];
