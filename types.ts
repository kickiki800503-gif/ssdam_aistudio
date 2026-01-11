
export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
}

export enum BirthType {
  EXACT = 'EXACT',
  ESTIMATED = 'ESTIMATED',
}

export interface DogProfile {
  id: string;
  name: string;
  breed: string;
  gender: Gender;
  birthType: BirthType;
  birthDate?: string; // YYYY-MM-DD
  estimatedAgeYear?: number;
  estimatedAgeMonth?: number;
  birthMonth?: number; // For celebration if estimated
  birthDay?: number; // For celebration if estimated
  weight?: number;
  isNeutered: boolean;
  registrationNumber?: string;
  hasNosePrint: boolean; // Kept in DB schema, but hidden in Signup
  photoUrl?: string; // Base64 or URL
  personalityTags: string[];
  allergies: string[];
  forbiddenFoods: string[]; // 먹으면 안되는 원료
  healthIssues: string[]; // 관리가 필요한 신체부위
  // Changed from single relationship string to a map of targetDogId -> relationship
  relationships: Record<string, string>; 
}

export interface OwnerProfile {
  id: string;
  password?: string;
  nickname: string;
  realNameAuth: boolean;
  linkedAccount?: 'kakao' | 'naver' | null;
  phoneNumber?: string;
  address?: string;
  photoUrl?: string; // New field for owner photo
  relationship?: string; // New field for relationship with dogs (e.g. Mom, Dad)
  isCoLiving?: boolean; // New field for living arrangement
}

export interface AvatarItem {
  id: string;
  src: string;
  label: string; // Used for admin or alt text
}

export interface AppConfig {
  mainImageSrc: string;
  mainTitle: string;
  mainSubtitle: string;
  defaultDogImageSrc?: string; // Default image when no dog photo is selected
  defaultOwnerImageSrc?: string; // Default image when no owner photo is selected
  
  // Custom Bottom Menu Icons
  menuIconShops?: string;
  menuIconFriends?: string;
  menuIconHome?: string;
  menuIconDiary?: string;
  menuIconFamily?: string;
}

// Log Interfaces
export interface LogFile {
  id: string;
  url: string;
  type: 'image' | 'video';
}

export interface LogAuthor {
  nickname: string;
  relationship: string;
  dogName: string;
  profileImage?: string;
}

export interface LogComment {
  id: string;
  author: LogAuthor;
  text: string;
  time: string;
}

export interface LogEntry {
  id: number | string;
  dogId: string; // Linked Dog ID
  type: string;
  time: string;
  author: LogAuthor;
  content: string;
  memo?: string;
  emoji: string;
  files?: LogFile[];
  comments?: LogComment[];
  reactions?: {
    heart: number;
    clap: number;
    userReactedHeart?: boolean;
    userReactedClap?: boolean;
  }
}

// App State to manage the wizard flow
export type AppView = 'INTRO' | 'SIGNUP_DOG' | 'SIGNUP_OWNER' | 'MAIN_APP' | 'ADMIN';

// Main App Tabs
export type MainTab = 'SHOPS' | 'FRIENDS' | 'HOME' | 'DIARY' | 'FAMILY';

// Grouped Personality Options for better UI
export const PERSONALITY_GROUPS = [
  {
    label: "👋 사교성",
    options: [
      "친해지기 수월해요",
      "낯가림이 심해요",
      "모르는 사람도 반가워해요",
      "모르는 사람은 경계해요"
    ]
  },
  {
    label: "⚡️ 활동성",
    options: [
      "에너지 뿜뿜 깨발랄해요",
      "조용하고 얌전해요",
      "적당히 활발해요",
      "겁이 많고 소심해요"
    ]
  },
  {
    label: "🏠 생활 패턴",
    options: [
      "밖에 나가는게 최고야",
      "집에 있는게 편해요",
      "적당히 애교쟁이",
      "독립적인 성격"
    ]
  }
];

