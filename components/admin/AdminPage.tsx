
import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/Button';
import { AvatarItem, AppConfig } from '../../types';
import { ArrowLeft, Plus, Trash2, Upload, X, Check, LayoutTemplate, User, Dog, Image as ImageIcon, Store, BookOpen, Users, Home } from 'lucide-react';

interface AdminPageProps {
  onBack: () => void;
  avatars: AvatarItem[];
  setAvatars: React.Dispatch<React.SetStateAction<AvatarItem[]>>;
  ownerAvatars: AvatarItem[];
  setOwnerAvatars: React.Dispatch<React.SetStateAction<AvatarItem[]>>;
  appConfig: AppConfig;
  setAppConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
}

// Helper to resize image (Optimize upload)
const resizeImage = (file: File, maxSize: number = 800): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image();
      img.src = e.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Scale down if larger than maxSize
        if (width > height) {
          if (width > maxSize) {
            height *= maxSize / width;
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width *= maxSize / height;
            height = maxSize;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            // Use PNG to preserve transparency for icons, JPEG for photos
            const mimeType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
            resolve(canvas.toDataURL(mimeType, 0.9));
        } else {
            resolve(img.src);
        }
      };
      img.onerror = () => resolve(e.target?.result as string || '');
    };
    reader.onerror = () => resolve('');
  });
};

