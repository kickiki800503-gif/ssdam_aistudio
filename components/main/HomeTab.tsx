
import React, { useState, useRef, useEffect } from 'react';
import { DogProfile, OwnerProfile, LogEntry, LogFile, LogAuthor, LogComment } from '../../types';
import { Utensils, Cookie, Footprints, Star, HeartPulse, Gamepad2, Clock, Settings2, Check, X, Minus, Plus, Scale, Camera, Link as LinkIcon, Calculator, Database, Trash2, Loader2, ArrowRight, Info, User, ChevronRight, Users, Sparkles, BarChart3, Droplets, Bath, Scissors, School, Hotel, Coffee, Stethoscope, Syringe, ClipboardList, MoreHorizontal, ArrowLeft, MapPin, BellRing, Trophy, Gift, Calendar, Share2, Download, MessageCircle, Medal, PartyPopper, Megaphone, Pencil, Image as ImageIcon } from 'lucide-react';
import { Button } from '../ui/Button';
import html2canvas from 'html2canvas';

interface HomeTabProps {
  activeDog: DogProfile;
  ownerProfile: OwnerProfile | null;
  logs: LogEntry[];
  setLogs: React.Dispatch<React.SetStateAction<LogEntry[]>>;
}

interface Goals {
  meal: number;
  mealAmount: number;
  walk: number;
  poop: number;
  play: number; // Changed from snack to play
}

interface Reactor {
  nickname: string;
  dogName?: string;
  relationship?: string;
  profileImage?: string;
}

// Special Activity Types
type SpecialStep = 'CATEGORY' | 'HOSPITAL_TYPE' | 'VACCINE_TYPE' | 'FORM';

interface SpecialSelection {
  category: string;
  detail?: string; // Hospital type or custom input
  vaccines?: string[]; // List of selected vaccines
}

const VACCINE_LIST = [
  "종합백신(DHPPL)", "코로나(Corona)", "켄넬코프(Kennel Cough)", 
  "광견병(Rabies)", "인플루엔자(Influenza)", "심장사상충", "내외부구충"
];

const POOP_STATUS = [
    { label: "건강함", color: "bg-amber-100 text-amber-700 border-amber-200" },
    { label: "딱딱함", color: "bg-gray-100 text-gray-700 border-gray-200" },
    { label: "무름", color: "bg-yellow-100 text-yellow-700 border-yellow-200" },
    { label: "설사", color: "bg-orange-100 text-orange-700 border-orange-200" },
    { label: "점액변", color: "bg-red-50 text-red-700 border-red-200" },
    { label: "혈변", color: "bg-red-100 text-red-800 border-red-200" },
];

const POOP_AMOUNTS = ['적은 양', '적당한 양', '많은 양'];
const DRAFT_KEY = 'sseudam_log_draft';

// Helper Component for Date Picker
const PickerColumn = ({ items, selected, onSelect, label }: { items: number[] | string[], selected: any, onSelect: (val: any) => void, label?: string }) => (
  <div className="flex-1 h-48 overflow-y-auto scrollbar-hide snap-y snap-mandatory py-20 relative">
    {items.map((item) => (
      <div 
        key={item} 
        onClick={() => onSelect(item)}
        className={`snap-center h-10 flex items-center justify-center text-lg transition-all cursor-pointer ${
          selected === item 
          ? 'font-medium text-amber-600 scale-110' 
          : 'text-gray-400'
        }`}
      >
        {item}{label}
      </div>
    ))}
  </div>
);

