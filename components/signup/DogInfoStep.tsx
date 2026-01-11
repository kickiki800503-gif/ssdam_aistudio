
import React, { useState, useRef, useEffect } from 'react';
import { Camera, Plus, Search, ChevronDown, Calendar, X, Check, ChevronRight, ArrowLeft, Cake, Weight, FileDigit, AlertCircle, Sparkles, UserCircle2, Filter, ShieldAlert, HeartPulse, Scissors, Dog } from 'lucide-react';
import { DogProfile, Gender, BirthType, PERSONALITY_GROUPS, TOP_BREEDS, ALL_BREEDS, AvatarItem, TOP_ALLERGIES, ALL_ALLERGIES, TOP_FORBIDDEN_FOODS, ALL_FORBIDDEN_FOODS, ALL_HEALTH_ISSUES } from '../../types';
import { Button } from '../ui/Button';

// Sub-component defined outside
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

// Helper for Image Compression
const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800; // Resize to max 800px
        const scaleSize = MAX_WIDTH / img.width;
        
        let width = img.width;
        let height = img.height;

        // Scale down if too big
        if (width > MAX_WIDTH) {
           width = MAX_WIDTH;
           height = img.height * scaleSize;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
           ctx.drawImage(img, 0, 0, width, height);
           // Compress quality to 0.8
           resolve(canvas.toDataURL('image/jpeg', 0.8));
        } else {
           resolve(e.target?.result as string);
        }
      };
      img.onerror = () => resolve(e.target?.result as string || '');
    };
    reader.onerror = () => resolve('');
  });
};

interface DogInfoStepProps {
  onNext: (dogs: DogProfile[]) => void;
  onBack: () => void;
  avatars: AvatarItem[];
  initialData?: DogProfile[];
  defaultImage?: string; // New Prop
}

const RELATIONSHIPS = [
  "형제/자매",
  "부모",
  "자녀",
  "부부",
  "친구",
  "동거견"
];

const RELATIONSHIP_OPTIONS = [
  "형제/자매",
  "부모",
  "자녀",
  "부부",
  "친구",
  "동거견"
];

