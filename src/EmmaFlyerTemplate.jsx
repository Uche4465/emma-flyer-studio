import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Settings, Image as ImageIcon, Type, Layout, CheckCircle2, Moon, Sun, Sliders, Palette, Layers, Upload, Trash2, GripHorizontal, Globe, RefreshCw, MousePointer2, Sparkles, Loader2, Clock, Shield, Check, Download, Undo2, Redo2 } from 'lucide-react';
import html2canvas from 'html2canvas-pro';

// --- PREMIUM BRAND COLORS ---
const BRAND_COLORS = [
  { id: 'default', name: 'Theme Default', class: '', style: {} },
  { id: 'emma-orange', name: 'Emma Orange', class: '', style: { color: '#F06522' } },
  { id: 'sunburst', name: 'Sunburst Gold', class: '', style: { color: '#F97316' } },
  { id: 'rose-gold', name: 'Rose Gold', class: '', style: { color: '#f0a080' } },
  { id: 'pure-white', name: 'Pure White', class: 'text-white', style: {} },
  { id: 'slate-dark', name: 'Dark Slate', class: 'text-slate-900', style: {} },
  { id: 'cream', name: 'Soft Cream', class: '', style: { color: '#FCF5F0' } },
];

// --- DRAGGABLE & RESIZABLE WRAPPER COMPONENT ---
const DraggableItem = ({ id, x, y, scale = 1, baseZIndex = 20, isSelected, onSelect, onMove, onResize, onDragEnd, children }) => {
  const positionRef = useRef({ x, y });
  const scaleRef = useRef(scale);
  // Keep refs in sync with prop changes (fixes items disappearing after layout switch or undo)
  useEffect(() => { positionRef.current = { x, y }; }, [x, y]);
  useEffect(() => { scaleRef.current = scale; }, [scale]);
  const handlePointerDown = (e) => {
    e.stopPropagation(); onSelect(id);
    const startX = e.clientX, startY = e.clientY;
    const startPosX = positionRef.current.x, startPosY = positionRef.current.y;
    const handlePointerMove = (moveEvent) => {
      positionRef.current = { x: startPosX + (moveEvent.clientX - startX), y: startPosY + (moveEvent.clientY - startY) };
      onMove(id, positionRef.current.x, positionRef.current.y);
    };
    const handlePointerUp = () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerup', handlePointerUp);
      if (onDragEnd) onDragEnd();
    };
    document.addEventListener('pointermove', handlePointerMove); document.addEventListener('pointerup', handlePointerUp);
  };
  const handleResizeDown = (e) => {
    e.stopPropagation(); onSelect(id);
    const startX = e.clientX, startScale = scaleRef.current;
    const handlePointerMove = (moveEvent) => { const newScale = Math.max(0.2, startScale + (moveEvent.clientX - startX) * 0.008); scaleRef.current = newScale; onResize(id, newScale); };
    const handlePointerUp = () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerup', handlePointerUp);
      if (onDragEnd) onDragEnd();
    };
    document.addEventListener('pointermove', handlePointerMove); document.addEventListener('pointerup', handlePointerUp);
  };
  return (
    <div style={{ position: 'absolute', left: x, top: y, zIndex: isSelected ? baseZIndex + 30 : baseZIndex }} onPointerDown={handlePointerDown} className={`group ${isSelected ? 'cursor-move' : 'cursor-pointer hover:opacity-90'}`}>
      <div className={`absolute -inset-3 border-2 border-[#F06522] border-dashed rounded-lg transition-opacity ${isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'} pointer-events-none`}></div>
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left' }}>{children}</div>
      {isSelected && (<div onPointerDown={handleResizeDown} className="absolute -bottom-4 -right-4 w-6 h-6 bg-[#F06522] rounded-full shadow-lg border-[3px] border-white cursor-se-resize flex items-center justify-center z-50 hover:scale-110 transition-transform"></div>)}
    </div>
  );
};

