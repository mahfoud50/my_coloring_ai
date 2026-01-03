
import React, { useState, useEffect } from 'react';
import { TabType, LibraryItem, UserProfile, Language } from './types';
import Sidebar from './components/Sidebar';
import ImageGenerator from './components/ImageGenerator';
import AnimeGenerator from './components/AnimeGenerator';
import StoryAuthor from './components/StoryAuthor';
import PdfTool from './components/PdfTool';
import LibraryView from './components/LibraryView';
import HomeView from './components/HomeView';
import UpscaleTool from './components/UpscaleTool';
import Auth from './components/Auth';
import UserSettingsModal from './components/UserSettingsModal';
import KdpHub from './components/KdpHub';
import BookCreator from './components/BookCreator';
import KnowledgeBase from './components/KnowledgeBase';
import LicenseView from './components/LicenseView';

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
  interface Window {
    // Fix: Made aistudio optional to match potential environmental declarations
    aistudio?: AIStudio;
  }
}

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [library, setLibrary] = useState<LibraryItem[]>([]);
  const [preselectedBookItemId, setPreselectedBookItemId] = useState<string | null>(null);
  const [settingsView, setSettingsView] = useState<{isOpen: boolean, tab: 'profile' | 'password' | 'plan' | 'license'}>({
    isOpen: false,
    tab: 'profile'
  });
  const [needsApiKey, setNeedsApiKey] = useState(false);
  const [user, setUser] = useState<UserProfile>({
    name: '',
    email: '',
    points: 5,
    pointsMax: 5,
    rolloverPoints: 0,
    topupPoints: 0,
    planType: 'Free',
    language: 'en',
    referralCode: '',
    isLoggedIn: false,
    dailyGenerations: 0
  });

  useEffect(() => {
    const saved = localStorage.getItem('creative_studio_lib');
    if (saved) setLibrary(JSON.parse(saved));
    const savedUser = localStorage.getItem('creative_studio_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  useEffect(() => {
    localStorage.setItem('creative_studio_lib', JSON.stringify(library));
    localStorage.setItem('creative_studio_user', JSON.stringify(user));
    
    if (user.isLoggedIn && (user.planType !== 'Free' || user.points >= 100)) {
      checkApiKey();
    }
  }, [library, user]);

  const checkApiKey = async () => {
    try {
      // Fix: Check for aistudio existence before calling methods
      if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setNeedsApiKey(!hasKey);
      }
    } catch (e) {
      console.error("Key selection check failed", e);
    }
  };

  const handleOpenKeySelector = async () => {
    // Fix: Check for aistudio existence before calling methods
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      setNeedsApiKey(false);
    }
  };

  const toggleLanguage = () => {
    setUser(prev => ({ ...prev, language: prev.language === 'en' ? 'ar' : 'en' }));
  };

  const handleAuth = (profile: UserProfile) => {
    setUser(profile);
  };

  const logout = () => {
    setUser(prev => ({ ...prev, isLoggedIn: false }));
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setUser(prev => ({ ...prev, ...updates }));
  };

  const addToLibrary = (item: Omit<LibraryItem, 'id' | 'date'>): string => {
    const newItem: LibraryItem = {
      ...item,
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleDateString(user.language === 'ar' ? 'ar-EG' : 'en-US'),
    };
    setLibrary(prev => [newItem, ...prev]);
    return newItem.id;
  };

  if (!user.isLoggedIn) {
    return <Auth language={user.language} onAuth={handleAuth} />;
  }

  const isHome = activeTab === 'home';

  return (
    <div className={`flex h-screen w-full bg-[#050505] text-white overflow-hidden ${user.language === 'ar' ? 'flex-row-reverse text-right' : 'flex-row'}`} dir={user.language === 'ar' ? 'rtl' : 'ltr'}>
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        onLogout={logout}
        onOpenSettings={(tab) => setSettingsView({ isOpen: true, tab: tab || 'profile' })}
      />
      
      <main className="flex-1 overflow-y-auto custom-scrollbar relative flex flex-col">
        {needsApiKey && (
          <div className="absolute inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-10 text-center">
            <div className="max-w-md space-y-8 animate-fade-in">
              <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto text-yellow-500 border border-yellow-500/30">
                <i className="fa-solid fa-key text-3xl"></i>
              </div>
              <h2 className="text-3xl font-black">Pro Access Requires API Key</h2>
              <p className="text-gray-400 font-medium leading-relaxed">
                To use high-quality Pro models (gemini-3-pro-image-preview), you must select your own paid Google API key. This is a mandatory requirement for Pro features.
              </p>
              <div className="flex flex-col gap-4">
                <button 
                  onClick={handleOpenKeySelector}
                  className="bg-purple-600 py-4 rounded-2xl font-black text-lg shadow-xl shadow-purple-600/20 hover:scale-105 transition-all"
                >
                  Select API Key
                </button>
                <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-xs text-purple-400 font-bold underline">Learn about API billing</a>
              </div>
            </div>
          </div>
        )}

        <div className="absolute top-6 right-8 flex justify-end z-[60] pointer-events-none">
          <button 
            onClick={toggleLanguage}
            className="pointer-events-auto bg-white/5 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 hover:bg-white/10 transition-all flex items-center gap-2 font-bold text-[10px] uppercase tracking-widest"
          >
            {user.language === 'en' ? 'English' : 'العربية'}
          </button>
        </div>

        {isHome ? (
           <HomeView onNavigate={setActiveTab} library={library} user={user} />
        ) : (
          <div className="px-10 py-24 min-h-full">
            {activeTab === 'image-gen' && <ImageGenerator onAddToLibrary={addToLibrary} user={user} />}
            {activeTab === 'anime-gen' && <AnimeGenerator onAddToLibrary={addToLibrary} user={user} />}
            {activeTab === 'story-gen' && (
              <StoryAuthor 
                onAddToLibrary={addToLibrary} 
                user={user} 
                onNavigate={(tab, itemId) => {
                  if (itemId) setPreselectedBookItemId(itemId);
                  setActiveTab(tab);
                }} 
              />
            )}
            {activeTab === 'upscale' && <UpscaleTool onAddToLibrary={addToLibrary} user={user} />}
            {activeTab === 'pdf-tool' && <PdfTool user={user} />}
            {activeTab === 'library-view' && <LibraryView library={library} onRemove={id => setLibrary(l => l.filter(i => i.id !== id))} user={user} />}
            {activeTab === 'kdp-hub' && <KdpHub user={user} />}
            {activeTab === 'book-creator' && (
              <BookCreator 
                user={user} 
                library={library}
                preselectedItemId={preselectedBookItemId}
                onClearPreselection={() => setPreselectedBookItemId(null)}
                onAddToLibrary={addToLibrary} 
              />
            )}
            {activeTab === 'knowledge' && <KnowledgeBase user={user} />}
            {activeTab === 'license' && <LicenseView user={user} />}
          </div>
        )}

        {settingsView.isOpen && (
          <UserSettingsModal 
            user={user} 
            initialTab={settingsView.tab}
            onClose={() => setSettingsView(prev => ({ ...prev, isOpen: false }))} 
            onUpdate={updateProfile}
            onLogout={logout}
          />
        )}
      </main>
    </div>
  );
};

export default App;