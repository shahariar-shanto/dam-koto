"use client";
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  MapPin, Camera, X, Search, TrendingUp, Send, 
  User, MessageSquare, ShieldCheck, Map 
} from 'lucide-react';

// Define types for better build stability
interface Report {
  id: number;
  username: string | null;
  type: string;
  price: number;
  location: string;
  mapLink: string;
  date: string;
  images: string[];
  note: string;
}

interface ChatMessage {
  id: number;
  user: string;
  text: string;
  time: string;
}

export default function DamKoto() {
  const [showForm, setShowForm] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [viewMode, setViewMode] = useState<'feed' | 'map'>('feed');
  
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [loginInput, setLoginInput] = useState("");
  const [globalChat, setGlobalChat] = useState<ChatMessage[]>([]);
  const [chatMessage, setChatMessage] = useState("");
  const [formData, setFormData] = useState({ price: '', type: 'Bull (দেশি ষাঁড়)', location: '', note: '', mapLink: '' });

  const chatEndRef = useRef<null | HTMLDivElement>(null);
  const feedTopRef = useRef<null | HTMLDivElement>(null);

  const initialData: Report[] = [
    {
      id: 1,
      username: "CattleExpert_99",
      type: "Bull (দেশি ষাঁড়)",
      price: 185000,
      location: "গাবতলী, ঢাকা",
      mapLink: "",
      date: "১২ মে ২০২৬",
      images: ["https://images.unsplash.com/photo-1545468843-2795e67c1e52?auto=format&fit=crop&q=80&w=800"], 
      note: "বাজার বেশ গরম ছিল।",
    }
  ];

  const [reports, setReports] = useState<Report[]>(initialData);

  // Load Data
  useEffect(() => {
    const savedReports = localStorage.getItem('damKotoReportsV14');
    const savedChat = localStorage.getItem('damKotoGlobalChatV14');
    const savedUser = localStorage.getItem('damKotoUser');
    const savedChatState = localStorage.getItem('chatOpenState');

    if (savedReports) setReports(JSON.parse(savedReports));
    if (savedChat) setGlobalChat(JSON.parse(savedChat));
    if (savedUser) setCurrentUser(savedUser);
    if (savedChatState) setIsChatOpen(JSON.parse(savedChatState));
    else setShowLogin(true);
  }, []);

  // Save Data
  useEffect(() => {
    localStorage.setItem('damKotoReportsV14', JSON.stringify(reports));
    localStorage.setItem('damKotoGlobalChatV14', JSON.stringify(globalChat));
    localStorage.setItem('chatOpenState', JSON.stringify(isChatOpen));
  }, [reports, globalChat, isChatOpen]);

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [globalChat]);

  const handleHaatClick = (haatName: string) => {
    setSearchQuery(haatName);
    setViewMode('feed');
    feedTopRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const topTenHaats = useMemo(() => {
    const counts: { [key: string]: number } = {};
    reports.forEach(r => {
      const name = r.location.split(',')[0].trim();
      if(name) counts[name] = (counts[name] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10);
  }, [reports]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginInput.trim().length < 3) return;
    setCurrentUser(loginInput.trim());
    localStorage.setItem('damKotoUser', loginInput.trim());
    setShowLogin(false);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim() || !currentUser) return;
    const newChat: ChatMessage = { 
      id: Date.now(), 
      user: currentUser, 
      text: chatMessage, 
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
    };
    setGlobalChat([...globalChat, newChat]);
    setChatMessage("");
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedImages.length === 0 || !formData.price || !formData.location) return;
    
    const newReport: Report = { 
      id: Date.now(), 
      username: currentUser, 
      ...formData, 
      price: parseInt(formData.price), 
      date: new Date().toLocaleDateString('bn-BD'), 
      images: selectedImages.map(img => URL.createObjectURL(img)),
      note: formData.note || ""
    };
    
    setReports([newReport, ...reports]);
    setShowForm(false);
    setSelectedImages([]);
    setFormData({ price: '', type: 'Bull (দেশি ষাঁড়)', location: '', note: '', mapLink: '' });
  };

  const filteredReports = useMemo(() => {
    let filtered = reports.filter(r => 
      r.location.toLowerCase().includes(searchQuery.toLowerCase()) || 
      r.type.toLowerCase().includes(searchQuery.toLowerCase())
    );
    if (viewMode === 'map') {
      filtered = filtered.filter(r => r.mapLink && r.mapLink.trim() !== "");
    }
    return filtered;
  }, [searchQuery, reports, viewMode]);

  return (
    <div className="min-h-screen bg-slate-50 pb-20 font-sans text-slate-900">
      <nav className="bg-green-800 text-white p-4 shadow-lg sticky top-0 z-50 border-b border-green-700">
        <div className="max-w-[1600px] mx-auto flex justify-between items-center px-4">
          <div className="flex items-center gap-6">
            <h1 className="text-2xl font-black italic tracking-tighter uppercase">DAM KOTO?</h1>
            <div className="hidden md:flex bg-green-900/40 p-1 rounded-xl border border-green-700">
                <button 
                  onClick={() => setViewMode('feed')}
                  className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${viewMode === 'feed' ? 'bg-yellow-400 text-green-900' : 'text-green-300'}`}
                >
                  Feed
                </button>
                <button 
                  onClick={() => setViewMode('map')}
                  className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all ${viewMode === 'map' ? 'bg-yellow-400 text-green-900' : 'text-green-300'}`}
                >
                  Map Mode
                </button>
            </div>
          </div>
          <div className="flex gap-4">
            <button onClick={() => setIsChatOpen(!isChatOpen)} className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-green-900 border border-green-600">
              <MessageSquare size={16} /> {isChatOpen ? "Hide Chat" : "Chat"}
            </button>
            <button onClick={() => setShowForm(true)} className="bg-yellow-400 text-green-900 px-6 py-2 rounded-xl text-sm font-black shadow-md">রিভিউ দিন +</button>
          </div>
        </div>
      </nav>

      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 px-4">
        <aside className="lg:col-span-3 space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 sticky top-24">
            <h3 className="font-black text-slate-800 text-[10px] uppercase mb-4 flex items-center gap-2"><TrendingUp size={16} className="text-green-600"/> Top 10 Haats</h3>
            <div className="space-y-3">
              {topTenHaats.map((hat, i) => (
                <button key={hat[0]} onClick={() => handleHaatClick(hat[0])} className="w-full flex justify-between items-center text-[11px] border-b border-gray-50 pb-2 hover:bg-green-50">
                  <span className="font-bold text-gray-600">{i+1}. {hat[0]}</span>
                  <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-black text-[9px]">{hat[1]}</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        <main ref={feedTopRef} className={`${isChatOpen ? 'lg:col-span-6' : 'lg:col-span-9'} space-y-6`}>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <Search className="text-gray-400" size={20} />
            <input 
              type="text" 
              placeholder="Search Haat..." 
              className="w-full outline-none text-sm bg-transparent" 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)} 
            />
          </div>

          <div className="grid grid-cols-1 gap-6">
            {filteredReports.map((report) => (
              <div key={report.id} className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b flex justify-between items-center bg-gray-50/50 text-xs font-black text-gray-500">
                  <div className="flex items-center gap-2"><User size={14} className="text-green-700"/> {report.username}</div>
                  <span>{report.date}</span>
                </div>
                <img src={report.images[0]} className="w-full h-80 object-cover" alt="Review" />
                <div className="p-8">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-4xl font-black text-gray-900 tracking-tighter">৳ {report.price.toLocaleString()}</h3>
                      <span className="bg-green-100 text-green-800 text-[10px] font-black px-4 py-1.5 rounded-full uppercase mt-3 inline-block">{report.type}</span>
                    </div>
                    <button 
                      onClick={() => window.open(report.mapLink || `https://www.google.com/maps/search/${encodeURIComponent(report.location)}`)} 
                      className="flex items-center gap-2 font-bold text-xs bg-red-50 text-red-600 px-4 py-2 rounded-xl border border-red-100"
                    >
                      <MapPin size={16} /> {report.location}
                    </button>
                  </div>
                  {report.note && <p className="mt-4 text-sm text-gray-500 italic">"{report.note}"</p>}
                </div>
              </div>
            ))}
          </div>
        </main>

        {isChatOpen && (
          <aside className="lg:col-span-3">
            <div className="bg-white rounded-3xl border border-gray-200 shadow-2xl overflow-hidden flex flex-col h-[650px] sticky top-24">
              <div className="bg-slate-900 p-5 text-white flex justify-between items-center">
                <h3 className="text-xs font-black uppercase flex items-center gap-2 tracking-widest"><MessageSquare size={16} className="text-yellow-400"/> Chat</h3>
                <button onClick={() => setIsChatOpen(false)}><X size={16}/></button>
              </div>
              <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50">
                {globalChat.map((msg) => (
                  <div key={msg.id}>
                    <span className="text-[9px] font-black mb-1 block uppercase text-green-700">{msg.user}</span>
                    <div className="p-3 rounded-2xl shadow-sm border bg-white text-[11px] font-medium">{msg.text}</div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
              <form onSubmit={handleSendChat} className="p-4 bg-white border-t flex gap-2">
                <input type="text" placeholder="Type..." className="flex-1 bg-gray-100 rounded-2xl px-4 py-3 text-xs outline-none" value={chatMessage} onChange={(e) => setChatMessage(e.target.value)} />
                <button type="submit" className="bg-green-800 text-white p-3 rounded-2xl"><Send size={18} /></button>
              </form>
            </div>
          </aside>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b pb-4">
              <h2 className="text-xl font-black text-green-900 uppercase">Review</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-300"><X size={24} /></button>
            </div>
            <label className="cursor-pointer border-2 border-dashed border-gray-200 rounded-3xl p-8 text-center block bg-gray-50">
              <input type="file" multiple className="hidden" onChange={(e) => e.target.files && setSelectedImages(Array.from(e.target.files))} />
              <Camera className="mx-auto text-gray-300 mb-2" size={40} />
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{selectedImages.length > 0 ? "Photos Added ✅" : "Upload Photo"}</p>
            </label>
            <div className="space-y-4">
              <select className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-100 font-bold text-sm outline-none" value={formData.type} onChange={(e)=>setFormData({...formData, type: e.target.value})}>
                <option>Bull (দেশি ষাঁড়)</option><option>Bull (বিদেশি ষাঁড়)</option><option>Goat (খাসি)</option><option>Buffalo (মহিষ)</option><option>Camel (উট)</option>
              </select>
              <input required type="number" placeholder="Price (৳)" className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm" value={formData.price} onChange={(e)=>setFormData({...formData, price: e.target.value})} />
              <input required type="text" placeholder="Haat Name" className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm" value={formData.location} onChange={(e)=>setFormData({...formData, location: e.target.value})} />
              <input type="text" placeholder="Map Link (Optional)" className="w-full p-4 rounded-2xl bg-blue-50/50 border border-blue-100 text-sm" value={formData.mapLink} onChange={(e)=>setFormData({...formData, mapLink: e.target.value})} />
              <textarea placeholder="Note..." className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-100 text-sm h-28 outline-none" value={formData.note} onChange={(e)=>setFormData({...formData, note: e.target.value})} />
            </div>
            <button onClick={handleSubmitReport} className="w-full bg-green-800 text-white py-5 rounded-2xl font-black shadow-xl">POST REVIEW</button>
          </div>
        </div>
      )}

      {showLogin && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-[200] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-[2.5rem] p-10 text-center shadow-2xl">
            <h2 className="text-2xl font-black text-slate-900 mb-2 uppercase">Identity</h2>
            <form onSubmit={handleLogin} className="space-y-4">
              <input autoFocus required type="text" placeholder="Username" className="w-full p-5 rounded-2xl bg-slate-100 text-center font-black text-lg outline-none" value={loginInput} onChange={(e) => setLoginInput(e.target.value)} />
              <button type="submit" className="w-full bg-green-700 text-white py-5 rounded-2xl font-black shadow-lg">ENTER SITE</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}