export default function EmmaFlyerTemplate() {
  const [activeTab, setActiveTab] = useState('content');
  const [theme, setTheme] = useState('dark');
  const [activeLayout, setActiveLayout] = useState('v1');
  const [selectedElementId, setSelectedElementId] = useState(null);
  const [tagline, setTagline] = useState('OCT 28');
  const [headline, setHeadline] = useState('CHURCH\nConference');
  const [headlineColor, setHeadlineColor] = useState('default');
  const [highlightWord, setHighlightWord] = useState('Conference');
  const [subtext, setSubtext] = useState('Church Name, Street Address, Your Town\nLorem ipsum dolor sit amet, consectetur adipiscing elit.');
  const [features, setFeatures] = useState('247+ Projects, 5-Star Rated, USA & Global');
  const [ctaText, setCtaText] = useState('SPEAKERS: JACK WHITE');
  const [websiteUrl, setWebsiteUrl] = useState('emma-creatives.com');
  const [fontFamily, setFontFamily] = useState('Outfit');
  const [headlineSize, setHeadlineSize] = useState(56);
  const [subtextSize, setSubtextSize] = useState(18);
  const [urlSize, setUrlSize] = useState(14);
  const [tornColorTop, setTornColorTop] = useState('#F06522');
  const [tornColorBottom, setTornColorBottom] = useState('#8a2a00');
  const [edgeStyle, setEdgeStyle] = useState('torn');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiError, setAiError] = useState('');
  const [loadingText, setLoadingText] = useState('Drafting Copy...');

  const INITIAL_POS_V1 = { logo:{x:48,y:48,scale:1}, tagline:{x:460,y:60,scale:1}, headline:{x:48,y:160,scale:1}, subtext:{x:48,y:320,scale:1}, features:{x:48,y:430,scale:1}, cta:{x:48,y:580,scale:1}, website:{x:380,y:590,scale:1} };
  const INITIAL_POS_V2 = { logo:{x:550,y:30,scale:0.9}, tagline:{x:40,y:50,scale:0.9}, headline:{x:40,y:80,scale:1.1}, subtext:{x:40,y:240,scale:0.85}, features:{x:40,y:330,scale:0.9}, cta:{x:260,y:530,scale:0.9}, website:{x:430,y:620,scale:0.8} };
  const INITIAL_POS_V3 = { logo:{x:305,y:40,scale:0.9}, tagline:{x:275,y:100,scale:0.9}, headline:{x:125,y:130,scale:1.15}, subtext:{x:80,y:430,scale:0.9}, features:{x:110,y:500,scale:0.85}, cta:{x:260,y:560,scale:0.9}, website:{x:280,y:640,scale:0.8} };
  const INITIAL_POS_V4 = { logo:{x:550,y:40,scale:0.9}, tagline:{x:40,y:40,scale:1.2}, headline:{x:60,y:340,scale:1.2}, subtext:{x:100,y:560,scale:0.9}, features:{x:800,y:800,scale:0}, cta:{x:220,y:490,scale:1}, website:{x:240,y:640,scale:0.8} };

  const CLIP_PATHS = {
    torn: 'polygon(0% 12%, 3% 6%, 6% 15%, 9% 5%, 12% 14%, 15% 8%, 18% 17%, 21% 7%, 24% 13%, 27% 5%, 30% 16%, 33% 9%, 36% 15%, 39% 6%, 42% 14%, 45% 8%, 48% 17%, 51% 5%, 54% 15%, 57% 9%, 60% 16%, 63% 6%, 66% 14%, 69% 8%, 72% 17%, 75% 7%, 78% 15%, 81% 9%, 84% 18%, 87% 6%, 90% 14%, 93% 8%, 96% 16%, 100% 10%, 100% 100%, 0% 100%)',
    slantRight: 'polygon(0% 15%, 100% 0%, 100% 100%, 0% 100%)',
    slantLeft: 'polygon(0% 0%, 100% 15%, 100% 100%, 0% 100%)',
    arrowDown: 'polygon(0% 0%, 50% 15%, 100% 0%, 100% 100%, 0% 100%)',
    arrowUp: 'polygon(0% 15%, 50% 0%, 100% 15%, 100% 100%, 0% 100%)',
    straight: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)'
  };

  const [corePositions, setCorePositions] = useState(INITIAL_POS_V4);
  const [bgImage, setBgImage] = useState(null);
  const [bgImageBottom, setBgImageBottom] = useState(null);
  const [logoImage, setLogoImage] = useState(null);
  const [elements, setElements] = useState([]);
  const [isExporting, setIsExporting] = useState(false);
  const [notification, setNotification] = useState(null);
  const [exportedImage, setExportedImage] = useState(null);

  // Background image positioning & zoom
  const [bgTopX, setBgTopX] = useState(50);
  const [bgTopY, setBgTopY] = useState(50);
  const [bgTopZoom, setBgTopZoom] = useState(100);
  const [bgBottomX, setBgBottomX] = useState(50);
  const [bgBottomY, setBgBottomY] = useState(50);
  const [bgBottomZoom, setBgBottomZoom] = useState(100);

  // --- UNDO / REDO HISTORY SYSTEM ---
  const MAX_HISTORY = 40;
  const getSnapshot = useCallback(() => ({
    corePositions: JSON.parse(JSON.stringify(corePositions)),
    elements: JSON.parse(JSON.stringify(elements)),
    tagline, headline, headlineColor, highlightWord, subtext, features, ctaText, websiteUrl,
    fontFamily, headlineSize, subtextSize, urlSize,
    tornColorTop, tornColorBottom, edgeStyle, theme, activeLayout,
    bgTopX, bgTopY, bgTopZoom, bgBottomX, bgBottomY, bgBottomZoom,
  }), [corePositions, elements, tagline, headline, headlineColor, highlightWord, subtext, features, ctaText, websiteUrl, fontFamily, headlineSize, subtextSize, urlSize, tornColorTop, tornColorBottom, edgeStyle, theme, activeLayout, bgTopX, bgTopY, bgTopZoom, bgBottomX, bgBottomY, bgBottomZoom]);

  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);
  const isRestoringRef = useRef(false);

  // Push a snapshot to history
  const pushHistory = useCallback(() => {
    if (isRestoringRef.current) return;
    const snap = getSnapshot();
    const newHistory = historyRef.current.slice(0, historyIndexRef.current + 1);
    newHistory.push(snap);
    if (newHistory.length > MAX_HISTORY) newHistory.shift();
    historyRef.current = newHistory;
    historyIndexRef.current = newHistory.length - 1;
  }, [getSnapshot]);

  // Initialize history with first snapshot
  const historyInitialized = useRef(false);
  useEffect(() => {
    if (!historyInitialized.current) {
      historyRef.current = [getSnapshot()];
      historyIndexRef.current = 0;
      historyInitialized.current = true;
    }
  }, []);

  // Auto-push history when meaningful state changes (debounced for text inputs)
  const historyTimerRef = useRef(null);
  useEffect(() => {
    if (isRestoringRef.current) return;
    if (!historyInitialized.current) return;
    if (historyTimerRef.current) clearTimeout(historyTimerRef.current);
    historyTimerRef.current = setTimeout(() => { pushHistory(); }, 600);
    return () => { if (historyTimerRef.current) clearTimeout(historyTimerRef.current); };
  }, [tagline, headline, headlineColor, highlightWord, subtext, features, ctaText, websiteUrl, fontFamily, headlineSize, subtextSize, urlSize, tornColorTop, tornColorBottom, edgeStyle, theme, activeLayout, bgTopX, bgTopY, bgTopZoom, bgBottomX, bgBottomY, bgBottomZoom]);

  const restoreSnapshot = useCallback((snap) => {
    isRestoringRef.current = true;
    setCorePositions(snap.corePositions);
    setElements(snap.elements);
    setTagline(snap.tagline); setHeadline(snap.headline); setHeadlineColor(snap.headlineColor);
    setHighlightWord(snap.highlightWord); setSubtext(snap.subtext); setFeatures(snap.features);
    setCtaText(snap.ctaText); setWebsiteUrl(snap.websiteUrl); setFontFamily(snap.fontFamily);
    setHeadlineSize(snap.headlineSize); setSubtextSize(snap.subtextSize); setUrlSize(snap.urlSize);
    setTornColorTop(snap.tornColorTop); setTornColorBottom(snap.tornColorBottom);
    setEdgeStyle(snap.edgeStyle); setTheme(snap.theme); setActiveLayout(snap.activeLayout);
    setBgTopX(snap.bgTopX); setBgTopY(snap.bgTopY); setBgTopZoom(snap.bgTopZoom);
    setBgBottomX(snap.bgBottomX); setBgBottomY(snap.bgBottomY); setBgBottomZoom(snap.bgBottomZoom);
    setSelectedElementId(null);
    // Allow state to settle before re-enabling history tracking
    setTimeout(() => { isRestoringRef.current = false; }, 100);
  }, []);

  const canUndo = historyIndexRef.current > 0;
  const canRedo = historyIndexRef.current < historyRef.current.length - 1;

  const handleUndo = useCallback(() => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    restoreSnapshot(historyRef.current[historyIndexRef.current]);
    setNotification({ type: 'info', message: 'Undo applied' });
  }, [restoreSnapshot]);

  const handleRedo = useCallback(() => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    restoreSnapshot(historyRef.current[historyIndexRef.current]);
    setNotification({ type: 'info', message: 'Redo applied' });
  }, [restoreSnapshot]);

  // Keyboard shortcuts for undo/redo
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) { e.preventDefault(); handleUndo(); }
      if ((e.metaKey || e.ctrlKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); handleRedo(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleUndo, handleRedo]);

  // Drag end handler — push history after drag/resize completes
  const handleDragEnd = useCallback(() => { pushHistory(); }, [pushHistory]);

  useEffect(() => { if (notification) { const t = setTimeout(() => setNotification(null), 4000); return () => clearTimeout(t); } }, [notification]);

  const featureList = features.split(',').map(f => f.trim()).filter(f => f);

  const generateCopy = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true); setAiError('');
    const loadingPhrases = ["Analyzing your brand...", "Writing persuasive hooks...", "Engineering mind-blowing copy...", "Polishing marketing text...", "Almost there..."];
    let phraseIndex = 0;
    const interval = setInterval(() => { phraseIndex = (phraseIndex + 1) % loadingPhrases.length; setLoadingText(loadingPhrases[phraseIndex]); }, 2000);
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || '';
    if (!apiKey) { clearInterval(interval); setAiError('No API key found. Add VITE_GEMINI_API_KEY to your .env file, then restart the dev server.'); setIsGenerating(false); return; }
    let delay = 2000, success = false, responseText = "", lastError = "";
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        setLoadingText(attempt > 0 ? `Retrying... (attempt ${attempt + 1}/5)` : loadingPhrases[0]);
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: `You are an elite Chief Marketing Officer at a premium creative agency. Generate award-winning, high-converting marketing flyer copy for: ${aiPrompt}\n\nRespond ONLY with valid JSON in this exact format:\n{"tagline":"2-4 punchy words","headline":"3-7 powerful words, use line breaks with \\n between words for visual impact","highlightWord":"ONE standout word from headline","subtext":"2-3 compelling sentences that sell","features":"3-4 impressive stats or features, comma-separated","ctaText":"2-4 word call to action"}` }] }] })
        });
        if (response.status === 429) {
          lastError = "Rate limited";
          console.warn(`AI rate limited (attempt ${attempt + 1}), waiting ${delay/1000}s...`);
          await new Promise(res => setTimeout(res, delay));
          delay = Math.min(delay * 2, 15000);
          continue;
        }
        if (response.status === 403 || response.status === 401) {
          lastError = "Invalid API key or Gemini API not enabled for this project.";
          break;
        }
        if (!response.ok) {
          lastError = `API error ${response.status}`;
          throw new Error(lastError);
        }
        const data = await response.json();
        responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (responseText) { success = true; break; }
      } catch (err) {
        console.error(`AI attempt ${attempt + 1} failed:`, err.message);
        lastError = err.message;
        if (attempt < 4) { await new Promise(res => setTimeout(res, delay)); delay = Math.min(delay * 2, 15000); }
      }
    }
    clearInterval(interval); setLoadingText('Drafting Copy...');
    try {
      if (success && responseText) {
        let cleaned = responseText.trim();
        if (cleaned.startsWith('```')) { cleaned = cleaned.replace(/^```json?\n?/, '').replace(/\n?```$/, ''); }
        const p = JSON.parse(cleaned);
        if(p.tagline)setTagline(p.tagline); if(p.headline)setHeadline(p.headline); if(p.highlightWord)setHighlightWord(p.highlightWord);
        if(p.subtext)setSubtext(p.subtext); if(p.features)setFeatures(p.features); if(p.ctaText)setCtaText(p.ctaText);
        setNotification({ type: 'success', message: 'AI Copy generated successfully!' });
      } else {
        setAiError(lastError.includes('Rate') ? 'API rate limit reached. Please wait 30 seconds and try again.' : lastError.includes('Invalid') ? lastError : 'Could not reach AI. Check your API key and internet connection.');
      }
    } catch(err) { console.error('JSON parse error:', err, responseText); setAiError('AI response was malformed. Please try again.'); }
    finally { setIsGenerating(false); }
  };

  const handleFileUpload = (e, setter) => { const f = e.target.files[0]; if(f) setter(URL.createObjectURL(f)); };
  const addElement = (type, styleType = 1) => {
    const newId = Date.now();
    setElements([...elements, { id:newId, type, styleType, x:100, y:100, scale:1, content: type==='service'?'Growth Business Website':type==='badge'?'Premium Quality':'', price:type==='service'?'₦200,000':'', desc:type==='service'?'Businesses that want consistent leads':'', pillText:type==='service'?(styleType===1?'Best Value':'Most Popular'):'', tag1:type==='service'?'2-3 weeks':'', tag2:type==='service'?'30 days free support':'', cardFeatures:type==='service'?'Up to 10 custom pages, Conversion-focused, Blog + portfolio, Advanced SEO':'', buttonText:type==='service'?'Choose This Package':'', imageUrl:null, color:type==='dots'?'rgba(255,255,255,0.2)':'#F06522' }]);
    setSelectedElementId(newId);
  };
  const updateElementPosition = (id,x,y) => setElements(elements.map(el => el.id===id?{...el,x,y}:el));
  const updateElementScale = (id,scale) => setElements(elements.map(el => el.id===id?{...el,scale}:el));
  const updateElementData = (id,key,value) => setElements(elements.map(el => el.id===id?{...el,[key]:value}:el));
  const removeElement = (id) => setElements(elements.filter(el => el.id!==id));
  const updateCorePosition = (id,x,y) => setCorePositions(prev => ({...prev,[id]:{...prev[id],x,y}}));
  const updateCoreScale = (id,scale) => setCorePositions(prev => ({...prev,[id]:{...prev[id],scale}}));
  const resetLayout = () => { const pos = activeLayout==='v1'?INITIAL_POS_V1:(activeLayout==='v2'?INITIAL_POS_V2:(activeLayout==='v3'?INITIAL_POS_V3:INITIAL_POS_V4)); setCorePositions(pos); setSelectedElementId(null); };

  const handleLayoutSwitch = (layout) => {
    setActiveLayout(layout);
    const pos = layout==='v1'?INITIAL_POS_V1:(layout==='v2'?INITIAL_POS_V2:(layout==='v3'?INITIAL_POS_V3:INITIAL_POS_V4));
    setCorePositions(pos); setSelectedElementId(null);
    if (layout==='v4') setNotification({type:'info',message:'T4 Selected: Go to "Extras" to upload a cutout of your speaker/subject!'});
    if (layout==='v2') { const hasShapes = elements.some(el => el.type==='triangle'||el.type==='dots'); if(!hasShapes) setElements(prev => [...prev, {id:Date.now()+1,type:'dots',x:500,y:150,scale:1.2,color:'#F06522'}, {id:Date.now()+2,type:'dots',x:50,y:520,scale:0.8,color:'rgba(255,255,255,0.2)'}, {id:Date.now()+3,type:'triangle',x:30,y:420,scale:1.2,color:'#F06522'}]); }
  };
  const handleCanvasClick = (e) => { if (e.target.id==='canvas-bg'||e.target.id==='flyer-export-node'||e.target.id.includes('v3-torn')) setSelectedElementId(null); };

  // Helper: convert any oklch/oklab/color-mix CSS value to a standard rgb value
  const sanitizeColorsForExport = (clonedDoc) => {
    const allEls = clonedDoc.querySelectorAll('*');
    const colorProps = ['color','background-color','border-color','border-top-color','border-right-color','border-bottom-color','border-left-color','outline-color','text-decoration-color','box-shadow','text-shadow'];
    const canvas = document.createElement('canvas');
    canvas.width = 1; canvas.height = 1;
    const ctx = canvas.getContext('2d');
    const resolveColor = (val) => {
      if (!val || val === 'transparent' || val === 'inherit' || val === 'initial' || val === 'currentcolor') return val;
      if (val.includes('oklch') || val.includes('oklab') || val.includes('color-mix') || val.includes('color(')) {
        try { ctx.clearRect(0,0,1,1); ctx.fillStyle = val; ctx.fillRect(0,0,1,1); const d = ctx.getImageData(0,0,1,1).data; return `rgba(${d[0]},${d[1]},${d[2]},${(d[3]/255).toFixed(3)})`; } catch(e) { return val; }
      }
      return val;
    };
    allEls.forEach(el => {
      const cs = clonedDoc.defaultView?.getComputedStyle(el);
      if (!cs) return;
      colorProps.forEach(prop => {
        try {
          const val = cs.getPropertyValue(prop);
          if (val && (val.includes('oklch') || val.includes('oklab') || val.includes('color-mix') || val.includes('color('))) {
            el.style.setProperty(prop, resolveColor(val), 'important');
          }
        } catch(e) {}
      });
      // Also handle background shorthand and gradients
      try {
        const bg = cs.getPropertyValue('background');
        if (bg && (bg.includes('oklch') || bg.includes('oklab'))) {
          el.style.setProperty('background', resolveColor(bg), 'important');
        }
      } catch(e) {}
    });
  };

  const handleExport = () => {
    setSelectedElementId(null); setIsExporting(true);
    setNotification({type:'info',message:'Rendering high-res flyer... Please wait.'});
    setTimeout(async () => {
      try {
        const element = document.getElementById('flyer-export-node');
        if (!element) throw new Error('Export node not found');
        const bgColor = theme === 'dark' ? '#0a0a0c' : '#FCF5F0';
        const canvas = await html2canvas(element, {
          scale: 3,
          useCORS: true,
          allowTaint: true,
          backgroundColor: bgColor,
          logging: true,
          imageTimeout: 15000,
          onclone: (clonedDoc, clonedEl) => {
            // Force background color on clone
            clonedEl.style.backgroundColor = bgColor;
            // Sanitize all oklch/oklab colors into rgb
            sanitizeColorsForExport(clonedDoc);
          }
        });
        // Verify canvas has actual content
        const w = canvas.width, h = canvas.height;
        if (w === 0 || h === 0) throw new Error('Canvas has zero dimensions');
        // Check if canvas has non-transparent pixels
        const testCtx = canvas.getContext('2d');
        const sample = testCtx.getImageData(Math.floor(w/2), Math.floor(h/2), 1, 1).data;
        console.log('Export canvas size:', w, 'x', h, '| Center pixel RGBA:', sample[0], sample[1], sample[2], sample[3]);
        const dataUrl = canvas.toDataURL('image/png');
        if (!dataUrl || dataUrl === 'data:,' || dataUrl.length < 1000) throw new Error('Canvas rendered but PNG is empty');
        setExportedImage(dataUrl);
        setNotification({type:'success',message:'Flyer exported successfully!'});
        // Auto-download
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `Emma-Creatives-Flyer-${Date.now()}.png`;
        link.style.cssText = 'position:fixed;left:-9999px;';
        document.body.appendChild(link);
        link.click();
        setTimeout(() => { try { document.body.removeChild(link); } catch(e){} }, 500);
      } catch(error) {
        console.error('Export Error:', error);
        setNotification({type:'error',message:`Export failed: ${error.message}`});
      } finally {
        setIsExporting(false);
      }
    }, 800);
  };

  const getHeadlineColor = () => {
    if (activeLayout==='v4') return { cls: '', style: { color: '#F06522' } };
    if (headlineColor==='default') return { cls: theme==='dark'?'text-white':'text-slate-900', style: {} };
    const colorObj = BRAND_COLORS.find(c => c.id===headlineColor);
    return colorObj ? { cls: colorObj.class, style: colorObj.style || {} } : { cls: 'text-white', style: {} };
  };

  const renderHeadline = () => {
    const { cls: baseColorClass, style: baseColorStyle } = getHeadlineColor();
    if (activeLayout==='v4') {
      return (
        <div className="relative flex flex-col items-center text-center w-[580px]">
          <h1 style={{fontSize:`${headlineSize*1.8}px`,lineHeight:0.85, ...baseColorStyle}} className={`font-black tracking-tighter uppercase ${baseColorClass} drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]`}>{headline.replace(highlightWord,'').trim()}</h1>
          {highlightWord && (<div style={{fontFamily:'"Caveat", cursive',fontSize:`${headlineSize*1.4}px`}} className={`absolute top-[35%] w-full text-center capitalize transform -rotate-2 ${theme==='dark'?'text-white':'text-slate-800'} drop-shadow-[0_4px_10px_rgba(0,0,0,0.4)] z-20 pointer-events-none`}>{highlightWord}</div>)}
        </div>
      );
    }
    const alignmentClass = activeLayout==='v3'?'text-center w-full block':'';
    if (!headline.includes(highlightWord)||highlightWord==='') return <h1 style={{fontSize:`${headlineSize}px`,lineHeight:1.1, ...baseColorStyle}} className={`font-extrabold tracking-tight whitespace-pre-line ${baseColorClass} ${alignmentClass}`}>{headline}</h1>;
    const parts = headline.split(highlightWord);
    return (
      <h1 style={{fontSize:`${headlineSize}px`,lineHeight:1.1, ...baseColorStyle}} className={`font-extrabold tracking-tight whitespace-pre-line relative z-10 ${baseColorClass} ${alignmentClass}`}>
        {parts[0]}<span className="relative inline-block" style={{color:'#F06522'}}>{highlightWord}<svg className="absolute w-full left-0 text-[#F06522] opacity-80" style={{height:'0.2em',bottom:'-0.1em'}} viewBox="0 0 100 20" preserveAspectRatio="none"><path d="M0 15 Q 50 0 100 15" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/></svg></span>{parts[1]}
      </h1>
    );
  };

  const EmmaLogo = ({isDark}) => (
    <div className="flex items-center gap-2.5">
      <div className="relative w-10 h-10 flex-shrink-0">
        <div className={`absolute inset-0 rounded-full flex items-center justify-center ${isDark?'bg-white':'bg-slate-900'}`}>
          <div className="w-8 h-8 relative">
            <div className="w-3.5 h-3.5 bg-gradient-to-br from-[#F06522] to-orange-600 rounded-full absolute top-0.5 right-0 shadow-sm"></div>
            <div className={`w-1.5 h-1.5 ${isDark?'bg-slate-900':'bg-white'} rounded-full absolute top-2 left-1.5`}></div>
            <div className={`w-1.5 h-1.5 ${isDark?'bg-slate-900':'bg-white'} rounded-full absolute bottom-1.5 left-2.5`}></div>
            <div className={`w-1.5 h-1.5 ${isDark?'bg-slate-900':'bg-white'} rounded-full absolute bottom-3.5 right-2`}></div>
          </div>
        </div>
      </div>
      <div className="flex flex-col -gap-1">
        <span className="text-3xl font-extrabold lowercase tracking-tighter leading-none" style={{color:'#F06522'}}>emma.</span>
        <span className={`text-[0.55rem] tracking-[0.3em] font-semibold leading-none mt-1 ${isDark?'text-white/90':'text-slate-800'}`}>CREATIVES</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-neutral-100 flex flex-col lg:flex-row font-sans">
      <style dangerouslySetInnerHTML={{__html: `@import url('https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Inter:wght@400;600;800&family=Montserrat:wght@400;700;900&family=Outfit:wght@400;700;900&family=Playfair+Display:ital,wght@0,700;1,700&family=Space+Grotesk:wght@400;700&display=swap');`}} />

      {/* LEFT SIDE: EDITOR PANEL */}
      <div className="w-full lg:w-[420px] bg-white border-r border-neutral-200 flex flex-col shadow-xl z-10 h-screen">
        <div className="p-6 pb-0">
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2"><Settings className="w-6 h-6 text-[#F06522]" /> Flyer Studio</h2>
          <div className="flex items-center justify-between mt-1 mb-4">
            <p className="text-sm text-slate-500 flex items-center gap-1"><MousePointer2 className="w-3.5 h-3.5" /> Click any element to edit & resize.</p>
            <div className="flex items-center gap-1">
              <button onClick={handleUndo} disabled={!canUndo} title="Undo (Ctrl+Z)" className={`p-1.5 rounded-lg transition-all ${canUndo ? 'text-slate-600 hover:bg-[#F06522]/10 hover:text-[#F06522] active:scale-90' : 'text-slate-300 cursor-not-allowed'}`}><Undo2 className="w-4 h-4" /></button>
              <button onClick={handleRedo} disabled={!canRedo} title="Redo (Ctrl+Y)" className={`p-1.5 rounded-lg transition-all ${canRedo ? 'text-slate-600 hover:bg-[#F06522]/10 hover:text-[#F06522] active:scale-90' : 'text-slate-300 cursor-not-allowed'}`}><Redo2 className="w-4 h-4" /></button>
            </div>
          </div>
          <div className="flex gap-1.5 mb-4">
            <button onClick={() => handleLayoutSwitch('v1')} className={`flex-1 py-2 px-1 rounded-xl text-[10px] font-bold border transition-all flex flex-col items-center justify-center gap-0.5 ${activeLayout==='v1'?'bg-[#F06522]/10 border-[#F06522] text-[#F06522]':'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}><span>T1</span><span className="text-[8px] font-normal opacity-70 uppercase">Glow</span></button>
            <button onClick={() => handleLayoutSwitch('v2')} className={`flex-1 py-2 px-1 rounded-xl text-[10px] font-bold border transition-all flex flex-col items-center justify-center gap-0.5 ${activeLayout==='v2'?'bg-[#F06522]/10 border-[#F06522] text-[#F06522]':'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}><span>T2</span><span className="text-[8px] font-normal opacity-70 uppercase">Split</span></button>
            <button onClick={() => handleLayoutSwitch('v3')} className={`flex-1 py-2 px-1 rounded-xl text-[10px] font-bold border transition-all flex flex-col items-center justify-center gap-0.5 ${activeLayout==='v3'?'bg-[#F06522]/10 border-[#F06522] text-[#F06522]':'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}><span>T3</span><span className="text-[8px] font-normal opacity-70 uppercase">Torn</span></button>
            <button onClick={() => handleLayoutSwitch('v4')} className={`flex-1 py-2 px-1 rounded-xl text-[10px] font-bold border transition-all flex flex-col items-center justify-center gap-0.5 ${activeLayout==='v4'?'bg-[#F06522]/10 border-[#F06522] text-[#F06522]':'bg-white border-slate-200 text-slate-500 hover:border-slate-300'}`}><span>T4</span><span className="text-[8px] font-normal opacity-70 uppercase">Event</span></button>
          </div>
          <div className="flex bg-slate-100 p-1 rounded-xl mb-4">
            <button onClick={() => setTheme('dark')} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${theme==='dark'?'bg-white text-slate-900 shadow-sm':'text-slate-500 hover:text-slate-700'}`}><Moon className="w-4 h-4" /> Dark</button>
            <button onClick={() => setTheme('light')} className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${theme==='light'?'bg-white text-slate-900 shadow-sm':'text-slate-500 hover:text-slate-700'}`}><Sun className="w-4 h-4" /> Light</button>
          </div>
          <div className="flex border-b border-slate-200 overflow-x-auto">
            <button onClick={() => setActiveTab('content')} className={`flex-1 min-w-[80px] pb-3 text-xs font-bold tracking-wide uppercase flex items-center justify-center gap-1.5 ${activeTab==='content'?'text-[#F06522] border-b-2 border-[#F06522]':'text-slate-400 hover:text-slate-600'}`}><Type className="w-4 h-4"/> Data</button>
            <button onClick={() => setActiveTab('style')} className={`flex-1 min-w-[80px] pb-3 text-xs font-bold tracking-wide uppercase flex items-center justify-center gap-1.5 ${activeTab==='style'?'text-[#F06522] border-b-2 border-[#F06522]':'text-slate-400 hover:text-slate-600'}`}><Sliders className="w-4 h-4"/> Style</button>
            <button onClick={() => setActiveTab('brand')} className={`flex-1 min-w-[80px] pb-3 text-xs font-bold tracking-wide uppercase flex items-center justify-center gap-1.5 ${activeTab==='brand'?'text-[#F06522] border-b-2 border-[#F06522]':'text-slate-400 hover:text-slate-600'}`}><Palette className="w-4 h-4"/> Brand</button>
            <button onClick={() => setActiveTab('elements')} className={`flex-1 min-w-[80px] pb-3 text-xs font-bold tracking-wide uppercase flex items-center justify-center gap-1.5 ${activeTab==='elements'?'text-[#F06522] border-b-2 border-[#F06522]':'text-slate-400 hover:text-slate-600'}`}><Layers className="w-4 h-4"/> Extras</button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          {activeTab === 'content' && (
            <div className="space-y-4">
              <div className="bg-[#F06522]/5 p-5 rounded-xl border border-[#F06522]/20 mb-6 space-y-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-[#F06522]/10 to-transparent rounded-bl-full pointer-events-none"></div>
                <h3 className="text-sm font-bold flex items-center gap-2 text-[#F06522]"><Sparkles className="w-5 h-5"/> AI Pro Copywriter</h3>
                <p className="text-[11px] text-slate-500 font-medium leading-relaxed">Let our elite AI CMO draft mind-blowing, high-converting copy for your flyer instantly.</p>
                <textarea value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder="e.g., A VIP limited-time offer for our full branding package." className="w-full text-xs p-3 rounded-lg border border-[#F06522]/20 focus:ring-2 focus:ring-[#F06522] outline-none resize-none bg-white shadow-inner" rows={3} />
                {aiError && <p className="text-[10px] text-red-500 font-medium">{aiError}</p>}
                <button onClick={generateCopy} disabled={isGenerating||!aiPrompt.trim()} className="w-full py-3 bg-gradient-to-r from-[#F06522] to-orange-600 text-white text-xs font-bold rounded-lg hover:from-orange-600 hover:to-orange-700 disabled:opacity-50 transition-all flex justify-center items-center gap-2 shadow-lg shadow-[#F06522]/20">
                  {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}{isGenerating ? loadingText : 'Generate Pro Copy ✨'}
                </button>
              </div>
              <div className="space-y-1.5"><label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Tagline</label><input type="text" value={tagline} onChange={(e)=>setTagline(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#F06522] outline-none"/></div>
              <div className="space-y-1.5"><label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Headline</label><textarea value={headline} onChange={(e)=>setHeadline(e.target.value)} rows={2} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#F06522] outline-none resize-none"/></div>
              <div className="space-y-1.5"><label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Word to Highlight</label><input type="text" value={highlightWord} onChange={(e)=>setHighlightWord(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#F06522] outline-none"/></div>
              <div className="space-y-1.5"><label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Body Subtext</label><textarea value={subtext} onChange={(e)=>setSubtext(e.target.value)} rows={3} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#F06522] outline-none resize-none"/></div>
              <div className="space-y-1.5"><label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Features List (Comma sep)</label><input type="text" value={features} onChange={(e)=>setFeatures(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#F06522] outline-none"/></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5"><label className="text-xs font-bold text-slate-700 uppercase tracking-wider">CTA Button</label><input type="text" value={ctaText} onChange={(e)=>setCtaText(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#F06522] outline-none"/></div>
                <div className="space-y-1.5"><label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Website URL</label><input type="text" value={websiteUrl} onChange={(e)=>setWebsiteUrl(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#F06522] outline-none"/></div>
              </div>
            </div>
          )}

          {activeTab === 'style' && (
            <div className="space-y-6">
              <div className="space-y-1.5"><label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Font Family</label>
                <select value={fontFamily} onChange={(e)=>setFontFamily(e.target.value)} className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-[#F06522] outline-none appearance-none"><option value="Outfit">Outfit (Modern)</option><option value="Inter">Inter (Professional)</option><option value="Montserrat">Montserrat (Bold)</option><option value="Space Grotesk">Space Grotesk (Tech)</option><option value="Playfair Display">Playfair Display (Elegant)</option></select>
              </div>
              <div className="space-y-1.5"><label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Headline Color Overlay</label>
                <div className="grid grid-cols-2 gap-2">{BRAND_COLORS.map(color => (<button key={color.id} onClick={()=>setHeadlineColor(color.id)} className={`px-3 py-2 rounded-lg text-xs font-medium border text-left truncate transition-all ${headlineColor===color.id?'border-[#F06522] bg-[#F06522]/10 ring-1 ring-[#F06522]':'border-slate-200 bg-slate-50 hover:bg-slate-100'}`}>{color.name}</button>))}</div>
              </div>
              <div className="space-y-3 pt-2"><label className="flex justify-between text-xs font-bold text-slate-700 uppercase tracking-wider"><span>Base Headline Size</span><span className="text-[#F06522]">{headlineSize}px</span></label><input type="range" min="30" max="100" value={headlineSize} onChange={(e)=>setHeadlineSize(e.target.value)} className="w-full accent-[#F06522]"/></div>
              <div className="space-y-3"><label className="flex justify-between text-xs font-bold text-slate-700 uppercase tracking-wider"><span>Base Subtext Size</span><span className="text-[#F06522]">{subtextSize}px</span></label><input type="range" min="12" max="32" value={subtextSize} onChange={(e)=>setSubtextSize(e.target.value)} className="w-full accent-[#F06522]"/></div>
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">T3 / T4 Edge & Bottom Style</label>
                <div className="space-y-1.5 mb-2"><label className="text-[10px] font-bold text-slate-500 uppercase">Divider Edge Design</label>
                  <select value={edgeStyle} onChange={(e)=>setEdgeStyle(e.target.value)} className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded text-xs focus:border-[#F06522] outline-none"><option value="torn">Jagged / Torn Paper</option><option value="slantRight">Slant Right</option><option value="slantLeft">Slant Left</option><option value="arrowDown">Arrow Down</option><option value="arrowUp">Arrow Up</option><option value="straight">Straight</option></select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5"><label className="text-[10px] font-bold text-slate-500 uppercase">Bottom Color Top</label><input type="color" value={tornColorTop} onChange={(e)=>setTornColorTop(e.target.value)} className="h-8 w-full cursor-pointer rounded border border-slate-200 p-0.5 bg-white"/></div>
                  <div className="flex flex-col gap-1.5"><label className="text-[10px] font-bold text-slate-500 uppercase">Bottom Color Base</label><input type="color" value={tornColorBottom} onChange={(e)=>setTornColorBottom(e.target.value)} className="h-8 w-full cursor-pointer rounded border border-slate-200 p-0.5 bg-white"/></div>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100"><button onClick={resetLayout} className="w-full py-2.5 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold uppercase tracking-wider rounded-lg flex items-center justify-center gap-2 transition-colors"><RefreshCw className="w-4 h-4"/> Reset Layout & Sizes</button></div>
            </div>
          )}

          {activeTab === 'brand' && (
            <div className="space-y-6">
              <div className="space-y-2"><label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Brand Logo Image</label>
                <div className="flex items-center gap-4"><label className="flex-1 cursor-pointer bg-slate-50 border border-slate-200 border-dashed rounded-lg p-4 flex flex-col items-center justify-center hover:bg-slate-100 hover:border-[#F06522] transition-colors"><Upload className="w-6 h-6 text-slate-400 mb-2"/><span className="text-xs font-medium text-slate-600">Upload Custom Logo</span><input type="file" accept="image/*" className="hidden" onChange={(e)=>handleFileUpload(e,setLogoImage)}/></label>{logoImage && <button onClick={()=>setLogoImage(null)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-5 h-5"/></button>}</div>
              </div>
              <div className="space-y-2 pt-4 border-t border-slate-100"><label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Top Background Image</label>
                <div className="flex items-center gap-4"><label className="flex-1 cursor-pointer bg-slate-50 border border-slate-200 border-dashed rounded-lg p-4 flex flex-col items-center justify-center hover:bg-slate-100 hover:border-[#F06522] transition-colors"><ImageIcon className="w-6 h-6 text-slate-400 mb-2"/><span className="text-xs font-medium text-slate-600">Upload Top Bg</span><input type="file" accept="image/*" className="hidden" onChange={(e)=>handleFileUpload(e,setBgImage)}/></label>{bgImage && <button onClick={()=>setBgImage(null)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-5 h-5"/></button>}</div>
              </div>
              <div className="space-y-2 pt-4 border-t border-slate-100"><label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Bottom Background Image</label>
                <div className="flex items-center gap-4"><label className="flex-1 cursor-pointer bg-slate-50 border border-slate-200 border-dashed rounded-lg p-4 flex flex-col items-center justify-center hover:bg-slate-100 hover:border-[#F06522] transition-colors"><Layers className="w-6 h-6 text-slate-400 mb-2"/><span className="text-xs font-medium text-slate-600">Upload Bottom Bg (T3 & T4)</span><input type="file" accept="image/*" className="hidden" onChange={(e)=>handleFileUpload(e,setBgImageBottom)}/></label>{bgImageBottom && <button onClick={()=>setBgImageBottom(null)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-5 h-5"/></button>}</div>
                {activeLayout==='v2' && <p className="text-[10px] text-[#F06522] font-semibold mt-1">In T2, this blends into the dark section.</p>}
                {activeLayout==='v3' && <p className="text-[10px] text-[#F06522] font-semibold mt-1">In T3, this applies below the divider line.</p>}
                {activeLayout==='v4' && <p className="text-[10px] text-[#F06522] font-semibold mt-1">In T4, this applies to the overlapping footer overlay.</p>}
              </div>

              {/* BG IMAGE POSITION & ZOOM CONTROLS */}
              {bgImage && (activeLayout==='v3'||activeLayout==='v4') && (
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">📐 Top Image Position & Zoom</label>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase"><span>Horizontal</span><span className="text-[#F06522]">{bgTopX}%</span></div>
                    <input type="range" min="0" max="100" value={bgTopX} onChange={(e)=>setBgTopX(Number(e.target.value))} className="w-full accent-[#F06522] h-1.5"/>
                    <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase"><span>Vertical</span><span className="text-[#F06522]">{bgTopY}%</span></div>
                    <input type="range" min="0" max="100" value={bgTopY} onChange={(e)=>setBgTopY(Number(e.target.value))} className="w-full accent-[#F06522] h-1.5"/>
                    <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase"><span>Zoom</span><span className="text-[#F06522]">{bgTopZoom}%</span></div>
                    <input type="range" min="100" max="300" value={bgTopZoom} onChange={(e)=>setBgTopZoom(Number(e.target.value))} className="w-full accent-[#F06522] h-1.5"/>
                  </div>
                </div>
              )}
              {bgImageBottom && (activeLayout==='v3'||activeLayout==='v4') && (
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">📐 Bottom Image Position & Zoom</label>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase"><span>Horizontal</span><span className="text-[#F06522]">{bgBottomX}%</span></div>
                    <input type="range" min="0" max="100" value={bgBottomX} onChange={(e)=>setBgBottomX(Number(e.target.value))} className="w-full accent-[#F06522] h-1.5"/>
                    <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase"><span>Vertical</span><span className="text-[#F06522]">{bgBottomY}%</span></div>
                    <input type="range" min="0" max="100" value={bgBottomY} onChange={(e)=>setBgBottomY(Number(e.target.value))} className="w-full accent-[#F06522] h-1.5"/>
                    <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase"><span>Zoom</span><span className="text-[#F06522]">{bgBottomZoom}%</span></div>
                    <input type="range" min="100" max="300" value={bgBottomZoom} onChange={(e)=>setBgBottomZoom(Number(e.target.value))} className="w-full accent-[#F06522] h-1.5"/>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'elements' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3">
                <button onClick={()=>addElement('image')} className="flex flex-col items-center justify-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl hover:border-[#F06522] hover:text-[#F06522] transition-colors"><ImageIcon className="w-6 h-6"/><span className="text-[10px] font-bold uppercase tracking-wider">Add Image/Cutout</span></button>
                <button onClick={()=>addElement('service')} className="flex flex-col items-center justify-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl hover:border-[#F06522] hover:text-[#F06522] transition-colors"><Layout className="w-6 h-6"/><span className="text-[10px] font-bold uppercase tracking-wider">Pricing Card</span></button>
                <button onClick={()=>addElement('triangle')} className="flex flex-col items-center justify-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl hover:border-[#F06522] hover:text-[#F06522] transition-colors"><div className="w-5 h-5 bg-current" style={{clipPath:'polygon(100% 50%, 0 0, 0 100%)'}}></div><span className="text-[10px] font-bold uppercase tracking-wider">Triangle</span></button>
                <button onClick={()=>addElement('dots')} className="flex flex-col items-center justify-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl hover:border-[#F06522] hover:text-[#F06522] transition-colors"><div className="w-5 h-5" style={{backgroundImage:'radial-gradient(currentColor 2px, transparent 2px)',backgroundSize:'6px 6px'}}></div><span className="text-[10px] font-bold uppercase tracking-wider">Dot Grid</span></button>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 block">Premium Pricing Cards</label>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <button onClick={()=>addElement('service',1)} className="py-2 bg-slate-900 border border-slate-700 text-white rounded-lg text-[10px] font-bold hover:bg-black transition-colors">+ Add Dark Card</button>
                  <button onClick={()=>addElement('service',2)} className="py-2 bg-white border border-slate-200 text-slate-800 shadow-sm rounded-lg text-[10px] font-bold hover:border-[#F06522] transition-colors">+ Add Light Card</button>
                </div>
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 block">Premium Text Badges</label>
                <div className="grid grid-cols-3 gap-2">
                  <button onClick={()=>addElement('badge',1)} className="py-2 bg-gradient-to-r from-[#F06522] to-orange-500 text-white rounded-lg text-[10px] font-bold shadow-md hover:opacity-90">Solid Pill</button>
                  <button onClick={()=>addElement('badge',2)} className="py-2 bg-slate-100 border border-slate-200 text-slate-700 rounded-lg text-[10px] font-bold hover:border-[#F06522]">Glassmorphism</button>
                  <button onClick={()=>addElement('badge',3)} className="py-2 bg-slate-900 border-l-4 border-[#F06522] text-white rounded-lg text-[10px] font-bold hover:bg-slate-800">Editorial Block</button>
                </div>
              </div>
              {elements.length > 0 && (
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Active Layers</label>
                  {elements.map((el,index) => (
                    <div key={el.id} className={`p-3 border rounded-lg space-y-3 transition-colors ${selectedElementId===el.id?'bg-[#F06522]/5 border-[#F06522]':'bg-slate-50 border-slate-200'}`}>
                      <div className="flex items-center justify-between"><span className="text-xs font-bold capitalize flex items-center gap-2"><GripHorizontal className="w-3 h-3 text-slate-400"/> Layer {index+1} ({el.type})</span><button onClick={()=>removeElement(el.id)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4"/></button></div>
                      {el.type==='image' && (<div className="flex items-center gap-2"><label className="flex-1 cursor-pointer bg-white border border-slate-200 rounded p-2 text-center text-xs hover:border-[#F06522]">{el.imageUrl?'Change Image':'Upload Image'}<input type="file" accept="image/*" className="hidden" onChange={(e)=>{const f=e.target.files[0];if(f)updateElementData(el.id,'imageUrl',URL.createObjectURL(f));}}/></label></div>)}
                      {el.type==='badge' && (<div className="space-y-2"><input type="text" value={el.content} onChange={(e)=>updateElementData(el.id,'content',e.target.value)} className="w-full px-2 py-1 text-xs border rounded outline-none focus:border-[#F06522]" placeholder="Badge text"/></div>)}
                      {el.type==='service' && (
                        <div className="space-y-2.5">
                          <div className="flex rounded bg-slate-200 p-0.5 mb-2"><button onClick={()=>updateElementData(el.id,'styleType',1)} className={`flex-1 text-[10px] font-bold py-1 rounded-sm ${el.styleType===1?'bg-white shadow text-slate-800':'text-slate-500'}`}>Dark</button><button onClick={()=>updateElementData(el.id,'styleType',2)} className={`flex-1 text-[10px] font-bold py-1 rounded-sm ${el.styleType===2?'bg-white shadow text-slate-800':'text-slate-500'}`}>Light</button></div>
                          <div className="space-y-1.5"><label className="text-[10px] font-bold text-slate-500 uppercase">Top Pill</label><input type="text" value={el.pillText||''} onChange={(e)=>updateElementData(el.id,'pillText',e.target.value)} className="w-full px-2 py-1 text-xs border rounded outline-none focus:border-[#F06522]"/></div>
                          <div className="grid grid-cols-2 gap-2"><div className="space-y-1.5"><label className="text-[10px] font-bold text-slate-500 uppercase">Package Name</label><input type="text" value={el.content} onChange={(e)=>updateElementData(el.id,'content',e.target.value)} className="w-full px-2 py-1 text-xs border rounded outline-none focus:border-[#F06522]"/></div><div className="space-y-1.5"><label className="text-[10px] font-bold text-slate-500 uppercase">Price</label><input type="text" value={el.price} onChange={(e)=>updateElementData(el.id,'price',e.target.value)} className="w-full px-2 py-1 text-xs border rounded outline-none focus:border-[#F06522]"/></div></div>
                          <div className="grid grid-cols-2 gap-2"><div className="space-y-1.5"><label className="text-[10px] font-bold text-slate-500 uppercase">Timeline</label><input type="text" value={el.tag1||''} onChange={(e)=>updateElementData(el.id,'tag1',e.target.value)} className="w-full px-2 py-1 text-[10px] border rounded outline-none focus:border-[#F06522]"/></div><div className="space-y-1.5"><label className="text-[10px] font-bold text-slate-500 uppercase">Support</label><input type="text" value={el.tag2||''} onChange={(e)=>updateElementData(el.id,'tag2',e.target.value)} className="w-full px-2 py-1 text-[10px] border rounded outline-none focus:border-[#F06522]"/></div></div>
                          <div className="space-y-1.5"><label className="text-[10px] font-bold text-slate-500 uppercase">Description</label><textarea value={el.desc} onChange={(e)=>updateElementData(el.id,'desc',e.target.value)} className="w-full px-2 py-1 text-xs border rounded outline-none focus:border-[#F06522] resize-none" rows={2}/></div>
                          <div className="space-y-1.5"><label className="text-[10px] font-bold text-slate-500 uppercase">Features (Comma Sep)</label><textarea value={el.cardFeatures||''} onChange={(e)=>updateElementData(el.id,'cardFeatures',e.target.value)} className="w-full px-2 py-1 text-xs border rounded outline-none focus:border-[#F06522] resize-none" rows={2}/></div>
                          <div className="space-y-1.5"><label className="text-[10px] font-bold text-slate-500 uppercase">Button Text</label><input type="text" value={el.buttonText||''} onChange={(e)=>updateElementData(el.id,'buttonText',e.target.value)} className="w-full px-2 py-1 text-xs border rounded outline-none focus:border-[#F06522]"/></div>
                        </div>
                      )}
                      {(el.type==='triangle'||el.type==='dots') && (<div className="flex items-center gap-3"><label className="text-[10px] font-bold text-slate-500 uppercase">Accent Color</label><input type="color" value={el.color||'#F06522'} onChange={(e)=>updateElementData(el.id,'color',e.target.value)} className="h-8 w-16 cursor-pointer border-none bg-transparent"/></div>)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT SIDE: LIVE PREVIEW CANVAS */}
      <div className="flex-1 bg-neutral-200/80 flex items-center justify-center p-4 lg:p-12 overflow-hidden relative cursor-default" onPointerDown={handleCanvasClick}>
        <div id="flyer-export-node" className={`relative w-full max-w-[700px] aspect-square overflow-hidden shadow-2xl flex flex-col ${theme==='dark'?'bg-[#0a0a0c]':'bg-[#FCF5F0]'}`} style={{fontFamily:`"${fontFamily}", sans-serif`}}>

          {/* BACKGROUND LAYERS */}
          <div id="canvas-bg" className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            {/* T1 */}
            {activeLayout==='v1' && (<>
              {bgImage && (<><img src={bgImage} alt="Background" className={`w-full h-full object-cover ${theme==='dark'?'opacity-40 mix-blend-screen':'opacity-20 mix-blend-multiply'}`}/><div className={`absolute inset-0 ${theme==='dark'?'bg-gradient-to-tr from-[#0a0a0c] via-[#0a0a0c]/70 to-transparent':'bg-gradient-to-tr from-[#FCF5F0] via-[#FCF5F0]/80 to-transparent'}`}></div></>)}
              {theme==='dark' ? (<><div className="absolute -top-32 -right-32 w-96 h-96 bg-[#F06522]/20 rounded-full blur-[120px]"></div><div className="absolute -bottom-32 -left-32 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px]"></div></>) : (<><div className="absolute -top-32 -right-32 w-96 h-96 bg-[#F06522]/15 rounded-full blur-[100px]"></div><div className="absolute bottom-0 right-0 w-full h-1/2 bg-gradient-to-t from-[#FCF5F0] to-transparent"></div></>)}
            </>)}
            {/* T2 */}
            {activeLayout==='v2' && (
              <div className={`absolute inset-0 ${theme==='dark'?'bg-[#0f172a]':'bg-[#1e293b]'}`}>
                {bgImage && <img src={bgImage} alt="Bg" className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay"/>}
                <div className={`absolute bottom-0 w-full h-[280px] relative ${theme==='dark'?'bg-[#1C1A17] text-white':'bg-[#FCF5F0] text-black'} shadow-[0_-10px_40px_rgba(0,0,0,0.15)]`} style={{clipPath:'polygon(0 50%, 35% 50%, 45% 20%, 100% 20%, 100% 100%, 0 100%)'}}>
                  {bgImageBottom && <img src={bgImageBottom} className={`absolute inset-0 w-full h-full object-cover ${theme==='dark'?'opacity-20':'opacity-40 mix-blend-multiply'}`}/>}
                </div>
              </div>
            )}
            {/* T3 */}
            {activeLayout==='v3' && (
              <div className={`absolute inset-0 ${theme==='dark'?'bg-[#0a0a0c]':'bg-[#FCF5F0]'}`}>
                {bgImage && <img src={bgImage} alt="Top Bg" className={`absolute top-0 w-full h-[60%] object-cover ${theme==='dark'?'opacity-30':'opacity-20 mix-blend-multiply'}`} style={{objectPosition:`${bgTopX}% ${bgTopY}%`, transform:`scale(${bgTopZoom/100})`, transformOrigin:'center center'}}/>}
                <div className="absolute bottom-0 w-full h-[50%] z-10" style={{filter:'drop-shadow(0 -5px 15px rgba(0,0,0,0.4))'}}>
                  <div className="w-full h-full relative" style={{clipPath:CLIP_PATHS[edgeStyle],backgroundColor:tornColorBottom}}>
                    <div className="absolute inset-0" style={{background:`linear-gradient(to bottom, ${tornColorTop}, ${tornColorBottom})`}}></div>
                    {bgImageBottom && <img src={bgImageBottom} className="absolute inset-0 w-full h-full object-cover opacity-50 mix-blend-overlay" style={{objectPosition:`${bgBottomX}% ${bgBottomY}%`, transform:`scale(${bgBottomZoom/100})`, transformOrigin:'center center'}}/>}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/60 mix-blend-multiply"></div>
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[50%] bg-gradient-to-b from-white/10 to-transparent"></div>
                  </div>
                </div>
              </div>
            )}
            {/* T4 */}
            {activeLayout==='v4' && (
              <div className={`absolute inset-0 ${theme==='dark'?'bg-[#0a0a0c]':'bg-slate-200'}`}>
                {bgImage && <img src={bgImage} alt="Top Bg" className={`absolute top-0 w-full h-[70%] object-cover ${theme==='dark'?'opacity-50':'opacity-80'}`} style={{objectPosition:`${bgTopX}% ${bgTopY}%`, transform:`scale(${bgTopZoom/100})`, transformOrigin:'center center'}}/>}
                <div className={`absolute top-0 w-full h-[70%] ${theme==='dark'?'bg-gradient-to-b from-slate-900/90 to-slate-900/40':'bg-gradient-to-b from-white/80 to-white/30'}`}></div>
              </div>
            )}
          </div>

          {/* FREE-DRAG EXTRAS */}
          {elements.map(el => (
            <DraggableItem key={el.id} id={el.id} x={el.x} y={el.y} scale={el.scale} baseZIndex={20} isSelected={selectedElementId===el.id} onSelect={setSelectedElementId} onMove={updateElementPosition} onResize={updateElementScale} onDragEnd={handleDragEnd}>
              <div className="pointer-events-none">
                {el.type==='image' && (<div className="relative">{el.imageUrl ? <img src={el.imageUrl} alt="Custom Layer" className="max-w-[400px] h-auto drop-shadow-2xl"/> : <div className="w-[150px] h-[150px] bg-slate-200/80 backdrop-blur rounded-xl border-2 border-dashed border-slate-400 flex items-center justify-center text-slate-500 font-bold text-sm text-center p-4">Upload Image</div>}</div>)}
                {el.type==='badge'&&el.styleType===1 && <div className="bg-gradient-to-r from-[#F06522] to-orange-500 text-white px-8 py-3 rounded-full font-extrabold text-lg shadow-xl shadow-[#F06522]/30 whitespace-nowrap pointer-events-none">{el.content}</div>}
                {el.type==='badge'&&el.styleType===2 && (
                  theme === 'dark'
                    ? <div className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-8 py-3 rounded-2xl font-bold text-lg shadow-[0_8px_32px_rgba(0,0,0,0.15)] whitespace-nowrap flex items-center gap-2 pointer-events-none"><Sparkles className="w-5 h-5 text-[#F06522]"/>{el.content}</div>
                    : <div className="bg-slate-900/8 backdrop-blur-md border border-slate-300/40 text-slate-800 px-8 py-3 rounded-2xl font-bold text-lg shadow-[0_8px_32px_rgba(0,0,0,0.06)] whitespace-nowrap flex items-center gap-2 pointer-events-none" style={{background:'rgba(255,255,255,0.55)'}}><Sparkles className="w-5 h-5 text-[#F06522]"/>{el.content}</div>
                )}
                {el.type==='badge'&&el.styleType===3 && (
                  theme === 'dark'
                    ? <div className="bg-[#1C1A17] border-l-4 border-[#F06522] text-white pl-4 pr-8 py-3 shadow-2xl whitespace-nowrap flex flex-col pointer-events-none"><span className="text-[9px] text-[#F06522] font-bold uppercase tracking-widest mb-0.5">Special Offer</span><span className="font-black text-xl tracking-tight">{el.content}</span></div>
                    : <div className="bg-white border-l-4 border-[#F06522] text-slate-900 pl-4 pr-8 py-3 shadow-[0_4px_20px_rgba(0,0,0,0.08)] whitespace-nowrap flex flex-col pointer-events-none"><span className="text-[9px] text-[#F06522] font-bold uppercase tracking-widest mb-0.5">Special Offer</span><span className="font-black text-xl tracking-tight">{el.content}</span></div>
                )}
                {el.type==='service' && (
                  <div className={`${el.styleType===2?'bg-white border-[#F06522]/10 shadow-[0_15px_40px_-15px_rgba(0,0,0,0.1)]':'bg-[#1C1A17] border-white/5 shadow-2xl'} border rounded-[24px] p-6 w-[320px] flex flex-col relative pointer-events-none`}>
                    {el.pillText && <div className={`absolute -top-3 left-1/2 -translate-x-1/2 ${el.styleType===2?'bg-gradient-to-r from-orange-100 to-orange-50 text-[#F06522] border border-[#F06522]/20':'bg-gradient-to-r from-[#F06522] to-[#F97316] text-white'} text-[9px] font-bold tracking-widest uppercase px-4 py-1.5 rounded-sm shadow-md whitespace-nowrap`}>{el.pillText}</div>}
                    <h3 className={`${el.styleType===2?'text-slate-900':'text-white'} font-bold text-lg mt-3 leading-tight pr-4`}>{el.content}</h3>
                    <div className="text-[#F06522] text-[32px] font-extrabold mt-1 leading-none">{el.price}</div>
                    {(el.tag1||el.tag2) && <div className="flex gap-2 mt-4">{el.tag1 && <span className={`border ${el.styleType===2?'border-[#F06522]/20 text-slate-600 bg-orange-50/50':'border-white/10 text-white/70 bg-white/5'} text-[10px] px-2 py-1 rounded flex items-center gap-1.5`}><Clock className="w-3 h-3 text-[#F06522]"/> {el.tag1}</span>}{el.tag2 && <span className={`border ${el.styleType===2?'border-[#F06522]/20 text-slate-600 bg-orange-50/50':'border-white/10 text-white/70 bg-white/5'} text-[10px] px-2 py-1 rounded flex items-center gap-1.5`}><Shield className="w-3 h-3 text-[#F06522]"/> {el.tag2}</span>}</div>}
                    {el.desc && <p className={`${el.styleType===2?'text-slate-600':'text-white/60'} text-xs mt-4 leading-relaxed line-clamp-2`}>{el.desc}</p>}
                    {el.cardFeatures && <div className="mt-5 space-y-2.5">{el.cardFeatures.split(',').map((f,i) => f.trim() && <div key={i} className={`flex items-start gap-2.5 ${el.styleType===2?'text-slate-800':'text-white/90'} text-xs font-medium`}><Check className="w-4 h-4 text-[#F06522] shrink-0 mt-0.5"/> {f.trim()}</div>)}</div>}
                    {el.buttonText && <div className="w-full py-3.5 mt-6 bg-gradient-to-r from-[#F06522] to-[#F97316] rounded-lg text-white text-center font-bold text-sm shadow-lg shadow-[#F06522]/20">{el.buttonText}</div>}
                  </div>
                )}
                {el.type==='triangle' && <div className="w-20 h-20 pointer-events-none drop-shadow-xl" style={{backgroundColor:el.color||'#F06522',clipPath:'polygon(100% 50%, 0 0, 0 100%)'}}></div>}
                {el.type==='dots' && <div className="w-24 h-24 pointer-events-none" style={{backgroundImage:`radial-gradient(${el.color||'#F06522'} 3px, transparent 3px)`,backgroundSize:'20px 20px'}}></div>}
              </div>
            </DraggableItem>
          ))}

          {/* T4 TORN OVERLAY */}
          {activeLayout==='v4' && (
            <div className="absolute inset-0 z-[25] pointer-events-none">
              <div className="absolute bottom-0 w-full h-[45%]" style={{filter:'drop-shadow(0 -5px 15px rgba(0,0,0,0.25))'}}>
                <div className={`w-full h-full relative ${theme==='dark'?'bg-[#1C1A17]':'bg-[#e2e8f0]'}`} style={{clipPath:CLIP_PATHS[edgeStyle]}}>
                  {bgImageBottom && <img src={bgImageBottom} className={`absolute inset-0 w-full h-full object-cover ${theme==='dark'?'opacity-30':'opacity-40 mix-blend-multiply'}`} style={{objectPosition:`${bgBottomX}% ${bgBottomY}%`, transform:`scale(${bgBottomZoom/100})`, transformOrigin:'center center'}}/>}
                </div>
              </div>
            </div>
          )}

          {/* DRAGGABLE CORE CONTENT */}
          <DraggableItem id="logo" x={corePositions.logo.x} y={corePositions.logo.y} scale={corePositions.logo.scale} baseZIndex={30} isSelected={selectedElementId==='logo'} onSelect={setSelectedElementId} onMove={updateCorePosition} onResize={updateCoreScale} onDragEnd={handleDragEnd}>
            {logoImage ? <img src={logoImage} alt="Brand Logo" className="h-10 w-auto object-contain pointer-events-none"/> : <div className="pointer-events-none"><EmmaLogo isDark={activeLayout==='v1'&&theme==='light'?false:true}/></div>}
          </DraggableItem>

          {tagline && (
            <DraggableItem id="tagline" x={corePositions.tagline.x} y={corePositions.tagline.y} scale={corePositions.tagline.scale} baseZIndex={30} isSelected={selectedElementId==='tagline'} onSelect={setSelectedElementId} onMove={updateCorePosition} onResize={updateCoreScale} onDragEnd={handleDragEnd}>
              {activeLayout==='v4' ? (
                <div className={`font-bold leading-none ${theme==='dark'?'text-white':'text-slate-900'} text-center drop-shadow-md uppercase pointer-events-none`}>
                  {tagline.split(' ').map((t,i) => (<div key={i} className={i===0?"text-xl tracking-widest":"text-4xl font-black"}>{t}</div>))}
                </div>
              ) : (
                <div className={`px-4 py-1.5 rounded-full text-[10px] font-bold tracking-[0.2em] uppercase border pointer-events-none ${activeLayout==='v2'||activeLayout==='v3'||theme==='dark'?'bg-white/5 border-white/10 text-white/80':'bg-[#F06522]/10 border-[#F06522]/20 text-[#F06522]'}`}>{tagline}</div>
              )}
            </DraggableItem>
          )}

          <DraggableItem id="headline" x={corePositions.headline.x} y={corePositions.headline.y} scale={corePositions.headline.scale} baseZIndex={30} isSelected={selectedElementId==='headline'} onSelect={setSelectedElementId} onMove={updateCorePosition} onResize={updateCoreScale} onDragEnd={handleDragEnd}>
            <div className={`pointer-events-none ${activeLayout==='v3'?'w-[450px]':''}`}>{renderHeadline()}</div>
          </DraggableItem>

          <DraggableItem id="subtext" x={corePositions.subtext.x} y={corePositions.subtext.y} scale={corePositions.subtext.scale} baseZIndex={30} isSelected={selectedElementId==='subtext'} onSelect={setSelectedElementId} onMove={updateCorePosition} onResize={updateCoreScale} onDragEnd={handleDragEnd}>
            <p className={`pointer-events-none whitespace-pre-line ${activeLayout==='v4'?`text-center uppercase text-[10px] tracking-widest max-w-[500px] ${theme==='dark'?'text-neutral-400':'text-slate-600'}`:(activeLayout==='v3'?'text-white/90 text-center max-w-[540px]':`max-w-md ${activeLayout==='v2'||theme==='dark'?'text-neutral-300':'text-neutral-600'}`)}`} style={{fontSize:`${subtextSize}px`,lineHeight:1.6}}>{subtext}</p>
          </DraggableItem>

          {featureList.length > 0 && activeLayout!=='v4' && (
            <DraggableItem id="features" x={corePositions.features.x} y={corePositions.features.y} scale={corePositions.features.scale} baseZIndex={30} isSelected={selectedElementId==='features'} onSelect={setSelectedElementId} onMove={updateCorePosition} onResize={updateCoreScale} onDragEnd={handleDragEnd}>
              <div className={`flex ${activeLayout==='v2'?'flex-col gap-4':'flex-wrap gap-4'} ${activeLayout==='v3'?'justify-center max-w-[480px]':'max-w-xl'} pointer-events-none`}>
                {featureList.map((feature,idx) => (
                  <div key={idx} className={`flex items-center gap-3 text-sm font-semibold ${activeLayout==='v3'?'text-white/90':(activeLayout==='v2'||theme==='dark'?'text-white/90':'text-slate-800')}`}>
                    <div className={`p-1.5 rounded-full ${activeLayout==='v3'?'bg-white/20 text-white':(activeLayout==='v2'?'bg-white/10 text-[#F06522]':'text-[#F06522]')}`}><CheckCircle2 className={activeLayout==='v3'||activeLayout==='v2'?'w-4 h-4':'w-5 h-5'}/></div>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </DraggableItem>
          )}

          <DraggableItem id="cta" x={corePositions.cta.x} y={corePositions.cta.y} scale={corePositions.cta.scale} baseZIndex={30} isSelected={selectedElementId==='cta'} onSelect={setSelectedElementId} onMove={updateCorePosition} onResize={updateCoreScale} onDragEnd={handleDragEnd}>
            <div className={`flex items-center gap-2 pointer-events-none ${activeLayout==='v4'?'px-12 py-3 bg-slate-900 text-white font-bold tracking-widest uppercase text-lg border-y-2 border-[#F06522] shadow-2xl':`px-8 py-4 rounded-xl font-bold text-lg shadow-xl ${activeLayout==='v2'?'bg-[#0f172a] text-white border border-[#F06522]/20 shadow-black/30':(activeLayout==='v3'?'bg-white text-[#F06522] shadow-black/30':'bg-gradient-to-r from-[#F06522] to-orange-600 text-white shadow-[#F06522]/20')}`}`}>
              {ctaText}
              {activeLayout!=='v4' && <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8l4 4m0 0l-4 4m4-4H3"></path></svg>}
            </div>
          </DraggableItem>

          <DraggableItem id="website" x={corePositions.website.x} y={corePositions.website.y} scale={corePositions.website.scale} baseZIndex={30} isSelected={selectedElementId==='website'} onSelect={setSelectedElementId} onMove={updateCorePosition} onResize={updateCoreScale} onDragEnd={handleDragEnd}>
            <div className={`flex items-center gap-3 px-6 py-3 rounded-full backdrop-blur-xl transition-all border pointer-events-none ${activeLayout==='v3'?'bg-black/30 border-white/10 text-white shadow-xl':((activeLayout==='v2'&&theme==='light')||(activeLayout==='v1'&&theme==='light')||(activeLayout==='v4'&&theme==='light')?'bg-white/90 border-[#F06522]/20 text-slate-800 shadow-[0_10px_30px_rgba(240,101,34,0.15)]':'bg-[#1C1A17]/80 border-[#F06522]/30 text-white shadow-[0_0_25px_rgba(240,101,34,0.2)]')}`}>
              <div className={`p-1.5 rounded-full ${activeLayout==='v3'?'bg-white/10 text-white':'bg-[#F06522]/10 text-[#F06522]'}`}><Globe className="w-4 h-4"/></div>
              <span className="font-bold tracking-wider" style={{fontSize:`${urlSize}px`}}>{websiteUrl}</span>
            </div>
          </DraggableItem>

        </div>

        {/* UNDO / REDO FLOATING CONTROLS */}
        <div className="absolute bottom-4 right-4 flex items-center gap-2 z-50">
          <button onClick={handleUndo} disabled={!canUndo} title="Undo (Ctrl+Z)" className={`p-3 rounded-xl shadow-lg backdrop-blur-md border transition-all transform active:scale-90 ${canUndo ? 'bg-white/90 border-slate-200 text-slate-700 hover:bg-white hover:shadow-xl hover:text-[#F06522] cursor-pointer' : 'bg-white/50 border-slate-100 text-slate-300 cursor-not-allowed'}`}>
            <Undo2 className="w-5 h-5" />
          </button>
          <button onClick={handleRedo} disabled={!canRedo} title="Redo (Ctrl+Y)" className={`p-3 rounded-xl shadow-lg backdrop-blur-md border transition-all transform active:scale-90 ${canRedo ? 'bg-white/90 border-slate-200 text-slate-700 hover:bg-white hover:shadow-xl hover:text-[#F06522] cursor-pointer' : 'bg-white/50 border-slate-100 text-slate-300 cursor-not-allowed'}`}>
            <Redo2 className="w-5 h-5" />
          </button>
        </div>

        {/* NOTIFICATION TOAST */}
        {notification && (
          <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[100] bg-slate-900 text-white px-6 py-3 rounded-full shadow-2xl border border-white/10 flex items-center gap-3">
            {notification.type==='error' ? <div className="w-2 h-2 rounded-full bg-red-500"></div> : notification.type==='success' ? <div className="w-2 h-2 rounded-full bg-green-500"></div> : <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>}
            <span className="text-sm font-bold tracking-wide">{notification.message}</span>
          </div>
        )}

        {/* EXPORT SUCCESS MODAL */}
        {exportedImage && (
          <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 lg:p-12">
            <div className="bg-[#1C1A17] p-6 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col gap-4 shadow-2xl border border-white/10 relative">
              <button onClick={()=>setExportedImage(null)} className="absolute top-4 right-4 text-white/50 hover:text-white"><svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
              <div className="text-center space-y-2 shrink-0">
                <h2 className="text-2xl font-bold text-white">Your Premium Flyer is Ready!</h2>
                <p className="text-white/60 text-sm">If the automatic download didn't start, <strong className="text-[#F06522]">Right-Click the image below and select "Save Image As..."</strong></p>
              </div>
              <div className="flex-1 overflow-auto bg-black/50 rounded-xl border border-white/5 flex items-center justify-center p-4 min-h-0">
                <img src={exportedImage} alt="Exported Flyer" className="max-h-full w-auto object-contain shadow-2xl"/>
              </div>
              <div className="flex justify-center gap-4 pt-2 shrink-0">
                <button onClick={()=>setExportedImage(null)} className="px-6 py-3 rounded-xl font-bold text-white/70 hover:text-white hover:bg-white/10 transition-colors">Close</button>
                <a href={exportedImage} download={`Emma-Creatives-Premium-${Date.now()}.png`} className="px-8 py-3 bg-gradient-to-r from-[#F06522] to-[#F97316] text-white rounded-xl font-bold shadow-lg shadow-[#F06522]/20 hover:opacity-90 flex items-center gap-2"><Download className="w-5 h-5"/> Download Image Again</a>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