export const TOP_BREEDS = [
  "말티즈", "푸들", "포메라니안", "믹스견", "비숑 프리제", 
  "시츄", "골든 리트리버", "진돗개", "치와와", "웰시코기",
  "닥스훈트", "시바견"
].sort();

export const ALL_BREEDS = [
  "골든 리트리버", "그레이하운드", "닥스훈트", "달마시안", "도베르만", 
  "말티즈", "믹스견", "비글", "비숑 프리제", "보더콜리", "보스턴 테리어", 
  "불독", "사모예드", "셰퍼드", "슈나우저", "스피츠", "시바견", "시베리안 허스키", 
  "시츄", "아메리칸 코카 스파니엘", "요크셔 테리어", "웰시코기", "이탈리안 그레이하운드", 
  "잉글리쉬 코카 스파니엘", "진돗개", "치와와", "코카 스파니엘", "퍼그", 
  "페키니즈", "포메라니안", "푸들", "프렌치 불독", "핏불 테리어"
].sort();

// Allergy Ingredients
export const TOP_ALLERGIES = [
  "소고기", "돼지고기", "닭고기", "오리고기", "양고기", "칠면조",
  "계란", "우유/유제품", "밀가루", "콩/두유", "옥수수", "귀리"
];

export const ALL_ALLERGIES = [
  "소고기", "돼지고기", "닭고기", "오리고기", "양고기", "칠면조", "사슴고기", "캥거루", "흑염소", "말고기",
  "연어", "참치", "삼치", "대구", "명태/황태", "멸치", "게/새우",
  "계란", "우유/유제품", "치즈", "요거트",
  "밀가루", "옥수수", "쌀", "콩/두유", "귀리", "감자", "고구마", "단호박",
  "사과", "바나나", "딸기", "블루베리", "당근", "브로콜리", "양배추", "시금치",
  "땅콩", "견과류", "효모"
].sort();

// Forbidden Ingredients (Transcribed from image)
// Selecting top common ones for the "Popular" view
export const TOP_FORBIDDEN_FOODS = [
  "닭", "소", "돼지", "오리", "연어", "달걀", 
  "우유", "밀", "옥수수", "대두", "양", "명태(황태)"
];

export const ALL_FORBIDDEN_FOODS = [
  "감", "감자", "강낭콩", "강황", "거위", "게", "계피", "고구마", "고등어", "곤충", "구아바", "굴", "귀리", "귤", 
  "꿩", "녹두", "농어", "다시마", "달걀", "닭", "당근", "대구", "대두", "동애등에", "돼지", "등푸른생선", 
  "딸기", "땅콩", "레몬", "렌틸콩", "말", "망고", "메밀", "메추라기", "멜론", "멸치", "명태(황태)", "미역", "밀", "밀웜", 
  "바나나", "바닷가재", "밤", "배", "버섯", "버터", "병아리콩", "보리", "브로콜리", "블루베리", "빙어", 
  "사과", "사슴", "사탕무", "산양유", "새우", "샐러리", "소", "송어", "수박", "시금치", "실치", "쌀", 
  "아마씨", "아몬드", "양", "양배추", "연어", "염소", "오렌지", "오리", "오징어", "옥수수", "올리브", "완두콩", "요거트", "우유", 
  "자라", "적배추", "정어리", "조", "조개", "참깨", "참치", "청어", "치즈", "치커리", "칠면조", 
  "카사바", "캥거루", "코코넛", "콩", "퀴노아", "크랜베리", "키위", "타조", "토끼", "토마토", "틸라피아", 
  "파프리카", "핀토콩", "해바라기씨", "현미", "호두", "호박", "홍합", "효모", "흰살생선"
].sort();

// Health Issues / Care Areas
export const ALL_HEALTH_ISSUES = [
  "간", "기타", "노화", "눈", "다이어트", "면역력", "방광/요로", "분리불안진정", "뼈/관절", "소화기", 
  "슬개골",
  "신장", "심장", "알레르기", "종합영양제", "췌장", "치아보호", "피부&모질", "헤어볼", "호흡기", "회복식"
].sort();
