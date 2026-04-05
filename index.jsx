import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Leaf, Zap, Droplets, BookOpen, Gamepad2, ArrowRight, CheckCircle, Menu, X, ArrowLeft, RefreshCw, Trophy, Sparkles, Send, MessageSquare, Activity, HelpCircle, XCircle, Award } from 'lucide-react';

// --- BANTUAN API GEMINI (DENGAN FALLBACK) ---
const callGeminiAPI = async (prompt, systemInstruction = "") => {
  // Ganti dengan API key asli di environment variable (REACT_APP_GEMINI_API_KEY)
  const apiKey = process.env.REACT_APP_GEMINI_API_KEY || "";

  // Jika API key kosong, gunakan respons tiruan agar demo tetap berjalan
  if (!apiKey) {
    console.warn("Gemini API key is missing. Using mock response.");
    await new Promise(r => setTimeout(r, 500)); // simulasi delay
    return "Maaf, kunci API belum dikonfigurasi. Saya adalah asisten tiruan. Untuk pengalaman penuh, tambahkan REACT_APP_GEMINI_API_KEY di environment Anda.\n\nContoh respons: RHIZTIC dapat mengolah 500 liter lindi menjadi air bersih dalam 3 hari, menghasilkan 0.15V listrik berkelanjutan, dan mendukung Net Zero Emission.";
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    system_instruction: { parts: [{ text: systemInstruction }] } // perbaikan: system_instruction
  };

  let retries = 5;
  let delay = 1000;
  
  while (retries > 0) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      const data = await res.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't process that.";
    } catch (error) {
      retries--;
      if (retries === 0) return "Connection error. Please try again later.";
      await new Promise(r => setTimeout(r, delay));
      delay *= 2;
    }
  }
};

