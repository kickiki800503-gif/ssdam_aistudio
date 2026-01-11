
import React, { useState, useEffect, useRef } from 'react';
import { DogInfoStep } from './components/signup/DogInfoStep';
import { OwnerInfoStep } from './components/signup/OwnerInfoStep';
import { AdminPage } from './components/admin/AdminPage';
import { HomeTab } from './components/main/HomeTab';
import { AppView, DogProfile, OwnerProfile, AvatarItem, AppConfig, Gender, BirthType, MainTab, LogEntry } from './types';
import { Check, Home, Settings, User, FileText, X, ArrowLeft, CheckCircle2, Sparkles, Cake, Weight, FileDigit, AlertCircle, ShieldAlert, HeartPulse, Store, Users, PawPrint, BookOpen, Menu, ChevronDown, Bell, LogOut, Info, Megaphone, Smile, Dog, PencilLine, ChevronRight, Plus } from 'lucide-react';
import { Button } from './components/ui/Button';

const INITIAL_AVATARS: AvatarItem[] = [
  { id: 'white_face', src: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Animals/Dog%20Face.png", label: "흰둥이 얼굴" },
  { id: 'brown_body', src: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Animals/Dog.png", label: "누렁이 전신" },
  { id: 'poodle', src: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Animals/Poodle.png", label: "푸들" },
  { id: 'husky', src: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Animals/Wolf.png", label: "허스키(늑대)" },
];

const INITIAL_OWNER_AVATARS: AvatarItem[] = [
  { id: 'older_woman', src: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/People/Old%20Woman.png", label: "중년 여성" },
  { id: 'woman_1', src: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/People/Woman.png", label: "여성 1" },
  { id: 'man_1', src: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/People/Man.png", label: "남성 1" },
];

const DEFAULT_APP_CONFIG: AppConfig = {
  mainImageSrc: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Animals/Dog%20Face.png",
  mainTitle: "쓰담",
  mainSubtitle: "반려견과의 행복한 일상 기록",
  defaultDogImageSrc: "",
  defaultOwnerImageSrc: "",
};

const STORAGE_KEYS = {
  DOGS: 'sseudam_dogs',
  OWNER: 'sseudam_owner'
};

const App: React.FC = () => {
  // Initialize state from localStorage to persist data across reloads (e.g. camera usage)
  const [currentView, setCurrentView] = useState<AppView>(() => {
    // If owner profile exists in storage, start at MAIN_APP
    try {
        const savedOwner = localStorage.getItem(STORAGE_KEYS.OWNER);
        return savedOwner ? 'MAIN_APP' : 'INTRO';
    } catch {
        return 'INTRO';
    }
  });
  
  const [currentTab, setCurrentTab] = useState<MainTab>('HOME'); 
  
  const [registeredDogs, setRegisteredDogs] = useState<DogProfile[]>(() => {
    try {
        const saved = localStorage.getItem(STORAGE_KEYS.DOGS);
        return saved ? JSON.parse(saved) : [];
    } catch {
        return [];
    }
  });

  const [ownerProfile, setOwnerProfile] = useState<OwnerProfile | null>(() => {
    try {
        const saved = localStorage.getItem(STORAGE_KEYS.OWNER);
        return saved ? JSON.parse(saved) : null;
    } catch {
        return null;
    }
  });

  const [selectedDogId, setSelectedDogId] = useState<string | null>(null);
  
  // Shared Logs State
  const [logs, setLogs] = useState<LogEntry[]>([
    { 
        id: 1, 
        dogId: 'admin2_dog1', // Assigned to Rocky (admin2_dog1)
        type: '산책', 
        time: '14:30', 
        author: { 
            nickname: '엄마', 
            relationship: '엄마', 
            dogName: '로키' 
        }, 
        content: '공원에서 친구들이랑 신나게 뛰었어요!', 
        emoji: '🐶',
        comments: [],
        reactions: { heart: 2, clap: 0, userReactedHeart: false, userReactedClap: false }
    },
    { 
      id: 2, 
      dogId: 'admin2_dog1', // Assigned to Rocky
      type: '식사', 
      time: '12:00', 
      author: { 
          nickname: '옆집이웃님', 
          relationship: '이웃', 
          dogName: '로키',
          profileImage: INITIAL_OWNER_AVATARS[0].src
      }, 
      content: '[닭가슴살] 50g을 맛있게 다 먹었어요!', 
      memo: '잘 먹더라고요! 다음에도 이걸로 주면 좋을 것 같아요.',
      emoji: '🍖',
      files: [
         { id: 'f1', url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1', type: 'image' },
         { id: 'f2', url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b', type: 'image' },
      ],
      comments: [
        {
            id: 'c1',
            author: { 
                nickname: '쓰담집사', 
                relationship: '보호자', 
                dogName: '로키',
                profileImage: INITIAL_OWNER_AVATARS[1].src 
            },
            text: '오구오구 잘먹네 (테스트 댓글)',
            time: '12:05'
        },
        {
            id: 'c2',
            author: { 
                nickname: '아빠', 
                relationship: '아빠', 
                dogName: '로키',
                profileImage: INITIAL_OWNER_AVATARS[2].src
            },
            text: '나도 한입만...',
            time: '12:10'
        }
      ],
      reactions: { heart: 5, clap: 3, userReactedHeart: false, userReactedClap: false }
    },
  ]);
  
  const [avatars, setAvatars] = useState<AvatarItem[]>(INITIAL_AVATARS);
  const [ownerAvatars, setOwnerAvatars] = useState<AvatarItem[]>(INITIAL_OWNER_AVATARS);
  const [appConfig, setAppConfig] = useState<AppConfig>(DEFAULT_APP_CONFIG);

  const [loginId, setLoginId] = useState('');
  const [loginPw, setLoginPw] = useState('');
  const [isAutoLogin, setIsAutoLogin] = useState(false);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isDogSwitcherOpen, setIsDogSwitcherOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  
  const [dogImageError, setDogImageError] = useState(false);
  const [ownerImageError, setOwnerImageError] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentView, currentTab]);

  useEffect(() => {
    if (registeredDogs.length > 0 && !selectedDogId) {
      setSelectedDogId(registeredDogs[0].id);
    }
  }, [registeredDogs, selectedDogId]);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.DOGS, JSON.stringify(registeredDogs));
  }, [registeredDogs]);

  useEffect(() => {
    if (ownerProfile) {
        localStorage.setItem(STORAGE_KEYS.OWNER, JSON.stringify(ownerProfile));
    } else {
        localStorage.removeItem(STORAGE_KEYS.OWNER);
    }
  }, [ownerProfile]);

  const handleStartSignup = () => setCurrentView('SIGNUP_DOG');

  const handleBackToIntro = () => {
    setCurrentView('INTRO');
    setRegisteredDogs([]);
    setOwnerProfile(null);
    setSelectedDogId(null);
    // Clear storage on manual cancel
    localStorage.removeItem(STORAGE_KEYS.DOGS);
    localStorage.removeItem(STORAGE_KEYS.OWNER);
  };

  const handleDogStepComplete = (dogs: DogProfile[]) => {
    setRegisteredDogs(dogs);
    setCurrentView('SIGNUP_OWNER');
  };

  const handleOwnerStepComplete = (owner: OwnerProfile) => {
    setOwnerProfile(owner);
    setCurrentView('MAIN_APP');
    setCurrentTab('HOME');
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    setRegisteredDogs([]);
    setOwnerProfile(null);
    setSelectedDogId(null);
    setCurrentView('INTRO');
    setLoginId('');
    setLoginPw('');
    // Clear persistent storage
    localStorage.removeItem(STORAGE_KEYS.DOGS);
    localStorage.removeItem(STORAGE_KEYS.OWNER);
  };

  const handleLogin = () => {
    if(!loginId || !loginPw) {
      alert("아이디와 비밀번호를 입력해주세요.");
      return;
    }

    if (loginId === 'admin2') {
      const dog1: DogProfile = {
        id: 'admin2_dog1', name: '로키', breed: '푸들', gender: Gender.MALE, birthType: BirthType.EXACT, birthDate: '2022-05-15', isNeutered: true, hasNosePrint: false, personalityTags: ['활발함'], allergies: [], forbiddenFoods: [], healthIssues: [], relationships: {}, photoUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Animals/Dog%20Face.png"
      };
      const dog2: DogProfile = {
        id: 'admin2_dog2', name: '벨라', breed: '말티즈', gender: Gender.FEMALE, birthType: BirthType.ESTIMATED, estimatedAgeYear: 1, isNeutered: true, hasNosePrint: false, personalityTags: ['얌전함'], allergies: [], forbiddenFoods: [], healthIssues: [], relationships: {}, photoUrl: INITIAL_AVATARS[0].src
      };
      setRegisteredDogs([dog1, dog2]);
      setSelectedDogId(dog1.id);
      setOwnerProfile({ id: 'admin2', nickname: '옆집이웃님', realNameAuth: true, relationship: '로키의 이웃', photoUrl: INITIAL_OWNER_AVATARS[0].src });
      
      // Reset logs for demo: Ensure Rocky has data, Bella has none initially
      setLogs([
        { 
            id: 1, 
            dogId: 'admin2_dog1', 
            type: '산책', 
            time: '14:30', 
            author: { nickname: '엄마', relationship: '엄마', dogName: '로키' }, 
            content: '공원에서 친구들이랑 신나게 뛰었어요!', 
            emoji: '🐶',
            comments: [],
            reactions: { heart: 2, clap: 0, userReactedHeart: false, userReactedClap: false }
        },
        { 
          id: 2, 
          dogId: 'admin2_dog1', 
          type: '식사', 
          time: '12:00', 
          author: { nickname: '옆집이웃님', relationship: '이웃', dogName: '로키', profileImage: INITIAL_OWNER_AVATARS[0].src }, 
          content: '[닭가슴살] 50g을 맛있게 다 먹었어요!', 
          memo: '잘 먹더라고요! 다음에도 이걸로 주면 좋을 것 같아요.',
          emoji: '🍖',
          files: [
             { id: 'f1', url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1', type: 'image' },
             { id: 'f2', url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b', type: 'image' },
          ],
          comments: [
            { id: 'c1', author: { nickname: '쓰담집사', relationship: '보호자', dogName: '로키', profileImage: INITIAL_OWNER_AVATARS[1].src }, text: '오구오구 잘먹네 (테스트 댓글)', time: '12:05' },
            { id: 'c2', author: { nickname: '아빠', relationship: '아빠', dogName: '로키', profileImage: INITIAL_OWNER_AVATARS[2].src }, text: '나도 한입만...', time: '12:10' }
          ],
          reactions: { heart: 5, clap: 3, userReactedHeart: false, userReactedClap: false }
        },
      ]);

      setCurrentView('MAIN_APP');
      setCurrentTab('HOME');
      return;
    }

    const defaultDog: DogProfile = {
      id: 'default_dog', name: '두부', breed: '말티즈', gender: Gender.MALE, birthType: BirthType.ESTIMATED, estimatedAgeYear: 1, isNeutered: true, hasNosePrint: false, personalityTags: [], allergies: [], forbiddenFoods: [], healthIssues: [], relationships: {}, photoUrl: INITIAL_AVATARS[0].src
    };
    setRegisteredDogs([defaultDog]);
    setSelectedDogId(defaultDog.id);
    setOwnerProfile({ id: loginId, nickname: "쓰담집사", realNameAuth: true, relationship: '보호자', photoUrl: INITIAL_OWNER_AVATARS[1].src });
    
    // Set some demo logs for the default user as well
    setLogs([
        { 
            id: 'def_1', 
            dogId: 'default_dog', 
            type: '식사', 
            time: '09:00', 
            author: { nickname: '쓰담집사', relationship: '보호자', dogName: '두부', profileImage: INITIAL_OWNER_AVATARS[1].src }, 
            content: '아침밥 [유기농 사료] 40g 뚝딱!', 
            emoji: '🍖',
            comments: [],
            reactions: { heart: 1, clap: 0, userReactedHeart: false, userReactedClap: false }
        }
    ]);

    setCurrentView('MAIN_APP');
    setCurrentTab('HOME');
  };

  const getCurrentDog = () => registeredDogs.find(d => d.id === selectedDogId) || registeredDogs[0];
  const isAdmin = ownerProfile && (ownerProfile.id.includes('admin') || ownerProfile.id === 'admin2');

  if (currentView === 'ADMIN') {
    return (
      <AdminPage 
        onBack={() => setCurrentView('MAIN_APP')} 
        avatars={avatars} setAvatars={setAvatars}
        ownerAvatars={ownerAvatars} setOwnerAvatars={setOwnerAvatars}
        appConfig={appConfig} setAppConfig={setAppConfig}
      />
    );
  }

  if (currentView === 'INTRO') {
    return (
      <div className="w-full h-[100dvh] bg-white flex flex-col animate-fade-in relative overflow-hidden">
        <div className="flex-1 flex flex-col justify-center p-8 w-full max-w-md mx-auto">
          <div className="w-44 h-44 mx-auto flex items-center justify-center mb-2">
             <img src={appConfig.mainImageSrc} alt="Main" className="w-full h-full object-contain" />
          </div>
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-[#202937] mb-2 tracking-tight">{appConfig.mainTitle}</h1>
            <p className="text-gray-500 font-medium text-sm">{appConfig.mainSubtitle}</p>
          </div>
          
          <div className="w-full space-y-3">
            <input type="text" placeholder="아이디" value={loginId} onChange={(e) => setLoginId(e.target.value)} className="w-full px-5 py-4 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] focus:ring-1 focus:ring-amber-400 outline-none text-gray-800 placeholder-gray-400" />
            <input type="password" placeholder="비밀번호" value={loginPw} onChange={(e) => setLoginPw(e.target.value)} className="w-full px-5 py-4 rounded-xl bg-[#F9FAFB] border border-[#E5E7EB] focus:ring-1 focus:ring-amber-400 outline-none text-gray-800 placeholder-gray-400" />
            <Button fullWidth onClick={handleLogin} className="bg-[#FBB03B] hover:bg-amber-500 text-white font-bold py-4 rounded-xl text-lg shadow-none">로그인</Button>
            
            <div className="flex items-center justify-between px-1">
               <div className="flex items-center gap-2 cursor-pointer" onClick={() => setIsAutoLogin(!isAutoLogin)}>
                  <div className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${isAutoLogin ? 'bg-amber-500 border-amber-500' : 'bg-white border-gray-300'}`}>
                    {isAutoLogin && <Check size={12} className="text-white" />}
                  </div>
                  <span className="text-xs text-gray-500 font-medium">자동 로그인</span>
               </div>
               <div className="flex items-center gap-2 text-xs text-gray-400">
                  <button className="hover:text-gray-600">아이디 찾기</button>
                  <span className="text-gray-200">|</span>
                  <button className="hover:text-gray-600">비밀번호 찾기</button>
               </div>
            </div>
          </div>

          <div className="w-full flex items-center gap-3 my-10">
            <div className="h-px bg-gray-100 flex-1" />
            <span className="text-xs text-gray-300">또는</span>
            <div className="h-px bg-gray-100 flex-1" />
          </div>

          <div className="flex gap-3 mb-12">
             <button className="flex-1 py-4 rounded-xl bg-[#FEE500] text-[#191919] text-sm font-bold flex items-center justify-center">카카오 로그인</button>
             <button className="flex-1 py-4 rounded-xl bg-[#03C75A] text-white text-sm font-bold flex items-center justify-center">네이버 로그인</button>
          </div>

          <div className="text-center">
             <span className="text-sm text-gray-400 mr-2">계정이 없으신가요?</span>
             <button onClick={handleStartSignup} className="text-sm font-bold text-[#FBB03B] hover:underline">회원가입</button>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === 'MAIN_APP') {
    const activeDog = getCurrentDog();
    const activeDogImage = activeDog?.photoUrl || appConfig.defaultDogImageSrc;
    const ownerImage = ownerProfile?.photoUrl || appConfig.defaultOwnerImageSrc;

    const renderContent = () => {
      switch (currentTab) {
        case 'HOME':
          return <HomeTab activeDog={activeDog} ownerProfile={ownerProfile} logs={logs} setLogs={setLogs} />;
        case 'SHOPS':
          return <div className="p-8 text-center text-gray-400 font-medium animate-fade-in"><Store size={48} className="mx-auto mb-4 opacity-20" />동네 가게 정보가 곧 찾아옵니다.</div>;
        case 'FRIENDS':
          return <div className="p-8 text-center text-gray-400 font-medium animate-fade-in"><Dog size={48} className="mx-auto mb-4 opacity-20" />함께 산책할 친구를 찾아보세요!</div>;
        case 'DIARY':
          return <div className="p-8 text-center text-gray-400 font-medium animate-fade-in"><BookOpen size={48} className="mx-auto mb-4 opacity-20" />우리 아이와의 소중한 기록들입니다.</div>;
        case 'FAMILY':
          return <div className="p-8 text-center text-gray-400 font-medium animate-fade-in"><Users size={48} className="mx-auto mb-4 opacity-20" />가족과 함께 케어 정보를 공유하세요.</div>;
        default:
          return <HomeTab activeDog={activeDog} ownerProfile={ownerProfile} logs={logs} setLogs={setLogs} />;
      }
    };

    return (
      <div className="w-full h-[100dvh] bg-[#F9FAFB] flex flex-col relative animate-fade-in overflow-hidden">
        
        {/* Header */}
        <header className="h-[70px] bg-white border-b border-gray-100 flex items-center justify-between px-4 sticky top-0 z-40">
          <button onClick={() => setCurrentTab('HOME')} className="flex items-center gap-2 w-1/4">
             <div className="w-12 h-12 flex items-center justify-center">
               <img src={activeDogImage} className="w-full h-full object-contain" alt="Current Dog" />
             </div>
          </button>

          <div className="flex-1 flex justify-center relative">
            <button 
              onClick={() => registeredDogs.length > 1 && setIsDogSwitcherOpen(!isDogSwitcherOpen)}
              className="flex items-center gap-3 px-4 py-2 rounded-full border border-gray-100 bg-gray-50/50 active:bg-gray-100 transition-colors shadow-sm"
            >
              <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center bg-white border border-gray-100 p-0.5">
                {activeDogImage ? (
                  <img src={activeDogImage} className="w-full h-full object-contain" alt={activeDog?.name} />
                ) : (
                  <Dog size={20} className="text-gray-300" />
                )}
              </div>
              <span className="font-bold text-gray-800 text-base">{activeDog?.name}</span>
              {registeredDogs.length > 1 && <ChevronDown size={18} className="text-gray-400" />}
            </button>
            
            {isDogSwitcherOpen && registeredDogs.length > 1 && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setIsDogSwitcherOpen(false)} />
                <div className="absolute top-full mt-2 bg-white rounded-3xl shadow-xl border border-gray-100 p-2.5 w-52 z-50 animate-slide-up flex flex-col gap-1.5">
                  {registeredDogs.map(dog => (
                    <button
                      key={dog.id}
                      onClick={() => { setSelectedDogId(dog.id); setIsDogSwitcherOpen(false); }}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-2xl transition-colors ${selectedDogId === dog.id ? 'bg-amber-50 text-amber-900' : 'hover:bg-gray-50 text-gray-700'}`}
                    >
                      <div className="flex items-center gap-3.5">
                         <div className="w-10 h-10 rounded-full bg-white border border-gray-100 overflow-hidden flex items-center justify-center p-0.5 shadow-sm">
                            <img src={dog.photoUrl || appConfig.defaultDogImageSrc} className="w-full h-full object-contain" />
                         </div>
                         <span className="text-sm font-bold">{dog.name}</span>
                      </div>
                      {selectedDogId === dog.id && <Check size={16} className="text-amber-500" />}
                    </button>
                  ))}
                  <div className="h-px bg-gray-50 my-1 mx-2" />
                  <button className="flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-gray-400 hover:text-gray-600 hover:bg-gray-50 transition-colors">
                     <div className="w-10 h-10 rounded-full border border-dashed border-gray-300 flex items-center justify-center">
                        <Plus size={16} />
                     </div>
                     <span className="text-sm font-bold">반려견 추가</span>
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="w-1/4 flex justify-end">
            <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-gray-600 hover:bg-gray-50 rounded-full transition-colors"><Menu size={32} /></button>
          </div>
        </header>

        {/* Sidebar */}
        {isSidebarOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsSidebarOpen(false)} />
            <div className="relative w-[50%] max-w-[280px] h-full bg-white shadow-2xl flex flex-col animate-slide-left">
               <div className="p-5 bg-[#FFFBEB]/40 border-b border-amber-100/30">
                 <div className="flex justify-between items-start mb-4">
                   <div className="w-14 h-14 rounded-full bg-white border border-gray-100 shadow-md overflow-hidden flex items-center justify-center">
                     {ownerImage && !ownerImageError ? (
                       <img src={ownerImage} alt="Owner" className="w-full h-full object-cover" onError={() => setOwnerImageError(true)} />
                     ) : (
                       <User size={24} className="text-gray-300" />
                     )}
                   </div>
                   <button onClick={() => setIsSidebarOpen(false)} className="text-gray-400 p-1"><X size={20}/></button>
                 </div>
                 <h3 className="font-bold text-lg text-gray-800 leading-none">{ownerProfile?.nickname}</h3>
                 <p className="text-xs text-gray-400 mt-1.5">{ownerProfile?.relationship || '보호자'}</p>
                 
                 <div className="mt-5 flex flex-col gap-2">
                    <button className="w-full bg-white border border-gray-100 py-3 rounded-lg text-sm font-bold text-[#FBB03B] shadow-sm">
                        정보 수정
                    </button>
                    <button onClick={() => setShowLogoutConfirm(true)} className="w-full bg-white border border-gray-100 py-3 rounded-lg text-sm font-bold text-gray-500 shadow-sm flex items-center justify-center gap-1.5">
                        <LogOut size={14}/> 로그아웃
                    </button>
                 </div>
               </div>

               <div className="flex-1 overflow-y-auto py-5 px-3">
                 <p className="px-3 py-2 text-xs font-bold text-gray-300 tracking-wider mb-1 uppercase">커뮤니티</p>
                 <button className="w-full flex items-center gap-3.5 px-3 py-3.5 rounded-xl hover:bg-gray-50 text-gray-600 transition-colors">
                    <Megaphone size={20} className="text-gray-400" />
                    <span className="font-bold text-sm">공지사항</span>
                 </button>
                 <button className="w-full flex items-center gap-3.5 px-3 py-3.5 rounded-xl hover:bg-gray-50 text-gray-600 transition-colors">
                    <Sparkles size={20} className="text-gray-400" />
                    <span className="font-bold text-sm">이벤트</span>
                 </button>
                 
                 {isAdmin && (
                   <div className="mt-6 pt-5 border-t border-gray-100">
                     <p className="px-3 py-2 text-xs font-bold text-[#FBB03B]/70 tracking-wider mb-1 uppercase">관리자 메뉴</p>
                     <button className="w-full flex items-center gap-3 px-3 py-3.5 rounded-xl bg-amber-50/50 border border-amber-100/50 mb-2">
                        <FileText size={20} className="text-[#FBB03B]" />
                        <span className="font-bold text-sm text-[#92400E]">개발 진행상황 (TODO)</span>
                     </button>
                     <button onClick={() => { setIsSidebarOpen(false); setCurrentView('ADMIN'); }} className="w-full flex items-center gap-3 px-3 py-3.5 rounded-xl border border-gray-100 bg-white">
                       <Settings size={20} className="text-gray-400" />
                       <span className="font-bold text-sm text-gray-600">관리자 설정 페이지</span>
                     </button>
                   </div>
                 )}
               </div>

               <div className="p-4 text-center">
                 <p className="text-[10px] text-gray-300 font-medium">Sseudam v1.0.0</p>
               </div>
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto pb-24">
          {renderContent()}
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-100 shadow-[0_-2px_15px_rgba(0,0,0,0.02)] z-50 pb-[env(safe-area-inset-bottom)]">
          <div className="flex justify-between items-center h-[80px] max-w-md mx-auto relative px-1">
            <button onClick={() => setCurrentTab('SHOPS')} className={`flex-1 flex flex-col items-center justify-center transition-colors ${currentTab === 'SHOPS' ? 'text-amber-500' : 'text-gray-300'}`}>
              <Store size={32} strokeWidth={1.5} />
              <span className="text-[11px] font-bold mt-0.5">동네 가게</span>
            </button>
            <button onClick={() => setCurrentTab('FRIENDS')} className={`flex-1 flex flex-col items-center justify-center transition-colors ${currentTab === 'FRIENDS' ? 'text-amber-500' : 'text-gray-300'}`}>
              <Dog size={32} strokeWidth={1.5} />
              <span className="text-[11px] font-bold mt-0.5">동네 친구</span>
            </button>
            <button onClick={() => setCurrentTab('HOME')} className="flex-1 flex flex-col items-center justify-center">
               <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${currentTab === 'HOME' ? 'bg-[#FBB03B] text-white shadow-sm' : 'bg-gray-100 text-gray-300'}`}>
                 <Home size={34} strokeWidth={2.2}/>
               </div>
               <span className={`text-[11px] font-bold mt-1 transition-colors ${currentTab === 'HOME' ? 'text-[#FBB03B]' : 'text-gray-400'}`}>오늘의 쓰담</span>
            </button>
            <button onClick={() => setCurrentTab('DIARY')} className={`flex-1 flex flex-col items-center justify-center transition-colors ${currentTab === 'DIARY' ? 'text-amber-500' : 'text-gray-300'}`}>
              <BookOpen size={32} strokeWidth={1.5} />
              <span className="text-[11px] font-bold mt-0.5">쓰담 일기</span>
            </button>
            <button onClick={() => setCurrentTab('FAMILY')} className={`flex-1 flex flex-col items-center justify-center transition-colors ${currentTab === 'FAMILY' ? 'text-amber-500' : 'text-gray-300'}`}>
              <Users size={32} strokeWidth={1.5} />
              <span className="text-[11px] font-bold mt-0.5">가족 정보</span>
            </button>
          </div>
        </div>

        {/* Logout Modal */}
        {showLogoutConfirm && (
          <div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-8 animate-fade-in" onClick={() => setShowLogoutConfirm(false)}>
            <div className="bg-white rounded-[32px] w-full max-w-xs shadow-2xl p-8 flex flex-col items-center text-center" onClick={e => e.stopPropagation()}>
               <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-6 text-red-500"><LogOut size={32} /></div>
               <h3 className="text-xl font-bold text-gray-900 mb-2">로그아웃</h3>
               <p className="text-sm text-gray-400 mb-10 leading-relaxed font-medium">로그아웃 하시겠습니까?</p>
               <div className="flex gap-3 w-full">
                 <button onClick={() => setShowLogoutConfirm(false)} className="flex-1 py-4 rounded-2xl bg-gray-100 font-bold text-gray-500 text-sm">취소</button>
                 <button onClick={confirmLogout} className="flex-1 py-4 rounded-2xl bg-red-500 font-bold text-white shadow-lg text-sm">확인</button>
               </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full min-h-screen bg-white flex flex-col">
      <div className="px-6 py-4 border-b border-gray-50 flex items-center justify-between bg-white z-20 sticky top-0">
        <button onClick={handleBackToIntro} className="text-gray-400 hover:text-gray-800 font-bold text-sm">취소</button>
        <div className="flex gap-2">
          <div className={`h-1.5 rounded-full transition-all duration-300 ${currentView === 'SIGNUP_DOG' ? 'bg-amber-500 w-8' : 'bg-gray-100 w-2'}`} />
          <div className={`h-1.5 rounded-full transition-all duration-300 ${currentView === 'SIGNUP_OWNER' ? 'bg-amber-500 w-8' : 'bg-gray-100 w-2'}`} />
        </div>
      </div>
      <div className="flex-1 overflow-hidden relative flex flex-col">
        {currentView === 'SIGNUP_DOG' && <DogInfoStep onNext={handleDogStepComplete} onBack={handleBackToIntro} avatars={avatars} initialData={registeredDogs} defaultImage={appConfig.defaultDogImageSrc} />}
        {currentView === 'SIGNUP_OWNER' && <OwnerInfoStep onComplete={handleOwnerStepComplete} ownerAvatars={ownerAvatars} dogs={registeredDogs} initialData={ownerProfile || undefined} defaultImage={appConfig.defaultOwnerImageSrc} />}
      </div>
    </div>
  );
};

export default App;