export const DogInfoStep: React.FC<DogInfoStepProps> = ({ onNext, onBack, avatars, initialData = [], defaultImage }) => {
  const [dogs, setDogs] = useState<DogProfile[]>(initialData);
  
  // Determine what to show in preview/list if no image selected
  const getDisplayImage = (url?: string) => {
    if (url) return url;
    if (defaultImage) return defaultImage;
    return undefined; // Will trigger Icon render
  };

  // Form State
  // relationships is a map: { [targetDogId]: relationString }
  const [currentDog, setCurrentDog] = useState<Partial<DogProfile> & { 
    allergies: string[], 
    forbiddenFoods: string[],
    healthIssues: string[],
    healthOtherInput?: string, // Field for custom 'Other' input
    birthYear?: number, 
    birthMonthVal?: number, 
    birthDayVal?: number,
    relationships: Record<string, string> 
  }>({
    gender: undefined,
    birthType: BirthType.EXACT,
    isNeutered: false,
    hasNosePrint: false,
    personalityTags: [],
    allergies: [],
    forbiddenFoods: [],
    healthIssues: [],
    healthOtherInput: '',
    birthYear: undefined,
    birthMonthVal: undefined,
    birthDayVal: undefined,
    relationships: {}, // Initialize empty map
  });
  
  const [isCelebrationEnabled, setIsCelebrationEnabled] = useState(false);
  const [isAdding, setIsAdding] = useState<boolean>(initialData.length === 0);
  
  // Refs for Scrolling
  const fileInputRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLDivElement>(null);
  const relationshipRef = useRef<HTMLDivElement>(null);
  const breedRef = useRef<HTMLDivElement>(null);
  const genderRef = useRef<HTMLDivElement>(null);
  const birthRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // --- Modal States ---
  // Added FORBIDDEN and HEALTH modals
  const [activeModal, setActiveModal] = useState<'NONE' | 'BREED' | 'DATE_EXACT' | 'DATE_CELEBRATION' | 'AVATAR' | 'ALLERGY' | 'FORBIDDEN' | 'HEALTH'>('NONE');
  
  const [breedView, setBreedView] = useState<'POPULAR' | 'ALL'>('POPULAR');
  const [breedSearch, setBreedSearch] = useState("");
  
  const [allergyView, setAllergyView] = useState<'POPULAR' | 'ALL'>('POPULAR');
  const [allergySearch, setAllergySearch] = useState("");

  const [forbiddenView, setForbiddenView] = useState<'POPULAR' | 'ALL'>('POPULAR');
  const [forbiddenSearch, setForbiddenSearch] = useState("");

  const [healthSearch, setHealthSearch] = useState("");

  // Helper for Date Logic
  const currentYear = new Date().getFullYear();
  const years = Array.from({length: 30}, (_, i) => currentYear - i); // Last 30 years
  const months = Array.from({length: 12}, (_, i) => i + 1);
  const days = Array.from({length: 31}, (_, i) => i + 1);

  // Scroll to top when view changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo(0, 0);
    }
  }, [isAdding]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressedUrl = await compressImage(file);
        setCurrentDog(prev => ({ ...prev, photoUrl: compressedUrl }));
      } catch (err) {
        console.error("Failed to process image", err);
      }
    }
  };

  const handleValidation = () => {
    // 1. Name
    if (!currentDog.name) {
      alert("강아지의 이름을 알려주세요.");
      nameRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }

    // 2. Relationship Validation (Check if ALL previous dogs have a relationship set)
    if (dogs.length > 0) {
      const missingRelations = dogs.some(d => !currentDog.relationships?.[d.id]);
      if (missingRelations) {
        alert("기존 강아지들과의 관계를 모두 선택해주세요.");
        relationshipRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return false;
      }
    }

    // 3. Breed
    if (!currentDog.breed) {
      alert("견종을 선택해주세요.");
      breedRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }

    // 4. Gender
    if (!currentDog.gender) {
      alert("성별을 선택해주세요.");
      genderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }

    // 5. Birth Date
    if (currentDog.birthType === BirthType.EXACT) {
      if (!currentDog.birthYear || !currentDog.birthMonthVal || !currentDog.birthDayVal) {
        alert("생일을 정확히 선택해주세요.");
        birthRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return false;
      }
    } else {
      // Estimated
      if (!currentDog.estimatedAgeYear) {
        alert("추정 나이를 입력해주세요.");
        birthRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return false;
      }

      // Check Mandatory Celebration Date if enabled
      if (isCelebrationEnabled && (!currentDog.birthMonth || !currentDog.birthDay)) {
        alert("함께 축하할 생일(월/일)을 선택해주세요.");
        birthRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return false;
      }
    }

    return true;
  };

  const handleAddDog = () => {
    if (!handleValidation()) return;

    // Construct Birthdate string
    let birthDateStr = undefined;
    if (currentDog.birthType === BirthType.EXACT && currentDog.birthYear) {
      const m = currentDog.birthMonthVal?.toString().padStart(2, '0');
      const d = currentDog.birthDayVal?.toString().padStart(2, '0');
      birthDateStr = `${currentDog.birthYear}-${m}-${d}`;
    }
    
    // Prepare final object
    const finalDogData = { ...currentDog };
    
    if (currentDog.birthType === BirthType.ESTIMATED && !isCelebrationEnabled) {
      delete finalDogData.birthMonth;
      delete finalDogData.birthDay;
    }

    // Process Health Issues: merge '기타' and input
    const processedHealthIssues = (finalDogData.healthIssues || []).map(issue => {
      if (issue === '기타' && finalDogData.healthOtherInput) {
        return `기타(${finalDogData.healthOtherInput})`;
      }
      return issue;
    });

    const newDog: DogProfile = {
      id: Date.now().toString(),
      name: finalDogData.name!,
      breed: finalDogData.breed!,
      gender: finalDogData.gender!,
      birthType: finalDogData.birthType!,
      birthDate: birthDateStr,
      ...finalDogData,
      estimatedAgeMonth: 0, // removed from input, defaulting to 0
      relationships: finalDogData.relationships || {},
      allergies: finalDogData.allergies || [],
      forbiddenFoods: finalDogData.forbiddenFoods || [],
      healthIssues: processedHealthIssues,
    } as DogProfile;

    setDogs([...dogs, newDog]);
    
    // Reset form
    setCurrentDog({
      gender: undefined,
      birthType: BirthType.EXACT,
      isNeutered: false,
      hasNosePrint: false,
      personalityTags: [],
      allergies: [],
      forbiddenFoods: [],
      healthIssues: [],
      healthOtherInput: '',
      birthYear: undefined,
      birthMonthVal: undefined,
      birthDayVal: undefined,
      relationships: {},
      photoUrl: undefined,
      name: '', // Ensure name is cleared
      breed: '', // Ensure breed is cleared
    });
    setIsCelebrationEnabled(false);
    setIsAdding(false);
  };

  const togglePersonality = (tag: string) => {
    const tags = currentDog.personalityTags || [];
    if (tags.includes(tag)) {
      setCurrentDog({ ...currentDog, personalityTags: tags.filter(t => t !== tag) });
    } else {
      setCurrentDog({ ...currentDog, personalityTags: [...tags, tag] });
    }
  };

  const toggleAllergy = (item: string) => {
    const list = currentDog.allergies || [];
    if (list.includes(item)) {
      setCurrentDog({ ...currentDog, allergies: list.filter(t => t !== item) });
    } else {
      setCurrentDog({ ...currentDog, allergies: [...list, item] });
    }
  };

  const toggleForbidden = (item: string) => {
    const list = currentDog.forbiddenFoods || [];
    if (list.includes(item)) {
      setCurrentDog({ ...currentDog, forbiddenFoods: list.filter(t => t !== item) });
    } else {
      setCurrentDog({ ...currentDog, forbiddenFoods: [...list, item] });
    }
  };

  const toggleHealth = (item: string) => {
    const list = currentDog.healthIssues || [];
    if (list.includes(item)) {
      setCurrentDog({ ...currentDog, healthIssues: list.filter(t => t !== item) });
    } else {
      setCurrentDog({ ...currentDog, healthIssues: [...list, item] });
    }
  };

  // Handles back button in the Form view
  const handleBackInForm = () => {
    if (dogs.length > 0) {
      setIsAdding(false);
    } else {
      onBack();
    }
  };

  // Handles back button in the List view
  const handleBackFromList = () => {
    if (dogs.length > 0) {
      const lastDog = dogs[dogs.length - 1];
      
      // Parse BirthDate for EXACT type
      let bYear, bMonth, bDay;
      if (lastDog.birthType === BirthType.EXACT && lastDog.birthDate) {
        const [y, m, d] = lastDog.birthDate.split('-').map(Number);
        bYear = y;
        bMonth = m;
        bDay = d;
      }

      // Restore Health 'Others' input
      let restoredHealthInput = '';
      const restoredHealthIssues = (lastDog.healthIssues || []).map(issue => {
        if (issue.startsWith('기타(') && issue.endsWith(')')) {
          restoredHealthInput = issue.slice(3, -1);
          return '기타';
        }
        return issue;
      });

      setCurrentDog({
        ...lastDog,
        healthIssues: restoredHealthIssues,
        healthOtherInput: restoredHealthInput,
        birthYear: bYear,
        birthMonthVal: bMonth,
        birthDayVal: bDay,
      });

      if (lastDog.birthType === BirthType.ESTIMATED && lastDog.birthMonth) {
        setIsCelebrationEnabled(true);
      } else {
        setIsCelebrationEnabled(false);
      }

      setDogs(prev => prev.slice(0, -1));
      setIsAdding(true);
    } else {
      onBack();
    }
  };

  const getBirthText = (dog: DogProfile) => {
    if (dog.birthType === BirthType.EXACT && dog.birthDate) {
      const [y, m, d] = dog.birthDate.split('-').map(Number);
      const birth = new Date(y, m - 1, d);
      const today = new Date();
      
      let age = today.getFullYear() - birth.getFullYear();
      const monthDiff = today.getMonth() - birth.getMonth();
      
      // 만 나이 계산
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
        age--;
      }
      
      return `${dog.birthDate} / ${age}세`;
    } else {
      // New format: Date / Age
      const ageText = `${dog.estimatedAgeYear || 0}살 (추정)`;
      if (dog.birthMonth && dog.birthDay) {
        return `${dog.birthMonth}월 ${dog.birthDay}일 / ${ageText}`;
      }
      return `생일 모름 / ${ageText}`;
    }
  };

  // Helper to update relationship map
  const updateRelationship = (targetDogId: string, relation: string) => {
    setCurrentDog(prev => ({
      ...prev,
      relationships: {
        ...prev.relationships,
        [targetDogId]: relation
      }
    }));
  };

  // --- Render Functions ---

  // 1. List View
  if (!isAdding && dogs.length > 0) {
    return (
      <div className="flex flex-col h-full animate-fade-in bg-gray-50">
        <div className="flex-1 overflow-y-auto px-6 py-8" ref={scrollRef}>
          <div className="mb-8">
            <h2 className="text-3xl font-medium text-gray-800 mb-2 leading-tight">
              가족이 된 걸<br />환영해요!
            </h2>
            <p className="text-gray-500">등록된 아이들의 정보를 확인해주세요.</p>
          </div>
          
          <div className="space-y-6">
            {dogs.map((dog, index) => {
              const displayImg = getDisplayImage(dog.photoUrl);
              return (
                <div key={dog.id} className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col gap-5">
                  
                  {/* Header: Photo & Name */}
                  <div className="flex items-start gap-4">
                    <div className="w-20 h-20 rounded-full bg-amber-50 overflow-hidden flex-shrink-0 border-2 border-white shadow-sm p-1 flex items-center justify-center">
                      {displayImg ? (
                         <img 
                          src={displayImg} 
                          alt={dog.name} 
                          className="w-full h-full object-cover rounded-full"
                        />
                      ) : (
                        <Dog size={32} className="text-gray-300" />
                      )}
                    </div>
                    <div className="flex-1 pt-1">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-xl text-gray-900 flex items-center gap-2">
                            {dog.name}
                            {dog.gender === Gender.MALE ? 
                              <span className="text-blue-500 bg-blue-50 text-[10px] px-1.5 py-0.5 rounded-full border border-blue-100 align-middle">남아</span> : 
                              <span className="text-pink-500 bg-pink-50 text-[10px] px-1.5 py-0.5 rounded-full border border-pink-100 align-middle">여아</span>
                            }
                            {/* isNeutered badge removed from here */}
                          </h3>
                          <p className="text-gray-500 text-sm mt-1 font-medium">{dog.breed}</p>
                        </div>
                      </div>
                      
                      {/* Dynamic Relationships Badge */}
                      {Object.keys(dog.relationships).length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {Object.entries(dog.relationships).map(([targetId, relation]) => {
                            const targetDog = dogs.find(d => d.id === targetId);
                            if (!targetDog) return null;
                            return (
                              <div key={targetId} className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 text-xs px-2.5 py-1 rounded-lg font-medium border border-amber-100">
                                <Sparkles size={12} className="text-amber-500"/>
                                {targetDog.name}의 {relation}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Details Grid - Updated to include Neutered status */}
                  <div className="grid grid-cols-2 gap-3 bg-gray-50 rounded-2xl p-4 border border-gray-100/50">
                    {/* Birthday - Updated display function */}
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-gray-400 shadow-sm border border-gray-100">
                        <Cake size={14} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400">생일/나이</span>
                        <span className="text-xs font-medium text-gray-700">{getBirthText(dog)}</span>
                      </div>
                    </div>

                    {/* Weight */}
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-gray-400 shadow-sm border border-gray-100">
                        <Weight size={14} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400">몸무게</span>
                        <span className="text-xs font-medium text-gray-700">{dog.weight ? `${dog.weight}kg` : '-'}</span>
                      </div>
                    </div>

                    {/* Neutered Status - New Item */}
                    <div className="flex items-center gap-2.5 border-t border-gray-200/50 pt-2 mt-1">
                      <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-gray-400 shadow-sm border border-gray-100">
                        <Scissors size={14} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-400">중성화</span>
                        <span className="text-xs font-medium text-gray-700">{dog.isNeutered ? '완료' : '안함'}</span>
                      </div>
                    </div>

                    {/* Registration Number - Moved to share the row */}
                    <div className="flex items-center gap-2.5 border-t border-gray-200/50 pt-2 mt-1">
                      <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-gray-400 shadow-sm border border-gray-100">
                        <FileDigit size={14} />
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-[10px] text-gray-400">등록번호</span>
                        <span className="text-xs font-medium text-gray-700 truncate">{dog.registrationNumber || '미입력'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Health & Diet Group - Always Render to show 'None' or helpful message */}
                  <div className="flex flex-col gap-3 bg-red-50/50 rounded-2xl p-4 border border-red-100">
                    {/* Allergies - Always show 'None' if empty */}
                    <div className="flex items-start gap-3">
                      <AlertCircle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="text-xs font-bold text-gray-600 block mb-0.5">알러지</span>
                        <span className="text-xs text-gray-800 leading-relaxed">
                          {dog.allergies && dog.allergies.length > 0 
                            ? dog.allergies.join(', ') 
                            : <span className="text-gray-400">등록해두면 병원 갈 때 편해요!</span>
                          }
                        </span>
                      </div>
                    </div>

                    {/* Forbidden - Show message if empty */}
                    <div className="flex items-start gap-3">
                      <ShieldAlert size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="text-xs font-bold text-gray-600 block mb-0.5">식이 제한</span>
                        <span className="text-xs text-gray-800 leading-relaxed">
                          {dog.forbiddenFoods && dog.forbiddenFoods.length > 0 
                            ? dog.forbiddenFoods.join(', ') 
                            : <span className="text-gray-400">등록해두면 병원 갈 때 편해요!</span>
                          }
                        </span>
                      </div>
                    </div>

                    {/* Health - Show message if empty */}
                    <div className="flex items-start gap-3">
                      <HeartPulse size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="text-xs font-bold text-gray-600 block mb-0.5">건강 고민</span>
                        <span className="text-xs text-gray-800 leading-relaxed">
                            {dog.healthIssues && dog.healthIssues.length > 0 
                            ? dog.healthIssues.join(', ') 
                            : <span className="text-gray-400">등록해두면 병원 갈 때 편해요!</span>
                            }
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Personality Tags - Bordered Box Style */}
                  <div className="bg-gray-50 rounded-2xl p-4 border border-gray-100">
                    <div className="flex items-start gap-3">
                      <Sparkles size={16} className="text-amber-400 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <span className="text-xs font-bold text-gray-600 block mb-1.5">성격 및 특징</span>
                        {dog.personalityTags && dog.personalityTags.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {dog.personalityTags.map((tag) => (
                              <span key={tag} className="px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-xs text-gray-600 shadow-sm">
                                {tag}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <div className="text-xs text-gray-400 leading-relaxed">
                            등록해두면 친구 사귈 때 좋아요!
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>

          <button 
            onClick={() => setIsAdding(true)}
            className="mt-8 w-full py-5 border-2 border-dashed border-gray-300 rounded-3xl text-gray-400 font-medium hover:bg-white hover:border-amber-400 hover:text-amber-500 transition-all flex items-center justify-center gap-2 bg-white/50"
          >
            <Plus size={20} />
            또 다른 강아지가 있나요?
          </button>
        </div>

        <div className="p-6 bg-white border-t border-gray-100 flex gap-3 shadow-[0_-5px_20px_rgba(0,0,0,0.03)] z-10">
          <Button variant="ghost" onClick={handleBackFromList} className="flex-1 font-medium text-gray-500">
            수정 (이전)
          </Button>
          <Button className="flex-[2] shadow-lg shadow-amber-100" size="lg" onClick={() => onNext(dogs)}>
            다음 (보호자 정보)
          </Button>
        </div>
      </div>
    );
  }

  // 2. Add Dog Form View
  const displayPreview = getDisplayImage(currentDog.photoUrl);

  return (
    <>
      <div className="flex flex-col h-full animate-fade-in bg-white">
        <div className="flex-1 overflow-y-auto px-6 py-4 pb-20" ref={scrollRef}>
          
          <div className="flex items-center mb-6">
            <button onClick={handleBackInForm} className="p-2 -ml-2 text-gray-400 hover:text-gray-800 transition-colors">
              <ArrowLeft size={24} />
            </button>
          </div>
          {/* ... Rest of the form ... */}
          <div className="mb-8 mt-2">
            <h2 className="text-2xl font-medium text-gray-800">
              {dogs.length === 0 ? "어떤 아이와 함께 사나요?" : "새로운 가족 소개하기"}
            </h2>
            <p className="text-gray-500 text-sm mt-2">아이의 정보를 상세히 알려주세요 🐾</p>
          </div>

          {/* Photo Upload */}
          <div className="flex flex-col items-center justify-center mb-10">
            <div className="relative group cursor-pointer mb-3" onClick={() => fileInputRef.current?.click()}>
              <div className="w-32 h-32 rounded-full bg-amber-50 border-4 border-white shadow-lg flex items-center justify-center overflow-hidden transition-all relative">
                {displayPreview ? (
                   <img 
                    src={displayPreview} 
                    alt="Preview" 
                    className={`object-cover transition-all ${currentDog.photoUrl ? 'w-full h-full' : 'w-full h-full'}`} 
                  />
                ) : (
                  <Dog size={48} className="text-gray-300" />
                )}
                
                {!currentDog.photoUrl && (
                   <span className="absolute bottom-4 text-[10px] text-amber-700 font-medium bg-amber-100 px-2 py-0.5 rounded-full z-10">사진 등록</span>
                )}
              </div>
              <div className="absolute bottom-1 right-1 w-9 h-9 bg-gray-800 rounded-full flex items-center justify-center text-white shadow-lg border-2 border-white z-20">
                <Camera size={16} />
              </div>
              <input 
                type="file" 
                className="hidden" 
                ref={fileInputRef} 
                accept="image/*"
                onChange={handlePhotoUpload}
              />
            </div>
            
            <button 
              onClick={() => setActiveModal('AVATAR')}
              className="text-sm text-gray-500 underline decoration-gray-300 hover:text-amber-600 hover:decoration-amber-500 transition-all"
            >
              사진이 없거나 등록하기 부담스러우면<br/>어울리는 캐릭터를 골라보세요!
            </button>
          </div>

          <div className="space-y-8">
             {/* Form Fields ... */}
            
            {/* Name */}
            <div className="space-y-4" ref={nameRef}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">이름 <span className="text-amber-500">*</span></label>
                <input 
                  type="text"
                  value={currentDog.name || ''}
                  onChange={(e) => setCurrentDog({...currentDog, name: e.target.value})}
                  placeholder="이름을 알려주세요"
                  className="w-full px-4 py-3.5 rounded-2xl bg-gray-50 border-0 focus:ring-2 focus:ring-amber-500 text-base text-gray-900 placeholder-gray-400 transition-all"
                />
              </div>

              {/* Relationship Field (Dynamic for ALL previous dogs) */}
              {dogs.length > 0 && (
                <div className="animate-fade-in space-y-4" ref={relationshipRef}>
                  {dogs.map((prevDog) => (
                    <div key={prevDog.id} className="bg-amber-50/50 p-4 rounded-2xl border border-amber-100/50">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <span className="text-amber-600 font-bold">{prevDog.name}</span>(이)와의 관계 <span className="text-amber-500">*</span>
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {RELATIONSHIP_OPTIONS.map((rel) => {
                          const isSelected = currentDog.relationships?.[prevDog.id] === rel;
                          return (
                            <button
                              key={rel}
                              onClick={() => updateRelationship(prevDog.id, rel)}
                              className={`py-2.5 rounded-xl text-xs font-medium transition-all border ${
                                isSelected
                                ? 'bg-amber-100 border-amber-300 text-amber-800 shadow-sm' 
                                : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'
                              }`}
                            >
                              {rel}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Breed Selector */}
              <div ref={breedRef}>
                <label className="block text-sm font-medium text-gray-700 mb-2">견종 <span className="text-amber-500">*</span></label>
                <button
                  onClick={() => {
                    setBreedView('POPULAR');
                    setActiveModal('BREED');
                  }}
                  className={`w-full px-4 py-3.5 rounded-2xl bg-gray-50 border-0 flex items-center justify-between transition-all ${!currentDog.breed ? 'text-gray-400' : 'text-gray-900'}`}
                >
                  <span className="text-base">{currentDog.breed || "견종을 선택해주세요"}</span>
                  <ChevronDown size={20} className="text-gray-400" />
                </button>
              </div>
            </div>

            {/* Gender & Neutered */}
            <div ref={genderRef}>
              <label className="block text-sm font-medium text-gray-700 mb-3">성별 <span className="text-amber-500">*</span></label>
              <div className="flex gap-3">
                <button 
                  onClick={() => setCurrentDog({...currentDog, gender: Gender.MALE})}
                  className={`flex-1 py-3.5 rounded-2xl font-medium transition-all border-2 flex flex-col items-center justify-center gap-1 ${
                    currentDog.gender === Gender.MALE 
                    ? 'bg-blue-50 border-blue-200 text-blue-600 shadow-sm' 
                    : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-base">왕자님 👑</span>
                </button>
                <button 
                  onClick={() => setCurrentDog({...currentDog, gender: Gender.FEMALE})}
                  className={`flex-1 py-3.5 rounded-2xl font-medium transition-all border-2 flex flex-col items-center justify-center gap-1 ${
                    currentDog.gender === Gender.FEMALE 
                    ? 'bg-pink-50 border-pink-200 text-pink-600 shadow-sm' 
                    : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-50'
                  }`}
                >
                  <span className="text-base">공주님 🎀</span>
                </button>
              </div>
              <div className="mt-4 flex items-center gap-3 p-1">
                <div 
                   onClick={() => setCurrentDog({...currentDog, isNeutered: !currentDog.isNeutered})}
                   className={`w-6 h-6 rounded-md border flex items-center justify-center cursor-pointer transition-colors ${currentDog.isNeutered ? 'bg-amber-500 border-amber-500' : 'bg-white border-gray-300'}`}
                >
                  {currentDog.isNeutered && <Check size={16} className="text-white" />}
                </div>
                <label onClick={() => setCurrentDog({...currentDog, isNeutered: !currentDog.isNeutered})} className="text-sm text-gray-600 font-medium cursor-pointer select-none">중성화 수술을 했어요</label>
              </div>
            </div>

            {/* Birthday Logic */}
            <div ref={birthRef}>
              <label className="block text-sm font-medium text-gray-700 mb-3">생일 / 나이 <span className="text-amber-500">*</span></label>
              
              <div className="bg-gray-50 rounded-3xl p-5 border border-gray-100">
                <div className="flex bg-white rounded-xl p-1 mb-6 border border-gray-100 shadow-sm">
                  <button 
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${currentDog.birthType === BirthType.EXACT ? 'bg-amber-500 text-white shadow-md' : 'text-gray-400'}`}
                    onClick={() => setCurrentDog({...currentDog, birthType: BirthType.EXACT})}
                  >
                    생일이 정확해요
                  </button>
                  <button 
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${currentDog.birthType === BirthType.ESTIMATED ? 'bg-amber-500 text-white shadow-md' : 'text-gray-400'}`}
                    onClick={() => setCurrentDog({...currentDog, birthType: BirthType.ESTIMATED})}
                  >
                    나이는 추정이에요
                  </button>
                </div>

                {currentDog.birthType === BirthType.EXACT ? (
                  <button 
                    onClick={() => setActiveModal('DATE_EXACT')}
                    className={`w-full bg-gray-50 rounded-2xl py-3.5 px-4 border-0 flex items-center justify-between group transition-colors ${!currentDog.birthYear ? 'text-gray-400' : ''}`}
                  >
                    <div className="flex items-baseline gap-2">
                       {currentDog.birthYear ? (
                         <>
                            <span className="text-base text-gray-900">{currentDog.birthYear}년</span>
                            <span className="text-base text-gray-900">{currentDog.birthMonthVal}월</span>
                            <span className="text-base text-gray-900">{currentDog.birthDayVal}일</span>
                         </>
                       ) : (
                         <span className="text-base">생년월일 선택</span>
                       )}
                    </div>
                    <span className="text-xs font-medium text-gray-400 group-hover:text-amber-500 transition-colors">
                      {currentDog.birthYear ? "수정" : "선택"}
                    </span>
                  </button>
                ) : (
                  <div className="space-y-4">
                    {/* Updated Layout: Year Input + Birthday Button side-by-side */}
                    <div className="flex gap-3">
                      <div className="flex-1 relative">
                        <input 
                          type="number"
                          placeholder="0"
                          value={currentDog.estimatedAgeYear || ''}
                          onChange={(e) => setCurrentDog({...currentDog, estimatedAgeYear: parseInt(e.target.value)})}
                          className="w-full pl-4 pr-8 py-3.5 rounded-2xl bg-white border border-gray-200 text-center font-medium text-base outline-none focus:border-amber-500"
                        />
                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm">살</span>
                      </div>
                      
                      <button 
                         onClick={() => {
                            if (!isCelebrationEnabled) {
                              setIsCelebrationEnabled(true);
                              setActiveModal('DATE_CELEBRATION');
                            } else {
                              setActiveModal('DATE_CELEBRATION');
                            }
                         }}
                         className={`flex-1 rounded-2xl border flex items-center justify-center gap-2 transition-all ${
                            isCelebrationEnabled 
                            ? 'bg-amber-50 border-amber-200 text-amber-700' 
                            : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'
                         }`}
                      >
                         {isCelebrationEnabled ? (
                            <div className="flex flex-col items-center">
                               <span className="text-sm font-bold text-amber-600">{currentDog.birthMonth || 1}월 {currentDog.birthDay || 1}일</span>
                               <span className="text-[10px] text-amber-500">생일(축하용)</span>
                            </div>
                         ) : (
                            <div className="flex items-center gap-1.5">
                               <Calendar size={16} />
                               <span className="text-sm">생일 입력 (선택)</span>
                            </div>
                         )}
                      </button>
                    </div>

                    {/* Helper text for Birthday */}
                    {isCelebrationEnabled && (
                       <div className="flex justify-end pr-1">
                          <button 
                            onClick={() => {
                              setIsCelebrationEnabled(false);
                              setCurrentDog({ ...currentDog, birthMonth: undefined, birthDay: undefined });
                            }} 
                            className="text-xs text-red-400 underline decoration-red-200 hover:text-red-500"
                          >
                            생일 정보 삭제
                          </button>
                       </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            <hr className="border-gray-100" />
            
            {/* Optional Info Section */}
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-800">선택 정보</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">몸무게 (kg)</label>
                  <input 
                    type="number" 
                    step="0.1"
                    value={currentDog.weight || ''}
                    onChange={(e) => setCurrentDog({...currentDog, weight: parseFloat(e.target.value)})}
                    placeholder="0.0"
                    className="w-full px-4 py-3.5 rounded-2xl bg-gray-50 border-0 focus:ring-2 focus:ring-amber-500 text-base text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">동물등록번호</label>
                  <input 
                    type="text" 
                    maxLength={15}
                    value={currentDog.registrationNumber || ''}
                    onChange={(e) => {
                      // Only numbers allowed
                      const val = e.target.value.replace(/[^0-9]/g, '');
                      setCurrentDog({...currentDog, registrationNumber: val});
                    }}
                    placeholder="15자리 숫자 입력"
                    className="w-full px-4 py-3.5 rounded-2xl bg-gray-50 border-0 focus:ring-2 focus:ring-amber-500 text-base text-gray-900"
                  />
                  <p className="text-[10px] text-gray-400 mt-1 pl-1">
                    * 동물등록번호 15자리를 입력해주세요.
                  </p>
                </div>
              </div>

              {/* ALLERGY */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">알러지 원료</label>
                
                {currentDog.allergies && currentDog.allergies.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {currentDog.allergies.map(item => (
                      <div key={item} className="bg-red-50 text-red-600 px-3 py-1.5 rounded-full text-sm font-medium border border-red-100 flex items-center gap-1.5 animate-fade-in">
                        {item}
                        <button onClick={() => toggleAllergy(item)} className="bg-red-200 rounded-full p-0.5 hover:bg-red-300">
                          <X size={12} className="text-red-700" />
                        </button>
                      </div>
                    ))}
                    <button 
                      onClick={() => {
                        setAllergyView('POPULAR');
                        setActiveModal('ALLERGY');
                      }}
                      className="w-8 h-8 rounded-full border border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:border-amber-400 hover:text-amber-500 hover:bg-white transition-all"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                ) : (
                   <button 
                    onClick={() => {
                      setAllergyView('POPULAR');
                      setActiveModal('ALLERGY');
                    }}
                    className="w-full px-4 py-3.5 rounded-2xl bg-gray-50 border-0 flex items-center justify-between transition-all text-gray-400 hover:bg-gray-100"
                  >
                    <span className="text-base">알러지 원료 선택하기</span>
                    <ChevronDown size={20} className="text-gray-400" />
                  </button>
                )}
              </div>

              {/* FORBIDDEN FOODS */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">먹으면 안되는 원료 (식이 제한)</label>
                
                {currentDog.forbiddenFoods && currentDog.forbiddenFoods.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {currentDog.forbiddenFoods.map(item => (
                      <div key={item} className="bg-orange-50 text-orange-600 px-3 py-1.5 rounded-full text-sm font-medium border border-orange-100 flex items-center gap-1.5 animate-fade-in">
                        {item} 제외
                        <button onClick={() => toggleForbidden(item)} className="bg-orange-200 rounded-full p-0.5 hover:bg-orange-300">
                          <X size={12} className="text-orange-700" />
                        </button>
                      </div>
                    ))}
                    <button 
                      onClick={() => {
                        setForbiddenView('POPULAR');
                        setActiveModal('FORBIDDEN');
                      }}
                      className="w-8 h-8 rounded-full border border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:border-amber-400 hover:text-amber-500 hover:bg-white transition-all"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                ) : (
                   <button 
                    onClick={() => {
                      setForbiddenView('POPULAR');
                      setActiveModal('FORBIDDEN');
                    }}
                    className="w-full px-4 py-3.5 rounded-2xl bg-gray-50 border-0 flex items-center justify-between transition-all text-gray-400 hover:bg-gray-100"
                  >
                    <span className="text-base">원료 선택하기</span>
                    <ChevronDown size={20} className="text-gray-400" />
                  </button>
                )}
              </div>

              {/* HEALTH ISSUES */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">관리가 필요한 신체부위</label>
                
                {currentDog.healthIssues && currentDog.healthIssues.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {currentDog.healthIssues.map(item => (
                      <div key={item} className="bg-green-50 text-green-600 px-3 py-1.5 rounded-full text-sm font-medium border border-green-100 flex items-center gap-1.5 animate-fade-in">
                        {item}
                        <button onClick={() => toggleHealth(item)} className="bg-green-200 rounded-full p-0.5 hover:bg-green-300">
                          <X size={12} className="text-green-700" />
                        </button>
                      </div>
                    ))}
                    <button 
                      onClick={() => setActiveModal('HEALTH')}
                      className="w-8 h-8 rounded-full border border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:border-amber-400 hover:text-amber-500 hover:bg-white transition-all"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                ) : (
                   <button 
                    onClick={() => setActiveModal('HEALTH')}
                    className="w-full px-4 py-3.5 rounded-2xl bg-gray-50 border-0 flex items-center justify-between transition-all text-gray-400 hover:bg-gray-100"
                  >
                    <span className="text-base">신체부위 선택하기</span>
                    <ChevronDown size={20} className="text-gray-400" />
                  </button>
                )}
              </div>

               {/* Personality Tags Grouped */}
               <div>
                <label className="block text-lg font-medium text-gray-800 mb-3">어떤 성격인가요?</label>
                <div className="space-y-4">
                  {PERSONALITY_GROUPS.map((group) => (
                    <div key={group.label}>
                      <p className="text-xs font-medium text-gray-400 mb-2 ml-1">{group.label}</p>
                      <div className="flex flex-wrap gap-2">
                        {group.options.map(tag => (
                          <button
                            key={tag}
                            onClick={() => togglePersonality(tag)}
                            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all border-2 ${
                              currentDog.personalityTags?.includes(tag) 
                                ? 'bg-amber-100 border-amber-300 text-amber-700 shadow-sm transform scale-[1.02]' 
                                : 'bg-white border-gray-100 text-gray-400 hover:border-gray-200'
                            }`}
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Footer Action */}
        <div className="p-6 bg-white border-t border-gray-100 flex gap-3 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] z-10">
          <Button variant="ghost" onClick={handleBackInForm} className="flex-1 font-medium text-gray-500">
            {dogs.length === 0 ? "취소" : "목록으로"}
          </Button>
          <Button 
            fullWidth={dogs.length === 0} 
            className={dogs.length > 0 ? "flex-[2]" : "flex-[2]"} // Changed to give button consistent width logic
            size="lg"
            onClick={handleAddDog}
          >
            {dogs.length === 0 ? "등록하고 다음으로" : "강아지 추가하기"}
          </Button>
        </div>
      </div>
      
      {/* ... MODALS ... */}
      {/* (Keep existing modals, no changes needed here mostly, just context) */}
      {/* 1. Breed Modal */}
      {activeModal === 'BREED' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-fade-in" onClick={() => setActiveModal('NONE')}>
          <div className="bg-white w-full max-w-2xl rounded-t-3xl h-[85vh] flex flex-col shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-100 bg-white rounded-t-3xl sticky top-0 z-10">
               <div className="flex items-center justify-between mb-4">
                 <div>
                   <h3 className="text-2xl font-medium text-gray-800">견종 선택</h3>
                   <p className="text-gray-500 text-sm">우리 아이는 어떤 친구인가요?</p>
                 </div>
                 <button onClick={() => setActiveModal('NONE')} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                   <X size={20} />
                 </button>
               </div>
               
               {/* Search is only for ALL view or acts as global search */}
               {breedView === 'ALL' && (
                 <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input 
                      type="text" 
                      placeholder="견종 검색" 
                      className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                      value={breedSearch}
                      onChange={(e) => setBreedSearch(e.target.value)}
                      autoFocus
                    />
                 </div>
               )}
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 bg-white">
              {breedView === 'POPULAR' ? (
                <div className="animate-fade-in">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm font-medium text-amber-600 bg-amber-50 px-2 py-1 rounded-md">인기 견종</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {TOP_BREEDS.map(breed => (
                      <button
                        key={breed}
                        onClick={() => {
                          setCurrentDog({...currentDog, breed});
                          setActiveModal('NONE');
                        }}
                        className="py-4 px-4 bg-white border border-gray-100 rounded-2xl shadow-sm text-left font-medium text-gray-700 hover:border-amber-400 hover:text-amber-600 hover:shadow-md transition-all active:scale-95 flex items-center justify-between group"
                      >
                         {breed}
                         <ChevronRight size={16} className="text-gray-300 group-hover:text-amber-400" />
                      </button>
                    ))}
                    {/* Other Button */}
                    <button
                      onClick={() => setBreedView('ALL')}
                      className="py-4 px-4 bg-gray-50 border border-gray-100 rounded-2xl text-left font-medium text-gray-500 hover:bg-gray-100 transition-all flex items-center justify-between"
                    >
                      기타 (전체 보기)
                      <Search size={16} />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="animate-fade-in space-y-1">
                  {ALL_BREEDS.filter(b => b.includes(breedSearch)).map((breed) => (
                    <button 
                      key={breed}
                      className="w-full flex items-center p-4 rounded-xl hover:bg-amber-50 text-left transition-colors group border-b border-gray-50 last:border-0"
                      onClick={() => {
                        setCurrentDog({...currentDog, breed});
                        setActiveModal('NONE');
                        setBreedSearch("");
                        setBreedView('POPULAR'); // Reset for next time
                      }}
                    >
                      <span className="text-lg font-medium text-gray-700 group-hover:text-amber-700">{breed}</span>
                      {currentDog.breed === breed && <Check size={20} className="ml-auto text-amber-500" />}
                    </button>
                  ))}
                  {ALL_BREEDS.filter(b => b.includes(breedSearch)).length === 0 && (
                    <div className="text-center py-20 text-gray-400">
                      검색 결과가 없어요 😢
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. Date Picker Modal (Exact) */}
      {activeModal === 'DATE_EXACT' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-fade-in" onClick={() => setActiveModal('NONE')}>
          <div className="bg-white w-full max-w-2xl rounded-t-3xl p-6 shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
               <h3 className="text-xl font-medium">생일 선택</h3>
               <button onClick={() => setActiveModal('NONE')} className="text-amber-600 font-medium">완료</button>
            </div>
            <div className="flex gap-2 relative">
               {/* Selection Highlight Bar */}
               <div className="absolute top-1/2 -translate-y-1/2 w-full h-10 bg-amber-50 rounded-xl pointer-events-none z-0 border border-amber-100" />
               
               <PickerColumn 
                 items={years} 
                 selected={currentDog.birthYear || 2020} 
                 onSelect={y => setCurrentDog({...currentDog, birthYear: y})} 
                 label="년"
               />
               <PickerColumn 
                 items={months} 
                 selected={currentDog.birthMonthVal || 1} 
                 onSelect={m => setCurrentDog({...currentDog, birthMonthVal: m})} 
                 label="월"
               />
               <PickerColumn 
                 items={days} 
                 selected={currentDog.birthDayVal || 1} 
                 onSelect={d => setCurrentDog({...currentDog, birthDayVal: d})} 
                 label="일"
               />
            </div>
          </div>
        </div>
      )}

      {/* 3. Celebration Date Picker (Estimated) */}
      {activeModal === 'DATE_CELEBRATION' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-fade-in" onClick={() => setActiveModal('NONE')}>
          <div className="bg-white w-full max-w-2xl rounded-t-3xl p-6 shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
               <h3 className="text-xl font-medium">축하 파티 날짜</h3>
               <button onClick={() => setActiveModal('NONE')} className="text-amber-600 font-medium">완료</button>
            </div>
            <div className="flex gap-2 relative">
               <div className="absolute top-1/2 -translate-y-1/2 w-full h-10 bg-amber-50 rounded-xl pointer-events-none z-0 border border-amber-100" />
               <PickerColumn 
                 items={months} 
                 selected={currentDog.birthMonth || 1} 
                 onSelect={m => setCurrentDog({...currentDog, birthMonth: m})} 
                 label="월"
               />
               <PickerColumn 
                 items={days} 
                 selected={currentDog.birthDay || 1} 
                 onSelect={d => setCurrentDog({...currentDog, birthDay: d})} 
                 label="일"
               />
            </div>
          </div>
        </div>
      )}
      
      {/* 4. Avatar Selection Modal */}
      {activeModal === 'AVATAR' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-fade-in" onClick={() => setActiveModal('NONE')}>
          <div className="bg-white w-full max-w-2xl rounded-t-3xl p-6 shadow-2xl animate-slide-up pb-10" onClick={e => e.stopPropagation()}>
             <div className="flex justify-between items-center mb-6">
               <div>
                 <h3 className="text-xl font-medium text-gray-800">캐릭터 선택</h3>
                 <p className="text-gray-500 text-sm">우리 아이와 닮은 친구를 골라보세요!</p>
               </div>
               <button onClick={() => setActiveModal('NONE')} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                 <X size={20} />
               </button>
            </div>
            
            <div className="grid grid-cols-4 gap-4 max-h-[60vh] overflow-y-auto">
              {avatars.map((avatar) => (
                <button 
                  key={avatar.id}
                  onClick={() => {
                    setCurrentDog({ ...currentDog, photoUrl: avatar.src });
                    setActiveModal('NONE');
                  }}
                  title={avatar.label}
                  className="flex flex-col items-center justify-center gap-2 p-4 rounded-3xl border border-gray-100 hover:border-amber-300 hover:bg-amber-50 transition-all active:scale-95 aspect-square"
                >
                  <img src={avatar.src} alt={avatar.label} className="w-14 h-14 object-contain" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5. Allergy Selection Modal */}
      {activeModal === 'ALLERGY' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-fade-in" onClick={() => setActiveModal('NONE')}>
          <div className="bg-white w-full max-w-2xl rounded-t-3xl h-[85vh] flex flex-col shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>
             {/* ... */}
             <div className="p-6 border-b border-gray-100 bg-white rounded-t-3xl sticky top-0 z-10">
               <div className="flex items-center justify-between mb-4">
                 <div>
                   <h3 className="text-2xl font-medium text-gray-800">알러지 원료 선택</h3>
                   <p className="text-gray-500 text-sm">해당되는 원료를 모두 선택해주세요.</p>
                 </div>
                 <button onClick={() => setActiveModal('NONE')} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                   <X size={20} />
                 </button>
               </div>

               {allergyView === 'ALL' && (
                 <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input 
                      type="text" 
                      placeholder="원료 검색 (예: 캥거루)" 
                      className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                      value={allergySearch}
                      onChange={(e) => setAllergySearch(e.target.value)}
                      autoFocus
                    />
                 </div>
               )}
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-white pb-24">
              {allergyView === 'POPULAR' ? (
                <div className="animate-fade-in">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm font-medium text-gray-500 bg-gray-50 px-2 py-1 rounded-md">자주 선택하는 원료</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {TOP_ALLERGIES.map(item => {
                       const isSelected = currentDog.allergies?.includes(item);
                       return (
                        <button
                          key={item}
                          onClick={() => toggleAllergy(item)}
                          className={`py-3.5 px-2 rounded-2xl text-sm font-medium transition-all flex items-center justify-center text-center ${
                            isSelected 
                            ? 'bg-amber-100 border-2 border-amber-400 text-amber-700 shadow-sm' 
                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {item}
                        </button>
                       );
                    })}
                    {/* View All Button */}
                    <button
                      onClick={() => setAllergyView('ALL')}
                      className="py-3.5 px-2 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-medium text-gray-500 hover:bg-gray-100 transition-all flex items-center justify-center gap-1"
                    >
                      <Search size={14} /> 전체 검색
                    </button>
                  </div>
                </div>
              ) : (
                <div className="animate-fade-in">
                   <div className="flex justify-between items-center mb-4">
                      <span className="text-sm font-medium text-gray-500 bg-gray-50 px-2 py-1 rounded-md">전체 원료 리스트</span>
                      <button onClick={() => setAllergyView('POPULAR')} className="text-sm text-amber-600 font-medium">돌아가기</button>
                   </div>
                   <div className="grid grid-cols-3 gap-3">
                     {ALL_ALLERGIES.filter(i => i.includes(allergySearch)).map(item => {
                       const isSelected = currentDog.allergies?.includes(item);
                       return (
                        <button
                          key={item}
                          onClick={() => toggleAllergy(item)}
                          className={`py-3.5 px-2 rounded-2xl text-sm font-medium transition-all flex items-center justify-center text-center ${
                            isSelected 
                            ? 'bg-amber-100 border-2 border-amber-400 text-amber-700 shadow-sm' 
                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {item}
                        </button>
                       );
                     })}
                   </div>
                   {ALL_ALLERGIES.filter(i => i.includes(allergySearch)).length === 0 && (
                      <div className="text-center py-20 text-gray-400">
                        검색 결과가 없어요 😢
                      </div>
                   )}
                </div>
              )}
            </div>

            <div className="absolute bottom-0 left-0 w-full p-6 bg-white border-t border-gray-100 z-20">
              <Button fullWidth onClick={() => setActiveModal('NONE')} size="lg">
                선택 완료
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 6. Forbidden Food Modal */}
      {activeModal === 'FORBIDDEN' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-fade-in" onClick={() => setActiveModal('NONE')}>
          <div className="bg-white w-full max-w-2xl rounded-t-3xl h-[85vh] flex flex-col shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>
             {/* ... */}
             <div className="p-6 border-b border-gray-100 bg-white rounded-t-3xl sticky top-0 z-10">
               <div className="flex items-center justify-between mb-4">
                 <div>
                   <h3 className="text-2xl font-medium text-gray-800">먹으면 안되는 원료 등록</h3>
                   <p className="text-gray-500 text-sm">식이 제한이 필요한 원료를 선택해주세요.</p>
                 </div>
                 <button onClick={() => setActiveModal('NONE')} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                   <X size={20} />
                 </button>
               </div>

               {forbiddenView === 'ALL' && (
                 <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                    <input 
                      type="text" 
                      placeholder="원료 검색" 
                      className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                      value={forbiddenSearch}
                      onChange={(e) => setForbiddenSearch(e.target.value)}
                      autoFocus
                    />
                 </div>
               )}
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-white pb-24">
              {forbiddenView === 'POPULAR' ? (
                <div className="animate-fade-in">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm font-medium text-gray-500 bg-gray-50 px-2 py-1 rounded-md">자주 선택하는 원료</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {TOP_FORBIDDEN_FOODS.map(item => {
                       const isSelected = currentDog.forbiddenFoods?.includes(item);
                       return (
                        <button
                          key={item}
                          onClick={() => toggleForbidden(item)}
                          className={`py-3.5 px-2 rounded-2xl text-sm font-medium transition-all flex items-center justify-center text-center ${
                            isSelected 
                            ? 'bg-orange-100 border-2 border-orange-400 text-orange-700 shadow-sm' 
                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {item} 제외
                        </button>
                       );
                    })}
                    {/* View All Button */}
                    <button
                      onClick={() => setForbiddenView('ALL')}
                      className="py-3.5 px-2 bg-gray-50 border border-gray-100 rounded-2xl text-sm font-medium text-gray-500 hover:bg-gray-100 transition-all flex items-center justify-center gap-1"
                    >
                      <Search size={14} /> 전체 검색
                    </button>
                  </div>
                </div>
              ) : (
                <div className="animate-fade-in">
                   <div className="flex justify-between items-center mb-4">
                      <span className="text-sm font-medium text-gray-500 bg-gray-50 px-2 py-1 rounded-md">전체 원료 리스트</span>
                      <button onClick={() => setForbiddenView('POPULAR')} className="text-sm text-amber-600 font-medium">돌아가기</button>
                   </div>
                   <div className="grid grid-cols-3 gap-3">
                     {ALL_FORBIDDEN_FOODS.filter(i => i.includes(forbiddenSearch)).map(item => {
                       const isSelected = currentDog.forbiddenFoods?.includes(item);
                       return (
                        <button
                          key={item}
                          onClick={() => toggleForbidden(item)}
                          className={`py-3.5 px-2 rounded-2xl text-sm font-medium transition-all flex items-center justify-center text-center ${
                            isSelected 
                            ? 'bg-orange-100 border-2 border-orange-400 text-orange-700 shadow-sm' 
                            : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {item} 제외
                        </button>
                       );
                     })}
                   </div>
                   {ALL_FORBIDDEN_FOODS.filter(i => i.includes(forbiddenSearch)).length === 0 && (
                      <div className="text-center py-20 text-gray-400">
                        검색 결과가 없어요 😢
                      </div>
                   )}
                </div>
              )}
            </div>

            <div className="absolute bottom-0 left-0 w-full p-6 bg-white border-t border-gray-100 z-20">
              <Button fullWidth onClick={() => setActiveModal('NONE')} size="lg">
                선택 완료
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 7. Health Issues Modal */}
      {activeModal === 'HEALTH' && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-fade-in" onClick={() => setActiveModal('NONE')}>
          <div className="bg-white w-full max-w-2xl rounded-t-3xl h-[85vh] flex flex-col shadow-2xl animate-slide-up" onClick={e => e.stopPropagation()}>
             {/* ... */}
             <div className="p-6 border-b border-gray-100 bg-white rounded-t-3xl sticky top-0 z-10">
               <div className="flex items-center justify-between mb-4">
                 <div>
                   <h3 className="text-2xl font-medium text-gray-800">관리가 필요한 신체부위</h3>
                   <p className="text-gray-500 text-sm">집중 관리가 필요한 부분을 선택해주세요.</p>
                 </div>
                 <button onClick={() => setActiveModal('NONE')} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                   <X size={20} />
                 </button>
               </div>

               <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input 
                    type="text" 
                    placeholder="신체부위 검색" 
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 rounded-2xl outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                    value={healthSearch}
                    onChange={(e) => setHealthSearch(e.target.value)}
                  />
               </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-white pb-24">
              <div className="animate-fade-in">
                 <div className="grid grid-cols-3 gap-3 mb-6">
                   {/* Filter out '기타' to render it last manually */}
                   {ALL_HEALTH_ISSUES.filter(i => i.includes(healthSearch) && i !== '기타').map(item => {
                     const isSelected = currentDog.healthIssues?.includes(item);
                     return (
                      <button
                        key={item}
                        onClick={() => toggleHealth(item)}
                        className={`py-3.5 px-2 rounded-2xl text-sm font-medium transition-all flex items-center justify-center text-center ${
                          isSelected 
                          ? 'bg-green-100 border-2 border-green-400 text-green-700 shadow-sm' 
                          : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {item}
                      </button>
                     );
                   })}
                   
                   {/* '기타' Button - Always at the end */}
                   <button
                      onClick={() => toggleHealth('기타')}
                      className={`py-3.5 px-2 rounded-2xl text-sm font-medium transition-all flex items-center justify-center text-center ${
                        currentDog.healthIssues?.includes('기타')
                        ? 'bg-green-100 border-2 border-green-400 text-green-700 shadow-sm' 
                        : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      기타
                    </button>
                 </div>

                 {/* Custom Input for 'Others' */}
                 {currentDog.healthIssues?.includes('기타') && (
                   <div className="animate-fade-in">
                      <label className="block text-sm font-medium text-gray-700 mb-2">어떤 고민이 있으신가요?</label>
                      <input 
                        type="text" 
                        value={currentDog.healthOtherInput}
                        onChange={(e) => setCurrentDog({...currentDog, healthOtherInput: e.target.value})}
                        placeholder="직접 입력해주세요"
                        className="w-full px-4 py-3.5 rounded-2xl bg-green-50/50 border border-green-200 focus:ring-2 focus:ring-green-500 outline-none"
                        autoFocus
                      />
                   </div>
                 )}

                 {ALL_HEALTH_ISSUES.filter(i => i.includes(healthSearch)).length === 0 && (
                    <div className="text-center py-20 text-gray-400">
                      검색 결과가 없어요 😢
                    </div>
                  )}
              </div>
            </div>

            <div className="absolute bottom-0 left-0 w-full p-6 bg-white border-t border-gray-100 z-20">
              <Button fullWidth onClick={() => setActiveModal('NONE')} size="lg">
                선택 완료
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
