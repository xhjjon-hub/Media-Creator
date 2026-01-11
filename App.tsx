import React, { useState } from 'react';
import { AspectRatio, ImageStyle, GeneratedAsset, GenerationConfig, UploadedMaterial } from './types';
import { analyzeAndPlanScenes, generateSceneImage, generateSceneVideo } from './services/geminiService';
import { Spinner } from './components/Spinner';

// --- Icons ---
const UploadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
  </svg>
);
const PhotoIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);
const DocumentIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
    </svg>
);
const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);
const FileTextIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);
const ImageIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);
const PdfIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
  </svg>
);
const RefreshIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
  </svg>
);
const VideoIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);
const PlayIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
  </svg>
);

const App: React.FC = () => {
  // --- State ---
  const [inputText, setInputText] = useState<string>('');
  const [uploadedFiles, setUploadedFiles] = useState<UploadedMaterial[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const [config, setConfig] = useState<GenerationConfig>({
    aspectRatio: AspectRatio.Landscape,
    style: ImageStyle.Photorealistic,
    imageCount: 4,
  });

  const [assets, setAssets] = useState<GeneratedAsset[]>([]);

  // --- Helpers ---
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const fileToText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsText(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  // --- Handlers ---

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles: UploadedMaterial[] = [];
      
      for (let i = 0; i < e.target.files.length; i++) {
        const file = e.target.files[i];
        const id = Math.random().toString(36).substring(7);

        try {
          if (file.type.startsWith('image/')) {
            const base64Data = await fileToBase64(file);
            const rawBase64 = base64Data.split(',')[1];
            newFiles.push({
              id,
              type: 'image',
              name: file.name,
              data: rawBase64,
              mimeType: file.type
            });
          } else if (file.type === 'application/pdf') {
             const base64Data = await fileToBase64(file);
             const rawBase64 = base64Data.split(',')[1];
             newFiles.push({
               id,
               type: 'pdf',
               name: file.name,
               data: rawBase64,
               mimeType: file.type
             });
          } else {
            const textData = await fileToText(file);
            newFiles.push({
              id,
              type: 'text',
              name: file.name,
              data: textData
            });
          }
        } catch (err) {
          console.error(`Error reading file ${file.name}`, err);
          alert(`读取文件失败: ${file.name}`);
        }
      }
      
      setUploadedFiles(prev => [...prev, ...newFiles]);
      e.target.value = '';
    }
  };

  const removeFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  // Regenerate Image Logic
  const handleRegenerateImage = async (id: number) => {
    const assetIndex = assets.findIndex(a => a.id === id);
    if (assetIndex === -1) return;
    const asset = assets[assetIndex];

    setAssets(prev => {
      const next = [...prev];
      next[assetIndex] = { ...next[assetIndex], status: 'generating', errorMsg: undefined, videoUrl: undefined, videoStatus: 'idle' };
      return next;
    });

    try {
      const base64Image = await generateSceneImage(asset.visualDescription, config.aspectRatio);
      setAssets(prev => {
        const next = [...prev];
        next[assetIndex] = { ...next[assetIndex], status: 'completed', imageUrl: base64Image };
        return next;
      });
    } catch (e: any) {
      setAssets(prev => {
        const next = [...prev];
        next[assetIndex] = { ...next[assetIndex], status: 'error', errorMsg: e.message || "Regeneration failed" };
        return next;
      });
    }
  };

  // Generate Video Logic
  const handleGenerateVideo = async (id: number) => {
    const assetIndex = assets.findIndex(a => a.id === id);
    if (assetIndex === -1) return;
    const asset = assets[assetIndex];

    // Check for Paid API Key selection (Required for Veo)
    const aiStudio = (window as any).aistudio;
    if (aiStudio && aiStudio.hasSelectedApiKey) {
      const hasKey = await aiStudio.hasSelectedApiKey();
      if (!hasKey) {
        if (aiStudio.openSelectKey) {
          await aiStudio.openSelectKey();
          // We assume user selects key. If not, next call might fail or succeed depending on logic.
          // Re-checking or proceeding.
        }
      }
    }

    if (!asset.imageUrl) {
      alert("请先等待图片生成完成");
      return;
    }

    setAssets(prev => {
      const next = [...prev];
      next[assetIndex] = { ...next[assetIndex], videoStatus: 'generating', videoErrorMsg: undefined };
      return next;
    });

    try {
      // Extract raw base64
      const base64Data = asset.imageUrl.split(',')[1];
      const mimeType = asset.imageUrl.split(';')[0].split(':')[1];
      
      const videoUrl = await generateSceneVideo(asset.visualDescription, base64Data, mimeType);

      setAssets(prev => {
        const next = [...prev];
        next[assetIndex] = { ...next[assetIndex], videoStatus: 'completed', videoUrl: videoUrl };
        return next;
      });
    } catch (e: any) {
      setAssets(prev => {
        const next = [...prev];
        next[assetIndex] = { ...next[assetIndex], videoStatus: 'error', videoErrorMsg: e.message || "Video generation failed" };
        return next;
      });
    }
  };

  const handleStartGeneration = async () => {
    if (!inputText.trim() && uploadedFiles.length === 0) {
      alert("请至少输入一些文本或上传一个文件。");
      return;
    }

    setIsAnalyzing(true);
    setAssets([]);

    try {
      const plan = await analyzeAndPlanScenes(uploadedFiles, inputText, {
        count: config.imageCount,
        style: config.style
      });

      const initialAssets: GeneratedAsset[] = plan.map(p => ({
        ...p,
        status: 'pending',
        videoStatus: 'idle'
      }));
      setAssets(initialAssets);
      setIsAnalyzing(false);

      processGenerationQueue(initialAssets, config.aspectRatio);

    } catch (error: any) {
      console.error("Analysis failed", error);
      setIsAnalyzing(false);
      alert(`分析失败: ${error.message || '请检查网络或API Key'}`);
    }
  };

  const processGenerationQueue = async (items: GeneratedAsset[], ratio: AspectRatio) => {
    const newAssets = [...items];

    for (let i = 0; i < newAssets.length; i++) {
      setAssets(current => {
        const updated = [...current];
        updated[i].status = 'generating';
        return updated;
      });

      try {
        const base64Image = await generateSceneImage(newAssets[i].visualDescription, ratio);
        
        setAssets(current => {
          const updated = [...current];
          updated[i].status = 'completed';
          updated[i].imageUrl = base64Image;
          return updated;
        });
      } catch (e: any) {
        setAssets(current => {
          const updated = [...current];
          updated[i].status = 'error';
          updated[i].errorMsg = e.message || "Generation failed";
          return updated;
        });
      }
    }
  };

  const handleDownloadReport = () => {
    const reportObj = {
      project: "VisualNarrative 备案记录",
      date: new Date().toLocaleString('zh-CN'),
      config: config,
      materials: uploadedFiles.map(f => ({ name: f.name, type: f.type })),
      scenes: assets.map(a => ({
        sceneId: a.id,
        sourceReference: a.sourceSegment,
        generatedPrompt: a.visualDescription,
        designRationale: a.rationale,
        status: a.status,
        imageUrl: a.imageUrl ? "Base64 Image Data Included" : "N/A",
        videoUrl: a.videoUrl || "N/A"
      }))
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reportObj, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `备案记录_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  // Helper component for tabs in card
  const [activeTab, setActiveTab] = useState<Record<number, 'image' | 'video'>>({});

  const toggleTab = (id: number, tab: 'image' | 'video') => {
    setActiveTab(prev => ({ ...prev, [id]: tab }));
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-900 text-slate-100 font-sans">
      
      {/* Sidebar / Controls */}
      <aside className="w-full md:w-1/3 lg:w-1/4 bg-slate-800 border-r border-slate-700 flex flex-col h-screen sticky top-0 overflow-y-auto">
        <div className="p-6 border-b border-slate-700">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
            VisualNarrative
          </h1>
          <p className="text-xs text-slate-400 mt-1">AI 智能图文内容创作</p>
        </div>

        <div className="p-6 flex-1 space-y-8">
          
          {/* Section 1: Upload */}
          <section className="space-y-3">
            <h2 className="text-sm uppercase tracking-wider text-slate-400 font-semibold">1. 素材上传</h2>
            
            {/* Text Input */}
            <div className="relative">
              <textarea
                className="w-full h-24 bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all outline-none resize-none placeholder-slate-600"
                placeholder="在此输入文案、脚本或故事梗概..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
            </div>
            
            {/* File Upload Button */}
            <label className="flex items-center justify-center gap-2 cursor-pointer bg-slate-700 hover:bg-slate-600 text-slate-200 py-3 px-4 rounded-lg transition-colors text-sm w-full border border-slate-600 border-dashed hover:border-slate-500 relative">
              <UploadIcon />
              <span>添加文件 (图片/PDF/文本)</span>
              <input 
                type="file" 
                multiple 
                accept="image/*,application/pdf,.txt,.md,.json,.csv"
                onChange={handleFileUpload} 
                className="sr-only" 
              />
            </label>

            {/* File List */}
            {uploadedFiles.length > 0 && (
              <div className="space-y-2 mt-2">
                <p className="text-xs text-slate-500">已添加的文件:</p>
                <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                  {uploadedFiles.map((file) => (
                    <div key={file.id} className="flex items-center justify-between bg-slate-900/50 p-2 rounded text-xs border border-slate-700/50">
                      <div className="flex items-center gap-2 truncate">
                        <span className="text-indigo-400">
                          {file.type === 'image' ? <ImageIcon /> : file.type === 'pdf' ? <PdfIcon /> : <FileTextIcon />}
                        </span>
                        <span className="truncate max-w-[150px]" title={file.name}>{file.name}</span>
                      </div>
                      <button 
                        onClick={() => removeFile(file.id)}
                        className="text-slate-500 hover:text-red-400 p-1"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Section 2: Config */}
          <section className="space-y-4">
            <h2 className="text-sm uppercase tracking-wider text-slate-400 font-semibold">2. 生成配置</h2>
            
            {/* Style */}
            <div>
              <label className="block text-xs text-slate-400 mb-1">视觉风格</label>
              <select
                className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm focus:ring-1 focus:ring-indigo-500 outline-none"
                value={config.style}
                onChange={(e) => setConfig({ ...config, style: e.target.value as ImageStyle })}
              >
                {Object.values(ImageStyle).map((style) => (
                  <option key={style} value={style}>{style}</option>
                ))}
              </select>
            </div>

            {/* Ratio */}
            <div>
              <label className="block text-xs text-slate-400 mb-1">画面比例</label>
              <div className="grid grid-cols-3 gap-2">
                {Object.values(AspectRatio).map((ratio) => (
                  <button
                    key={ratio}
                    onClick={() => setConfig({ ...config, aspectRatio: ratio })}
                    className={`text-xs py-2 px-1 rounded border transition-colors ${
                      config.aspectRatio === ratio
                        ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm'
                        : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            {/* Count */}
            <div>
              <label className="flex justify-between text-xs text-slate-400 mb-1">
                <span>图片数量</span>
                <span className="text-indigo-400 font-bold">{config.imageCount} 张</span>
              </label>
              <input
                type="range"
                min="1"
                max="8"
                step="1"
                value={config.imageCount}
                onChange={(e) => setConfig({ ...config, imageCount: parseInt(e.target.value) })}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:accent-indigo-400"
              />
            </div>
          </section>

          {/* Generate Button */}
          <div className="pt-4 border-t border-slate-700">
            <button
              onClick={handleStartGeneration}
              disabled={isAnalyzing || (!inputText.trim() && uploadedFiles.length === 0) || assets.some(a => a.status === 'generating')}
              className={`w-full py-3 rounded-lg font-semibold shadow-lg transition-all flex justify-center items-center gap-2 ${
                isAnalyzing || assets.some(a => a.status === 'generating')
                  ? 'bg-indigo-900/50 text-indigo-300 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white hover:shadow-indigo-500/25'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <Spinner size="sm" /> <span>正在分析素材...</span>
                </>
              ) : assets.some(a => a.status === 'generating') ? (
                <>
                   <Spinner size="sm" /> <span>正在绘制图片...</span>
                </>
              ) : (
                <>
                  <PhotoIcon /> <span>开始生成</span>
                </>
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content / Gallery */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto h-screen">
        <div className="max-w-6xl mx-auto">
          
          <header className="flex justify-between items-center mb-8">
            <div>
              <h2 className="text-2xl font-bold text-white">项目工作区</h2>
              <p className="text-slate-400 text-sm mt-1">
                {assets.length > 0 ? `已生成 ${assets.length} 个场景。` : '请上传素材以开始创作。'}
              </p>
            </div>
            {assets.length > 0 && (
              <button 
                onClick={handleDownloadReport}
                className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-sm transition-colors text-indigo-300 hover:text-indigo-200"
              >
                <DocumentIcon />
                下载备案记录 (JSON)
              </button>
            )}
          </header>

          {/* Empty State */}
          {assets.length === 0 && !isAnalyzing && (
            <div className="border-2 border-dashed border-slate-700 rounded-2xl h-96 flex flex-col items-center justify-center text-slate-500 bg-slate-800/20">
              <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4 text-slate-400">
                <PhotoIcon />
              </div>
              <p className="font-medium text-slate-300">准备就绪</p>
              <p className="text-sm mt-2 max-w-xs text-center text-slate-500">在左侧配置参数，上传图片或文本，点击生成开始创作。</p>
            </div>
          )}

          {/* Analyzing State */}
          {isAnalyzing && (
             <div className="flex flex-col items-center justify-center h-96 space-y-4">
                <Spinner size="lg" />
                <p className="text-indigo-400 animate-pulse font-medium">AI 正在解构素材并规划分镜...</p>
             </div>
          )}

          {/* Results Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-8 pb-12">
            {assets.map((asset) => {
              const currentTab = activeTab[asset.id] || 'image';
              
              return (
                <div key={asset.id} className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-xl flex flex-col hover:border-slate-600 transition-colors">
                  
                  {/* Header: Source Segment (Provenance) */}
                  <div className="p-4 bg-slate-800 border-b border-slate-700/50 flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-mono bg-slate-700 text-slate-300 px-2 py-0.5 rounded">
                          场景 {asset.id}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded ${
                          asset.status === 'completed' ? 'bg-green-900/30 text-green-400' :
                          asset.status === 'error' ? 'bg-red-900/30 text-red-400' :
                          'bg-amber-900/30 text-amber-400'
                        }`}>
                          {asset.status === 'completed' ? '完成' : 
                           asset.status === 'generating' ? '生成中' :
                           asset.status === 'error' ? '失败' : '等待中'}
                        </span>
                      </div>
                      <div className="text-sm text-slate-300 italic line-clamp-2 pl-3 border-l-2 border-indigo-500/30">
                        "{asset.sourceSegment}"
                      </div>
                    </div>
                  </div>

                  {/* Tabs (If video exists or is generating) */}
                  {(asset.videoStatus !== 'idle' || asset.videoUrl) && (
                     <div className="flex border-b border-slate-700/50">
                       <button 
                         onClick={() => toggleTab(asset.id, 'image')}
                         className={`flex-1 py-2 text-xs font-medium text-center transition-colors ${currentTab === 'image' ? 'bg-slate-700/50 text-white border-b-2 border-indigo-500' : 'text-slate-500 hover:text-slate-300'}`}
                       >
                         图片视图
                       </button>
                       <button 
                         onClick={() => toggleTab(asset.id, 'video')}
                         className={`flex-1 py-2 text-xs font-medium text-center transition-colors ${currentTab === 'video' ? 'bg-slate-700/50 text-white border-b-2 border-indigo-500' : 'text-slate-500 hover:text-slate-300'}`}
                       >
                         {asset.videoStatus === 'generating' ? '生成视频中...' : '视频视图'}
                       </button>
                     </div>
                  )}

                  {/* Content Area */}
                  <div className="relative bg-black/40 min-h-[300px] flex items-center justify-center group">
                    
                    {/* Image View */}
                    {currentTab === 'image' && (
                      <>
                        {asset.status === 'completed' && asset.imageUrl ? (
                          <>
                            <img 
                              src={asset.imageUrl} 
                              alt={`Scene ${asset.id}`} 
                              className="w-full h-auto object-contain max-h-[500px]"
                            />
                            
                            {/* Toolbar Overlay */}
                            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => handleRegenerateImage(asset.id)}
                                className="bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 transition-all shadow-lg hover:scale-105"
                              >
                                <RefreshIcon /> 重新生成
                              </button>
                              
                              <button 
                                onClick={() => {
                                  toggleTab(asset.id, 'video'); // switch to video tab immediately
                                  handleGenerateVideo(asset.id);
                                }}
                                disabled={asset.videoStatus === 'generating' || asset.videoStatus === 'completed'}
                                className={`backdrop-blur-md border border-white/20 px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 transition-all shadow-lg hover:scale-105 ${
                                  asset.videoStatus === 'completed' 
                                  ? 'bg-green-600/80 text-white' 
                                  : 'bg-indigo-600/80 hover:bg-indigo-600 text-white'
                                }`}
                              >
                                {asset.videoStatus === 'completed' ? (
                                  <> <PlayIcon /> 已生成视频 </>
                                ) : (
                                  <> <VideoIcon /> 生成5s视频 </>
                                )}
                              </button>
                              
                               <a href={asset.imageUrl} download={`scene_${asset.id}.png`} className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white px-3 py-1.5 rounded-full text-xs font-medium">
                                 下载
                               </a>
                            </div>
                          </>
                        ) : asset.status === 'error' ? (
                           <div className="text-red-400 flex flex-col items-center p-4 text-center">
                             <span className="text-2xl mb-2">⚠️</span>
                             <span>图片生成失败</span>
                             {asset.errorMsg && <span className="text-xs text-red-500/70 mt-1 max-w-[200px] break-words">{asset.errorMsg}</span>}
                             <button 
                                onClick={() => handleRegenerateImage(asset.id)}
                                className="mt-4 bg-slate-700 hover:bg-slate-600 text-white px-3 py-1 rounded text-xs flex items-center gap-1"
                              >
                                <RefreshIcon /> 重试
                              </button>
                           </div>
                        ) : (
                          <div className="flex flex-col items-center text-slate-500">
                             <Spinner size="md" />
                             <span className="mt-2 text-xs">AI 正在绘制中...</span>
                          </div>
                        )}
                      </>
                    )}

                    {/* Video View */}
                    {currentTab === 'video' && (
                       <div className="w-full h-full min-h-[300px] flex items-center justify-center bg-black/60">
                         {asset.videoStatus === 'completed' && asset.videoUrl ? (
                           <div className="w-full flex flex-col items-center">
                             <video 
                               src={asset.videoUrl} 
                               controls 
                               autoPlay 
                               loop 
                               className="w-full max-h-[500px]"
                             />
                             <div className="w-full p-2 flex justify-center bg-black">
                               <a href={asset.videoUrl} download={`scene_${asset.id}.mp4`} className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
                                 下载视频 (.mp4)
                               </a>
                             </div>
                           </div>
                         ) : asset.videoStatus === 'generating' ? (
                           <div className="flex flex-col items-center text-indigo-400">
                             <Spinner size="md" />
                             <span className="mt-3 text-sm font-medium">正在生成视频 (约需1-2分钟)...</span>
                             <span className="text-xs text-slate-500 mt-1">请勿关闭页面</span>
                           </div>
                         ) : asset.videoStatus === 'error' ? (
                           <div className="text-red-400 flex flex-col items-center p-4 text-center">
                             <span className="text-2xl mb-2">🎬</span>
                             <span>视频生成失败</span>
                             <span className="text-xs text-red-500/70 mt-1 max-w-[200px] break-words">{asset.videoErrorMsg}</span>
                             <button 
                               onClick={() => handleGenerateVideo(asset.id)}
                               className="mt-4 bg-slate-700 hover:bg-slate-600 text-white px-3 py-1 rounded text-xs"
                             >
                               重试
                             </button>
                           </div>
                         ) : (
                           <div className="text-slate-500 text-xs">
                             点击"生成视频"按钮开始
                           </div>
                         )}
                       </div>
                    )}
                  </div>

                  {/* Footer: Rationale & Prompt */}
                  <div className="p-4 bg-slate-900/50 flex-1 border-t border-slate-700/50">
                     <div className="mb-3">
                       <h4 className="text-xs font-semibold text-indigo-400 uppercase tracking-wide mb-1 flex items-center gap-1">
                         <span>✨ AI 设计理念</span>
                       </h4>
                       <p className="text-xs text-slate-400 leading-relaxed">{asset.rationale}</p>
                     </div>
                     
                     <details className="group/details">
                        <summary className="text-xs text-slate-500 cursor-pointer hover:text-slate-300 transition-colors list-none flex items-center gap-1">
                          <svg className="w-4 h-4 transition-transform group-open/details:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                          查看 Prompt (英文)
                        </summary>
                        <div className="mt-2 p-3 bg-black/30 rounded border border-slate-700/50 text-xs font-mono text-slate-400 select-all break-words">
                          {asset.visualDescription}
                        </div>
                     </details>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;