import React, { useState, useCallback } from 'react';
import ImageUploader from './components/ImageUploader';
import ImageComparator from './components/ImageComparator';
import Chatbot from './components/Chatbot';
import Spinner from './components/Spinner';
import Logo from './components/Logo';
import { generateRedesignedImage, editImageWithPrompt, getChatResponse } from './services/geminiService';
import { DESIGN_STYLES } from './constants';
import { ChatMessage } from './types';

function App() {
  const [originalImageFile, setOriginalImageFile] = useState<File | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [generatedImages, setGeneratedImages] = useState<Record<string, string>>({});
  const [activeStyle, setActiveStyle] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    { role: 'model', content: "Hoş geldiniz! Bir oda fotoğrafı yükleyin, bir stil seçin ve tasarlamaya başlayalım. 'Bir bitki ekle' gibi değişiklikler yapmamı isteyebilir veya 'benzer bir kanepe bul' gibi ürünler arayabilirsiniz." }
  ]);
  
  const handleImageUpload = (file: File) => {
    setOriginalImageFile(file);
    setOriginalImageUrl(URL.createObjectURL(file));
    setError(null);
    setGeneratedImages({});
    setActiveStyle(null);
  };

  const handleStyleSelect = useCallback(async (style: string) => {
    if (!originalImageFile || isLoading) return;
    
    setActiveStyle(style);

    if (generatedImages[style]) {
      return;
    }

    setIsLoading(true);
    setLoadingMessage(`${style} tarzında yeniden tasarlanıyor...`);
    setError(null);
    try {
      const base64Image = await generateRedesignedImage(originalImageFile, style);
      setGeneratedImages(prev => ({ ...prev, [style]: `data:image/png;base64,${base64Image}` }));
    } catch (e) {
      console.error(e);
      setError("Üzgünüm, tasarımı oluşturamadım. Lütfen farklı bir stil veya resim deneyin.");
    } finally {
      setIsLoading(false);
    }
  }, [originalImageFile, isLoading, generatedImages]);

  const handleChatMessage = async (message: string) => {
    if (!activeStyle) return;
    
    const userMessage: ChatMessage = { role: 'user', content: message };
    setChatHistory(prev => [...prev, userMessage]);
    
    const imageEditKeywords = ['yap', 'değiştir', 'ekle', 'kaldır', 'koy', 'yerine', 'çevir', 'make', 'change', 'add', 'remove', 'put', 'replace', 'turn'];
    const isEditRequest = imageEditKeywords.some(keyword => message.toLowerCase().startsWith(keyword));

    if (isEditRequest) {
      setIsLoading(true);
      setLoadingMessage(`Değişikliğiniz uygulanıyor: "${message}"`);
      setError(null);
      try {
        const currentImageBase64 = generatedImages[activeStyle]?.split(',')[1];
        if (!currentImageBase64 || !originalImageFile) throw new Error("No active image to edit.");
        
        const newBase64Image = await editImageWithPrompt(currentImageBase64, originalImageFile.type, message);
        setGeneratedImages(prev => ({ ...prev, [activeStyle]: `data:image/png;base64,${newBase64Image}` }));
        setChatHistory(prev => [...prev, {role: 'model', content: "Tamamdır! Tasarımı değişikliklerinizle güncelledim."}]);
      } catch (e) {
        console.error(e);
        setError("Bu değişikliği uygulayamadım. Lütfen farklı şekilde açıklamayı deneyin.");
        setChatHistory(prev => [...prev, {role: 'model', content: "Üzgünüm, bu değişikliği uygulayamadım. Lütfen farklı şekilde açıklamayı deneyin."}]);
      } finally {
        setIsLoading(false);
      }
    } else {
      setIsChatLoading(true);
      setError(null);
      try {
        const response = await getChatResponse(chatHistory, message);
        setChatHistory(prev => [...prev, response]);
      } catch (e) {
        console.error(e);
        setError("Sohbetle ilgili bir sorun oluştu. Lütfen tekrar deneyin.");
      } finally {
        setIsChatLoading(false);
      }
    }
  };

  const activeGeneratedImage = activeStyle ? generatedImages[activeStyle] : null;

  return (
    <div className="min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-7xl mx-auto">
        <header className="flex items-center justify-between mb-8">
           <div className="flex items-center gap-4">
            <Logo className="h-10 w-10 text-black"/>
            <h1 className="text-2xl sm:text-3xl font-bold text-black">
              İç Mimar
            </h1>
          </div>
        </header>

        <main className="flex flex-col items-center">
          {!originalImageUrl && <ImageUploader onImageUpload={handleImageUpload} isLoading={isLoading} />}
          
          {originalImageUrl && (
            <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 flex flex-col gap-6">
                <div className="relative">
                  {activeGeneratedImage ? (
                    <ImageComparator originalImage={originalImageUrl} generatedImage={activeGeneratedImage} />
                  ) : (
                    <img src={originalImageUrl} alt="Odanız" className="w-full aspect-video object-cover rounded-lg shadow-2xl shadow-neutral-500/20" />
                  )}

                  {isLoading && (
                    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center rounded-lg">
                      <Spinner className="w-12 h-12 text-white" />
                      <p className="mt-4 text-lg font-semibold text-white">{loadingMessage}</p>
                    </div>
                  )}
                </div>
                
                <div>
                   <h3 className="text-xl font-bold mb-3 text-black">Bir Stil Seçin</h3>
                   <div className="flex flex-wrap gap-2">
                      {DESIGN_STYLES.map(style => (
                          <button 
                              key={style} 
                              onClick={() => handleStyleSelect(style)}
                              className={`px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 border-2 ${activeStyle === style ? 'bg-black text-white border-transparent' : 'bg-transparent text-black border-black hover:bg-gray-100'}`}
                          >
                              {style}
                          </button>
                      ))}
                   </div>
                </div>
              </div>

              <div className="lg:col-span-1 h-[75vh]">
                <Chatbot 
                  messages={chatHistory} 
                  onSubmit={handleChatMessage} 
                  isLoading={isChatLoading}
                  isDisabled={!activeStyle}
                />
              </div>
            </div>
          )}
        </main>

        {error && (
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg">
                {error}
            </div>
        )}
      </div>
       <div className="absolute top-0 left-0 -z-10 h-full w-full pointer-events-none">
        <div className="absolute left-0 top-0 h-48 w-48 -translate-x-32 -translate-y-32 rounded-full bg-gray-200/50 blur-2xl"></div>
        <svg
          viewBox="0 0 1024 1024"
          className="absolute left-1/4 top-1/4 -z-10 h-[32rem] w-[32rem] -translate-x-1/2 [mask-image:radial-gradient(closest-side,white,transparent)] sm:left-full sm:-ml-80 lg:left-1/2 lg:ml-0 lg:-translate-x-1/2 lg:translate-y-0"
          aria-hidden="true"
        >
          <circle cx={512} cy={512} r={512} fill="url(#gradient)" fillOpacity="0.7" />
          <defs>
            <radialGradient id="gradient">
              <stop stopColor="#D1D5DB" />
              <stop offset={1} stopColor="#374151" />
            </radialGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
}

export default App;