export const AdminPage: React.FC<AdminPageProps> = ({ 
  onBack, 
  avatars, 
  setAvatars, 
  ownerAvatars,
  setOwnerAvatars,
  appConfig, 
  setAppConfig 
}) => {
  // Avatar State
  const [activeAvatarTab, setActiveAvatarTab] = useState<'DOG' | 'OWNER'>('DOG');
  const [newImageBase64, setNewImageBase64] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // App Config State (Local state for editing)
  const [editConfig, setEditConfig] = useState<AppConfig>(appConfig);
  const [mainImagePreview, setMainImagePreview] = useState<string>(appConfig.mainImageSrc);
  const [isSaved, setIsSaved] = useState(false);
  const mainImageInputRef = useRef<HTMLInputElement>(null);
  
  // Refs for config images
  const defaultDogImageRef = useRef<HTMLInputElement>(null);
  const defaultOwnerImageRef = useRef<HTMLInputElement>(null);
  
  // Refs for menu icons
  const menuShopsRef = useRef<HTMLInputElement>(null);
  const menuFriendsRef = useRef<HTMLInputElement>(null);
  const menuHomeRef = useRef<HTMLInputElement>(null);
  const menuDiaryRef = useRef<HTMLInputElement>(null);
  const menuFamilyRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (deleteConfirmId) {
      const timer = setTimeout(() => {
        setDeleteConfirmId(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [deleteConfirmId]);

  // --- Avatar Handlers ---
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const resized = await resizeImage(file, 512);
      setNewImageBase64(resized);
    }
  };

  const handleAdd = () => {
    if (!newImageBase64) {
      alert("이미지를 등록해주세요.");
      return;
    }
    const newItem: AvatarItem = {
      id: Date.now().toString(),
      src: newImageBase64,
      label: newLabel || "새 캐릭터"
    };
    
    if (activeAvatarTab === 'DOG') {
      setAvatars(prev => [...prev, newItem]);
    } else {
      setOwnerAvatars(prev => [...prev, newItem]);
    }
    
    setNewImageBase64('');
    setNewLabel('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    
    alert("캐릭터가 추가되었습니다.");
  };

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    e.stopPropagation();

    if (deleteConfirmId === id) {
      if (activeAvatarTab === 'DOG') {
        setAvatars(prev => prev.filter(a => a.id !== id));
      } else {
        setOwnerAvatars(prev => prev.filter(a => a.id !== id));
      }
      setDeleteConfirmId(null);
    } else {
      setDeleteConfirmId(id);
    }
  };

  const clearImage = () => {
    setNewImageBase64('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // --- App Config Handlers ---
  const handleMainImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const resized = await resizeImage(file, 800);
      setMainImagePreview(resized);
      setEditConfig(prev => ({ ...prev, mainImageSrc: resized }));
    }
  };

  const handleDefaultImageChange = async (type: 'DOG' | 'OWNER', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const resized = await resizeImage(file, 512);
      if (type === 'DOG') {
        setEditConfig(prev => ({ ...prev, defaultDogImageSrc: resized }));
      } else {
        setEditConfig(prev => ({ ...prev, defaultOwnerImageSrc: resized }));
      }
    }
  };

  const handleDeleteDefaultImage = (type: 'DOG' | 'OWNER') => {
    if (type === 'DOG') {
      setEditConfig(prev => ({ ...prev, defaultDogImageSrc: undefined }));
    } else {
      setEditConfig(prev => ({ ...prev, defaultOwnerImageSrc: undefined }));
    }
  };

  const handleMenuIconChange = async (key: keyof AppConfig, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Resize to smaller size for icons
      const resized = await resizeImage(file, 256);
      setEditConfig(prev => ({ ...prev, [key]: resized }));
    }
  };

  const handleDeleteMenuIcon = (key: keyof AppConfig) => {
    setEditConfig(prev => ({ ...prev, [key]: undefined }));
  };

  const handleSaveConfig = () => {
    setAppConfig(editConfig);
    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
    }, 2000);
  };

  const currentList = activeAvatarTab === 'DOG' ? avatars : ownerAvatars;

  // Helper for menu items grid
  const renderMenuIconUploader = (label: string, iconKey: keyof AppConfig, ref: React.RefObject<HTMLInputElement>, DefaultIcon: React.ElementType) => {
    const currentSrc = editConfig[iconKey] as string | undefined;
    
    return (
      <div className="bg-gray-50 rounded-xl p-3 flex flex-col items-center justify-between h-full">
         <span className="text-[10px] font-medium text-gray-600 mb-2 text-center">{label}</span>
         
         <div className="relative group cursor-pointer mb-2" onClick={() => ref.current?.click()}>
            <div className="w-12 h-12 rounded-lg bg-white border border-gray-200 flex items-center justify-center overflow-hidden">
               {currentSrc ? (
                 <img src={currentSrc} className="w-full h-full object-cover" alt={label} />
               ) : (
                 <DefaultIcon size={20} className="text-gray-300" />
               )}
            </div>
            <div className="absolute inset-0 bg-black/30 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
               <Upload size={14} className="text-white"/>
            </div>
         </div>
         
         {currentSrc ? (
            <button onClick={() => handleDeleteMenuIcon(iconKey)} className="text-[10px] text-red-500 underline">삭제</button>
         ) : (
            <span className="text-[10px] text-gray-400">기본</span>
         )}
         <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => handleMenuIconChange(iconKey, e)} />
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col animate-fade-in">
      {/* 헤더 */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-500 hover:text-gray-800 transition-colors">
           <ArrowLeft size={24} />
        </button>
        <h1 className="text-lg font-bold text-gray-900">관리자 페이지</h1>
        <div className="w-8" />
      </div>

      <div className="p-6 flex-1 overflow-y-auto pb-20 space-y-8">
        
        {/* Section 1: Main App Config */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
           <h2 className="text-base font-bold text-gray-800 mb-6 flex items-center gap-2 border-b border-gray-100 pb-4">
            <LayoutTemplate size={18} className="text-blue-500"/>
            메인 화면 설정
          </h2>

          <div className="space-y-6">
            {/* Main Image */}
            <div className="flex items-start gap-4">
               <div className="relative group cursor-pointer" onClick={() => mainImageInputRef.current?.click()}>
                 <div className="w-24 h-24 rounded-xl border border-gray-200 bg-white flex items-center justify-center overflow-hidden">
                   <img src={mainImagePreview} className="w-full h-full object-contain" alt="Main Preview" />
                 </div>
                 <div className="absolute inset-0 bg-black/30 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <Upload size={20} className="text-white"/>
                 </div>
               </div>
               <div className="flex-1">
                 <label className="block text-xs font-medium text-gray-500 mb-1">메인 이미지 (쓰다듬는 이미지)</label>
                 <p className="text-xs text-gray-400 mb-2">클릭하여 이미지를 변경하세요.</p>
                 <input 
                   ref={mainImageInputRef}
                   type="file" 
                   accept="image/*"
                   className="hidden"
                   onChange={handleMainImageChange}
                 />
               </div>
            </div>

            {/* Texts */}
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">앱 이름 (타이틀)</label>
              <input 
                type="text" 
                value={editConfig.mainTitle}
                onChange={(e) => setEditConfig({...editConfig, mainTitle: e.target.value})}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-0 focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">부제목 (슬로건)</label>
              <input 
                type="text" 
                value={editConfig.mainSubtitle}
                onChange={(e) => setEditConfig({...editConfig, mainSubtitle: e.target.value})}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 border-0 focus:ring-2 focus:ring-blue-500 text-sm"
              />
            </div>

            {/* Default Profile Images */}
            <div className="border-t border-gray-100 pt-6 mt-2">
               <h3 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                 <ImageIcon size={16} className="text-gray-500"/>
                 기본 프로필 이미지 설정
               </h3>
               
               <div className="grid grid-cols-2 gap-4">
                 {/* Dog Default */}
                 <div className="bg-gray-50 rounded-xl p-4 flex flex-col items-center">
                    <span className="text-xs font-medium text-gray-600 mb-2">강아지 미선택 시</span>
                    <div className="relative group cursor-pointer mb-3" onClick={() => defaultDogImageRef.current?.click()}>
                       <div className="w-16 h-16 rounded-full bg-white border border-gray-200 flex items-center justify-center overflow-hidden">
                          {editConfig.defaultDogImageSrc ? (
                            <img src={editConfig.defaultDogImageSrc} className="w-full h-full object-cover" alt="Default Dog" />
                          ) : (
                            <Dog size={24} className="text-gray-300" />
                          )}
                       </div>
                       <div className="absolute inset-0 bg-black/30 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                         <Upload size={14} className="text-white"/>
                       </div>
                    </div>
                    {editConfig.defaultDogImageSrc ? (
                       <button onClick={() => handleDeleteDefaultImage('DOG')} className="text-[10px] text-red-500 underline">삭제 (기본 아이콘)</button>
                    ) : (
                       <span className="text-[10px] text-gray-400">등록된 이미지 없음</span>
                    )}
                    <input ref={defaultDogImageRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleDefaultImageChange('DOG', e)} />
                 </div>

                 {/* Owner Default */}
                 <div className="bg-gray-50 rounded-xl p-4 flex flex-col items-center">
                    <span className="text-xs font-medium text-gray-600 mb-2">보호자 미선택 시</span>
                    <div className="relative group cursor-pointer mb-3" onClick={() => defaultOwnerImageRef.current?.click()}>
                       <div className="w-16 h-16 rounded-full bg-white border border-gray-200 flex items-center justify-center overflow-hidden">
                          {editConfig.defaultOwnerImageSrc ? (
                            <img src={editConfig.defaultOwnerImageSrc} className="w-full h-full object-cover" alt="Default Owner" />
                          ) : (
                            <User size={24} className="text-gray-300" />
                          )}
                       </div>
                       <div className="absolute inset-0 bg-black/30 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                         <Upload size={14} className="text-white"/>
                       </div>
                    </div>
                    {editConfig.defaultOwnerImageSrc ? (
                       <button onClick={() => handleDeleteDefaultImage('OWNER')} className="text-[10px] text-red-500 underline">삭제 (기본 아이콘)</button>
                    ) : (
                       <span className="text-[10px] text-gray-400">등록된 이미지 없음</span>
                    )}
                    <input ref={defaultOwnerImageRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleDefaultImageChange('OWNER', e)} />
                 </div>
               </div>
            </div>

            {/* Bottom Menu Icons Config */}
            <div className="border-t border-gray-100 pt-6 mt-2">
               <h3 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
                 <Store size={16} className="text-gray-500"/>
                 하단 메뉴 아이콘 설정
               </h3>
               <p className="text-xs text-gray-400 mb-4 -mt-2">
                 이미지 등록 시 자동 최적화되며, 버튼 크기에 맞춰 꽉 차게 보여집니다.
               </p>
               
               <div className="grid grid-cols-5 gap-2">
                  {renderMenuIconUploader("동네 가게", "menuIconShops", menuShopsRef, Store)}
                  {renderMenuIconUploader("동네 친구", "menuIconFriends", menuFriendsRef, Dog)}
                  {renderMenuIconUploader("오늘의 쓰담", "menuIconHome", menuHomeRef, Home)}
                  {renderMenuIconUploader("쓰담 일기", "menuIconDiary", menuDiaryRef, BookOpen)}
                  {renderMenuIconUploader("가족 정보", "menuIconFamily", menuFamilyRef, Users)}
               </div>
            </div>

            <Button 
              fullWidth 
              onClick={handleSaveConfig} 
              size="sm" 
              className={`transition-all duration-300 ${isSaved ? 'bg-green-500 hover:bg-green-600 border-transparent' : 'bg-blue-500 hover:bg-blue-600'}`}
            >
               {isSaved ? (
                 <span className="flex items-center gap-2"><Check size={18} /> 설정 저장 완료!</span>
               ) : (
                 "설정 저장하기"
               )}
            </Button>
          </div>
        </div>


        {/* Section 2: Character Manager */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-base font-bold text-gray-800 mb-6 flex items-center gap-2 border-b border-gray-100 pb-4">
            <Plus size={18} className="text-amber-500"/>
            캐릭터 관리
          </h2>

          {/* Tabs */}
          <div className="flex p-1 bg-gray-100 rounded-xl mb-6">
            <button 
              onClick={() => setActiveAvatarTab('DOG')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                activeAvatarTab === 'DOG' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <Dog size={16} /> 강아지
            </button>
            <button 
              onClick={() => setActiveAvatarTab('OWNER')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                activeAvatarTab === 'OWNER' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'
              }`}
            >
              <User size={16} /> 보호자
            </button>
          </div>
          
          <div className="space-y-4 mb-8">
             {/* 파일 업로드 영역 */}
             <div>
               <label className="block text-xs font-medium text-gray-500 mb-2">
                 {activeAvatarTab === 'DOG' ? '새 강아지 캐릭터 이미지' : '새 보호자 캐릭터 이미지'}
               </label>
               
               {!newImageBase64 ? (
                 <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-32 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-amber-400 hover:bg-amber-50 transition-all group"
                 >
                   <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-2 group-hover:bg-white text-gray-400 group-hover:text-amber-500 transition-colors">
                      <Upload size={20} />
                   </div>
                   <span className="text-xs text-gray-400 font-medium group-hover:text-amber-600">이미지 업로드 (클릭)</span>
                 </div>
               ) : (
                 <div className="relative w-32 h-32 mx-auto bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-center">
                    <img 
                      src={newImageBase64} 
                      alt="Preview" 
                      className="w-full h-full object-contain p-2" 
                    />
                    <button 
                      onClick={clearImage}
                      className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-md hover:bg-red-600 transition-colors z-10"
                    >
                      <X size={14} />
                    </button>
                 </div>
               )}
               
               <input 
                 ref={fileInputRef}
                 type="file" 
                 accept="image/*"
                 className="hidden"
                 onChange={handleFileChange}
               />
             </div>

             <div>
               <label className="block text-xs font-medium text-gray-500 mb-1">라벨 (관리용)</label>
               <input 
                 type="text" 
                 className="w-full px-4 py-3 rounded-xl bg-gray-50 border-0 focus:ring-2 focus:ring-amber-500 text-sm"
                 placeholder="예: 리트리버, 중년 남성"
                 value={newLabel}
                 onChange={e => setNewLabel(e.target.value)}
               />
             </div>

             <Button fullWidth onClick={handleAdd} size="sm" disabled={!newImageBase64} className={!newImageBase64 ? 'opacity-50 cursor-not-allowed' : ''}>
               {activeAvatarTab === 'DOG' ? '강아지 캐릭터 추가' : '보호자 캐릭터 추가'}
             </Button>
          </div>

          {/* 리스트 */}
          <h3 className="text-sm font-bold text-gray-800 mb-4 px-1">
             등록된 {activeAvatarTab === 'DOG' ? '강아지' : '보호자'} 캐릭터 ({currentList.length})
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {currentList.map((avatar) => {
              const isConfirming = deleteConfirmId === avatar.id;
              return (
                <div key={avatar.id} className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm flex flex-col items-center justify-center relative aspect-square transition-all">
                  <img src={avatar.src} alt={avatar.label} className="w-14 h-14 object-contain mb-2" />
                  <span className="text-[10px] text-gray-400 font-medium truncate w-full text-center px-1">{avatar.label}</span>
                  
                  <button 
                    type="button"
                    onClick={(e) => handleDeleteClick(e, avatar.id)}
                    className={`absolute top-1 right-1 w-10 h-10 flex items-center justify-center rounded-full transition-all z-50 shadow-md cursor-pointer border ${
                      isConfirming 
                      ? 'bg-red-500 border-red-500 text-white scale-110 ring-4 ring-red-100' 
                      : 'bg-white border-gray-200 text-gray-500 hover:bg-red-50 hover:text-red-500 hover:border-red-200'
                    }`}
                    title={isConfirming ? "확인 (삭제하려면 클릭)" : "삭제"}
                  >
                    {isConfirming ? <Check size={18} /> : <Trash2 size={16} />}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};