export const HomeTab: React.FC<HomeTabProps> = ({ activeDog, ownerProfile, logs, setLogs }) => {
  // 1. 상태 관리
  const [goals, setGoals] = useState<Goals>({
    meal: 3,
    mealAmount: 150,
    walk: 60,
    poop: 2,
    play: 30 // Default play goal in minutes
  });
  
  const [isSettingOpen, setIsSettingOpen] = useState(false);
  
  // Challenge / Medal State
  const [showChallengeCompleteModal, setShowChallengeCompleteModal] = useState(false);
  const [hasShownChallengeModal, setHasShownChallengeModal] = useState(false); // Track if modal has been shown once
  const [tempGoals, setTempGoals] = useState<Goals>(goals);
  const [challengePhoto, setChallengePhoto] = useState<string | null>(null);
  const [isSavingImage, setIsSavingImage] = useState(false); // Loading state for image save
  
  // const challengeFileInputRef = useRef<HTMLInputElement>(null); // Removed ref in favor of htmlFor ID

  // --- Unified Logging Modal State ---
  const [activeLogType, setActiveLogType] = useState<string | null>(null);
  const [logValue, setLogValue] = useState(0); // Grams, Minutes, or Count
  const [logContent, setLogContent] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<LogFile[]>([]);
  const [notifyFamily, setNotifyFamily] = useState(true);
  const [bragFriends, setBragFriends] = useState(false);
  
  // -- Specific Log States --
  const [poopType, setPoopType] = useState<'소변' | '대변'>('대변');
  const [poopAmount, setPoopAmount] = useState<string | null>(null);
  const [poopStatus, setPoopStatus] = useState<string | null>(null);
  
  const [nextScheduleDate, setNextScheduleDate] = useState(''); // For Bath/Grooming (YYYY-MM-DD)
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  // Date Picker Temp State
  const [pickerYear, setPickerYear] = useState(new Date().getFullYear());
  const [pickerMonth, setPickerMonth] = useState(new Date().getMonth() + 1);
  const [pickerDay, setPickerDay] = useState(new Date().getDate() + 1); // Default to tomorrow

  // -- Item Management (Food, Place, Play) --
  const [isItemAddModalOpen, setIsItemAddModalOpen] = useState(false);
  const [itemAddType, setItemAddType] = useState<'FOOD' | 'PLACE' | 'PLAY'>('FOOD');
  
  // Lists
  const [favoriteFoods, setFavoriteFoods] = useState<string[]>(['사료', '닭가슴살', '고구마', '간식']);
  const [selectedFoods, setSelectedFoods] = useState<string[]>([]);
  
  const [favoritePlaces, setFavoritePlaces] = useState<string[]>(['동네 공원', '한강 공원', '애견 카페']);
  const [selectedPlaces, setSelectedPlaces] = useState<string[]>([]); // Changed to Array

  const [favoritePlayItems, setFavoritePlayItems] = useState<string[]>(['터그놀이', '공놀이', '노즈워크', '술래잡기']);
  const [selectedPlayItems, setSelectedPlayItems] = useState<string[]>([]); // Changed to Array

  // Item Add Form
  const [itemInputMethod, setItemInputMethod] = useState<'MANUAL' | 'URL'>('URL');
  const [itemInputName, setItemInputName] = useState('');
  const [itemInputUrl, setItemInputUrl] = useState('');
  const [isUrlLoading, setIsUrlLoading] = useState(false);
  const [showUrlNameInput, setShowUrlNameInput] = useState(false);
  
  const [deletingItem, setDeletingItem] = useState<string | null>(null);

  // --- Special (Drill-down) State ---
  const [specialStep, setSpecialStep] = useState<SpecialStep>('CATEGORY');
  const [specialSelection, setSpecialSelection] = useState<SpecialSelection>({ category: '' });
  const [customInput, setCustomInput] = useState('');

  // 댓글/메모/반응 상태
  const [commentInputs, setCommentInputs] = useState<Record<string | number, string>>({});
  const [editingMemoId, setEditingMemoId] = useState<string | null>(null);
  const [editingMemoText, setEditingMemoText] = useState('');
  const [deletingMemoId, setDeletingMemoId] = useState<string | null>(null);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editingCommentText, setEditingCommentText] = useState('');
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);
  const [reactionModal, setReactionModal] = useState<{ isOpen: boolean, type: string, reactors: Reactor[], logId: number | string } | null>(null);

  // Preview
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [previewIndex, setPreviewIndex] = useState(0);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- Dynamic Date Picker Logic ---
  const today = new Date();
  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth() + 1;
  const todayDate = today.getDate();

  // 1. Available Years (Future 10 years)
  const availableYears = Array.from({length: 10}, (_, i) => todayYear + i);

  // 2. Available Months (Based on selected Year)
  let availableMonths: number[] = [];
  if (pickerYear === todayYear) {
    availableMonths = Array.from({length: 12 - todayMonth + 1}, (_, i) => todayMonth + i);
  } else {
    availableMonths = Array.from({length: 12}, (_, i) => i + 1);
  }

  // 3. Available Days (Based on selected Year & Month)
  let availableDays: number[] = [];
  const daysInMonth = new Date(pickerYear, pickerMonth, 0).getDate();
  if (pickerYear === todayYear && pickerMonth === todayMonth) {
    const startDay = todayDate + 1;
    if (startDay <= daysInMonth) {
      availableDays = Array.from({length: daysInMonth - startDay + 1}, (_, i) => startDay + i);
    } else {
      availableDays = []; // End of month, no future days in this month
    }
  } else {
    availableDays = Array.from({length: daysInMonth}, (_, i) => i + 1);
  }

  // --- Auto-Save / Restore Draft Logic (Fix for Camera Reload) ---
  useEffect(() => {
    // Restore on Mount
    const draft = localStorage.getItem(DRAFT_KEY);
    if (draft) {
        try {
            const data = JSON.parse(draft);
            if (data.activeLogType) {
                // Restore States
                setActiveLogType(data.activeLogType);
                setLogValue(data.logValue || 0);
                setLogContent(data.logContent || '');
                setSelectedFoods(data.selectedFoods || []);
                setSelectedPlaces(data.selectedPlaces || []);
                setSelectedPlayItems(data.selectedPlayItems || []);
                setNextScheduleDate(data.nextScheduleDate || '');
                setNotifyFamily(data.notifyFamily ?? true);
                setBragFriends(data.bragFriends ?? false);
                setPoopType(data.poopType || '대변');
                setPoopAmount(data.poopAmount || null);
                setPoopStatus(data.poopStatus || null);
                setSpecialStep(data.specialStep || 'CATEGORY');
                setSpecialSelection(data.specialSelection || { category: '' });
                setCustomInput(data.customInput || '');
                // Note: selectedFiles (Blobs/URLs) cannot be robustly restored from localStorage.
            }
        } catch (e) {
            console.error("Failed to restore draft", e);
            localStorage.removeItem(DRAFT_KEY);
        }
    }
  }, []);

  useEffect(() => {
    // Save Draft on Change
    if (activeLogType) {
        const draftData = {
            activeLogType,
            logValue,
            logContent,
            selectedFoods,
            selectedPlaces,
            selectedPlayItems,
            nextScheduleDate,
            notifyFamily,
            bragFriends,
            poopType,
            poopAmount,
            poopStatus,
            specialStep,
            specialSelection,
            customInput
        };
        localStorage.setItem(DRAFT_KEY, JSON.stringify(draftData));
    } else {
        // If modal closed, clear draft
        localStorage.removeItem(DRAFT_KEY);
    }
  }, [
    activeLogType, logValue, logContent, selectedFoods, selectedPlaces, selectedPlayItems, 
    nextScheduleDate, notifyFamily, bragFriends, poopType, poopAmount, poopStatus, 
    specialStep, specialSelection, customInput
  ]);

  const closeLogModal = () => {
    setActiveLogType(null);
    localStorage.removeItem(DRAFT_KEY);
  };

  // Effect to auto-correct picker selection if out of bounds when switching year/month
  useEffect(() => {
    if (!availableMonths.includes(pickerMonth)) {
      setPickerMonth(availableMonths[0] || 1);
    }
  }, [pickerYear]);

  useEffect(() => {
    if (availableDays.length > 0 && !availableDays.includes(pickerDay)) {
        setPickerDay(availableDays[0]);
    }
  }, [pickerYear, pickerMonth, availableDays.length]);

  useEffect(() => {
    if (!isItemAddModalOpen) {
      setItemInputName('');
      setItemInputUrl('');
      setShowUrlNameInput(false);
      setIsUrlLoading(false);
      setItemInputMethod('URL');
    }
  }, [isItemAddModalOpen]);

  useEffect(() => {
    setItemInputName('');
    setItemInputUrl('');
    setShowUrlNameInput(false);
    setIsUrlLoading(false);
  }, [itemInputMethod]);

  // Challenge Logic Helpers
  const calculateProgress = (currentLogs: LogEntry[]) => {
    const todayLogs = currentLogs.filter(l => l.dogId === activeDog.id); // Filter by dog
    return {
        meal: todayLogs.filter(l => l.type === '식사').length,
        mealAmount: todayLogs.filter(l => l.type === '식사').reduce((acc, curr) => {
            const match = curr.content.match(/(\d+)g/);
            return acc + (match ? parseInt(match[1]) : 0);
        }, 0),
        walk: todayLogs.filter(l => l.type === '산책').reduce((acc, curr) => {
            const match = curr.content.match(/(\d+)분/);
            return acc + (match ? parseInt(match[1]) : 0);
        }, 0),
        poop: todayLogs.filter(l => l.type === '배변' && l.emoji === '💩').length,
        // Calculate play time instead of snack count
        play: todayLogs.filter(l => l.type === '놀기').reduce((acc, curr) => {
            const match = curr.content.match(/(\d+)분/);
            return acc + (match ? parseInt(match[1]) : 0);
        }, 0),
    };
  };

  const getContributors = (currentLogs: LogEntry[]) => {
    const todayLogs = currentLogs.filter(l => l.dogId === activeDog.id && l.type !== 'CHALLENGE_COMPLETE');
    const contributors = new Map<string, LogAuthor>();
    
    todayLogs.forEach(log => {
      if (!contributors.has(log.author.nickname)) {
        contributors.set(log.author.nickname, log.author);
      }
    });
    
    return Array.from(contributors.values());
  };

  // ... (Open Modal & Toggle functions same as before) ...
  const openLogModal = (type: string) => {
    setActiveLogType(type);
    setLogContent('');
    setSelectedFiles([]);
    setSelectedFoods([]);
    setSelectedPlaces([]);
    setSelectedPlayItems([]);
    setNextScheduleDate('');
    setNotifyFamily(true);
    setBragFriends(false);
    setDeletingItem(null);
    setPoopType('대변');
    setPoopAmount(null); 
    setPoopStatus(null); 
    setPickerYear(todayYear);
    setPickerMonth(todayMonth);
    setPickerDay(todayDate + 1); 
    setSpecialStep('CATEGORY');
    setSpecialSelection({ category: '' });
    setCustomInput('');

    if (type === '식사') {
        const divideBy = goals.meal > 0 ? goals.meal : 1;
        setLogValue(Math.round(goals.mealAmount / divideBy));
    } else if (type === '간식') {
        setLogValue(1); 
    } else if (type === '산책') {
        setLogValue(30); 
    } else if (type === '놀기') {
        setLogValue(10); 
    } else if (type === '배변') {
        setLogValue(1); 
    } else if (type === '특별') {
        setLogValue(0);
    } else {
        setLogValue(0);
    }
  };

  const toggleSelection = (item: string, list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>) => {
    if (list.includes(item)) setList(prev => prev.filter(i => i !== item));
    else setList(prev => [...prev, item]);
  };

  const removeItem = (e: React.MouseEvent, item: string, listState: string[], setListState: React.Dispatch<React.SetStateAction<string[]>>) => {
    e.stopPropagation();
    if (deletingItem === item) {
        setListState(prev => prev.filter(i => i !== item));
        setDeletingItem(null);
    } else {
        setDeletingItem(item);
        setTimeout(() => setDeletingItem(prev => (prev === item ? null : prev)), 3000);
    }
  };

  const handleSpecialCategorySelect = (category: string) => {
    if (category === '병원') {
      setSpecialSelection({ category });
      setSpecialStep('HOSPITAL_TYPE');
    } else if (category === '기타') {
      setSpecialSelection({ category });
      setCustomInput(''); 
      setSpecialStep('FORM'); 
    } else {
      setSpecialSelection({ category });
      setSpecialStep('FORM');
    }
  };

  const handleHospitalTypeSelect = (type: string) => {
    if (type === '예방접종') {
      setSpecialSelection(prev => ({ ...prev, detail: type, vaccines: [] }));
      setSpecialStep('VACCINE_TYPE');
    } else if (type === '기타') {
        setSpecialSelection(prev => ({ ...prev, detail: type }));
        setCustomInput('');
        setSpecialStep('FORM');
    } else {
      setSpecialSelection(prev => ({ ...prev, detail: type }));
      setSpecialStep('FORM');
    }
  };

  const toggleVaccine = (vaccine: string) => {
    const currentList = specialSelection.vaccines || [];
    if (currentList.includes(vaccine)) {
      setSpecialSelection(prev => ({ ...prev, vaccines: currentList.filter(v => v !== vaccine) }));
    } else {
      setSpecialSelection(prev => ({ ...prev, vaccines: [...currentList, vaccine] }));
    }
  };

  const handleLogSubmit = () => {
    if (!activeLogType) return;

    if (activeLogType !== '배변' && activeLogType !== '특별' && logValue <= 0) {
        alert("수치를 입력해주세요!");
        return;
    }

    if (activeLogType === '특별' && specialSelection.category === '기타' && !customInput.trim()) {
        alert("기타 활동 내용을 입력해주세요.");
        return;
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });
    
    let autoContent = '';
    let emoji = '📝';
    let memoText = logContent;

    switch (activeLogType) {
        case '식사':
            const foodListStr = selectedFoods.length > 0 ? `[${selectedFoods.join(', ')}] ` : '';
            autoContent = `${foodListStr}${logValue}g을 맛있게 다 먹었어요!`;
            emoji = '🍖';
            break;
        case '간식':
            const snackListStr = selectedFoods.length > 0 ? `[${selectedFoods.join(', ')}] ` : '';
            autoContent = `${snackListStr}${logValue}개 간식을 먹었어요 냠냠!`;
            emoji = '🍪';
            break;
        case '산책':
            const placeStr = selectedPlaces.length > 0 ? `[${selectedPlaces.join(', ')}]에서 ` : '';
            autoContent = `${placeStr}${logValue}분 동안 즐겁게 산책했어요 🐾`;
            emoji = '🦮';
            break;
        case '놀기':
            const playStr = selectedPlayItems.length > 0 ? `[${selectedPlayItems.join(', ')}]하고 ` : '';
            autoContent = `${playStr}${logValue}분 동안 신나게 뛰놀았어요 🎾`;
            emoji = '🧸';
            break;
        case '배변':
            if (poopType === '소변') {
                autoContent = `시원하게 소변을 봤어요 🚽`;
                emoji = '💦';
            } else {
                const amountStr = poopAmount || '';
                const statusStr = poopStatus || '';
                if (amountStr && statusStr) {
                    autoContent = `[${amountStr}]의 [${statusStr}] 배변을 했어요 💩`;
                } else if (amountStr) {
                    autoContent = `[${amountStr}]의 배변을 했어요 💩`;
                } else if (statusStr) {
                    autoContent = `[${statusStr}] 배변을 했어요 💩`;
                } else {
                    autoContent = `시원하게 응가를 했어요 💩`;
                }
                emoji = '💩';
            }
            break;
        case '특별':
            const cat = specialSelection.category;
            const det = specialSelection.detail;
            if (cat === '목욕') {
                autoContent = `${logValue}분 동안 개운하게 목욕했어요 🛁`;
                emoji = '🛁';
                if (nextScheduleDate) {
                    memoText = (memoText ? memoText + "\n" : "") + `📅 다음 목욕 예정: ${nextScheduleDate} (1주 전, 1일 전 알림)`;
                }
            } else if (cat === '미용') {
                autoContent = `${logValue}분 동안 예쁘게 미용했어요 ✂️`;
                emoji = '💇‍♀️';
                if (nextScheduleDate) {
                    memoText = (memoText ? memoText + "\n" : "") + `📅 다음 미용 예정: ${nextScheduleDate} (1주 전, 1일 전 알림)`;
                }
            } else if (cat === '유치원') {
                const kPlace = selectedPlaces.length > 0 ? `[${selectedPlaces.join(', ')}] ` : '';
                autoContent = `${kPlace}유치원에서 즐거운 하루! 📛`;
                emoji = '📛';
            } else if (cat === '호텔') {
                const hPlace = selectedPlaces.length > 0 ? `[${selectedPlaces.join(', ')}] ` : '';
                autoContent = `${hPlace}호텔에서 푹 쉬었어요 🏨`;
                emoji = '🏨';
            } else if (cat === '카페') {
                const cPlace = selectedPlaces.length > 0 ? `[${selectedPlaces.join(', ')}] ` : '';
                autoContent = `${cPlace}카페에서 ${logValue}분 동안 힐링 ☕️`;
                emoji = '☕️';
            } else if (cat === '기타') {
                autoContent = `특별한 하루: ${customInput}`;
                emoji = '✨';
            } else if (cat === '병원') {
                emoji = '🏥';
                if (det === '예방접종') {
                    const vList = specialSelection.vaccines?.length ? specialSelection.vaccines.join(', ') : '접종';
                    autoContent = `[${vList}] 접종 완료! 💉`;
                } else {
                    autoContent = `${det || '병원'} 진료를 받았어요.`;
                }
            }
            break;
        default:
            autoContent = `${activeLogType} 기록을 남겼어요.`;
    }

    const authorInfo: LogAuthor = {
        nickname: ownerProfile?.nickname || '나',
        relationship: ownerProfile?.relationship || '보호자',
        dogName: activeDog.name,
        profileImage: ownerProfile?.photoUrl
    };
    
    const newId = `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    
    const newEntry: LogEntry = {
      id: newId,
      dogId: activeDog.id,
      type: activeLogType,
      time: timeStr,
      author: authorInfo,
      content: autoContent,
      memo: memoText.trim() || undefined,
      emoji: emoji,
      files: [...selectedFiles],
      comments: [],
      reactions: { heart: 0, clap: 0, userReactedHeart: false, userReactedClap: false }
    };
    
    const updatedLogs = [newEntry, ...logs];
    setLogs(updatedLogs);
    
    // Clear State & Draft
    setActiveLogType(null); 
    localStorage.removeItem(DRAFT_KEY);

    const currentProgress = calculateProgress(updatedLogs);
    const isGoalMet = 
        currentProgress.meal >= goals.meal && 
        currentProgress.mealAmount >= goals.mealAmount && 
        currentProgress.walk >= goals.walk && 
        currentProgress.poop >= goals.poop &&
        currentProgress.play >= goals.play; // Added play goal check
    const hasChallengeLog = updatedLogs.some(l => l.dogId === activeDog.id && l.type === 'CHALLENGE_COMPLETE');

    // Only show modal if it hasn't been shown yet and goals are met
    if (isGoalMet && activeLogType !== '특별' && !hasChallengeLog && !hasShownChallengeModal) { 
       setTimeout(() => {
         setShowChallengeCompleteModal(true);
         setHasShownChallengeModal(true); // Mark as shown
       }, 500); 
    }
  };

  const handleChallengeComplete = (photoUrl?: string) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });
    
    const authorInfo: LogAuthor = {
        nickname: ownerProfile?.nickname || '나',
        relationship: ownerProfile?.relationship || '보호자',
        dogName: activeDog.name,
        profileImage: ownerProfile?.photoUrl
    };

    const newEntry: LogEntry = {
      id: `challenge_${Date.now()}`,
      dogId: activeDog.id,
      type: 'CHALLENGE_COMPLETE', 
      time: timeStr,
      author: authorInfo,
      content: '오늘의 챌린지 달성! 🥇',
      emoji: '🥇',
      files: photoUrl ? [{ id: 'medal_photo', url: photoUrl, type: 'image' }] : [],
      comments: [],
      reactions: { heart: 0, clap: 0 }
    };

    setLogs([newEntry, ...logs]);
    setShowChallengeCompleteModal(false);
    setChallengePhoto(null);
  };

  const handleChallengePhotoAndComplete = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const url = URL.createObjectURL(file);
        setChallengePhoto(url); 
        handleChallengeComplete(url); 
    }
  };

  // --- Add Item Handler (Generic) ---
  const handleAddItem = () => {
    let itemName = '';
    const isManual = itemAddType !== 'FOOD' || itemInputMethod === 'MANUAL';

    if (isManual) {
      if (!itemInputName.trim()) return alert('이름을 입력해주세요.');
      itemName = itemInputName.trim();
    } else {
      if (!itemInputUrl.trim()) return alert('URL을 입력해주세요.');
      if (!showUrlNameInput || !itemInputName.trim()) return alert('불러오기 버튼을 눌러 정보를 확인해주세요.');
      itemName = itemInputName.trim();
    }

    if (itemAddType === 'FOOD') {
        setFavoriteFoods(prev => prev.includes(itemName) ? prev : [itemName, ...prev]);
        setSelectedFoods(prev => prev.includes(itemName) ? prev : [...prev, itemName]);
    } else if (itemAddType === 'PLACE') {
        setFavoritePlaces(prev => prev.includes(itemName) ? prev : [itemName, ...prev]);
        setSelectedPlaces(prev => prev.includes(itemName) ? prev : [...prev, itemName]);
    } else if (itemAddType === 'PLAY') {
        setFavoritePlayItems(prev => prev.includes(itemName) ? prev : [itemName, ...prev]);
        setSelectedPlayItems(prev => prev.includes(itemName) ? prev : [...prev, itemName]);
    }

    setItemInputName('');
    setItemInputUrl('');
    setIsItemAddModalOpen(false);
  };

  const handleDateConfirm = () => {
    const y = pickerYear;
    const m = pickerMonth.toString().padStart(2, '0');
    const d = pickerDay.toString().padStart(2, '0');
    setNextScheduleDate(`${y}-${m}-${d}`);
    setIsDatePickerOpen(false);
  };

  const getLastLogDate = (type: string) => {
    const last = logs.find(l => l.dogId === activeDog.id && l.type === '특별' && l.content.includes(type));
    if (last) {
        return "최근 기록: " + new Date().toLocaleDateString(); 
    }
    return "최근 기록 없음";
  };

  // --- Actions Definition ---
  const actions = [
    { label: '식사', icon: Utensils, color: 'bg-orange-100 text-orange-600', onClick: () => openLogModal('식사') },
    { label: '간식', icon: Cookie, color: 'bg-amber-100 text-amber-600', onClick: () => openLogModal('간식') },
    { label: '산책', icon: Footprints, color: 'bg-blue-100 text-blue-600', onClick: () => openLogModal('산책') },
    { label: '배변', icon: HeartPulse, color: 'bg-amber-100 text-amber-800', onClick: () => openLogModal('배변') },
    { label: '놀기', icon: Gamepad2, color: 'bg-pink-100 text-pink-600', onClick: () => openLogModal('놀기') },
    { label: '특별', icon: Star, color: 'bg-purple-100 text-purple-600', onClick: () => openLogModal('특별') },
  ];

  // ... (Memo & Comment & Reaction functions) ...
  const startEditMemo = (logId: number | string, text: string) => { setEditingMemoId(String(logId)); setEditingMemoText(text); };
  const cancelEditMemo = () => { setEditingMemoId(null); setEditingMemoText(''); };
  const saveEditMemo = (logId: number | string) => { setLogs(prev => prev.map(log => String(log.id) === String(logId) ? { ...log, memo: editingMemoText.trim() || undefined } : log)); setEditingMemoId(null); setEditingMemoText(''); };
  const handleDeleteMemoClick = (e: React.MouseEvent, logId: number | string) => { e.stopPropagation(); const strId = String(logId); if (deletingMemoId === strId) { setLogs(prev => prev.map(log => String(log.id) === strId ? { ...log, memo: '' } : log)); setDeletingMemoId(null); } else { setDeletingMemoId(strId); setTimeout(() => setDeletingMemoId(null), 3000); } };
  const startEditComment = (commentId: string, text: string) => { setEditingCommentId(commentId); setEditingCommentText(text); };
  const cancelEditComment = () => { setEditingCommentId(null); setEditingCommentText(''); };
  const saveEditComment = (logId: number | string, commentId: string) => { if (!editingCommentText.trim()) return; setLogs(prev => prev.map(log => { if (String(log.id) === String(logId) && log.comments) { return { ...log, comments: log.comments.map(c => c.id === commentId ? { ...c, text: editingCommentText } : c) }; } return log; })); setEditingCommentId(null); setEditingCommentText(''); };
  const handleDeleteCommentClick = (e: React.MouseEvent, logId: number | string, commentId: string) => { e.preventDefault(); e.stopPropagation(); if (deletingCommentId === commentId) { setLogs(prev => prev.map(log => { if (String(log.id) === String(logId) && log.comments) { return { ...log, comments: log.comments.filter(c => c.id !== commentId) }; } return log; })); setDeletingCommentId(null); } else { setDeletingCommentId(commentId); setTimeout(() => setDeletingCommentId(null), 3000); } };
  const handleAddComment = (logId: number | string) => { const text = commentInputs[logId]?.trim(); if (!text) return; const now = new Date(); const timeStr = now.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false }); const newComment: LogComment = { id: Date.now().toString(), author: { nickname: ownerProfile?.nickname || '나', relationship: ownerProfile?.relationship || '보호자', dogName: activeDog.name, profileImage: ownerProfile?.photoUrl }, text: text, time: timeStr }; setLogs(prev => prev.map(log => String(log.id) === String(logId) ? { ...log, comments: [...(log.comments || []), newComment] } : log)); setCommentInputs(prev => ({ ...prev, [logId]: '' })); };
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => { const files = e.target.files; if (!files) return; const remainingSlots = 10 - selectedFiles.length; const filesToAdd = (Array.from(files) as File[]).slice(0, remainingSlots); const newFiles: LogFile[] = filesToAdd.map(file => ({ id: Math.random().toString(36).substr(2, 9), url: URL.createObjectURL(file), type: file.type.startsWith('video') ? 'video' : 'image' })); setSelectedFiles(prev => [...prev, ...newFiles]); if (fileInputRef.current) fileInputRef.current.value = ''; };
  const removeFile = (id: string) => { setSelectedFiles(prev => prev.filter(f => f.id !== id)); };
  const handleUrlLoad = () => { if (!itemInputUrl.trim()) { alert("URL을 입력해주세요."); return; } setIsUrlLoading(true); setTimeout(() => { const mockProductName = "불러온 정보 (Mock)"; setItemInputName(mockProductName); setIsUrlLoading(false); setShowUrlNameInput(true); }, 1500); };
  const updateTempGoal = (id: keyof Goals, delta: number) => { setTempGoals(prev => ({ ...prev, [id]: Math.max(0, prev[id] + delta) })); };
  
  // New Action Handlers
  const handleSaveCardImage = async (id: number | string) => {
    const cardElement = document.getElementById(`card-capture-${id}`);
    if (!cardElement) {
        alert("카드를 찾을 수 없습니다.");
        return;
    }
    
    setIsSavingImage(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const canvas = await html2canvas(cardElement, {
        backgroundColor: null,
        scale: 2, 
        useCORS: true, 
        allowTaint: true,
      });
      
      const url = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `sseudam_card_${Date.now()}.png`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error('Failed to capture card', e);
      alert("이미지 저장 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
        setIsSavingImage(false);
    }
  };

  const handleShare = () => {
    if (navigator.share) {
        navigator.share({
            title: '쓰담 일일 챌린지 달성!',
            text: `오늘 ${activeDog.name}와(과) 함께 건강한 하루를 보냈어요!`,
            url: window.location.href,
        }).catch(console.error);
    } else {
        alert("링크가 복사되었습니다!");
    }
  };

  const handleDeleteLog = (id: string | number) => {
    if(window.confirm("챌린지 기록을 삭제하시겠습니까?")) {
        setLogs(prev => prev.filter(l => l.id !== id));
    }
  };

  const handleChangePhoto = (e: React.ChangeEvent<HTMLInputElement>, logId: string | number) => {
    const file = e.target.files?.[0];
    if (file) {
        const url = URL.createObjectURL(file);
        setLogs(prev => prev.map(log => {
            if (log.id === logId) {
                return {
                    ...log,
                    files: [{ id: `updated_${Date.now()}`, url: url, type: 'image' }]
                }
            }
            return log;
        }));
    }
  };

  const handleReaction = (e: React.MouseEvent, logId: number | string, type: 'heart' | 'clap', authorNickname: string) => {
    e.stopPropagation();
    const targetLog = logs.find(l => String(l.id) === String(logId));
    if (!targetLog) return;

    const isHeart = type === 'heart';
    const userKey = isHeart ? 'userReactedHeart' : 'userReactedClap';
    const hasReacted = targetLog.reactions?.[userKey];

    if (hasReacted) {
        const mockReactors: Reactor[] = [
            { nickname: ownerProfile?.nickname || '나', profileImage: ownerProfile?.photoUrl, relationship: ownerProfile?.relationship || '보호자', dogName: activeDog.name },
            { nickname: '김철수', relationship: '친구', dogName: '바둑이' },
            { nickname: '이영희', relationship: '이웃', dogName: '나비' },
        ]; 

        setReactionModal({
            isOpen: true,
            type: isHeart ? '❤️' : '👏',
            reactors: mockReactors,
            logId: logId
        });
        return;
    }

    setLogs(prev => prev.map(log => {
      if (String(log.id) === String(logId)) {
        const countKey = isHeart ? 'heart' : 'clap';
        const currentCount = log.reactions?.[countKey] || 0;
        return { 
            ...log, 
            reactions: { 
                ...log.reactions, 
                [userKey]: true, 
                [countKey]: currentCount + 1 
            } 
        };
      }
      return log;
    }));
  };

  const cancelReaction = () => {
    if (!reactionModal) return;
    const { logId, type } = reactionModal;
    const isHeart = type === 'heart' || type === '❤️';
    const userKey = isHeart ? 'userReactedHeart' : 'userReactedClap';
    const countKey = isHeart ? 'heart' : 'clap';
    setLogs(prev => prev.map(log => {
      if (String(log.id) === String(logId)) {
        if (log.reactions?.[userKey]) {
           return { ...log, reactions: { ...log.reactions, [userKey]: false, [countKey]: Math.max(0, (log.reactions[countKey] || 0) - 1) } };
        }
      }
      return log;
    }));
    setReactionModal(null);
  };

  const openPreview = (files: LogFile[], index: number) => { const images = files.map(f => f.url); setPreviewImages(images); setPreviewIndex(index); setIsPreviewOpen(true); };
  const closePreview = () => { setIsPreviewOpen(false); setPreviewImages([]); setPreviewIndex(0); };
  const handleTouchStart = (e: React.TouchEvent) => { setTouchStart(e.targetTouches[0].clientX); };
  const handleTouchMove = (e: React.TouchEvent) => { setTouchEnd(e.targetTouches[0].clientX); };
  const handleTouchEnd = () => { if (!touchStart || !touchEnd) return; const distance = touchStart - touchEnd; const isLeftSwipe = distance > 50; const isRightSwipe = distance < -50; if (isLeftSwipe && previewIndex < previewImages.length - 1) setPreviewIndex(prev => prev + 1); if (isRightSwipe && previewIndex > 0) setPreviewIndex(prev => prev - 1); setTouchStart(0); setTouchEnd(0); };

  const renderLogContent = (content: string) => {
    const splitRegex = /(\[.*?\]|\d+(?:g|분|개))/g;
    const matchRegex = /^(\[.*?\]|\d+(?:g|분|개))$/;
    const parts = content.split(splitRegex);
    return parts.map((part, i) => {
      if (matchRegex.test(part)) {
        return <span key={i} className="text-orange-500 font-extrabold">{part}</span>;
      }
      return part;
    });
  };

  const progress = calculateProgress(logs);
  const challengeItems = [
    { id: 'meal', label: '식사 횟수', current: progress.meal, total: goals.meal, icon: Utensils, color: 'text-orange-500', bg: 'bg-orange-50', unit: '회' },
    { id: 'mealAmount', label: '식사량', current: progress.mealAmount, total: goals.mealAmount, icon: Scale, color: 'text-orange-600', bg: 'bg-orange-50', unit: 'g' },
    { id: 'walk', label: '산책', current: progress.walk, total: goals.walk, icon: Footprints, color: 'text-blue-500', bg: 'bg-blue-50', unit: '분' },
    { id: 'poop', label: '배변', current: progress.poop, total: goals.poop, icon: HeartPulse, color: 'text-amber-700', bg: 'bg-amber-50', unit: '회' },
    // Replaced Snack with Play
    { id: 'play', label: '놀기', current: progress.play, total: goals.play, icon: Gamepad2, color: 'text-pink-500', bg: 'bg-pink-50', unit: '분' },
  ];

  const pinnedLogs = logs.filter(l => l.dogId === activeDog.id && l.type === 'CHALLENGE_COMPLETE');
  const timelineLogs = logs.filter(l => l.dogId === activeDog.id && l.type !== 'CHALLENGE_COMPLETE');

  // Check goal achievement state
  const isGoalMet = 
        progress.meal >= goals.meal && 
        progress.mealAmount >= goals.mealAmount && 
        progress.walk >= goals.walk && 
        progress.poop >= goals.poop &&
        progress.play >= goals.play;
  const hasChallengeLog = logs.some(l => l.dogId === activeDog.id && l.type === 'CHALLENGE_COMPLETE');

  // Calculate total medals for the dog (including current)
  const totalMedalCount = logs.filter(l => l.dogId === activeDog.id && l.type === 'CHALLENGE_COMPLETE').length;

  return (
    <div className="flex flex-col gap-4 px-5 pt-1 pb-5 animate-fade-in relative">
      
      {/* 1. 대시보드 */}
      <section className="py-3">
        <div className="flex justify-between items-center mb-4 px-1">
          <h3 className="font-bold text-gray-800 text-[13px] flex items-center gap-1.5">
            <Star size={14} className="text-amber-400" fill="currentColor" />
            오늘의 일일 챌린지
          </h3>
          <button 
            onClick={() => { setTempGoals(goals); setIsSettingOpen(true); }}
            className="p-1.5 text-gray-400 hover:text-amber-500 transition-colors"
          >
            <Settings2 size={15} />
          </button>
        </div>

        {/* Goal Achievement Banner (Shown when goals met but no medal photo yet) */}
        {isGoalMet && !hasChallengeLog && (
          <div className="bg-gradient-to-r from-orange-400 to-amber-500 rounded-2xl p-4 text-white flex items-center justify-between mb-4 shadow-lg animate-pulse-subtle">
             <div>
               <p className="font-bold text-base flex items-center gap-1.5"><PartyPopper size={18} /> 일일 챌린지 달성!</p>
               <p className="text-[11px] text-white/90 mt-0.5">인증샷을 남기고 금메달 카드를 받아가세요.</p>
             </div>
             {/* Replaced Button with Label for better file input triggering */}
             <label 
               htmlFor="challenge-upload-input"
               className="bg-white text-orange-600 px-3.5 py-2 rounded-xl text-xs font-bold shadow-sm active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
             >
               <Camera size={14}/> 인증샷 남기기
             </label>
          </div>
        )}

        <div className="grid grid-cols-5 gap-1">
          {challengeItems.map((goal) => {
            const pct = Math.min((goal.current / goal.total) * 100, 100);
            return (
              <div key={goal.id} className="flex flex-col items-center">
                <div className="relative w-[52px] h-[52px] mb-2">
                   <svg className="w-full h-full" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" r="16" fill="none" className="stroke-gray-100" strokeWidth="2.8" />
                      <circle cx="18" cy="18" r="16" fill="none" className={goal.color.replace('text-', 'stroke-')} strokeWidth="2.8" strokeDasharray={`${pct}, 100`} strokeLinecap="round" transform="rotate(-90 18 18)" />
                   </svg>
                   <div className={`absolute inset-0 flex items-center justify-center rounded-full ${goal.bg} m-2`}>
                      <goal.icon size={16} className={goal.color} />
                   </div>
                </div>
                <span className="text-[9px] font-bold text-gray-400 mb-0.5">{goal.label}</span>
                <span className="text-extrabold text-[10px] text-gray-700">
                  {goal.current}<span className="text-gray-300 font-medium mx-0.5">/</span>{goal.total}{goal.unit}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Pinned Log (Challenge Complete Card) */}
      {pinnedLogs.length > 0 && (
        <section className="animate-slide-up">
           <div className="flex flex-wrap items-baseline gap-2 mb-3 px-1">
             <h3 className="font-bold text-gray-800 text-sm flex items-center gap-1.5">
               <Trophy size={14} className="text-amber-500" fill="currentColor"/>
               오늘의 영광
             </h3>
           </div>
           {pinnedLogs.map(log => {
             const hasPhoto = log.files && log.files.length > 0;
             const contributors = getContributors(logs);
             const now = new Date();
             const dateStr = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일`;
             const weekDay = ['일', '월', '화', '수', '목', '금', '토'][now.getDay()];

             if (hasPhoto) {
               return (
                 <div key={log.id} className="mb-4">
                    {/* Card Container for Capture - Solid Orange Background, No Shadow */}
                    <div id={`card-capture-${log.id}`} className="relative bg-orange-400 rounded-[32px] overflow-hidden mx-1" style={{ fontFamily: "'Noto Sans KR', sans-serif" }}>
                        
                        {/* Card Content */}
                        <div className="relative z-10 p-8 flex flex-col items-center">
                            
                            {/* Card Header - Bigger & Celebratory */}
                            <div className="flex flex-col items-center mb-6">
                                <div className="flex items-center justify-center gap-3 text-white mb-2">
                                    <PartyPopper size={24} className="text-white" />
                                    {/* Adjusted padding top for optical alignment, removed bounce */}
                                    <span className="text-3xl font-black tracking-tight text-white leading-none pt-1">일일 챌린지 성공!</span>
                                    <PartyPopper size={24} className="scale-x-[-1] text-white" />
                                </div>
                                <p className="text-white/80 text-sm font-bold tracking-wide">{dateStr} ({weekDay})</p>
                            </div>

                            {/* Main Photo with Frame - Using Background Image for Capture Stability */}
                            <div className="relative w-64 h-64 mb-8 group aspect-square">
                                <div className="absolute inset-0 bg-white/30 rounded-full blur-md opacity-80 scale-105"></div>
                                <div className="w-full h-full rounded-full border-[6px] border-white shadow-sm overflow-hidden relative bg-gray-100 flex items-center justify-center">
                                    {/* Using background-image instead of img for better html2canvas support with object-fit */}
                                    <div 
                                        className="w-full h-full bg-cover bg-center"
                                        style={{ backgroundImage: `url(${log.files![0].url})` }}
                                    ></div>
                                    
                                    {/* Fallback img for display (hidden during capture if needed, but keeping for accessibility) 
                                        Actually, hiding it and relying on bg-image is safer for stretch issues.
                                    */}
                                    <img 
                                        src={log.files![0].url} 
                                        className="w-full h-full object-cover hidden" // Hidden, using bg-image
                                        alt="Challenge Complete"
                                        crossOrigin="anonymous" 
                                    />
                                </div>
                                
                                {/* Medal Overlay - With Dynamic Count */}
                                <div className="absolute -top-3 -right-3 z-20 filter drop-shadow-md transform rotate-6 flex items-center justify-center">
                                    <span className="text-[52px]">🥇</span>
                                    {/* Medal Count Number - Dynamic Font Size */}
                                    <span className={`absolute top-[48%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-white font-black tracking-tighter drop-shadow-sm ${totalMedalCount.toString().length >= 3 ? 'text-[10px]' : 'text-xs'}`}>
                                      {totalMedalCount}
                                    </span>
                                </div>

                                {/* Edit Button (Visible) - Ignored during capture */}
                                <label 
                                    htmlFor={`file-upload-${log.id}`}
                                    className="absolute bottom-2 right-2 p-2.5 bg-white text-gray-600 rounded-full shadow-lg border border-gray-100 cursor-pointer hover:text-amber-500 hover:scale-105 transition-all z-30"
                                    data-html2canvas-ignore="true"
                                >
                                    <Pencil size={14} />
                                </label>
                                
                                {/* Hidden input for editing photo */}
                                <input 
                                    id={`file-upload-${log.id}`}
                                    type="file" 
                                    className="hidden" 
                                    accept="image/*"
                                    onChange={(e) => handleChangePhoto(e, log.id)}
                                />
                            </div>

                            {/* Section 1: Stats (Translucent Box, Same Color as Family Box) */}
                            <div className="w-full mb-1 bg-white/20 rounded-3xl p-5 border border-white/10">
                                <h3 className="text-sm font-bold text-white mb-3 text-left">오늘 달성 기록</h3>
                                <div className="grid grid-cols-5 gap-1">
                                    {challengeItems.map(item => (
                                        <div key={item.id} className="flex flex-col items-center gap-1.5">
                                            {/* Icon Circle: White BG to keep original icon colors visible */}
                                            <div className={`relative w-10 h-10 rounded-full flex items-center justify-center shadow-sm bg-white`}>
                                                <item.icon size={16} className={item.color} />
                                            </div>
                                            <span className="text-sm font-extrabold text-white mt-0.5 whitespace-nowrap">
                                                {item.current}/{item.total}{item.unit}
                                            </span>
                                            <span className="text-[10px] font-medium text-white/90">{item.label}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Disclaimer (Attached to Stats Box) */}
                            <div className="w-full mb-4 px-2 mt-1">
                                <p className="text-[10px] text-white/70 font-medium text-left">
                                    * 일일 챌린지 달성 시점({log.time}) 기준입니다.
                                </p>
                            </div>

                            {/* Section 2: Contributors (Using Fixed Width Layout for HTML2Canvas Stability) */}
                            <div className="w-full mb-2 bg-white/20 rounded-3xl p-5 border border-white/10">
                                <p className="text-sm font-bold text-white mb-3 text-left">기록에 함께한 가족</p>
                                
                                {/* 
                                    Simplified Layout for Capture:
                                    Using flex-wrap with explicit widths to mimic a grid but safer for canvas rendering.
                                    Avoid gap if possible, use margins.
                                */}
                                <div className="flex flex-wrap">
                                    {contributors.map((c, idx) => (
                                        <div key={c.nickname} className="w-[49%] mb-3 flex items-center box-border">
                                            <div className="w-8 h-8 rounded-full border border-white/50 overflow-hidden flex-shrink-0 bg-white flex items-center justify-center mr-3">
                                                {c.profileImage ? <img src={c.profileImage} className="w-full h-full object-cover" crossOrigin="anonymous" /> : <span className="text-[10px] font-bold text-orange-500">{c.nickname[0]}</span>}
                                            </div>
                                            <div className="flex flex-col justify-center min-w-0">
                                                {/* Removed overflow-hidden and truncate for capture stability, assuming reasonably short names or simple wrap */}
                                                <span className="text-xs font-bold text-white block whitespace-nowrap leading-tight mb-0.5" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.1)' }}>{c.nickname}</span>
                                                <span className="text-[10px] text-white/90 font-medium block whitespace-nowrap leading-tight">{c.relationship}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            
                            {/* Card Footer - Left Aligned with Subtitle */}
                            <div className="w-full flex items-end justify-between mt-6 px-1 opacity-90">
                                <div className="flex items-baseline gap-2">
                                    <span className="text-xl font-black text-white tracking-tighter">쓰담</span>
                                    <span className="text-[10px] font-medium text-white/80">반려견과의 행복한 일상 기록</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions Grid */}
                    <div className="grid grid-cols-4 gap-2 mt-4 px-1">
                        <button onClick={() => alert("가족들에게 알림을 보냈어요! 👨‍👩‍👧‍👦")} className="bg-white rounded-2xl py-3 flex flex-col items-center gap-2 shadow-sm border border-gray-100 active:scale-95 transition-all justify-center h-[88px]">
                            <div className="w-9 h-9 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 mb-0.5"><BellRing size={18}/></div>
                            <span className="text-[11px] font-bold text-gray-600 leading-tight text-center">가족들에게<br/>알려주기</span>
                        </button>
                        <button onClick={() => alert("친구들에게 자랑하기 메시지를 전송했어요! 💌")} className="bg-white rounded-2xl py-3 flex flex-col items-center gap-2 shadow-sm border border-gray-100 active:scale-95 transition-all justify-center h-[88px]">
                            <div className="w-9 h-9 rounded-full bg-gray-50 flex items-center justify-center text-gray-600 mb-0.5"><Megaphone size={18}/></div>
                            <span className="text-[11px] font-bold text-gray-600 leading-tight text-center">친구들에게<br/>자랑하기</span>
                        </button>
                        <button onClick={() => handleSaveCardImage(log.id)} disabled={isSavingImage} className="bg-white rounded-2xl py-3 flex flex-col items-center gap-2 shadow-sm border border-gray-100 active:scale-95 transition-all justify-center h-[88px] disabled:opacity-50">
                            <div className="w-9 h-9 rounded-full bg-gray-50 flex items-center justify-center text-gray-600 mb-0.5">
                                {isSavingImage ? <Loader2 size={18} className="animate-spin"/> : <Download size={18}/>}
                            </div>
                            <span className="text-[11px] font-bold text-gray-600 leading-tight text-center">{isSavingImage ? '저장 중...' : '이미지\n저장'}</span>
                        </button>
                        <button onClick={handleShare} className="bg-white rounded-2xl py-3 flex flex-col items-center gap-2 shadow-sm border border-gray-100 active:scale-95 transition-all justify-center h-[88px]">
                            <div className="w-9 h-9 rounded-full bg-[#FEE500] flex items-center justify-center text-[#371D1E] mb-0.5"><MessageCircle size={18}/></div>
                            <span className="text-[11px] font-bold text-gray-600 leading-tight text-center">외부<br/>공유</span>
                        </button>
                    </div>
                 </div>
               );
             } else {
               // Text Only Highlight Style
               return (
                 <div key={log.id} className="bg-gradient-to-r from-amber-50 to-white p-5 rounded-3xl shadow-sm border border-amber-200 mb-4 flex flex-col gap-2">
                    <div className="flex items-center gap-2 mb-1">
                       <Medal size={20} className="text-amber-500" />
                       <span className="font-bold text-amber-800">일일 챌린지 달성!</span>
                    </div>
                    <p className="text-xs text-amber-700 leading-relaxed">
                       오늘 하루 {activeDog.name}와(과) 함께 건강한 하루를 보냈어요.<br/>
                       사진을 남겼다면 금메달 카드를 받을 수 있었을 텐데 아쉬워요!
                    </p>
                 </div>
               );
             }
           })}
        </section>
      )}

      {/* 3. 기록하기 버튼 그리드 */}
      <section className="pt-2 border-t border-gray-200 mt-2">
        {/* ... (Keep existing layout) ... */}
        <div className="px-4 my-6 text-center">
          <p className="text-[12px] font-bold text-amber-500 mb-1">3초면 충분해요!</p>
          <p className="text-[11px] font-medium text-amber-500 leading-snug">
            기록이 쌓이면 기억이 되고, 기억이 커지면 추억이 될거예요!
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3">
           {actions.map((action, idx) => (
             <button 
              key={idx} 
              onClick={() => {
                if (action.onClick) {
                  action.onClick();
                }
              }}
              className="bg-white p-4 rounded-[24px] shadow-sm border border-gray-100 flex flex-col items-center justify-center gap-2 active:scale-95 transition-all"
             >
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${action.color}`}>
                   <action.icon size={22} strokeWidth={1.8} />
                </div>
                <span className="text-[11px] font-bold text-gray-600">{action.label}</span>
             </button>
           ))}
        </div>
      </section>

      {/* ... (Rest of the component remains unchanged) ... */}
      
      {/* 4. 최근 기록 타임라인 (Excluding Pinned) */}
      <section className="mb-4">
        {/* ... (Existing Timeline Code) ... */}
        <div className="px-1 mb-3 mt-6">
          <div className="flex flex-wrap items-baseline gap-2">
            <h3 className="font-bold text-gray-800 text-sm">{todayYear}년 {todayMonth}월 {todayDate}일 쓰담 기록</h3>
            <span className="text-[10px] text-gray-400 whitespace-nowrap">쓰담 일기에서 다른날 기록을 볼 수 있어요!</span>
          </div>
        </div>
        <div className="space-y-3">
          {timelineLogs.map(log => {
             const hasMemo = !!(log.memo && log.memo.trim().length > 0);
             const isEditing = editingMemoId === String(log.id);
             const hasComments = log.comments && log.comments.length > 0;

             return (
            <div key={log.id} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex flex-col animate-slide-up">
               {/* Header */}
               <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-gray-50 flex items-center justify-center text-xl shadow-inner text-gray-700">
                        {log.emoji}
                    </div>
                    <span className="text-sm font-bold text-gray-700">{log.type}</span>
                  </div>
                  <span className="text-xs text-gray-300 font-medium flex items-center gap-1"><Clock size={12}/> {log.time}</span>
               </div>
               
               {/* Content */}
               <div className="pl-1">
                  {!hasMemo && (
                    <div className="flex items-center gap-1.5 mb-2">
                       <span className="bg-amber-50 border border-amber-200 text-amber-700 px-1.5 py-[1px] rounded-[4px] text-[10px] font-extrabold leading-none">
                          쓰담
                       </span>
                       <span className="text-xs font-bold text-gray-800">
                          {log.author.nickname}
                       </span>
                       <span className="text-[10px] text-gray-400 font-normal">
                          {log.author.dogName} {log.author.relationship}
                       </span>
                    </div>
                  )}
                  <p className="text-sm text-gray-800 font-medium mb-3 leading-relaxed whitespace-pre-wrap">{renderLogContent(log.content)}</p>
                  
                  {log.files && log.files.length > 0 && (
                    <div className="flex gap-2 mb-3 overflow-x-auto pb-1 scrollbar-hide">
                      {log.files.map((f, idx) => (
                        <div 
                           key={f.id} 
                           onClick={(e) => { e.stopPropagation(); openPreview(log.files!, idx); }}
                           className="w-16 h-16 rounded-xl bg-gray-100 flex-shrink-0 overflow-hidden border border-gray-100 cursor-pointer active:opacity-80 transition-opacity"
                        >
                          <img src={f.url} className="w-full h-full object-cover" alt="log attachment" />
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Memo Section */}
                  <div className="mt-3 bg-gray-50 rounded-2xl p-4 space-y-4 border border-gray-100/50">
                       {(hasMemo || isEditing) && (
                          <div className="flex gap-3 items-start animate-fade-in">
                             <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-400 flex-shrink-0 mt-0.5">
                                {log.author.profileImage ? <img src={log.author.profileImage} className="w-full h-full object-cover rounded-full"/> : <User size={16} />}
                             </div>
                             <div className="flex-1">
                                <div className="flex justify-between items-start mb-1">
                                   <div className="flex items-center gap-1.5">
                                      <span className="bg-amber-50 border border-amber-200 text-amber-700 px-1.5 py-[1px] rounded-[4px] text-[10px] font-extrabold leading-none">쓰담</span>
                                      <span className="text-xs font-bold text-gray-800">{log.author.nickname}</span>
                                      <span className="text-[10px] text-gray-400 font-normal">{log.author.dogName} {log.author.relationship}</span>
                                   </div>
                                   {ownerProfile?.nickname === log.author.nickname && !isEditing && (
                                     <div className="flex items-center gap-2 relative z-10">
                                         <button type="button" onClick={() => startEditMemo(log.id, log.memo!)} className="text-[10px] text-gray-400 hover:text-gray-600 underline p-1">수정</button>
                                         <span className="w-px h-2 bg-gray-200"></span>
                                         <button 
                                            type="button" 
                                            onClick={(e) => handleDeleteMemoClick(e, log.id)} 
                                            className={`text-[10px] transition-all flex items-center justify-center ${
                                                deletingMemoId === String(log.id) 
                                                ? 'text-red-500 bg-red-50 rounded-full w-5 h-5' 
                                                : 'text-gray-400 hover:text-red-500 underline p-1'
                                            }`}
                                         >
                                            {deletingMemoId === String(log.id) ? <Trash2 size={12} strokeWidth={2.5} /> : "삭제"}
                                         </button>
                                     </div>
                                   )}
                                </div>
                                {isEditing ? (
                                    <div className="bg-amber-50 border border-amber-200 p-2 rounded-xl">
                                        <textarea value={editingMemoText} onChange={(e) => setEditingMemoText(e.target.value)} className="w-full bg-white rounded-lg border border-amber-100 p-2 text-xs text-gray-700 outline-none resize-none" rows={2} autoFocus />
                                        <div className="flex justify-end gap-2 mt-2">
                                             <button type="button" onClick={cancelEditMemo} className="text-[11px] text-gray-500 font-medium px-2 py-1">취소</button>
                                             <button type="button" onClick={() => saveEditMemo(log.id)} className="text-[11px] bg-amber-500 text-white px-3 py-1 rounded-lg font-bold">저장</button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-amber-50 border border-amber-100 p-2.5 rounded-r-xl rounded-bl-xl text-xs text-gray-700 leading-relaxed shadow-[0_1px_2px_rgba(0,0,0,0.03)] whitespace-pre-wrap">{log.memo}</div>
                                )}
                             </div>
                          </div>
                       )}
                       {/* ... Comments ... */}
                       {hasComments && (
                          <div className="space-y-3">
                            {log.comments!.map(comment => (
                              <div key={comment.id} className="flex gap-3 items-start group">
                                <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-400 flex-shrink-0 mt-0.5 overflow-hidden">
                                    {comment.author.profileImage ? <img src={comment.author.profileImage} className="w-full h-full object-cover" /> : <User size={16} />}
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-1.5">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-gray-600">{comment.author.nickname}</span>
                                            <span className="text-xs text-gray-400">{comment.author.dogName} {comment.author.relationship}</span>
                                            <span className="text-[10px] text-gray-300 ml-1">{comment.time}</span>
                                        </div>
                                        {/* Restore Edit/Delete Buttons */}
                                        {ownerProfile?.nickname === comment.author.nickname && (
                                            <div className="flex items-center gap-2">
                                                {editingCommentId === comment.id ? (
                                                    <>
                                                        <button onClick={() => saveEditComment(log.id, comment.id)} className="text-[10px] text-amber-500 font-bold">저장</button>
                                                        <button onClick={cancelEditComment} className="text-[10px] text-gray-400">취소</button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button onClick={() => startEditComment(comment.id, comment.text)} className="text-[10px] text-gray-400 hover:text-gray-600 underline">수정</button>
                                                        <span className="w-px h-2 bg-gray-300"></span>
                                                        <button 
                                                            onClick={(e) => handleDeleteCommentClick(e, log.id, comment.id)} 
                                                            className={`text-[10px] transition-all flex items-center justify-center ${deletingCommentId === comment.id ? 'text-red-500 bg-red-50 rounded-full w-5 h-5' : 'text-gray-400 hover:text-red-500 underline'}`}
                                                        >
                                                            {deletingCommentId === comment.id ? <Trash2 size={12} strokeWidth={2.5} /> : "삭제"}
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                    {/* Handle Edit Input */}
                                    {editingCommentId === comment.id ? (
                                        <input
                                            type="text"
                                            value={editingCommentText}
                                            onChange={(e) => setEditingCommentText(e.target.value)}
                                            className="w-full bg-white border border-amber-200 rounded-lg p-2 text-xs text-gray-700 outline-none focus:ring-2 focus:ring-amber-100"
                                            autoFocus
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') saveEditComment(log.id, comment.id);
                                            }}
                                        />
                                    ) : (
                                        <div className="bg-gray-100 p-2.5 rounded-r-xl rounded-bl-xl text-xs text-gray-600 leading-relaxed whitespace-pre-wrap">{comment.text}</div>
                                    )}
                                </div>
                              </div>
                            ))}
                          </div>
                       )}
                       <div className="relative mt-2">
                          <input type="text" value={commentInputs[log.id] || ''} onChange={(e) => setCommentInputs(prev => ({ ...prev, [log.id]: e.target.value }))} onKeyDown={(e) => { if (e.key === 'Enter') handleAddComment(log.id); }} placeholder={(!hasMemo && !hasComments) ? "첫 댓글을 남겨보세요!" : "댓글 달기..."} className="w-full bg-white border border-gray-200 rounded-full py-2 pl-4 pr-10 text-xs focus:ring-1 focus:ring-amber-300 outline-none transition-shadow" />
                          <button onClick={() => handleAddComment(log.id)} className="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center hover:bg-amber-600 transition-colors"><ArrowRight size={14} /></button>
                       </div>
                    </div>
               </div>
               {/* Footer */}
               <div className="flex justify-between items-center pt-2 mt-1 border-t border-gray-50">
                  <div className="flex items-center gap-2"></div>
                  <div className="flex gap-1.5">
                    <button onClick={(e) => handleReaction(e, log.id, 'heart', log.author.nickname)} className={`h-8 px-2.5 rounded-full flex items-center gap-1.5 text-sm border transition-colors shadow-sm active:scale-95 ${log.reactions?.userReactedHeart ? 'bg-red-50 border-red-100 text-red-500' : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-50'}`}><span>❤️</span><span className="text-xs font-bold">{log.reactions?.heart || 0}</span></button>
                    <button onClick={(e) => handleReaction(e, log.id, 'clap', log.author.nickname)} className={`h-8 px-2.5 rounded-full flex items-center gap-1.5 text-sm border transition-colors shadow-sm active:scale-95 ${log.reactions?.userReactedClap ? 'bg-amber-50 border-amber-100 text-amber-600' : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-50'}`}><span>👏</span><span className="text-xs font-bold">{log.reactions?.clap || 0}</span></button>
                  </div>
               </div>
            </div>
          )})}
        </div>
      </section>

      {/* Goal Setting Modal */}
      {isSettingOpen && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsSettingOpen(false)}>
          <div className="bg-white w-full max-w-md h-[90vh] sm:h-auto sm:max-h-[90vh] sm:rounded-[32px] rounded-t-[32px] p-0 shadow-2xl animate-slide-up flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
              <h3 className="text-xl font-bold text-gray-800">목표 설정</h3>
              <button onClick={() => setIsSettingOpen(false)} className="p-2 bg-gray-50 rounded-full text-gray-400 hover:bg-gray-100 transition-colors"><X size={20}/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* ... (Existing Goals UI) ... */}
              <div className="space-y-6">
                 <div>
                    <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3"><Scale size={16} className="text-orange-500"/> 하루 식사량</label>
                    <div className="flex items-center justify-between bg-gray-50 p-2 rounded-2xl border border-gray-100">
                       <button onClick={() => updateTempGoal('mealAmount', -10)} className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100 active:scale-95 transition-all"><Minus size={18} className="text-gray-500"/></button>
                       <div className="flex items-center justify-center">
                          <input type="number" inputMode="numeric" value={tempGoals.mealAmount} onChange={(e) => { const val = e.target.value === '' ? 0 : parseInt(e.target.value); setTempGoals(prev => ({...prev, mealAmount: val})); }} className="w-24 text-2xl font-black text-gray-800 text-center bg-transparent outline-none p-0 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" />
                          <span className="text-xs font-bold text-gray-400 ml-1">g</span>
                       </div>
                       <button onClick={() => updateTempGoal('mealAmount', 10)} className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100 active:scale-95 transition-all"><Plus size={18} className="text-gray-500"/></button>
                    </div>
                 </div>
                 
                 {/* Meal Count */}
                 <div>
                    <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3"><Utensils size={16} className="text-orange-500"/> 식사 횟수</label>
                    <div className="flex items-center justify-between bg-gray-50 p-2 rounded-2xl border border-gray-100">
                       <button onClick={() => updateTempGoal('meal', -1)} className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100 active:scale-95 transition-all"><Minus size={18} className="text-gray-500"/></button>
                       <div className="flex items-center justify-center">
                          <span className="text-2xl font-black text-gray-800">{tempGoals.meal}</span>
                          <span className="text-xs font-bold text-gray-400 ml-1">회</span>
                       </div>
                       <button onClick={() => updateTempGoal('meal', 1)} className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100 active:scale-95 transition-all"><Plus size={18} className="text-gray-500"/></button>
                    </div>
                 </div>

                 {/* Walk */}
                 <div>
                    <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3"><Footprints size={16} className="text-blue-500"/> 하루 산책 시간</label>
                    <div className="flex items-center justify-between bg-gray-50 p-2 rounded-2xl border border-gray-100">
                       <button onClick={() => updateTempGoal('walk', -10)} className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100 active:scale-95 transition-all"><Minus size={18} className="text-gray-500"/></button>
                       <div className="flex items-center justify-center">
                          <span className="text-2xl font-black text-gray-800">{tempGoals.walk}</span>
                          <span className="text-xs font-bold text-gray-400 ml-1">분</span>
                       </div>
                       <button onClick={() => updateTempGoal('walk', 10)} className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100 active:scale-95 transition-all"><Plus size={18} className="text-gray-500"/></button>
                    </div>
                 </div>

                 {/* Play (Replaced Snack) */}
                 <div>
                    <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3"><Gamepad2 size={16} className="text-pink-500"/> 하루 놀이 시간</label>
                    <div className="flex items-center justify-between bg-gray-50 p-2 rounded-2xl border border-gray-100">
                       <button onClick={() => updateTempGoal('play', -10)} className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100 active:scale-95 transition-all"><Minus size={18} className="text-gray-500"/></button>
                       <div className="flex items-center justify-center">
                          <span className="text-2xl font-black text-gray-800">{tempGoals.play}</span>
                          <span className="text-xs font-bold text-gray-400 ml-1">분</span>
                       </div>
                       <button onClick={() => updateTempGoal('play', 10)} className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100 active:scale-95 transition-all"><Plus size={18} className="text-gray-500"/></button>
                    </div>
                 </div>

                 {/* Poop */}
                 <div>
                    <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3"><HeartPulse size={16} className="text-amber-700"/> 배변 횟수</label>
                    <div className="flex items-center justify-between bg-gray-50 p-2 rounded-2xl border border-gray-100">
                       <button onClick={() => updateTempGoal('poop', -1)} className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100 active:scale-95 transition-all"><Minus size={18} className="text-gray-500"/></button>
                       <div className="flex items-center justify-center">
                          <span className="text-2xl font-black text-gray-800">{tempGoals.poop}</span>
                          <span className="text-xs font-bold text-gray-400 ml-1">회</span>
                       </div>
                       <button onClick={() => updateTempGoal('poop', 1)} className="w-12 h-12 flex items-center justify-center bg-white rounded-xl shadow-sm border border-gray-100 active:scale-95 transition-all"><Plus size={18} className="text-gray-500"/></button>
                    </div>
                 </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-100 bg-white">
              <Button fullWidth onClick={() => { setGoals(tempGoals); setIsSettingOpen(false); }} className="rounded-2xl font-bold bg-amber-500 text-white shadow-lg shadow-amber-100 py-4 text-lg">
                 저장하기
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Challenge Complete Modal (Initial) */}
      {showChallengeCompleteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md animate-fade-in" onClick={() => setShowChallengeCompleteModal(false)}>
           <div className="relative w-full max-w-sm mx-6" onClick={e => e.stopPropagation()}>
              <div className="bg-white rounded-[40px] p-8 text-center shadow-2xl animate-scale-in relative overflow-hidden">
                 <button onClick={() => setShowChallengeCompleteModal(false)} className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 p-1"><X size={24} /></button>
                 
                 <div className="w-32 h-32 mx-auto bg-gradient-to-br from-yellow-300 to-amber-500 rounded-full flex items-center justify-center shadow-lg mb-4 ring-8 ring-yellow-100 animate-bounce-custom relative">
                    <Trophy size={64} className="text-white drop-shadow-md" />
                    <span className="absolute -bottom-2 bg-amber-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                        {new Date().toLocaleDateString()}
                    </span>
                 </div>
                 
                 <h2 className="text-2xl font-black text-gray-800 mb-2">일일 챌린지 달성!</h2>
                 
                 {/* Contributors List */}
                 <div className="w-full bg-gray-50 rounded-2xl p-4 mb-5">
                    <p className="text-xs font-bold text-gray-500 text-center mb-3">오늘 함께한 기여자</p>
                    <div className="flex flex-col gap-2">
                        {getContributors(logs).map(c => (
                            <div key={c.nickname} className="flex items-center gap-3 bg-white p-2.5 rounded-xl border border-gray-100 shadow-sm">
                                <div className="w-9 h-9 rounded-full border border-gray-100 overflow-hidden flex-shrink-0 bg-gray-100 flex items-center justify-center">
                                    {c.profileImage ? <img src={c.profileImage} className="w-full h-full object-cover" /> : <span className="text-xs font-bold text-gray-400">{c.nickname[0]}</span>}
                                </div>
                                <div className="flex flex-col items-start">
                                    <span className="text-xs font-bold text-gray-800">{c.nickname}</span>
                                    <span className="text-[10px] text-gray-500 font-medium">{c.relationship}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                 </div>

                 <div className="bg-gray-50 rounded-2xl p-4 mb-4">
                    <p className="text-gray-600 text-sm font-medium mb-3 leading-snug">
                        오늘의 <b>{activeDog.name}</b> 사진을 남기면<br/>
                        <span className="text-amber-600">금메달</span>과 함께 <span className="text-amber-600">챌린지 성공카드</span>를<br/>
                        발급해드려요!
                    </p>
                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 flex items-center gap-3 text-left">
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-amber-500 shadow-sm shrink-0">
                        <Gift size={16} />
                        </div>
                        <div>
                        <p className="text-[11px] font-bold text-amber-800">금메달을 모으면 혜택이 있어요!</p>
                        <p className="text-[9px] text-amber-600 mt-0.5">꾸준히 기록하고 특별한 선물을 받아가세요.</p>
                        </div>
                    </div>
                 </div>

                 {/* Replaced Button with Label for better file input triggering */}
                 <label 
                    htmlFor="challenge-upload-input"
                    className="w-full bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-xl py-4 font-bold shadow-lg shadow-orange-200 mb-1 flex items-center justify-center gap-2 cursor-pointer hover:opacity-90 active:scale-95 transition-all"
                 >
                    <Camera size={18} /> 인증샷 남기고 금메달 받기
                 </label>
                 
              </div>
           </div>
        </div>
      )}

      {/* Unified Log Modal */}
      {/* ... (Existing Unified Log Modal Content) ... */}
      {activeLogType && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={closeLogModal}>
          <div className="bg-white w-full max-w-md rounded-t-[40px] p-6 animate-slide-up flex flex-col shadow-2xl overflow-y-auto max-h-[95vh]" onClick={e => e.stopPropagation()}>
            {/* ... Modal Content ... */}
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-baseline gap-2">
                <h3 className="text-2xl font-bold text-gray-900">
                    {activeLogType === '특별' && specialStep !== 'FORM' ? '특별 활동 선택' : `${activeLogType} 기록하기`}
                </h3>
                <p className="text-gray-500 text-xs font-medium">
                    {activeLogType === '특별' 
                        ? (specialStep === 'CATEGORY' ? '어떤 특별한 일이 있었나요?' : specialStep === 'HOSPITAL_TYPE' ? '진료 내용을 선택해주세요' : specialStep === 'VACCINE_TYPE' ? '접종한 백신을 선택해주세요' : '오늘 무엇을 했나요?')
                        : '오늘 무엇을 했나요?'}
                </p>
              </div>
              <button onClick={closeLogModal} className="p-2 bg-gray-50 rounded-full text-gray-400 hover:text-gray-600 transition-colors"><X size={24}/></button>
            </div>

            {/* --- Special Drill Down Logic --- */}
            {/* ... (Existing Special Category/Hospital/Vaccine Logic) ... */}
            {activeLogType === '특별' && specialStep === 'CATEGORY' && (
                <div className="grid grid-cols-3 gap-3 mb-6 animate-fade-in">
                    {[
                        { id: '목욕', icon: Bath, color: 'text-blue-500', bg: 'bg-blue-50' },
                        { id: '미용', icon: Scissors, color: 'text-pink-500', bg: 'bg-pink-50' },
                        { id: '유치원', icon: School, color: 'text-amber-500', bg: 'bg-amber-50' },
                        { id: '호텔', icon: Hotel, color: 'text-purple-500', bg: 'bg-purple-50' },
                        { id: '카페', icon: Coffee, color: 'text-amber-700', bg: 'bg-orange-50' },
                        { id: '병원', icon: Stethoscope, color: 'text-red-500', bg: 'bg-red-50' },
                        { id: '기타', icon: MoreHorizontal, color: 'text-gray-500', bg: 'bg-gray-100' },
                    ].map((item) => (
                        <button key={item.id} onClick={() => handleSpecialCategorySelect(item.id)} className={`flex flex-col items-center justify-center p-4 rounded-3xl border border-gray-100 shadow-sm hover:bg-gray-50 transition-all gap-2 aspect-square`}>
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${item.bg}`}><item.icon size={24} className={item.color} /></div>
                            <span className="text-sm font-bold text-gray-700">{item.id}</span>
                        </button>
                    ))}
                </div>
            )}
            {activeLogType === '특별' && specialStep === 'HOSPITAL_TYPE' && (
                <div className="animate-fade-in">
                    <button onClick={() => setSpecialStep('CATEGORY')} className="flex items-center gap-1 text-xs text-gray-400 font-bold mb-4 hover:text-gray-600"><ArrowLeft size={14}/> 이전 단계</button>
                    <div className="grid grid-cols-2 gap-3 mb-6">
                        {[{ id: '예방접종', icon: Syringe, color: 'text-blue-500', bg: 'bg-blue-50' }, { id: '건강검진', icon: ClipboardList, color: 'text-green-500', bg: 'bg-green-50' }, { id: '진료상담', icon: Stethoscope, color: 'text-purple-500', bg: 'bg-purple-50' }, { id: '기타', icon: MoreHorizontal, color: 'text-gray-500', bg: 'bg-gray-100' }].map((item) => (
                            <button key={item.id} onClick={() => handleHospitalTypeSelect(item.id)} className={`flex flex-col items-center justify-center p-6 rounded-3xl border border-gray-100 shadow-sm hover:bg-gray-50 transition-all gap-3`}>
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${item.bg}`}><item.icon size={28} className={item.color} /></div>
                                <span className="text-base font-bold text-gray-700">{item.id}</span>
                            </button>
                        ))}
                    </div>
                </div>
            )}
            {activeLogType === '특별' && specialStep === 'VACCINE_TYPE' && (
                <div className="animate-fade-in h-full flex flex-col">
                    <button onClick={() => setSpecialStep('HOSPITAL_TYPE')} className="flex items-center gap-1 text-xs text-gray-400 font-bold mb-4 hover:text-gray-600"><ArrowLeft size={14}/> 이전 단계</button>
                    <div className="space-y-2 mb-6 flex-1 overflow-y-auto max-h-[40vh]">
                        {VACCINE_LIST.map((vaccine) => {
                            const isSelected = specialSelection.vaccines?.includes(vaccine);
                            return (
                                <button key={vaccine} onClick={() => toggleVaccine(vaccine)} className={`w-full p-4 rounded-2xl border flex items-center justify-between transition-all ${isSelected ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-gray-100 text-gray-600'}`}>
                                    <span className="font-medium text-sm">{vaccine}</span>
                                    {isSelected && <Check size={18} className="text-blue-500" />}
                                </button>
                            )
                        })}
                    </div>
                    <Button fullWidth onClick={() => setSpecialStep('FORM')} disabled={!specialSelection.vaccines || specialSelection.vaccines.length === 0}>선택 완료</Button>
                </div>
            )}

            {/* --- Standard Form --- */}
            {(activeLogType !== '특별' || specialStep === 'FORM') && (
                <div className="animate-fade-in">
                    {/* Header Info for Special */}
                    {activeLogType === '특별' && (
                        <div className="bg-amber-50 rounded-2xl p-4 mb-6 flex items-center gap-3 border border-amber-100">
                            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-amber-500 shadow-sm">
                                {specialSelection.category === '병원' ? <Stethoscope size={20} /> : <Star size={20} />}
                            </div>
                            <div>
                                <p className="text-xs font-bold text-amber-800 opacity-60">선택한 활동</p>
                                <p className="text-sm font-bold text-amber-900">
                                    {specialSelection.category}
                                    {specialSelection.detail ? ` > ${specialSelection.detail}` : ''}
                                    {specialSelection.vaccines?.length ? ` (${specialSelection.vaccines.length}개)` : ''}
                                </p>
                            </div>
                            <button onClick={() => setSpecialStep('CATEGORY')} className="ml-auto text-xs text-amber-600 underline">변경</button>
                        </div>
                    )}

                    {/* Numeric Input */}
                    {activeLogType !== '특별' && activeLogType !== '배변' && (
                        <div className="mb-8">
                            <label className="block text-sm font-bold text-gray-700 mb-4 ml-1">
                                {(activeLogType === '산책' || activeLogType === '놀기') ? '시간' : (activeLogType === '간식' ? '개수' : '식사량')}
                            </label>
                            
                            <div className="flex items-center justify-between px-4">
                                <button onClick={() => setLogValue(prev => Math.max(0, prev - (activeLogType === '산책' || activeLogType === '놀기' ? 5 : (activeLogType === '간식' ? 1 : 5))))} className="w-14 h-14 rounded-2xl bg-gray-50 text-gray-500 flex items-center justify-center hover:bg-gray-100 active:scale-95 transition-all"><Minus size={24} /></button>
                                <div className="flex flex-col items-center">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-5xl font-black text-orange-400 tracking-tighter">{logValue}</span>
                                    <span className="text-2xl font-bold text-gray-400">
                                        {(activeLogType === '산책' || activeLogType === '놀기') ? '분' : (activeLogType === '간식' ? '개' : 'g')}
                                    </span>
                                </div>
                                </div>
                                <button onClick={() => setLogValue(prev => prev + (activeLogType === '산책' || activeLogType === '놀기' ? 5 : (activeLogType === '간식' ? 1 : 5)))} className="w-14 h-14 rounded-2xl bg-gray-50 text-gray-500 flex items-center justify-center hover:bg-gray-100 active:scale-95 transition-all"><Plus size={24} /></button>
                            </div>
                        </div>
                    )}

                    {/* Poop Specific UI */}
                    {activeLogType === '배변' && (
                        <div className="mb-8 space-y-6">
                            {/* Type */}
                            <div className="flex gap-3">
                                <button onClick={() => setPoopType('소변')} className={`flex-1 py-4 rounded-3xl font-bold text-base border-2 transition-all flex flex-col items-center justify-center gap-2 ${poopType === '소변' ? 'bg-blue-50 border-blue-200 text-blue-600 shadow-md' : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-50'}`}>
                                    <Droplets size={24} className={poopType === '소변' ? 'text-blue-500' : 'text-gray-300'} /> 소변
                                </button>
                                <button onClick={() => setPoopType('대변')} className={`flex-1 py-4 rounded-3xl font-bold text-base border-2 transition-all flex flex-col items-center justify-center gap-2 ${poopType === '대변' ? 'bg-amber-50 border-amber-200 text-amber-700 shadow-md' : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-50'}`}>
                                    <span className="text-2xl">💩</span> 대변
                                </button>
                            </div>

                            {/* Amount & Status (Only for Poop) */}
                            {poopType === '대변' && (
                                <div className="animate-fade-in space-y-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">배변량 <span className="text-gray-400 text-xs font-normal">(선택)</span></label>
                                        <div className="flex gap-2">
                                            {POOP_AMOUNTS.map((amt) => (
                                                <button key={amt} onClick={() => setPoopAmount(amt)} className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all border ${poopAmount === amt ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-gray-500 border-gray-200'}`}>{amt}</button>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">배변 상태 <span className="text-gray-400 text-xs font-normal">(선택)</span></label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {POOP_STATUS.map((status) => (
                                                <button key={status.label} onClick={() => setPoopStatus(status.label)} className={`py-2 rounded-lg text-xs font-bold border transition-all ${poopStatus === status.label ? status.color + ' ring-1 ring-offset-1 ring-gray-200' : 'bg-white text-gray-400 border-gray-100'}`}>
                                                    {status.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Bath / Grooming Specific UI (Duration + Date) */}
                    {activeLogType === '특별' && (specialSelection.category === '목욕' || specialSelection.category === '미용') && (
                        <div className="mb-8 space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-3 ml-1">소요 시간</label>
                                <div className="flex items-center justify-between px-4">
                                    <button onClick={() => setLogValue(prev => Math.max(0, prev - 10))} className="w-12 h-12 rounded-xl bg-gray-50 text-gray-500 flex items-center justify-center"><Minus size={20}/></button>
                                    <span className="text-3xl font-black text-gray-800">{logValue}<span className="text-lg font-medium text-gray-400 ml-1">분</span></span>
                                    <button onClick={() => setLogValue(prev => prev + 10)} className="w-12 h-12 rounded-xl bg-gray-50 text-gray-500 flex items-center justify-center"><Plus size={20}/></button>
                                </div>
                            </div>
                            
                            <div className="bg-gray-50 rounded-2xl p-4">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-xs font-bold text-gray-500">{getLastLogDate(specialSelection.category)}</span>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-bold text-gray-700 flex items-center gap-1.5"><BellRing size={14} className="text-amber-500"/> 다음 {specialSelection.category} 예정일</label>
                                    
                                    <p className="text-[10px] text-amber-600 mb-1 pl-1">미리 등록하시면 일주일 전, 하루 전에 알림을 드려요!</p>
                                    
                                    <button 
                                        onClick={() => setIsDatePickerOpen(true)}
                                        className="w-full bg-white border border-gray-200 rounded-xl p-3 text-sm font-medium flex items-center justify-between text-gray-700 hover:border-amber-400 transition-all"
                                    >
                                        {nextScheduleDate || "날짜 선택"}
                                        <Calendar size={16} className="text-gray-400" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Cafe / Kindergarten / Hotel UI (Refactored to match Meal Style) */}
                    {(activeLogType === '특별' && (specialSelection.category === '카페' || specialSelection.category === '유치원' || specialSelection.category === '호텔')) && (
                        <div className="mb-8 space-y-6">
                            {/* Selected Box & Recent List */}
                            <div className="animate-fade-in">
                                <div className="flex justify-between items-center mb-3 px-1">
                                    <label className="block text-sm font-bold text-gray-700">방문한 장소 <span className="text-gray-400 font-normal text-xs">(선택)</span></label>
                                    <button onClick={() => { setItemAddType('PLACE'); setIsItemAddModalOpen(true); }} className="text-xs font-bold text-orange-400 hover:text-orange-500">+ 장소 추가</button>
                                </div>
                                
                                <div className="w-full bg-gray-50 rounded-2xl p-3 min-h-[60px] cursor-pointer hover:bg-gray-100 transition-colors mb-4 relative" onClick={() => { setItemAddType('PLACE'); setIsItemAddModalOpen(true); }}>
                                    {selectedPlaces.length > 0 ? (
                                        <div className="flex flex-wrap gap-2 content-start">
                                            {selectedPlaces.map(place => (
                                                <div key={place} onClick={(e) => e.stopPropagation()} className="px-3 py-2 bg-orange-400 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-sm animate-scale-in">
                                                    <span>{place}</span>
                                                    <button onClick={() => toggleSelection(place, selectedPlaces, setSelectedPlaces)} className="text-white/80 hover:text-white"><X size={14} /></button>
                                                </div>
                                            ))}
                                            <button onClick={(e) => { e.stopPropagation(); setItemAddType('PLACE'); setIsItemAddModalOpen(true); }} className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-gray-400 hover:text-orange-400 hover:border-orange-200 transition-all flex items-center justify-center"><Plus size={16} /></button>
                                        </div>
                                    ) : (
                                        <div className="absolute inset-0 flex items-center justify-center text-gray-400 font-medium gap-1.5"><Plus size={16} className="text-gray-300"/><span className="text-xs">장소를 선택/추가 해주세요</span></div>
                                    )}
                                </div>

                                {favoritePlaces.length > 0 && (
                                    <div className="animate-fade-in">
                                        <p className="text-[10px] font-bold text-gray-400 mb-2 px-1">최근 방문한 곳</p>
                                        <div className="flex flex-wrap gap-2">
                                            {favoritePlaces.map(place => {
                                                if (selectedPlaces.includes(place)) return null;
                                                return (
                                                    <div key={place} className="flex items-center bg-white border border-gray-200 rounded-xl shadow-sm hover:border-orange-300 transition-all group">
                                                        <button onClick={() => toggleSelection(place, selectedPlaces, setSelectedPlaces)} className="pl-3 pr-2 py-2 text-xs font-medium text-gray-600 hover:text-orange-400 hover:bg-orange-50/50 rounded-l-xl flex items-center gap-1 transition-colors border-r border-transparent hover:border-orange-100">{place} <Plus size={12} className="text-gray-300 group-hover:text-orange-400" /></button>
                                                        <button onClick={(e) => removeItem(e, place, favoritePlaces, setFavoritePlaces)} className={`px-2 py-2 rounded-r-xl transition-all duration-200 ${deletingItem === place ? 'bg-red-500 text-white hover:bg-red-600' : 'text-gray-300 hover:text-red-500 hover:bg-red-50'}`}>{deletingItem === place ? <Trash2 size={12} /> : <X size={12} />}</button>
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {specialSelection.category === '카페' && (
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-3 ml-1">머무른 시간</label>
                                    <div className="flex items-center justify-between px-4">
                                        <button onClick={() => setLogValue(prev => Math.max(0, prev - 10))} className="w-12 h-12 rounded-xl bg-gray-50 text-gray-500 flex items-center justify-center"><Minus size={20}/></button>
                                        <span className="text-3xl font-black text-gray-800">{logValue}<span className="text-lg font-medium text-gray-400 ml-1">분</span></span>
                                        <button onClick={() => setLogValue(prev => prev + 10)} className="w-12 h-12 rounded-xl bg-gray-50 text-gray-500 flex items-center justify-center"><Plus size={20}/></button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Meal/Snack Item Selector */}
                    {(activeLogType === '식사' || activeLogType === '간식') && (
                        <div className="mb-8 animate-fade-in">
                            <div className="flex justify-between items-center mb-3 px-1">
                            <label className="block text-sm font-bold text-gray-700">
                                {activeLogType} 메뉴 <span className="text-gray-400 font-normal text-xs">(선택)</span>
                            </label>
                            <button onClick={() => { setItemAddType('FOOD'); setIsItemAddModalOpen(true); }} className="text-xs font-bold text-orange-400 hover:text-orange-500">+ 메뉴 추가</button>
                            </div>
                            
                            <div className="w-full bg-gray-50 rounded-2xl p-3 min-h-[60px] cursor-pointer hover:bg-gray-100 transition-colors mb-4 relative" onClick={() => { setItemAddType('FOOD'); setIsItemAddModalOpen(true); }}>
                                {selectedFoods.length > 0 ? (
                                    <div className="flex flex-wrap gap-2 content-start">
                                    {selectedFoods.map(food => (
                                        <div key={food} onClick={(e) => e.stopPropagation()} className="px-3 py-2 bg-orange-400 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-sm animate-scale-in">
                                            <span>{food}</span>
                                            <button onClick={() => toggleSelection(food, selectedFoods, setSelectedFoods)} className="text-white/80 hover:text-white"><X size={14} /></button>
                                        </div>
                                    ))}
                                    <button onClick={(e) => { e.stopPropagation(); setItemAddType('FOOD'); setIsItemAddModalOpen(true); }} className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-gray-400 hover:text-orange-400 hover:border-orange-200 transition-all flex items-center justify-center"><Plus size={16} /></button>
                                    </div>
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center text-gray-400 font-medium gap-1.5"><Plus size={16} className="text-gray-300"/><span className="text-xs">메뉴를 선택/추가 해주세요</span></div>
                                )}
                            </div>

                            {favoriteFoods.length > 0 && (
                            <div className="animate-fade-in">
                                <p className="text-[10px] font-bold text-gray-400 mb-2 px-1">최근 먹은 메뉴</p>
                                <div className="flex flex-wrap gap-2">
                                {favoriteFoods.map(food => {
                                    if (selectedFoods.includes(food)) return null;
                                    return (
                                    <div key={food} className="flex items-center bg-white border border-gray-200 rounded-xl shadow-sm hover:border-orange-300 transition-all group">
                                        <button onClick={() => toggleSelection(food, selectedFoods, setSelectedFoods)} className="pl-3 pr-2 py-2 text-xs font-medium text-gray-600 hover:text-orange-400 hover:bg-orange-50/50 rounded-l-xl flex items-center gap-1 transition-colors border-r border-transparent hover:border-orange-100">{food} <Plus size={12} className="text-gray-300 group-hover:text-orange-400" /></button>
                                        <button onClick={(e) => removeItem(e, food, favoriteFoods, setFavoriteFoods)} className={`px-2 py-2 rounded-r-xl transition-all duration-200 ${deletingItem === food ? 'bg-red-500 text-white hover:bg-red-600' : 'text-gray-300 hover:text-red-500 hover:bg-red-50'}`}>{deletingItem === food ? <Trash2 size={12} /> : <X size={12} />}</button>
                                    </div>
                                    )
                                })}
                                </div>
                            </div>
                            )}
                        </div>
                    )}

                    {/* Walk/Play Place/Item Selector (Refactored) */}
                    {(activeLogType === '산책' || activeLogType === '놀기') && (
                        <div className="mb-8 animate-fade-in">
                            <div className="flex justify-between items-center mb-3 px-1">
                                <label className="block text-sm font-bold text-gray-700">
                                    {activeLogType === '산책' ? '산책 코스/장소' : '놀이 종류/장난감'} <span className="text-gray-400 font-normal text-xs">(선택)</span>
                                </label>
                                <button onClick={() => { setItemAddType(activeLogType === '산책' ? 'PLACE' : 'PLAY'); setIsItemAddModalOpen(true); }} className="text-xs font-bold text-orange-400 hover:text-orange-500">+ 추가하기</button>
                            </div>
                            
                            {/* Selected Box */}
                            <div onClick={() => { setItemAddType(activeLogType === '산책' ? 'PLACE' : 'PLAY'); setIsItemAddModalOpen(true); }} className="w-full bg-gray-50 rounded-2xl p-3 min-h-[60px] cursor-pointer hover:bg-gray-100 transition-colors mb-4 relative">
                                {(activeLogType === '산책' ? selectedPlaces : selectedPlayItems).length > 0 ? (
                                    <div className="flex flex-wrap gap-2 content-start">
                                        {(activeLogType === '산책' ? selectedPlaces : selectedPlayItems).map(item => (
                                            <div key={item} onClick={(e) => e.stopPropagation()} className="px-3 py-2 bg-orange-400 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-sm animate-scale-in">
                                                <span>{item}</span>
                                                <button onClick={() => toggleSelection(item, activeLogType === '산책' ? selectedPlaces : selectedPlayItems, activeLogType === '산책' ? setSelectedPlaces : setSelectedPlayItems)} className="text-white/80 hover:text-white"><X size={14} /></button>
                                            </div>
                                        ))}
                                        <button onClick={(e) => { e.stopPropagation(); setItemAddType(activeLogType === '산책' ? 'PLACE' : 'PLAY'); setIsItemAddModalOpen(true); }} className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-gray-400 hover:text-orange-400 hover:border-orange-200 transition-all flex items-center justify-center"><Plus size={16} /></button>
                                    </div>
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center text-gray-400 font-medium gap-1.5"><Plus size={16} className="text-gray-300"/><span className="text-xs">{activeLogType === '산책' ? '장소를 선택/추가 해주세요' : '놀이를 선택/추가 해주세요'}</span></div>
                                )}
                            </div>

                            {/* Recent List */}
                            <div className="flex flex-wrap gap-2">
                                {(activeLogType === '산책' ? favoritePlaces : favoritePlayItems).map(item => {
                                    const isSelected = activeLogType === '산책' ? selectedPlaces.includes(item) : selectedPlayItems.includes(item);
                                    if (isSelected) return null;
                                    return (
                                        <div key={item} className="flex items-center bg-white border border-gray-200 rounded-xl shadow-sm hover:border-orange-300 transition-all group">
                                            <button onClick={() => toggleSelection(item, activeLogType === '산책' ? selectedPlaces : selectedPlayItems, activeLogType === '산책' ? setSelectedPlaces : setSelectedPlayItems)} className="pl-3 pr-2 py-2 text-xs font-medium text-gray-600 hover:text-orange-400 hover:bg-orange-50/50 rounded-l-xl flex items-center gap-1 transition-colors border-r border-transparent hover:border-orange-100">
                                                {item} <Plus size={12} className="text-gray-300 group-hover:text-orange-400" />
                                            </button>
                                            <button onClick={(e) => removeItem(e, item, activeLogType === '산책' ? favoritePlaces : favoritePlayItems, activeLogType === '산책' ? setFavoritePlaces : setFavoritePlayItems)} className={`px-2 py-2 rounded-r-xl transition-all duration-200 ${deletingItem === item ? 'bg-red-500 text-white hover:bg-red-600' : 'text-gray-300 hover:text-red-500 hover:bg-red-50'}`}>
                                                {deletingItem === item ? <Trash2 size={12} /> : <X size={12} />}
                                            </button>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    {/* Custom Input for 'Other' Special Types */}
                    {activeLogType === '특별' && (specialSelection.category === '기타' || specialSelection.detail === '기타') && (
                        <div className="mb-8 animate-fade-in">
                            <label className="block text-sm font-bold text-gray-700 mb-3 ml-1">
                                {specialSelection.detail === '기타' ? '진료 내용' : '활동 내용'} <span className="text-orange-500">*</span>
                            </label>
                            <input type="text" value={customInput} onChange={(e) => setCustomInput(e.target.value)} placeholder="내용을 입력해주세요." className="w-full bg-white border border-gray-200 rounded-2xl p-4 text-sm outline-none focus:ring-2 focus:ring-orange-100 transition-all placeholder-gray-400" autoFocus />
                        </div>
                    )}

                    {/* Memo & Photo & Footer (Standard) */}
                    <div className="mb-8">
                    <label className="block text-sm font-bold text-gray-700 mb-3 ml-1">메모 <span className="text-gray-400 font-normal text-xs">(선택)</span></label>
                    <textarea value={logContent} onChange={(e) => setLogContent(e.target.value)} placeholder={`${activeLogType === '특별' ? '추가로 기록할 내용이 있나요?' : activeLogType + ' 어땠는지 기록해보세요.'}`} className="w-full bg-gray-50 border-0 rounded-2xl p-3 text-sm outline-none focus:ring-2 focus:ring-orange-100 transition-all resize-none placeholder-gray-400 text-gray-800 min-h-[60px]" />
                    </div>

                    <div className="mb-8">
                    <div className="flex justify-between items-center mb-3 px-1">
                        <label className="block text-sm font-bold text-gray-700">인증샷 <span className="text-gray-400 font-normal text-xs">(선택)</span></label>
                        <span className="text-xs font-bold text-orange-400">{selectedFiles.length}<span className="text-gray-300 font-normal">/10</span></span>
                    </div>
                    <div className="bg-gray-50 rounded-2xl p-3 min-h-[85px] flex items-center">
                        <div className="flex gap-2 overflow-x-auto scrollbar-hide w-full">
                            <button onClick={() => fileInputRef.current?.click()} className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center text-gray-300 hover:bg-gray-50 transition-colors flex-shrink-0 border border-gray-300 shadow-sm"><Camera size={24} /></button>
                            {selectedFiles.map(file => (
                                <div key={file.id} className="w-16 h-16 rounded-2xl bg-gray-200 relative flex-shrink-0 overflow-hidden shadow-sm">
                                    <img src={file.url} className="w-full h-full object-cover" />
                                    <button onClick={() => removeFile(file.id)} className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-0.5 hover:bg-black/70 transition-colors"><X size={8}/></button>
                                </div>
                            ))}
                        </div>
                    </div>
                    <input ref={fileInputRef} type="file" multiple accept="image/*" className="hidden" onChange={handleFileUpload} />
                    </div>

                    <div className="flex gap-3 mb-6">
                    <button onClick={() => setNotifyFamily(!notifyFamily)} className={`flex-1 py-4 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 border ${notifyFamily ? 'bg-orange-50 border-orange-200 text-orange-600' : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-50'}`}>
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${notifyFamily ? 'bg-orange-400 border-orange-400' : 'bg-white border-gray-300'}`}>
                            {notifyFamily && <Check size={14} className="text-white" strokeWidth={3} />}
                        </div>
                        가족들에게 알려주기
                    </button>
                    <button onClick={() => setBragFriends(!bragFriends)} className={`flex-1 py-4 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2 border ${bragFriends ? 'bg-orange-50 border-orange-200 text-orange-600' : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-50'}`}>
                        <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${bragFriends ? 'bg-orange-400 border-orange-400' : 'bg-white border-gray-300'}`}>
                            {bragFriends && <Check size={14} className="text-white" strokeWidth={3} />}
                        </div>
                        친구들에게 공유하기
                    </button>
                    </div>

                    <Button fullWidth size="lg" className="rounded-2xl py-5 bg-orange-500 hover:bg-orange-600 font-bold text-lg shadow-lg shadow-orange-100" onClick={handleLogSubmit}>
                    기록 완료
                    </Button>
                </div>
            )}
          </div>
        </div>
      )}

      {/* Date Picker Modal */}
      {isDatePickerOpen && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 backdrop-blur-sm animate-fade-in" onClick={() => setIsDatePickerOpen(false)}>
          <div className="bg-white w-full max-w-md rounded-t-[32px] p-6 shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
               <h3 className="text-xl font-bold text-gray-800">예정일 선택</h3>
               <button onClick={handleDateConfirm} className="text-orange-500 font-bold text-lg">완료</button>
            </div>
            <div className="flex gap-2 relative h-48 overflow-hidden">
               <div className="absolute top-1/2 -translate-y-1/2 w-full h-10 bg-orange-50 rounded-xl pointer-events-none z-0 border border-orange-100" />
               <PickerColumn 
                 items={availableYears} 
                 selected={pickerYear} 
                 onSelect={setPickerYear} 
                 label="년"
               />
               <PickerColumn 
                 items={availableMonths} 
                 selected={pickerMonth} 
                 onSelect={setPickerMonth} 
                 label="월"
               />
               <PickerColumn 
                 items={availableDays} 
                 selected={pickerDay} 
                 onSelect={setPickerDay} 
                 label="일"
               />
            </div>
          </div>
        </div>
      )}

      {/* Unified Add Item Modal */}
      {isItemAddModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setIsItemAddModalOpen(false)}>
           <div className="bg-white w-full max-w-sm rounded-[32px] p-6 shadow-2xl animate-scale-in mx-5" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-5">
                 <h3 className="text-xl font-bold text-gray-800">
                    {itemAddType === 'FOOD' ? '음식 추가' : itemAddType === 'PLACE' ? '장소 추가' : '놀이 추가'}
                 </h3>
                 <button onClick={() => setIsItemAddModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-1"><X size={24} /></button>
              </div>
              
              {/* Info text... */}
              
              <div className="space-y-6">
                 {/* Input Logic */}
                 {itemAddType === 'FOOD' && itemInputMethod === 'URL' ? (
                    /* ... URL logic ... */
                    <div className="space-y-4">
                       <div>
                          <label className="block text-xs font-bold text-gray-500 mb-1.5 ml-1">상품 주소 (URL)</label>
                          <div className="flex gap-2">
                             <div className="flex-1 relative">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"><LinkIcon size={16} /></div>
                                <input type="text" value={itemInputUrl} onChange={(e) => setItemInputUrl(e.target.value)} placeholder="https://..." className="w-full pl-10 pr-4 py-3.5 rounded-2xl bg-gray-50 border border-gray-100 focus:border-amber-400 outline-none text-sm font-medium transition-colors" />
                             </div>
                             <button onClick={handleUrlLoad} disabled={isUrlLoading} className="px-4 bg-gray-100 rounded-2xl font-bold text-gray-600 text-xs hover:bg-gray-200 transition-colors whitespace-nowrap flex items-center gap-2">{isUrlLoading ? <Loader2 size={14} className="animate-spin" /> : "불러오기"}</button>
                          </div>
                       </div>
                       {showUrlNameInput && (
                           <div className="animate-fade-in">
                               <label className="block text-xs font-bold text-gray-500 mb-1.5 ml-1">불러온 제품명 (수정 가능)</label>
                               <input type="text" value={itemInputName} onChange={(e) => setItemInputName(e.target.value)} className="w-full px-4 py-3.5 rounded-2xl bg-gray-50 border border-gray-100 focus:border-amber-400 outline-none text-sm font-medium transition-colors" />
                           </div>
                       )}
                    </div>
                 ) : (
                    <div>
                       <label className="block text-xs font-bold text-gray-500 mb-1.5 ml-1">
                           {itemAddType === 'FOOD' ? '제품명 / 음식 이름' : itemAddType === 'PLACE' ? '장소 이름' : '놀이 이름'}
                       </label>
                       <input type="text" value={itemInputName} onChange={(e) => setItemInputName(e.target.value)} placeholder={itemAddType === 'FOOD' ? "예: 닭가슴살 큐브" : itemAddType === 'PLACE' ? "예: OO공원" : "예: 터그놀이"} className="w-full px-4 py-3.5 rounded-2xl bg-gray-50 border border-gray-100 focus:border-amber-400 outline-none text-sm font-medium transition-colors" autoFocus />
                    </div>
                 )}
              </div>
              <div className="flex gap-3 mt-8 pt-2">
                 <button onClick={() => setIsItemAddModalOpen(false)} className="flex-1 py-4 rounded-2xl text-gray-500 font-bold text-sm hover:bg-gray-50 transition-colors">취소</button>
                 <button onClick={handleAddItem} className="flex-[2] py-4 bg-amber-500 text-white rounded-2xl font-bold text-sm hover:bg-amber-600 transition-all active:scale-[0.98]">등록 완료</button>
              </div>
           </div>
        </div>
      )}

      {/* Lightbox, Reaction Modal, etc... (Existing) */}
      {isPreviewOpen && (
        <div className="fixed inset-0 z-[99] bg-black/95 flex items-center justify-center animate-fade-in" onClick={closePreview}>
          <button onClick={closePreview} className="absolute top-6 right-6 text-white/70 hover:text-white p-2 z-50"><X size={32} /></button>
          <div className="absolute top-8 left-1/2 -translate-x-1/2 bg-black/50 px-3 py-1 rounded-full text-white text-sm font-medium">{previewIndex + 1} / {previewImages.length}</div>
          <div className="w-full h-full flex items-center justify-center touch-pan-y" onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd} onClick={(e) => e.stopPropagation()}>
             <div className="relative w-full h-full flex items-center justify-center" onClick={closePreview}>
                <img src={previewImages[previewIndex]} alt="Full preview" className="max-w-full max-h-full object-contain transition-transform duration-300" draggable={false} />
             </div>
          </div>
          <button onClick={(e) => { e.stopPropagation(); if (previewIndex > 0) setPreviewIndex(prev => prev - 1); }} className={`absolute left-4 top-1/2 -translate-y-1/2 p-3 text-white/50 hover:text-white transition-colors ${previewIndex === 0 ? 'hidden' : ''}`}><ChevronRight size={40} className="rotate-180" /></button>
          <button onClick={(e) => { e.stopPropagation(); if (previewIndex < previewImages.length - 1) setPreviewIndex(prev => prev + 1); }} className={`absolute right-4 top-1/2 -translate-y-1/2 p-3 text-white/50 hover:text-white transition-colors ${previewIndex === previewImages.length - 1 ? 'hidden' : ''}`}><ChevronRight size={40} /></button>
        </div>
      )}

      {/* Reaction List Modal */}
      {reactionModal && reactionModal.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setReactionModal(null)}>
           <div className="bg-white w-[80%] max-w-xs rounded-2xl p-5 shadow-2xl animate-scale-in" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-4">
                 <h3 className="font-bold text-gray-800 flex items-center gap-2"><span className="text-xl">{reactionModal.type}</span> 반응한 쓰담이들</h3>
                 <button onClick={() => setReactionModal(null)} className="text-gray-400"><X size={20}/></button>
              </div>
              <div className="max-h-[300px] overflow-y-auto space-y-3 mb-4">
                 {reactionModal.reactors.map((reactor, idx) => (
                    <div key={idx} className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-400 overflow-hidden border border-gray-100 flex-shrink-0">
                          {reactor.profileImage ? <img src={reactor.profileImage} className="w-full h-full object-cover" alt={reactor.nickname} /> : <User size={16} />}
                       </div>
                       <div className="flex flex-col">
                           <div className="flex items-baseline gap-1.5">
                               <span className="text-sm font-medium text-gray-700">{reactor.nickname}</span>
                               {reactor.dogName && <span className="text-[11px] text-gray-400 font-normal">{reactor.dogName} {reactor.relationship}</span>}
                           </div>
                       </div>
                    </div>
                 ))}
              </div>
              <button onClick={cancelReaction} className="w-full py-3 bg-gray-50 text-gray-500 rounded-xl font-bold text-sm hover:bg-gray-100 hover:text-red-500 transition-colors">내 반응 취소하기</button>
           </div>
        </div>
      )}
      
      {/* Hidden File Input for Challenge Photo - Placed outside conditionals to ensure Ref persistence */}
      <input 
        id="challenge-upload-input"
        type="file" 
        className="hidden" 
        accept="image/*" 
        onChange={handleChallengePhotoAndComplete} 
      />
    </div>
  );
};