// --- KOMPONEN PREDIKTOR DAMPAK LINGKUNGAN (FITUR AI) ---
const EcoImpactPredictor = () => {
  const [liters, setLiters] = useState('');
  const [impactText, setImpactText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handlePredict = async () => {
    const litersNum = parseFloat(liters);
    if (!liters || isNaN(litersNum) || litersNum <= 0) return;
    setIsLoading(true);
    setImpactText('');
    
    const prompt = `Write a highly inspiring, 2-sentence paragraph explaining the positive environmental impact of purifying ${litersNum} liters of toxic landfill leachate using the RHIZTIC bio-electrochemical wetland system. Emphasize clean water generation, bio-electricity harvesting, and Net Zero Emissions. Keep it concise.`;
    
    const response = await callGeminiAPI(prompt);
    setImpactText(response);
    setIsLoading(false);
  };

  return (
    <div className="bg-green-900 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden mt-12">
      <div className="absolute top-0 right-0 p-4 opacity-20">
        <Sparkles className="w-24 h-24" />
      </div>
      <div className="relative z-10">
        <h3 className="text-2xl font-bold mb-2 flex items-center gap-2">
          <Activity className="text-green-400" /> Eco-Impact AI Predictor ✨
        </h3>
        <p className="text-green-100 mb-6">Enter the volume of leachate wastewater to see how RHIZTIC would transform it, powered by Gemini AI.</p>
        
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <input 
            type="number" 
            placeholder="e.g., 500" 
            className="px-4 py-3 rounded-lg text-gray-900 font-bold focus:outline-none focus:ring-2 focus:ring-green-400 w-full sm:w-48"
            value={liters}
            onChange={(e) => setLiters(e.target.value)}
          />
          <span className="self-center font-bold text-xl hidden sm:inline">Liters</span>
          <button 
            onClick={handlePredict}
            disabled={isLoading || !liters}
            className="bg-green-500 hover:bg-green-400 disabled:bg-green-800 disabled:text-green-600 text-white font-bold py-3 px-6 rounded-lg transition duration-300 flex items-center justify-center gap-2 shadow-lg"
          >
            {isLoading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            Analyze Impact ✨
          </button>
        </div>

        {impactText && (
          <div className="bg-green-800/50 p-6 rounded-xl border border-green-700 backdrop-blur-sm animate-fade-in">
            <p className="text-lg italic text-green-50 leading-relaxed">"{impactText}"</p>
          </div>
        )}
      </div>
    </div>
  );
};

// --- KOMPONEN ASISTEN AI RHIZTIC (FITUR AI) ---
const RhizticAIAssistant = () => {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: "Hello! I'm the RHIZTIC AI Science Assistant ✨. Ask me anything about our Waste-to-Energy project, Constructed Wetlands, or Microbial Fuel Cells!" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input;
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput('');
    setIsTyping(true);

    const systemPrompt = `You are the RHIZTIC AI Science Assistant, representing a high school team from SMA Negeri 1 Pati at the Youth International Science Fair (YISF). 
    Project RHIZTIC is a Waste-to-Energy IoT Solution using Constructed Wetlands (CW) and Microbial Fuel Cells (MFC) to treat landfill leachate.
    Key facts: 
    - Plant: Typha angustifolia (Cattail) for oxygenating the roots (aerenchyma) and providing root exudates.
    - Bacteria: Electrogenic bacteria in the mud (anaerobic zone).
    - Layers: Stainless Steel Mesh (Anode), Loam mud, Zeolite (Separator), Sand, Graphite & Activated Carbon (Cathode).
    - Performance: Purifies leachate in 3 days, generates 0.15V of electricity continuously.
    - IoT: Uses NodeMCU ESP8266 and Blynk for real-time voltage monitoring.
    Tone: Enthusiastic, scientific, encouraging, and proud. Keep responses relatively short (2-3 short paragraphs max).`;

    const aiResponse = await callGeminiAPI(userMessage, systemPrompt);
    
    setMessages(prev => [...prev, { role: 'assistant', text: aiResponse }]);
    setIsTyping(false);
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden flex flex-col h-[500px]">
      <div className="bg-gradient-to-r from-green-800 to-green-600 p-4 text-white flex items-center gap-3">
        <Sparkles className="w-6 h-6 text-green-300" />
        <div>
          <h3 className="font-bold text-lg">Ask RHIZTIC AI ✨</h3>
          <p className="text-xs text-green-100">Powered by Gemini</p>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm ${msg.role === 'user' ? 'bg-green-500 text-white rounded-br-none' : 'bg-white border border-gray-200 text-gray-700 rounded-bl-none'}`}>
              <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white border border-gray-200 text-gray-500 rounded-2xl rounded-bl-none p-4 shadow-sm flex items-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" /> Thinking...
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-100 flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a science question..." 
          className="flex-1 bg-stone-100 rounded-full px-6 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
        />
        <button 
          type="submit" 
          disabled={!input.trim() || isTyping}
          className="bg-green-600 hover:bg-green-500 disabled:bg-stone-300 text-white rounded-full p-3 transition"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};

// --- KOMPONEN GAME KUIS (FITUR BARU) ---
const QuizGame = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);

  const questions = [
    {
      question: "What is the main function of Typha angustifolia in the RHIZTIC system?",
      options: [
        "To make the wetland look beautiful",
        "To supply oxygen to the roots and provide exudates for bacteria",
        "To absorb the electrical current directly",
        "To heat up the leachate water"
      ],
      answer: 1,
      explanation: "Typha angustifolia uses its aerenchyma tissues to pump oxygen into the root zone, creating a redox gradient, and its root exudates act as food for the electrogenic bacteria."
    },
    {
      question: "Which material is used as the Anode in our Microbial Fuel Cell?",
      options: [
        "Copper Wire",
        "Activated Carbon",
        "Stainless Steel Mesh",
        "Aluminum Foil"
      ],
      answer: 2,
      explanation: "We use a Stainless Steel Mesh as the anode at the bottom of the reactor because of its high conductivity and durability in the anaerobic mud."
    },
    {
      question: "Why do we use a layer of Zeolite in the reactor?",
      options: [
        "To act as a separator between anaerobic and aerobic zones",
        "To generate the electricity",
        "To act as fertilizer for the plants",
        "To power the IoT NodeMCU"
      ],
      answer: 0,
      explanation: "Zeolite acts as a physical filter to trap pollutants and also serves as a separator to maintain the anaerobic (no oxygen) condition at the bottom and aerobic condition at the top."
    },
    {
      question: "Which IoT platform does the SWEET System use to display real-time voltage?",
      options: [
        "Arduino IDE",
        "Blynk",
        "Thingspeak",
        "Raspberry Pi"
      ],
      answer: 1,
      explanation: "The SWEET system connects a NodeMCU ESP8266 to the Blynk platform, allowing us to monitor the bio-electricity output 24/7 from a smartphone."
    },
    {
      question: "Which Sustainable Development Goals (SDGs) does RHIZTIC directly support?",
      options: [
        "SDG 1 (No Poverty) & SDG 2 (Zero Hunger)",
        "SDG 4 (Quality Education) & SDG 5 (Gender Equality)",
        "SDG 6 (Clean Water) & SDG 7 (Clean Energy)",
        "SDG 14 (Life Below Water) & SDG 15 (Life on Land)"
      ],
      answer: 2,
      explanation: "By purifying hazardous leachate and harvesting renewable bio-electricity, RHIZTIC directly targets SDG 6 (Clean Water and Sanitation) and SDG 7 (Affordable and Clean Energy)."
    }
  ];

  const handleAnswerClick = (index) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(index);
    if (index === questions[currentQuestion].answer) {
      setIsCorrect(true);
      setScore(score + 1);
    } else {
      setIsCorrect(false);
    }
  };

  const handleNextQuestion = () => {
    setSelectedAnswer(null);
    setIsCorrect(null);
    const nextQuestion = currentQuestion + 1;
    if (nextQuestion < questions.length) {
      setCurrentQuestion(nextQuestion);
    } else {
      setShowScore(true);
    }
  };

  const restartQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setShowScore(false);
    setSelectedAnswer(null);
    setIsCorrect(null);
  };

  return (
    <div className="bg-white rounded-2xl p-6 text-gray-800 w-full max-w-md mx-auto shadow-xl border border-gray-200">
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-100">
        <h3 className="text-xl font-bold text-green-700 flex items-center gap-2">
           <HelpCircle className="w-6 h-6" /> RHIZTIC Quiz
        </h3>
        {!showScore && (
          <span className="text-sm font-semibold bg-green-100 text-green-800 px-3 py-1 rounded-full">
            Q {currentQuestion + 1} / {questions.length}
          </span>
        )}
      </div>

      {showScore ? (
        <div className="text-center py-8">
          <Award className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-3xl font-bold mb-2">Quiz Completed!</h2>
          <p className="text-lg text-gray-600 mb-6">
            You scored <span className="font-bold text-green-600 text-2xl">{score}</span> out of {questions.length}
          </p>
          <button 
            onClick={restartQuiz}
            className="bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-8 rounded-full transition"
          >
            Play Again
          </button>
        </div>
      ) : (
        <div>
          <h4 className="text-lg font-semibold mb-6 leading-relaxed">
            {questions[currentQuestion].question}
          </h4>
          <div className="space-y-3 mb-6">
            {questions[currentQuestion].options.map((option, index) => {
              let buttonStyle = "bg-stone-50 border-stone-200 hover:bg-green-50 hover:border-green-300 text-gray-700";
              if (selectedAnswer !== null) {
                if (index === questions[currentQuestion].answer) {
                  buttonStyle = "bg-green-500 border-green-600 text-white";
                } else if (index === selectedAnswer && !isCorrect) {
                  buttonStyle = "bg-red-500 border-red-600 text-white";
                } else {
                  buttonStyle = "bg-stone-100 border-stone-200 text-stone-400 opacity-50";
                }
              }

              return (
                <button
                  key={index}
                  onClick={() => handleAnswerClick(index)}
                  disabled={selectedAnswer !== null}
                  className={`w-full text-left px-4 py-3 rounded-xl border-2 transition duration-200 flex items-center justify-between ${buttonStyle}`}
                >
                  <span>{option}</span>
                  {selectedAnswer !== null && index === questions[currentQuestion].answer && <CheckCircle className="w-5 h-5 text-white" />}
                  {selectedAnswer === index && !isCorrect && <XCircle className="w-5 h-5 text-white" />}
                </button>
              );
            })}
          </div>

          {selectedAnswer !== null && (
            <div className={`p-4 rounded-xl mb-6 text-sm ${isCorrect ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
              <p className="font-bold mb-1">{isCorrect ? 'Correct! 🎉' : 'Incorrect!'}</p>
              <p>{questions[currentQuestion].explanation}</p>
            </div>
          )}

          {selectedAnswer !== null && (
            <button 
              onClick={handleNextQuestion}
              className="w-full bg-stone-800 hover:bg-stone-700 text-white font-bold py-3 px-6 rounded-xl transition flex items-center justify-center gap-2"
            >
              {currentQuestion + 1 === questions.length ? 'See Results' : 'Next Question'} <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// --- KOMPONEN GAME ARCADE SIMULASI (DIPERBAIKI: CLEANUP INTERVAL) ---
const EcoHeroGame = () => {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [isPlaying, setIsPlaying] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [items, setItems] = useState([]);
  
  const gameAreaWidth = 300;
  const gameAreaHeight = 350;
  const itemWidth = 40; // perkiraan lebar item

  // Ref untuk menyimpan interval IDs
  const generateIntervalRef = useRef(null);
  const moveIntervalRef = useRef(null);

  // Membersihkan semua interval
  const clearAllIntervals = () => {
    if (generateIntervalRef.current) clearInterval(generateIntervalRef.current);
    if (moveIntervalRef.current) clearInterval(moveIntervalRef.current);
  };

  const startGame = () => {
    clearAllIntervals();
    setScore(0);
    setTimeLeft(30);
    setItems([]);
    setGameOver(false);
    setIsPlaying(true);
  };

  // Effect untuk menangani sisa waktu dan pembuatan item
  useEffect(() => {
    if (!isPlaying) return;

    // Timer countdown
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Game over
          setIsPlaying(false);
          setGameOver(true);
          clearAllIntervals();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Generator item (setiap 1 detik)
    generateIntervalRef.current = setInterval(() => {
      if (!isPlaying) return;
      if (Math.random() > 0.4) {
        const type = Math.random() > 0.5 ? 'waste' : 'oxygen';
        const maxX = gameAreaWidth - itemWidth;
        const x = Math.random() * maxX;
        setItems(prev => [...prev, { id: Date.now() + Math.random(), type, x, y: 0 }]);
      }
    }, 1000);

    return () => {
      clearInterval(timer);
      if (generateIntervalRef.current) clearInterval(generateIntervalRef.current);
    };
  }, [isPlaying, gameAreaWidth]);

  // Effect untuk pergerakan item
  useEffect(() => {
    if (!isPlaying) return;

    moveIntervalRef.current = setInterval(() => {
      setItems(prev => prev.map(item => ({ ...item, y: item.y + 15 })).filter(item => item.y < gameAreaHeight));
    }, 100);

    return () => {
      if (moveIntervalRef.current) clearInterval(moveIntervalRef.current);
    };
  }, [isPlaying, gameAreaHeight]);

  const catchItem = useCallback((id, type) => {
    if (!isPlaying) return;
    if (type === 'waste') {
      setScore(prev => prev + 10);
    } else {
      setScore(prev => prev - 5);
    }
    setItems(prev => prev.filter(item => item.id !== id));
  }, [isPlaying]);

  return (
    <div className="bg-gray-900 rounded-2xl p-6 text-white w-full max-w-md mx-auto shadow-xl border border-gray-700">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-xl font-bold text-green-400 flex items-center gap-2">
             <Gamepad2 /> Bacteria Catcher
          </h3>
          <p className="text-xs text-gray-400">Catch waste (+10), Avoid O₂ (-5)</p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-yellow-400">{score}</div>
          <div className="text-sm">Time: {timeLeft}s</div>
        </div>
      </div>

      <div 
        className="bg-gray-800 rounded-lg relative overflow-hidden mx-auto border-b-4 border-green-800 w-full"
        style={{ height: gameAreaHeight }}
      >
        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-10">
            <button onClick={startGame} className="bg-green-500 hover:bg-green-400 text-white font-bold py-2 px-6 rounded-full flex items-center gap-2 transition">
               Play Game
            </button>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-10 p-4 text-center">
            <Trophy className="w-12 h-12 text-yellow-400 mb-2" />
            <h3 className="text-2xl font-bold mb-2">Game Over!</h3>
            <p className="mb-4">You collected <span className="text-green-400 font-bold">{score}</span> mV of bio-energy.</p>
            <button onClick={startGame} className="bg-blue-500 hover:bg-blue-400 text-white py-2 px-4 rounded-full flex items-center gap-2">
               <RefreshCw className="w-4 h-4" /> Try Again
            </button>
          </div>
        )}

        <div className="absolute bottom-0 w-full h-24 bg-gradient-to-t from-[#2a1b12] to-transparent"></div>

        {items.map(item => {
          const leftPos = Math.min(Math.max(item.x, 0), gameAreaWidth - itemWidth);
          return (
            <div
              key={item.id}
              onClick={() => catchItem(item.id, item.type)}
              className={`absolute cursor-pointer transform hover:scale-110 transition-transform ${item.type === 'waste' ? 'text-green-500' : 'text-blue-300'}`}
              style={{ left: leftPos, top: item.y }}
            >
              {item.type === 'waste' ? (
                  <div className="bg-green-500/20 p-2 rounded-full border border-green-500">
                      <Droplets className="w-6 h-6 text-green-400" />
                  </div>
              ) : (
                  <div className="bg-blue-500/20 p-2 rounded-full border border-blue-300">
                      <span className="font-bold text-blue-200">O₂</span>
                  </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- KOMPONEN UTAMA WEBSITE ---
export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeInteractiveTab, setActiveInteractiveTab] = useState('quiz');

  const navigateTo = (page) => {
    setCurrentPage(page);
    setIsMenuOpen(false);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-gray-800 selection:bg-green-200 selection:text-green-900">
      {/* Tambahan style untuk animasi fade-in */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fadeIn 0.5s ease-out forwards;
        }
      `}</style>

      {/* Navigasi Utama */}
      <nav className="bg-green-900 text-white sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div 
              className="flex items-center gap-2 cursor-pointer" 
              onClick={() => navigateTo('home')}
            >
              <Leaf className="h-8 w-8 text-green-400" />
              <span className="font-bold text-2xl tracking-wider">RHIZTIC</span>
            </div>
            
            <div className="hidden md:flex space-x-8 items-center">
              <button onClick={() => navigateTo('home')} className={`transition ${currentPage === 'home' ? 'text-green-400 font-bold' : 'hover:text-green-300'}`}>Home</button>
              <button onClick={() => navigateTo('education')} className={`transition flex items-center gap-1 ${currentPage === 'education' ? 'text-green-400 font-bold' : 'hover:text-green-300'}`}>
                <BookOpen className="w-4 h-4" /> Learn & Play
              </button>
            </div>

            <div className="md:hidden flex items-center">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)}>
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Menu Mobile */}
        {isMenuOpen && (
          <div className="md:hidden bg-green-800 px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <button onClick={() => navigateTo('home')} className="block w-full text-left px-3 py-2 hover:bg-green-700 rounded-md">Home</button>
            <button onClick={() => navigateTo('education')} className="block w-full text-left px-3 py-2 hover:bg-green-700 rounded-md flex items-center gap-2">
              <BookOpen className="w-4 h-4" /> Learn & Play
            </button>
          </div>
        )}
      </nav>

      {/* --- HALAMAN DEPAN (HOME) --- */}
      {currentPage === 'home' && (
        <main>
          <section className="relative bg-green-900 text-white py-20 lg:py-32 overflow-hidden">
            <div className="absolute inset-0 opacity-20">
                <div className="w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-green-400 via-green-900 to-black"></div>
            </div>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 flex flex-col md:flex-row items-center">
              <div className="md:w-1/2 text-center md:text-left mb-10 md:mb-0">
                <div className="inline-block bg-green-800 px-4 py-1 rounded-full text-green-300 text-sm font-semibold mb-6 border border-green-700 shadow-sm">
                  Innovation by SMA Negeri 1 Pati
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
                  Waste-to-Energy <br />
                  <span className="text-green-400">IoT Solution</span>
                </h1>
                <p className="text-lg md:text-xl text-green-100 mb-8 max-w-lg mx-auto md:mx-0">
                  Transforming hazardous landfill leachate into renewable electricity and clean water using constructed wetlands and rhizosphere bacteria.
                </p>
                <div className="flex justify-center md:justify-start gap-4">
                  <button onClick={() => navigateTo('education')} className="bg-green-500 hover:bg-green-400 text-white font-bold py-3 px-8 rounded-full shadow-lg transition duration-300 flex items-center gap-2">
                    Learn the Science <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="md:w-1/2 flex justify-center">
                <div className="w-72 h-72 md:w-96 md:h-96 bg-green-800 rounded-full border-8 border-green-700 flex items-center justify-center shadow-2xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-green-600 to-green-400 rounded-full opacity-50 blur-lg"></div>
                    <Leaf className="w-32 h-32 text-green-200 z-10 animate-pulse" />
                </div>
              </div>
            </div>
          </section>

          <section className="py-20 bg-stone-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                 <h2 className="text-3xl font-bold text-green-900 mb-4">Core System Features</h2>
                 <div className="w-24 h-1 bg-green-500 mx-auto rounded"></div>
              </div>
              <div className="grid md:grid-cols-3 gap-8 mb-12">
                <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition duration-300 border border-gray-100">
                  <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
                    <Droplets className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-gray-800">Water Bioremediation</h3>
                  <p className="text-gray-600">
                    Zeolite media and plant roots effectively purify dark, toxic leachate water into a clearer state within just 3 days.
                  </p>
                </div>

                <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition duration-300 border border-gray-100">
                  <div className="w-14 h-14 bg-yellow-100 rounded-xl flex items-center justify-center mb-6">
                    <Zap className="w-8 h-8 text-yellow-600" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-gray-800">Renewable Bio-Electricity</h3>
                  <p className="text-gray-600">
                    Generates a stable electrical output of up to 0.15V (5.36 mW/m²) from the electrogenic activity of waste-degrading bacteria.
                  </p>
                </div>

                <div className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-xl transition duration-300 border border-gray-100">
                  <div className="w-14 h-14 bg-emerald-100 rounded-xl flex items-center justify-center mb-6">
                    <Leaf className="w-8 h-8 text-emerald-600" />
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-gray-800">SDG & NZE Aligned</h3>
                  <p className="text-gray-600">
                    Directly contributes to Net Zero Emission targets, SDG 6 (Clean Water), and SDG 7 (Affordable and Clean Energy).
                  </p>
                </div>
              </div>

              <EcoImpactPredictor />
            </div>
          </section>
        </main>
      )}

      {/* --- HALAMAN EDUKASI (LEARN & PLAY) --- */}
      {currentPage === 'education' && (
        <main className="bg-stone-100 min-h-screen pb-20">
          <div className="bg-green-800 text-white py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <button onClick={() => navigateTo('home')} className="text-green-300 hover:text-white flex items-center gap-2 mb-6 transition">
                <ArrowLeft className="w-4 h-4" /> Back to Home
              </button>
              <h1 className="text-3xl md:text-4xl font-bold mb-4">The Science Behind RHIZTIC</h1>
              <p className="text-green-100 max-w-2xl text-lg">
                Explore the biological and electrochemical processes, ask our AI assistant, or test your knowledge in our interactive zone.
              </p>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 flex flex-col lg:flex-row gap-8">
            
            {/* Kolom Kiri: Teori & Chat AI */}
            <div className="lg:w-3/5 space-y-8">
              
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
                <section className="mb-10">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">01</span> 
                    Constructed Wetland (CW)
                  </h2>
                  <p className="text-gray-600 leading-relaxed mb-4">
                    A Constructed Wetland is an artificial marsh designed to treat wastewater. In the RHIZTIC system, we use layers of <strong>Zeolite</strong> and sand as physical filters. These materials trap suspended solids and heavy metals found in landfill leachate.
                  </p>
                  <p className="text-gray-600 leading-relaxed">
                    The star of our wetland is the <em>Typha angustifolia</em> (Cattail plant). Its roots provide organic exudates (food) for bacteria, while its aerenchyma tissues transport oxygen deep into the root zone, creating a perfect habitat for wastewater purification.
                  </p>
                </section>

                <section className="mb-10">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">02</span> 
                    Microbial Fuel Cell (MFC)
                  </h2>
                  <p className="text-gray-600 leading-relaxed mb-4">
                    MFC is a bio-electrochemical system that drives an electric current by using bacteria. In the bottom (anaerobic) layer of our reactor, <strong>electrogenic bacteria</strong> consume the organic waste from the leachate.
                  </p>
                  <div className="bg-stone-50 p-6 rounded-xl border border-stone-200">
                    <h4 className="font-bold text-gray-800 mb-2">The Electron Transfer Process:</h4>
                    <ul className="space-y-3">
                      <li className="flex gap-3">
                        <Zap className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
                        <span className="text-gray-600 text-sm">Bacteria digest waste and release electrons (e⁻) and protons (H⁺).</span>
                      </li>
                      <li className="flex gap-3">
                        <Zap className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
                        <span className="text-gray-600 text-sm">Electrons are captured by the <strong>Anode</strong> (Stainless Steel Mesh) and travel through a wire.</span>
                      </li>
                      <li className="flex gap-3">
                        <Zap className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
                        <span className="text-gray-600 text-sm">At the <strong>Cathode</strong> (Graphite), electrons combine with oxygen from the plant roots and protons to form clean water (H₂O).</span>
                      </li>
                    </ul>
                  </div>
                </section>

                <section>
                  <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm">03</span> 
                    The SWEET System IoT
                  </h2>
                  <p className="text-gray-600 leading-relaxed">
                    To monitor this microscopic process, we built the <strong>Smart Wetland Electrical Evaluation & Tracking (SWEET)</strong> system. Using a NodeMCU ESP8266 microcontroller connected to the circuit, we can read the voltage generated by the bacteria and send it via WiFi to our smartphones in real-time.
                  </p>
                </section>
              </div>

              {/* Komponen Chat AI */}
              <div id="ai-assistant">
                 <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <MessageSquare className="text-green-600" /> Have More Questions?
                </h2>
                <RhizticAIAssistant />
              </div>

            </div>

            {/* Kolom Kanan: Area Interaktif (Kuis / Arcade) */}
            <div className="lg:w-2/5">
               <div className="sticky top-24">
                  
                  {/* Tab Navigasi Interaktif */}
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-2 mb-6 flex gap-2">
                    <button 
                      onClick={() => setActiveInteractiveTab('quiz')}
                      className={`flex-1 py-3 px-4 rounded-xl font-bold transition flex justify-center items-center gap-2 ${activeInteractiveTab === 'quiz' ? 'bg-green-100 text-green-800' : 'text-gray-500 hover:bg-stone-50'}`}
                    >
                      <HelpCircle className="w-5 h-5" /> Knowledge Quiz
                    </button>
                    <button 
                      onClick={() => setActiveInteractiveTab('arcade')}
                      className={`flex-1 py-3 px-4 rounded-xl font-bold transition flex justify-center items-center gap-2 ${activeInteractiveTab === 'arcade' ? 'bg-green-100 text-green-800' : 'text-gray-500 hover:bg-stone-50'}`}
                    >
                      <Gamepad2 className="w-5 h-5" /> Arcade Game
                    </button>
                  </div>

                  {activeInteractiveTab === 'quiz' ? (
                    <div className="animate-fade-in">
                      <QuizGame />
                    </div>
                  ) : (
                    <div className="animate-fade-in">
                      <div className="bg-white rounded-2xl p-6 text-center mb-4 shadow-sm border border-gray-200">
                        <h3 className="text-lg font-bold text-green-800 mb-2">Interactive Simulation</h3>
                        <p className="text-sm text-gray-600">
                          Experience the life of an electrogenic bacterium in the anode zone. Collect waste to generate electricity, but avoid oxygen!
                        </p>
                      </div>
                      <EcoHeroGame />
                    </div>
                  )}

               </div>
            </div>

          </div>
        </main>
      )}

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-400 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center flex flex-col items-center justify-center gap-2">
            <p className="text-sm">
              &copy; 2026 RHIZTIC Team - SMA Negeri 1 Pati. Developed for Youth International Science Fair.
            </p>
            <p className="text-xs text-stone-600 flex items-center gap-1">
              Powered by <Sparkles className="w-3 h-3" /> Gemini AI
            </p>
        </div>
      </footer>
    </div>
  );
}