
import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/Button';
import { OwnerProfile, AvatarItem, DogProfile } from '../../types';
import { CheckCircle2, User, RefreshCw, Smartphone, Camera, X, Minus, Plus, Home } from 'lucide-react';

interface OwnerInfoStepProps {
  onComplete: (owner: OwnerProfile) => void;
  ownerAvatars?: AvatarItem[];
  dogs: DogProfile[];
  initialData?: OwnerProfile;
  defaultImage?: string; // New Prop
}

// Separate relationship types for better logic
const FAMILY_ROLES = [
  "엄마", "아빠", "언니", "누나", "오빠", "형", 
  "할머니", "할아버지", "이모", "삼촌", "고모"
];

const EXTENDED_ROLES = [
  "친구", "지인", "이웃"
];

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
        const MAX_WIDTH = 1200; 
        const scaleSize = MAX_WIDTH / img.width;
        
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
           width = MAX_WIDTH;
           height = img.height * scaleSize;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
           ctx.drawImage(img, 0, 0, width, height);
           resolve(canvas.toDataURL('image/jpeg', 0.9));
        } else {
           resolve(e.target?.result as string);
        }
      };
      img.onerror = () => resolve(e.target?.result as string || '');
    };
    reader.onerror = () => resolve('');
  });
};

export const OwnerInfoStep: React.FC<OwnerInfoStepProps> = ({ onComplete, ownerAvatars = [], dogs = [], initialData, defaultImage }) => {
  const [formData, setFormData] = useState<Partial<OwnerProfile>>({
    id: '',
    password: '',
    nickname: '',
    realNameAuth: false,
    linkedAccount: null,
    photoUrl: undefined,
    relationship: '',
    isCoLiving: undefined, // New field
    ...initialData // Load initial data if present
  });

  const [confirmPassword, setConfirmPassword] = useState('');
  const [idChecked, setIdChecked] = useState(!!initialData?.id);
  const [nickChecked, setNickChecked] = useState(!!initialData?.nickname);
  const [isAutoNick, setIsAutoNick] = useState(false);
  
  // Custom Relationship State logic
  // Check if current relationship is one of the standard roles or an extended one
  const currentRel = formData.relationship || '';
  const isFamilyRel = FAMILY_ROLES.includes(currentRel);
  // Extended logic: Check if it ends with one of the extended roles (e.g., "아빠의 친구")
  const matchedExtendedRole = EXTENDED_ROLES.find(role => currentRel.endsWith(role));
  const isExtendedRel = !!matchedExtendedRole;
  
  const isCustomRelation = !isFamilyRel && !isExtendedRel && currentRel !== '';
  const [customRelationInput, setCustomRelationInput] = useState(isCustomRelation ? currentRel : '');

  // Extended Relationship Modal State
  const [showExtendedModal, setShowExtendedModal] = useState(false);
  const [currentExtendedType, setCurrentExtendedType] = useState<string>(''); // '친구', '이웃', '지인'

  // Modals
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showCropModal, setShowCropModal] = useState(false);
  
  // Crop & Pinch Zoom Logic State
  const [tempPhotoUrl, setTempPhotoUrl] = useState<string>('');
  const [cropZoom, setCropZoom] = useState(1);
  const [cropPos, setCropPos] = useState({ x: 0, y: 0 });
  
  // Interaction State
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [pinchDist, setPinchDist] = useState<number | null>(null);
  const [startZoom, setStartZoom] = useState(1);

  const imageRef = useRef<HTMLImageElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Determine what to show in preview if no image selected
  const getDisplayImage = (url?: string) => {
    if (url) return url;
    if (defaultImage) return defaultImage;
    return undefined; // Will trigger Icon render
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const compressedUrl = await compressImage(file);
        setTempPhotoUrl(compressedUrl);
        setCropZoom(1); 
        setCropPos({ x: 0, y: 0 });
        setShowCropModal(true);
      } catch (error) {
        console.error("Image processing failed", error);
        alert("이미지 처리 중 오류가 발생했습니다.");
      }
    }
  };

  const confirmCrop = () => {
    if (tempPhotoUrl && imageRef.current) {
      const canvas = document.createElement('canvas');
      const size = 400; // Final avatar size
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        const img = imageRef.current;
        
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, size, size);
        
        ctx.translate(size / 2, size / 2);
        
        const screenCropSize = 250; 
        const renderRatio = size / screenCropSize;
        
        ctx.scale(cropZoom * renderRatio, cropZoom * renderRatio);
        ctx.translate(cropPos.x, cropPos.y);
        
        ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
        
        const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.9);
        setFormData(prev => ({ ...prev, photoUrl: croppedDataUrl }));
      }
    }
    setShowCropModal(false);
  };

  // --- Touch & Mouse Logic (Pan + Pinch Zoom) ---
  const getDistance = (t1: React.Touch, t2: React.Touch) => {
    return Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      // Pinch Start
      setIsDragging(false);
      const dist = getDistance(e.touches[0], e.touches[1]);
      setPinchDist(dist);
      setStartZoom(cropZoom);
    } else if (e.touches.length === 1) {
      // Drag Start
      setIsDragging(true);
      setDragStart({ x: e.touches[0].clientX - cropPos.x, y: e.touches[0].clientY - cropPos.y });
    }
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchDist !== null) {
      // Pinching
      const dist = getDistance(e.touches[0], e.touches[1]);
      const scale = dist / pinchDist;
      let newZoom = startZoom * scale;
      
      // Clamp zoom level
      newZoom = Math.min(Math.max(newZoom, 0.5), 3.0);
      setCropZoom(newZoom);
    } else if (e.touches.length === 1 && isDragging) {
      // Panning
      setCropPos({ x: e.touches[0].clientX - dragStart.x, y: e.touches[0].clientY - dragStart.y });
    }
  };

  const onTouchEnd = () => {
    setIsDragging(false);
    setPinchDist(null);
  };

  // Mouse Fallbacks for Desktop
  const onMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - cropPos.x, y: e.clientY - cropPos.y });
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setCropPos({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };
  const onMouseUp = () => setIsDragging(false);
  const onMouseLeave = () => setIsDragging(false);

  // Helper validation
  const checkIdDuplicate = () => {
    if (!formData.id) return;
    setTimeout(() => {
      alert("사용 가능한 아이디입니다.");
      setIdChecked(true);
    }, 500);
  };

  const recommendNickname = () => {
    const adjectives = ["행복한", "귀여운", "용감한", "산책하는", "졸린"];
    const nouns = ["집사", "보호자", "형아", "누나", "언니", "오빠"];
    const randomNick = `${adjectives[Math.floor(Math.random() * adjectives.length)]}${nouns[Math.floor(Math.random() * nouns.length)]}${Math.floor(Math.random() * 999)}`;
    
    setFormData({ ...formData, nickname: randomNick });
    setNickChecked(true);
    setIsAutoNick(true);
  };

  const checkNickDuplicate = () => {
    if (!formData.nickname) return;
    setTimeout(() => {
      alert("사용 가능한 닉네임입니다.");
      setNickChecked(true);
    }, 500);
  };

  const handleRealNameAuth = () => {
    alert("본인인증이 완료되었습니다.");
    setFormData({ ...formData, realNameAuth: true });
  };

  const handleSocialLogin = (provider: 'kakao' | 'naver') => {
    const mockId = `${provider}_${Math.floor(Math.random() * 100000)}`;
    const mockNick = `${provider === 'kakao' ? '카카오' : '네이버'}집사${Math.floor(Math.random() * 100)}`;
    
    setFormData({
      ...formData,
      id: mockId,
      nickname: mockNick,
      linkedAccount: provider,
      realNameAuth: true,
      password: 'SOCIAL_LOGIN_PASS',
    });
    setIdChecked(true);
    setNickChecked(true);
    alert(`${provider === 'kakao' ? '카카오' : '네이버'} 계정으로 연동되었습니다.\n(최소 정보 제공: 식별 ID, 닉네임)`);
  };

  // 1. Standard Family Role Click
  const handleFamilyRoleSelect = (rel: string) => {
    setFormData({ ...formData, relationship: rel });
    setCustomRelationInput('');
  };

  // 2. Extended Role Click (Friend/Neighbor/Acquaintance) -> Opens Modal
  const handleExtendedRoleClick = (type: string) => {
    setCurrentExtendedType(type);
    setShowExtendedModal(true);
  };

  // 3. Confirm Extended Role Selection from Modal
  const confirmExtendedRole = (targetRole: string) => {
    // Result: "아빠의 친구", "엄마의 이웃" etc.
    const fullRelation = `${targetRole}의 ${currentExtendedType}`;
    setFormData({ ...formData, relationship: fullRelation });
    setShowExtendedModal(false);
    setCustomRelationInput('');
  };

  // 4. Custom Input Handling
  const handleCustomRelationSelect = () => {
    setFormData({ ...formData, relationship: customRelationInput });
  };

  const handleCustomRelationChange = (val: string) => {
    setCustomRelationInput(val);
    setFormData({ ...formData, relationship: val });
  };

  const handleSubmit = () => {
    if (!formData.linkedAccount && !idChecked) {
      alert("아이디 중복확인을 해주세요.");
      return;
    }
    if (!formData.linkedAccount && !formData.password) {
      alert("비밀번호를 입력해주세요.");
      return;
    }
    if (!formData.linkedAccount && formData.password !== confirmPassword) {
      alert("비밀번호가 일치하지 않습니다. 다시 확인해주세요.");
      return;
    }
    if (!formData.nickname || (!isAutoNick && !nickChecked)) {
      alert("닉네임을 확인해주세요.");
      return;
    }
    if (!formData.realNameAuth) {
      alert("실명인증을 진행해주세요.");
      return;
    }
    
    // Check relationship
    let finalRel = formData.relationship;
    // If 'Other' was selected/active but not saved in relationship field yet
    if (isCustomRelation && customRelationInput) {
        finalRel = customRelationInput;
    }

    if (!finalRel) {
      alert("아이들과의 관계(호칭)를 선택하거나 입력해주세요.");
      return;
    }

    // Check Co-living status
    if (formData.isCoLiving === undefined) {
      alert("거주 형태를 선택해주세요.");
      return;
    }

    onComplete({ ...formData, relationship: finalRel } as OwnerProfile);
  };

  const dogNamesLabel = dogs.length > 0 
    ? dogs.map(d => d.name).join(', ') 
    : '아이들';

  const displayPreview = getDisplayImage(formData.photoUrl);

  return (
    <>
      <div className="flex flex-col h-full animate-fade-in">
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">보호자님,<br />반가워요!</h2>
          <p className="text-gray-500 text-sm mb-6">안전한 반려생활을 위해 정보를 입력해주세요.</p>

          {/* 1. Photo Upload */}
          <div className="flex flex-col items-center justify-center mb-10">
            <div className="relative group cursor-pointer mb-3" onClick={() => fileInputRef.current?.click()}>
              <div className="w-28 h-28 rounded-full bg-amber-50 border-4 border-white shadow-lg flex items-center justify-center overflow-hidden transition-all relative">
                {displayPreview ? (
                   <img 
                    src={displayPreview} 
                    alt="Profile" 
                    className={`object-cover transition-all ${formData.photoUrl ? 'w-full h-full' : 'w-full h-full'}`} 
                  />
                ) : (
                  <User size={48} className="text-gray-300" />
                )}
                
                {!formData.photoUrl && (
                   <span className="absolute bottom-3 text-[10px] text-amber-700 font-medium bg-amber-100 px-2 py-0.5 rounded-full z-10">사진 등록</span>
                )}
              </div>
              <div className="absolute bottom-0 right-0 w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center text-white shadow-lg border-2 border-white z-20">
                <Camera size={14} />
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
              onClick={() => setShowAvatarModal(true)}
              className="text-sm text-gray-500 underline decoration-gray-300 hover:text-amber-600 hover:decoration-amber-500 transition-all"
            >
              사진이 없거나 등록하기 부담스러우면<br/>어울리는 캐릭터를 골라보세요!
            </button>
          </div>

          <div className="space-y-8">
             {/* Fields */}
            {/* ID */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">아이디</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={formData.id}
                  onChange={(e) => {
                    setFormData({...formData, id: e.target.value});
                    setIdChecked(false);
                  }}
                  readOnly={!!formData.linkedAccount}
                  placeholder="아이디 입력"
                  className={`flex-1 px-4 py-3 rounded-xl border outline-none ${formData.linkedAccount ? 'bg-gray-100 text-gray-500 border-gray-200' : 'border-gray-200 focus:ring-2 focus:ring-amber-500'}`}
                />
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={checkIdDuplicate}
                  disabled={idChecked || !formData.id || !!formData.linkedAccount}
                  className="whitespace-nowrap"
                >
                  {idChecked ? <CheckCircle2 size={18} className="text-green-500" /> : "중복확인"}
                </Button>
              </div>
              {formData.linkedAccount && <p className="text-[10px] text-green-600 mt-1 pl-1">* 소셜 계정으로 자동 입력되었습니다.</p>}
            </div>

            {/* Password & Confirm */}
            {!formData.linkedAccount && (
              <div className="space-y-4 animate-fade-in">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">비밀번호</label>
                  <input 
                    type="password" 
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    placeholder="비밀번호 설정"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">비밀번호 확인</label>
                  <input 
                    type="password" 
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="비밀번호 재입력"
                    className={`w-full px-4 py-3 rounded-xl border outline-none ${
                      confirmPassword && formData.password !== confirmPassword 
                      ? 'border-red-300 focus:ring-2 focus:ring-red-200 bg-red-50' 
                      : 'border-gray-200 focus:ring-2 focus:ring-amber-500'
                    }`}
                  />
                  {confirmPassword && formData.password !== confirmPassword && (
                    <p className="text-xs text-red-500 mt-1 pl-1">비밀번호가 일치하지 않습니다.</p>
                  )}
                </div>
              </div>
            )}

            {/* Social Links - Moved Below Password */}
            <div>
                 <p className="text-sm font-medium text-gray-700 mb-2">간편 연동 (선택)</p>
                 <div className="flex gap-3">
                   <button 
                     onClick={() => handleSocialLogin('kakao')}
                     disabled={!!formData.linkedAccount}
                     className={`flex-1 py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all ${formData.linkedAccount === 'kakao' ? 'bg-[#FEE500] ring-2 ring-offset-1 ring-[#FEE500]' : 'bg-[#FEE500] text-[#191919] hover:opacity-90'} disabled:opacity-50`}
                   >
                     {formData.linkedAccount === 'kakao' && <CheckCircle2 size={16}/>} 카카오 연동
                   </button>
                   <button 
                     onClick={() => handleSocialLogin('naver')}
                     disabled={!!formData.linkedAccount}
                     className={`flex-1 py-3 rounded-xl font-medium text-sm flex items-center justify-center gap-2 transition-all ${formData.linkedAccount === 'naver' ? 'bg-[#03C75A] text-white ring-2 ring-offset-1 ring-[#03C75A]' : 'bg-[#03C75A] text-white hover:opacity-90'} disabled:opacity-50`}
                   >
                     {formData.linkedAccount === 'naver' && <CheckCircle2 size={16}/>} 네이버 연동
                   </button>
                 </div>
            </div>

            {/* Nickname */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">닉네임</label>
              <div className="flex gap-2 mb-2">
                <input 
                  type="text" 
                  value={formData.nickname}
                  onChange={(e) => {
                    setFormData({...formData, nickname: e.target.value});
                    setNickChecked(false);
                    setIsAutoNick(false);
                  }}
                  placeholder="닉네임 입력"
                  className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-amber-500 outline-none"
                />
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={recommendNickname}
                  className="whitespace-nowrap px-3"
                  title="자동 추천"
                >
                  <RefreshCw size={18} />
                </Button>
              </div>
              {!isAutoNick && (
                <div className="flex justify-end">
                  <button 
                    onClick={checkNickDuplicate} 
                    className={`text-xs font-medium underline ${nickChecked ? 'text-green-500' : 'text-gray-500'}`}
                  >
                    {nickChecked ? "사용 가능한 닉네임입니다" : "직접 입력 시 중복확인 필요"}
                  </button>
                </div>
              )}
            </div>

            {/* Relationship - Dynamic Label */}
            <div>
              <label className="block text-lg font-medium text-gray-800 mb-3 leading-snug">
                나는 <span className="text-amber-600">{dogNamesLabel}</span>에게<br/>어떤 존재인가요?
              </label>
              <div className="grid grid-cols-4 gap-2 mb-2">
                 {/* Standard Family Roles */}
                 {FAMILY_ROLES.map(rel => (
                   <button
                     key={rel}
                     onClick={() => handleFamilyRoleSelect(rel)}
                     className={`py-2.5 rounded-xl text-[13px] font-medium transition-all border ${
                       !isCustomRelation && formData.relationship === rel
                       ? 'bg-amber-100 border-amber-300 text-amber-800 shadow-sm' 
                       : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'
                     }`}
                   >
                     {rel}
                   </button>
                 ))}
                 
                 {/* Extended Roles (Trigger Modals) */}
                 {EXTENDED_ROLES.map(role => {
                    // Check if current selection roughly matches this role (e.g. "아빠의 친구" matches "친구")
                    const isSelected = formData.relationship?.endsWith(role);
                    const displayText = isSelected ? formData.relationship : `보호자의 ${role}`;

                    return (
                        <button
                            key={role}
                            onClick={() => handleExtendedRoleClick(role)}
                            className={`py-2.5 rounded-xl text-[13px] font-medium transition-all border px-1 truncate ${
                            isSelected
                            ? 'bg-amber-100 border-amber-300 text-amber-800 shadow-sm' 
                            : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'
                            }`}
                        >
                            {displayText}
                        </button>
                    );
                 })}

                 {/* 기타 Button */}
                 <button
                    onClick={handleCustomRelationSelect}
                    className={`py-2.5 rounded-xl text-sm font-medium transition-all border ${
                      isCustomRelation
                      ? 'bg-amber-100 border-amber-300 text-amber-800 shadow-sm' 
                      : 'bg-white border-gray-200 text-gray-400 hover:bg-gray-50'
                    }`}
                  >
                    기타
                  </button>
              </div>
              
              {/* Custom Relationship Input */}
              {isCustomRelation && (
                <div className="animate-fade-in mt-2">
                  <input 
                    type="text" 
                    value={customRelationInput}
                    onChange={(e) => handleCustomRelationChange(e.target.value)}
                    placeholder="직접 입력하세요"
                    className="w-full px-4 py-3 rounded-xl bg-amber-50/50 border border-amber-200 focus:ring-2 focus:ring-amber-500 text-sm outline-none"
                    autoFocus
                  />
                </div>
              )}
              
              <p className="text-[10px] text-gray-400 mt-2 pl-1">* 구성원 모두가 강아지를 함께 케어하는 컨셉입니다.</p>
            </div>

            {/* Residence Status - New Section */}
            <div className="pt-2">
              <label className="block text-lg font-medium text-gray-800 mb-3 leading-snug">
                거주 형태
              </label>
              <div className="flex gap-3">
                 <button 
                   onClick={() => setFormData({...formData, isCoLiving: true})}
                   className={`flex-1 py-4 rounded-2xl font-medium text-sm flex flex-col items-center justify-center gap-1.5 transition-all border-2 ${
                     formData.isCoLiving === true 
                     ? 'bg-amber-50 border-amber-200 text-amber-700 shadow-sm' 
                     : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-50'
                   }`}
                 >
                   <Home size={20} className={formData.isCoLiving === true ? 'text-amber-500' : 'text-gray-300'} />
                   <span>{dogNamesLabel}와(과)<br/>함께 살아요</span>
                 </button>

                 <button 
                   onClick={() => setFormData({...formData, isCoLiving: false})}
                   className={`flex-1 py-4 rounded-2xl font-medium text-sm flex flex-col items-center justify-center gap-1.5 transition-all border-2 ${
                     formData.isCoLiving === false 
                     ? 'bg-gray-100 border-gray-300 text-gray-700 shadow-sm' 
                     : 'bg-white border-gray-100 text-gray-400 hover:bg-gray-50'
                   }`}
                 >
                   <span className="text-xl grayscale opacity-50">🏃</span>
                   <span>함께 살지는<br/>않아요</span>
                 </button>
              </div>
            </div>

            {/* Real Name */}
            <div className="pt-4 border-t border-gray-100">
                  <p className="text-sm font-medium text-gray-700 mb-2">본인 인증 <span className="text-red-500">*</span></p>
                  <button 
                    onClick={handleRealNameAuth}
                    disabled={formData.realNameAuth}
                    className={`w-full py-3 rounded-xl border flex items-center justify-center gap-2 transition-colors ${
                      formData.realNameAuth 
                      ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed' 
                      : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {formData.realNameAuth ? (
                      <>
                        <CheckCircle2 size={18} />
                        인증 완료
                      </>
                    ) : (
                      <>
                        <Smartphone size={18} />
                        휴대폰 본인인증 하기
                      </>
                    )}
                  </button>
            </div>

          </div>
        </div>

        <div className="p-6 bg-white border-t border-gray-100">
          <Button fullWidth size="lg" onClick={handleSubmit}>
            회원가입 완료
          </Button>
        </div>

        {/* Extended Relationship Selection Modal */}
        {showExtendedModal && (
            <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-fade-in" onClick={() => setShowExtendedModal(false)}>
                <div className="bg-white w-full max-w-2xl rounded-t-3xl p-6 shadow-2xl animate-slide-up pb-10" onClick={e => e.stopPropagation()}>
                    <div className="flex justify-between items-center mb-6">
                        <div>
                        <h3 className="text-xl font-bold text-gray-800">누구의 {currentExtendedType}인가요?</h3>
                        <p className="text-gray-500 text-sm">관계를 명확히 해주시면 더 좋아요!</p>
                        </div>
                        <button onClick={() => setShowExtendedModal(false)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                        <X size={20} />
                        </button>
                    </div>

                    <div className="grid grid-cols-4 gap-3">
                        {FAMILY_ROLES.map(role => (
                            <button
                                key={role}
                                onClick={() => confirmExtendedRole(role)}
                                className="py-3.5 rounded-2xl bg-gray-50 text-gray-700 font-medium hover:bg-amber-50 hover:text-amber-700 active:scale-95 transition-all"
                            >
                                {role}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        )}

        {/* Avatar Modal */}
        {showAvatarModal && (
          <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-fade-in" onClick={() => setShowAvatarModal(false)}>
            <div className="bg-white w-full max-w-2xl rounded-t-3xl p-6 shadow-2xl animate-slide-up pb-10" onClick={e => e.stopPropagation()}>
               <div className="flex justify-between items-center mb-6">
                 <div>
                   <h3 className="text-xl font-medium text-gray-800">캐릭터 선택</h3>
                   <p className="text-gray-500 text-sm">자신을 표현할 캐릭터를 선택해주세요!</p>
                 </div>
                 <button onClick={() => setShowAvatarModal(false)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors">
                   <X size={20} />
                 </button>
              </div>
              
              <div className="grid grid-cols-4 gap-4 max-h-[60vh] overflow-y-auto">
                {ownerAvatars.map((avatar) => (
                  <button 
                    key={avatar.id}
                    onClick={() => {
                      setFormData({ ...formData, photoUrl: avatar.src });
                      setShowAvatarModal(false);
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

        {/* Kakao-style Crop Modal with Pinch Zoom */}
        {showCropModal && tempPhotoUrl && (
          <div className="fixed inset-0 z-[60] bg-black flex flex-col animate-fade-in">
             <div className="flex justify-between items-center p-4 text-white z-10">
               <button onClick={() => setShowCropModal(false)} className="text-gray-300 p-2">취소</button>
               <span className="font-medium text-lg">프로필 사진</span>
               <button onClick={confirmCrop} className="text-amber-400 font-bold p-2">완료</button>
             </div>
             
             <div 
               className="flex-1 relative overflow-hidden flex items-center justify-center bg-black touch-none"
               onMouseDown={onMouseDown}
               onMouseMove={onMouseMove}
               onMouseUp={onMouseUp}
               onMouseLeave={onMouseLeave}
               onTouchStart={onTouchStart}
               onTouchMove={onTouchMove}
               onTouchEnd={onTouchEnd}
             >
                {/* The Image Layer */}
                <div className="relative w-full h-full flex items-center justify-center pointer-events-none">
                  <img 
                    ref={imageRef}
                    src={tempPhotoUrl}
                    alt="Crop Target"
                    draggable={false}
                    className="max-w-none max-h-none object-contain transition-none will-change-transform"
                    style={{
                      transform: `translate(${cropPos.x}px, ${cropPos.y}px) scale(${cropZoom})`,
                      width: '100%',
                    }}
                  />
                </div>

                {/* The Mask Layer */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                   <div 
                     className="w-[250px] h-[250px] rounded-full border-2 border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.7)]"
                   ></div>
                </div>
                
                {/* Instruction */}
                <div className="absolute top-10 w-full text-center pointer-events-none text-white/70 text-sm px-4">
                   사진을 드래그하거나 두 손가락으로 확대/축소하세요
                </div>
             </div>

             {/* Footer - Zoom Control */}
             <div className="p-8 bg-black z-10 flex items-center gap-4 pb-12">
               <Minus size={20} className="text-gray-400"/>
               <input 
                 type="range" 
                 min="0.5" 
                 max="3.0" 
                 step="0.01" 
                 value={cropZoom}
                 onChange={(e) => setCropZoom(parseFloat(e.target.value))}
                 className="flex-1 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-amber-500"
               />
               <Plus size={20} className="text-gray-400"/>
             </div>
          </div>
        )}
      </div>
    </>
  );
};
