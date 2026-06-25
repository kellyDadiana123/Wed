import React, { useState, useEffect, useRef } from "react";
import { 
  Leaf, 
  Search, 
  Heart, 
  Sparkles, 
  Calculator, 
  BookOpen, 
  MessageSquare, 
  User, 
  Check, 
  LogOut, 
  ArrowRight, 
  ChevronRight, 
  Info, 
  Filter, 
  Loader2, 
  Calendar, 
  Activity, 
  ShieldCheck, 
  X,
  Mail,
  Send,
  Sliders,
  HelpCircle
} from "lucide-react";
import { INITIAL_FRUITS, BLOG_ARTICLES, Fruit, ChatMessage, BlogArticle } from "./types";

export default function App() {
  // Estado para la navegación (Pestañas activas)
  const [activeTab, setActiveTab] = useState<"home" | "dictionary" | "calculator" | "blog" | "assistant" | "auth">("home");

  // Estado de la lista de frutas (comienza con datos estáticos, ampliable con Gemini)
  const [fruits, setFruits] = useState<Fruit[]>(() => {
    const saved = localStorage.getItem("mundo_frutal_fruits");
    return saved ? JSON.parse(saved) : INITIAL_FRUITS;
  });

  // Estados para búsqueda y filtrado en el Diccionario
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [selectedNutrient, setSelectedNutrient] = useState("Todos");

  // Estado de Autenticación de Usuario
  const [user, setUser] = useState<{ email: string; name: string } | null>(() => {
    const saved = localStorage.getItem("mundo_frutal_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  // Estado del Asistente de Chat (Chatbot)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const defaultMsg: ChatMessage = {
      id: "welcome",
      text: "¡Hola! Soy tu Asistente Nutricional inteligente de Mundo Frutal. 🍎 ¿Tienes preguntas sobre los aportes de las frutas, recetas de batidos detox o nutrición saludable? Escríbeme o elige una de las preguntas sugeridas.",
      sender: "bot",
      timestamp: new Date()
    };
    return [defaultMsg];
  });
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Estado de la Calculadora Nutricional
  const [age, setAge] = useState<number | "">("");
  const [activity, setActivity] = useState<"low" | "medium" | "high">("medium");
  const [goal, setGoal] = useState<"energy" | "health" | "recovery">("health");
  const [portionResult, setPortionResult] = useState<number | null>(null);
  const [aiAdvise, setAiAdvise] = useState<string>("");
  const [isCalculatorLoading, setIsCalculatorLoading] = useState(false);

  // AI custom fruit search state
  const [aiFruitQuery, setAiFruitQuery] = useState("");
  const [isAiFruitLoading, setIsAiFruitLoading] = useState(false);
  const [aiFruitError, setAiFruitError] = useState("");

  // Blog Article Reader Modal Space
  const [selectedArticle, setSelectedArticle] = useState<BlogArticle | null>(null);

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Banner announcement
  const [showBanner, setShowBanner] = useState(true);

  // Status connection indicator
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  // Sincronizar frutas con el almacenamiento local (localStorage)
  useEffect(() => {
    localStorage.setItem("mundo_frutal_fruits", JSON.stringify(fruits));
  }, [fruits]);

  // Sincronizar el estado del usuario
  useEffect(() => {
    if (user) {
      localStorage.setItem("mundo_frutal_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("mundo_frutal_user");
    }
  }, [user]);

  // Verificar el estado de la API y cargar modo demo si falta la API Key
  useEffect(() => {
    fetch("/api/status")
      .then((res) => res.json())
      .then((data) => {
        setApiOnline(data.hasApiKey);
      })
      .catch(() => {
        setApiOnline(false);
      });
  }, []);

  // Message scroll behavior
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Toggle favorite fruit handler
  const handleToggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFruits(prev => prev.map(fruit => {
      if (fruit.id === id) {
        return { ...fruit, isFavorite: !fruit.isFavorite };
      }
      return fruit;
    }));
  };

  // Trigger search categories from home screen indicators
  const handleHomeCategorySearch = (category: string) => {
    setSelectedCategory(category);
    setActiveTab("dictionary");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Interactive newsletter submit
  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setIsSubscribed(true);
      setTimeout(() => {
        setNewsletterEmail("");
        setIsSubscribed(false);
      }, 5000);
    }
  };

  // Mock authenticate process
  const handleAuthenticate = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      const formattedName = isRegistering ? (nameInput || "Usuario Frutal") : (emailInput.split("@")[0]);
      setUser({
        email: emailInput.trim(),
        name: formattedName.charAt(0).toUpperCase() + formattedName.slice(1)
      });
      setEmailInput("");
      setPasswordInput("");
      setNameInput("");
      setActiveTab("home");
    }
  };

  // Lógica de la Calculadora de Recomendaciones de Porciones
  const handleCalculatePortions = async () => {
    let basePortions = 3;
    const numAge = Number(age) || 25;

    // Lógica básica de cálculo basada en actividad y edad
    if (activity === "medium") basePortions = 4;
    if (activity === "high") basePortions = 5;
    if (numAge > 45) basePortions -= 1;
    if (basePortions < 3) basePortions = 3;

    setPortionResult(basePortions);
    setIsCalculatorLoading(true);
    setAiAdvise("");

    try {
      const response = await fetch("/api/gemini/nutrition-advise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age: numAge,
          activity,
          goal,
          portionGoal: basePortions
        })
      });
      const data = await response.json();
      if (data.error) {
        setAiAdvise("¡Cálculo finalizado! Consume deliciosas frutas cítricas para inmunidad, fresas para antioxidación y plátanos para potasio. (Gemini offline)");
      } else {
        setAiAdvise(data.text);
      }
    } catch (err) {
      setAiAdvise("Recomendamos una dosis de 3 a 5 raciones combinando aguacate por grasas saludables y piña con frutos rojos para tu metabolismo.");
    } finally {
      setIsCalculatorLoading(false);
    }
  };

  // Lógica para crear una fruta exótica personalizada con IA
  const handleCreateAiFruit = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = aiFruitQuery.trim();
    if (!query) return;

    setIsAiFruitLoading(true);
    setAiFruitError("");

    try {
      const response = await fetch("/api/gemini/fruit-nutrition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fruitName: query })
      });
      
      if (!response.ok) {
        throw new Error("No se pudo conectar a la base de datos de IA.");
      }

      const newFruitData = await response.json();

      if (newFruitData.error) {
        throw new Error(newFruitData.error);
      }

      // Añadir la fruta de forma segura con colores de fondo de alta calidad
      const newFruit: Fruit = {
        id: "ai_" + Date.now(),
        name: newFruitData.name || query,
        scientificName: newFruitData.scientificName || "Plantae exoticum",
        category: newFruitData.category || "Exótica",
        description: newFruitData.description || "Fruta analizada dinámicamente con IA de alta calidad.",
        nutrients: newFruitData.nutrients || ["Vitaminas", "Minerales"],
        nutritionalValue: Number(newFruitData.nutritionalValue) || 80,
        fact: newFruitData.fact || "Analizada con Inteligencia Artificial con aportes reales.",
        imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAOFVmRcFvOM75cT6Rn1DlgllyiRfl33YjhGMwmhJX2QSWWNEFGnKWzwezjleuj3ErhW_yPf0GWz952uBAFB8v8qjZnfA8bgknK3NUV_kR51SnMg6zyrULh9Oe3bSIZ9l6QSATRAsvzHt4l2hWUSTQ4rGkMJLz5-i2znMajk98xe54OiJuzSQmMfjgPzbv3xFXHW08zVNMyyZ5BOKl5wD9FOg3IyzG-6stm1hpSG2L0xxRJoemKEMd7SZHDqPys04-myoc7AKi3RgQ", // Plantilla de piña elegante como respaldo
        isAiGenerated: true
      };

      setFruits(prev => {
        // Evitar nombres duplicados
        if (prev.some(f => f.name.toLowerCase() === newFruit.name.toLowerCase())) {
          return prev;
        }
        return [newFruit, ...prev];
      });

      setAiFruitQuery("");
      // Enfocar o desplazarse automáticamente para ver la nueva ficha
      setSearchQuery(newFruit.name);
    } catch (err: any) {
      setAiFruitError(err.message || "No se pudo generar la fruta. Revisa tu conexión.");
    } finally {
      setIsAiFruitLoading(false);
    }
  };

  // Despachador de mensajes del bot conversacional
  const handleSendChatMessage = async (textToSend?: string) => {
    const rawMessage = textToSend || chatInput;
    if (!rawMessage.trim() || isChatLoading) return;

    const userMsg: ChatMessage = {
      id: "user_" + Date.now(),
      text: rawMessage,
      sender: "user",
      timestamp: new Date()
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!textToSend) setChatInput("");
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/gemini/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: rawMessage,
          // Limitar el historial de contexto para optimizar tokens
          history: chatMessages.slice(-6)
        })
      });

      const data = await response.json();
      
      const botMsg: ChatMessage = {
        id: "bot_" + Date.now(),
        text: data.response || "Lo siento, no tengo respuesta en este momento.",
        sender: "bot",
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, botMsg]);
    } catch (err) {
      const errMsg: ChatMessage = {
        id: "err_" + Date.now(),
        text: "Error de red. Asegúrate de que el servidor esté activo para usar la IA de Mundo Frutal.",
        sender: "bot",
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, errMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Formatted catalog list based on searches, category selection and nutrient selection
  const filteredCatalog = fruits.filter(fruit => {
    const matchesSearch = fruit.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          fruit.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          fruit.nutrients.some(n => n.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === "Todas" || 
                            fruit.category.toLowerCase() === selectedCategory.toLowerCase();
    
    const matchesNutrient = selectedNutrient === "Todos" || 
                            fruit.nutrients.some(n => n.toLowerCase() === selectedNutrient.toLowerCase());

    return matchesSearch && matchesCategory && matchesNutrient;
  });

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col font-sans transition-colors duration-300">
      
      {/* 1. TOP STATS HEADER BANNER CLIENT */}
      {showBanner && (
        <div id="welcome-banner" className="bg-linear-to-r from-primary to-primary-container text-white text-xs md:text-sm py-2 px-4 relative flex justify-between items-center z-50">
          <div className="flex items-center gap-2 mx-auto">
            <span className="bg-white/20 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider">MUNDO FRUTAL IA v2.0</span>
            <span>Descubre la enciclopedia inteligente y expande el catálogo dinámicamente con IA</span>
            {apiOnline === false && (
              <span className="bg-amber-400 text-on-primary-container font-semibold px-2 py-0.5 rounded ml-2">Modo Demostración</span>
            )}
          </div>
          <button onClick={() => setShowBanner(false)} className="text-white/80 hover:text-white transition-colors cursor-pointer" aria-label="Cerrar aviso">
            <X size={14} />
          </button>
        </div>
      )}

      {/* 2. NAVEGACIÓN GLOBAL - ESCRITORIO */}
      <nav id="desktop-nav" className="sticky top-0 bg-surface/85 backdrop-blur-md border-b border-white/10 z-40 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 flex items-center justify-between">
          
          {/* Logo */}
          <div 
            onClick={() => setActiveTab("home")} 
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="bg-primary text-black p-2.5 rounded-none group-hover:scale-105 transition-transform duration-200">
              <Leaf size={22} className="fill-current" />
            </div>
            <div>
              <span className="text-lg font-black font-display text-white tracking-widest uppercase block leading-none">Mundo Frutal</span>
              <span className="block text-[8px] uppercase tracking-[0.3em] text-primary font-black font-sans mt-1">Educación Botánica</span>
            </div>
          </div>

          {/* Nav items */}
          <div className="hidden md:flex items-center gap-8">
            <button 
              onClick={() => setActiveTab("home")}
              className={`text-[10px] uppercase tracking-widest font-black transition-colors duration-200 cursor-pointer ${activeTab === "home" ? "text-primary border-b-2 border-primary pb-1" : "text-white/60 hover:text-white"}`}
            >
              Inicio
            </button>
            <button 
              onClick={() => setActiveTab("dictionary")}
              className={`text-[10px] uppercase tracking-widest font-black transition-colors duration-200 cursor-pointer ${activeTab === "dictionary" ? "text-primary border-b-2 border-primary pb-1" : "text-white/60 hover:text-white"}`}
            >
              Diccionario
            </button>
            <button 
              onClick={() => setActiveTab("calculator")}
              className={`text-[10px] uppercase tracking-widest font-black transition-colors duration-200 cursor-pointer ${activeTab === "calculator" ? "text-primary border-b-2 border-primary pb-1" : "text-white/60 hover:text-white"}`}
            >
              Calculadora
            </button>
            <button 
              onClick={() => setActiveTab("blog")}
              className={`text-[10px] uppercase tracking-widest font-black transition-colors duration-200 cursor-pointer ${activeTab === "blog" ? "text-primary border-b-2 border-primary pb-1" : "text-white/60 hover:text-white"}`}
            >
              Artículos & Blog
            </button>
            <button 
              onClick={() => setActiveTab("assistant")}
              className={`text-[9px] uppercase tracking-widest font-black transition-all duration-200 cursor-pointer flex items-center gap-1.5 bg-primary/10 hover:bg-primary/20 px-4 py-2 rounded-none border border-primary/30 ${activeTab === "assistant" ? "text-primary font-black" : "text-white"}`}
            >
              <Sparkles size={12} /> Asistente IA
            </button>
          </div>

          {/* Compact search & User status */}
          <div className="flex items-center gap-3">
            <div className="relative hidden lg:block">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40" />
              <input 
                type="text" 
                placeholder="Buscar fruta..." 
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeTab !== "dictionary") setActiveTab("dictionary");
                }}
                className="pl-9 pr-4 py-2 text-xs rounded-none bg-[#121212] border border-white/15 text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-primary w-40 focus:w-56 transition-all duration-300"
              />
            </div>

            {user ? (
              <div className="flex items-center gap-2 bg-[#121212] px-3.5 py-1.5 rounded-none border border-white/15">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#F27D26]">✨ {user.name}</span>
                <button 
                  onClick={() => {
                    setUser(null);
                    setActiveTab("home");
                  }} 
                  className="text-white/50 hover:text-primary transition-colors ml-1"
                  title="Cerrar sesión"
                >
                  <LogOut size={13} />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setActiveTab("auth")}
                className="flex items-center gap-1.5 text-[9px] uppercase tracking-widest font-black px-4.5 py-2.5 bg-white text-black hover:bg-primary hover:text-white transition-all cursor-pointer rounded-none border border-white"
              >
                <User size={13} /> Iniciar Sesión
              </button>
            )}
          </div>

        </div>
      </nav>

      {/* 3. ÁREA PRINCIPAL DEL CANVAS DE TRABAJO */}
      <main className="flex-grow pb-24 md:pb-8">

        {/* ================= HOME TAB VIEW ================= */}
        {activeTab === "home" && (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-12 animate-fadeIn">
            
            {/* PANEL HERO ESTILO BENTO - DISEÑO DIVIDIDO */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-surface-container border border-white/10 rounded-none p-6 md:p-12 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10" />
              <div className="absolute -bottom-10 -left-10 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10" />
              
              {/* Columna Izquierda: Propuesta de Valor Principal */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-1.5 bg-[#121212] px-4 py-2 rounded-none border border-white/15">
                  <Sparkles size={13} className="text-primary" />
                  <span className="text-[9px] font-black text-white tracking-[0.25em] uppercase font-mono">#1 en Nutrición Natural</span>
                </div>
                
                <h1 className="text-4xl md:text-[54px] font-black font-display leading-[0.95] tracking-tighter uppercase text-white">
                  Transforma tu vida, <br />
                  <span className="text-primary">una fruta</span> a la vez
                </h1>
                
                <p className="text-xs md:text-sm text-white/60 leading-relaxed font-sans">
                  Explora la ciencia, los beneficios y el sabor de la naturaleza. Encuentra la información nutricional más precisa en un entorno diseñado para inspirar hábitos saludables todos los días.
                </p>

                {/* Buscador minimalista en vivo con etiquetas de categoría */}
                <div className="space-y-3">
                  <div className="relative max-w-lg shadow-xs group">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 focus:text-primary transition-colors duration-200" />
                    <input 
                      type="text"
                      placeholder="Busca una fruta o vitamina..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          setActiveTab("dictionary");
                        }
                      }}
                      className="w-full pl-12 pr-6 py-4 rounded-none border border-white/15 bg-[#121212] focus:bg-[#1a1a1a] focus:outline-none focus:ring-1 focus:ring-primary hover:border-white/20 transition-all duration-300 placeholder:text-white/25 text-sm"
                    />
                    <button 
                      onClick={() => setActiveTab("dictionary")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-black text-xs font-black uppercase tracking-widest px-5 py-2.5 rounded-none hover:bg-opacity-90 transition-opacity"
                    >
                      Buscar
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-widest text-[#ababab]">
                    <span className="font-extrabold text-white/40">Búsquedas populares:</span>
                    <button onClick={() => { setSearchQuery("Manzana"); setActiveTab("dictionary"); }} className="hover:text-primary underline">Manzana</button>
                    <span>•</span>
                    <button onClick={() => { setSearchQuery("Kiwi"); setActiveTab("dictionary"); }} className="hover:text-primary underline">Kiwi</button>
                    <span>•</span>
                    <button onClick={() => { setSearchQuery("Vitamina C"); setActiveTab("dictionary"); }} className="hover:text-primary underline">Vitamina C</button>
                  </div>
                </div>
              </div>

              {/* Columna Derecha: Composición de imágenes de alta resolución con tarjeta de datos translúcida */}
              <div className="lg:col-span-6 relative rounded-none border border-white/10 overflow-hidden aspect-video lg:aspect-square group shadow-sm bg-[#0d0d0d] min-h-[280px]">
                <img 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDlLOce9cHAh3oOdbj2m26Tha_dVQGH4u4WREn083eY4aisIxo89UjGBltHG_dMMBvgpfFluhM8tioX0UyslX9Epn4mmt9f4W8muwSWGwmime_fLC-JCeWRGGRz1IvtVFE6_l8hVPZ68na0F85s_MfGaJ43ca3Uho9agV8y-443wrHm0R9PbM5r3l0ZpXVzAa8exfUVzlTfm_veLPX6aQ9WuB9du7GUUwGZ4duGyPx8wet6FYjqi5EXm8Xuz34lrlmjYJv4fH1RkwU" 
                  alt="Frutas frescas flotando" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                
                {/* Información rápida flotante con efecto Glassmorphic */}
                <div className="absolute bottom-4 left-4 right-4 md:bottom-6 md:left-6 md:right-6 bg-black/85 backdrop-blur-md p-4 rounded-none border border-white/15 flex items-center justify-between shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-primary text-black rounded-none">
                      <Leaf size={16} className="fill-current" />
                    </div>
                    <div>
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-white">Base de Datos Curada</h4>
                      <p className="text-[9px] font-mono tracking-wider text-white/50 uppercase">Nutrición botánica 100% verídica</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setActiveTab("dictionary")}
                    className="flex items-center gap-0.5 text-[10px] uppercase tracking-widest font-black text-primary hover:underline cursor-pointer"
                  >
                    Ver Diccionario <ChevronRight size={14} />
                  </button>
                </div>
              </div>

            </div>

            {/* Enlaces rápidos a categorías */}
            <div className="space-y-4">
              <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Explorar por categorías</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div 
                  onClick={() => handleHomeCategorySearch("Cítrico")}
                  className="p-6 bg-surface-container hover:bg-white hover:text-black rounded-none border border-white/10 hover:border-white cursor-pointer text-center space-y-3 transition-all duration-300 group"
                >
                  <span className="text-3xl group-hover:scale-110 block transform transition-transform">🍊</span>
                  <h4 className="text-xs font-black uppercase tracking-widest text-white group-hover:text-black">Cítricos</h4>
                  <p className="text-[10px] text-[#ababab] group-hover:text-black/60 font-sans">Ricos en vitamina C e hidratación</p>
                </div>
                <div 
                  onClick={() => handleHomeCategorySearch("Tropical")}
                  className="p-6 bg-surface-container hover:bg-white hover:text-black rounded-none border border-white/10 hover:border-white cursor-pointer text-center space-y-3 transition-all duration-300 group"
                >
                  <span className="text-3xl group-hover:scale-110 block transform transition-transform">🍌</span>
                  <h4 className="text-xs font-black uppercase tracking-widest text-white group-hover:text-black">Tropicales</h4>
                  <p className="text-[10px] text-[#ababab] group-hover:text-black/60 font-sans">Energéticos y dulces naturales</p>
                </div>
                <div 
                  onClick={() => handleHomeCategorySearch("Bayas")}
                  className="p-6 bg-surface-container hover:bg-white hover:text-black rounded-none border border-white/10 hover:border-white cursor-pointer text-center space-y-3 transition-all duration-300 group"
                >
                  <span className="text-3xl group-hover:scale-110 block transform transition-transform">🫐</span>
                  <h4 className="text-xs font-black uppercase tracking-widest text-white group-hover:text-black">Bayas</h4>
                  <p className="text-[10px] text-[#ababab] group-hover:text-black/60 font-sans">Cargados de antioxidantes vitales</p>
                </div>
                <div 
                  onClick={() => handleHomeCategorySearch("Grasa Saludable")}
                  className="p-6 bg-surface-container hover:bg-white hover:text-black rounded-none border border-white/10 hover:border-white cursor-pointer text-center space-y-3 transition-all duration-300 group"
                >
                  <span className="text-3xl group-hover:scale-110 block transform transition-transform">🥑</span>
                  <h4 className="text-xs font-black uppercase tracking-widest text-white group-hover:text-black">Grasas Lindas</h4>
                  <p className="text-[10px] text-[#ababab] group-hover:text-black/60 font-sans">Lípidos protectores de la salud</p>
                </div>
              </div>
            </div>

            {/* Sección de Frutas Destacadas */}
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-2xl font-black font-display text-white uppercase tracking-wider">Frutas Destacadas</h2>
                  <p className="text-[10px] uppercase tracking-widest font-mono text-white/50">Aportes científicos para potenciar tu salud del día a día.</p>
                </div>
                <button 
                  onClick={() => { setSelectedCategory("Todas"); setActiveTab("dictionary"); }} 
                  className="hidden md:flex items-center gap-1.5 text-[10px] uppercase tracking-widest font-black px-4.5 py-2.5 bg-white text-black hover:bg-primary hover:text-white transition-all cursor-pointer rounded-none border border-white"
                >
                  Ver el catálogo entero <ArrowRight size={14} />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {fruits.slice(0, 3).map((fruit) => (
                  <div 
                    key={fruit.id}
                    onClick={() => {
                      setSearchQuery(fruit.name);
                      setActiveTab("dictionary");
                    }} 
                    className="bg-surface-container border border-white/10 rounded-none overflow-hidden hover:border-primary/50 transition-all duration-300 group cursor-pointer"
                  >
                    <div className="relative aspect-video overflow-hidden bg-[#0d0d0d]">
                      <img 
                        src={fruit.imageUrl} 
                        alt={fruit.name} 
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 bg-black/85 backdrop-blur-md px-3 py-1 rounded-none text-[9px] font-black uppercase tracking-widest text-[#F27D26] border border-white/10">
                        {fruit.category}
                      </div>
                      <button 
                        onClick={(e) => handleToggleFavorite(fruit.id, e)}
                        className="absolute top-3 right-3 p-2 bg-black/85 border border-white/10 rounded-none shadow-xs hover:scale-115 transition-transform text-[#be0036]"
                        aria-label="Agregar a favoritos"
                      >
                        <Heart size={14} className={fruit.isFavorite ? "fill-[#be0036]" : ""} />
                      </button>
                    </div>
                    <div className="p-6 space-y-4">
                      <div className="space-y-1">
                        <h3 className="text-lg font-black uppercase tracking-widest text-white group-hover:text-primary transition-colors">{fruit.name}</h3>
                        <p className="text-[10px] font-mono uppercase tracking-wider text-white/40 italic">{fruit.scientificName}</p>
                      </div>
                      <p className="text-xs text-white/60 line-clamp-2 leading-relaxed">
                        {fruit.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {fruit.nutrients.map((n, idx) => (
                          <span key={idx} className="bg-[#121212] text-white/60 text-[9px] uppercase font-bold tracking-wider py-1 px-2.5 rounded-none border border-white/5">
                            {n}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Banner del Asesor Inteligente IA */}
            <div className="bg-[#0a0a0a] border border-[#F27D26]/35 rounded-none p-8 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl text-center md:text-left">
                <div className="inline-flex items-center gap-1.5 bg-[#F27D26]/10 text-[#F27D26] text-[9px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-none border border-[#F27D26]/20">
                  <Sparkles size={11} /> NUTRICIÓN CON IA DE GEMINI
                </div>
                <h3 className="text-xl font-black uppercase tracking-wider text-white">¿Necesitas sugerencias optimizadas para tu cuerpo?</h3>
                <p className="text-xs text-white/60 leading-relaxed font-sans">
                  Nuestra calculadora nutricional interactúa con el modelo Gemini para analizar tu edad, nivel de actividad y darte recomendaciones dietéticas clínicamente seguras y deliciosas.
                </p>
              </div>
              <button 
                onClick={() => setActiveTab("calculator")}
                className="bg-[#F27D26] text-black font-black uppercase tracking-[0.15em] text-xs px-8 py-4 rounded-none hover:bg-white hover:text-black active:scale-95 transition-all shadow-xs cursor-pointer inline-flex items-center gap-2 whitespace-nowrap"
              >
                <Calculator size={13} /> Usar Calculadora IA
              </button>
            </div>

          </div>
        )}


        {/* ================= DICTIONARY TAB VIEW ================= */}
        {activeTab === "dictionary" && (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-8 animate-fadeIn">
            
            <div className="text-center space-y-2">
              <h1 className="text-3xl md:text-4xl font-black font-display text-white uppercase tracking-wider">El Diccionario Frutal</h1>
              <p className="text-[10px] uppercase tracking-widest font-mono text-white/50 max-w-xl mx-auto">
                Explora el catálogo curado, conoce beneficios metabólicos y agrega nuevos frutos dinámicamente con Inteligencia Artificial.
              </p>
            </div>

            {/* Panel de filtros + Generador de IA personalizado */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Barra lateral de filtros */}
              <aside className="lg:col-span-3 space-y-6">
                
                {/* Buscador compacto */}
                <div className="bg-surface-container border border-white/10 rounded-none p-5 space-y-3 shadow-none">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#F27D26]">Buscar</h4>
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                    <input 
                      type="text"
                      placeholder="Ej. Antioxidantes, Manzana..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full text-xs pl-8 pr-4 py-2.5 rounded-none bg-surface border border-white/15 text-white placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* Opciones de filtrado por categoría */}
                <div className="bg-surface-container border border-white/10 rounded-none p-5 space-y-3 shadow-none">
                  <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-primary">
                    <Filter size={14} />
                    <span>Categorías</span>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {["Todas", "Pomo", "Tropical", "Bayas", "Cítrico", "Grasa Saludable"].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`text-[10px] uppercase tracking-widest font-black py-2 px-3 rounded-none text-left transition-colors cursor-pointer ${selectedCategory === cat ? "bg-primary text-black" : "text-white/60 hover:bg-[#121212]"}`}
                      >
                        {cat === "Todas" ? "Todas las categorías" : cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Filtro de Nutrientes Principales */}
                <div className="bg-surface-container border border-white/10 rounded-none p-5 space-y-3 shadow-none">
                  <h4 className="text-xs font-black uppercase tracking-widest text-[#F27D26]">Nutriente Estrella</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {["Todos", "Vitamina C", "Antioxidantes", "Potasio", "Vitamina A", "Grasas Buenas", "Fibra"].map((nut) => (
                      <button
                        key={nut}
                        onClick={() => setSelectedNutrient(nut)}
                        className={`text-[9px] uppercase tracking-wider font-bold py-1.5 px-3 rounded-none border transition-all cursor-pointer ${selectedNutrient === nut ? "bg-primary border-primary text-black font-black" : "border-white/15 text-white/60 hover:bg-[#121212]"}`}
                      >
                        {nut}
                      </button>
                    ))}
                  </div>
                </div>

                {/* AVANZADO: GENERADOR DINÁMICO DE FRUTAS CON IA (INTEGRACIÓN CON GEMINI) */}
                <div className="bg-[#0a0a0a] border border-[#F27D26]/30 rounded-none p-5 space-y-4 shadow-none">
                  <div className="flex items-center gap-1.5">
                    <Sparkles size={14} className="text-primary" />
                    <h4 className="text-[10px] font-black uppercase tracking-wider text-[#F27D26]">Ampliar catálogo con IA</h4>
                  </div>
                  <p className="text-[11px] text-[#ababab] leading-relaxed font-sans">
                    ¿No encuentras una fruta (ej. Guanábana, Guayaba, Fresa)? Escríbela y Gemini generará su ficha científica en vivo.
                  </p>
                  
                  <form onSubmit={handleCreateAiFruit} className="space-y-3.5">
                    <input 
                      type="text"
                      placeholder="Nombre de la fruta..."
                      value={aiFruitQuery}
                      onChange={(e) => setAiFruitQuery(e.target.value)}
                      disabled={isAiFruitLoading}
                      className="w-full text-xs px-3.5 py-2.5 border border-white/15 bg-surface text-white rounded-none focus:outline-none focus:ring-1 focus:ring-primary disabled:opacity-60 placeholder:text-white/20"
                    />
                    
                    <button
                      type="submit"
                      disabled={isAiFruitLoading || !aiFruitQuery.trim()}
                      className="w-full bg-primary text-black text-xs font-black uppercase tracking-widest py-3 rounded-none hover:bg-white hover:text-black active:scale-95 transition-all flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
                    >
                      {isAiFruitLoading ? (
                        <>
                          <Loader2 size={12} className="animate-spin" /> Generando...
                        </>
                      ) : (
                        <>
                          <Sparkles size={12} /> Generar Ficha IA
                        </>
                      )}
                    </button>
                  </form>
                  
                  {aiFruitError && (
                    <p className="text-[10px] text-tertiary bg-[#420d13]/40 p-2.5 rounded-none border border-tertiary/15">
                      ⚠️ {aiFruitError}
                    </p>
                  )}
                </div>

              </aside>

              {/* Rejilla del Diccionario de Frutas */}
              <div className="lg:col-span-9 space-y-6">
                
                {filteredCatalog.length === 0 ? (
                  <div className="bg-surface-container border border-white/10 rounded-none p-10 text-center space-y-4">
                    <HelpCircle size={44} className="text-white/30 mx-auto" />
                    <h3 className="text-lg font-black uppercase tracking-wider text-white">No encontramos coincidencias</h3>
                    <p className="text-xs text-white/50 max-w-sm mx-auto font-sans">
                      Intenta reajustando tus filtros de categorías o utiliza nuestra **Caja Generadora de IA** a tu izquierda por crear una ficha instantánea.
                    </p>
                    <button 
                      onClick={() => {
                        setSearchQuery("");
                        setSelectedCategory("Todas");
                        setSelectedNutrient("Todos");
                      }}
                      className="bg-primary hover:bg-white text-black text-[10px] uppercase tracking-widest font-black py-2.5 px-6 rounded-none transition-colors"
                    >
                      Restablecer filtros
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredCatalog.map((fruit) => (
                      <article 
                        key={fruit.id}
                        className="bg-surface-container border border-white/10 rounded-none overflow-hidden hover:border-primary/50 transition-all duration-300 flex flex-col group relative"
                      >
                        {/* Etiqueta de categoría dinámica */}
                        <div className="absolute top-3 left-3 bg-black/85 backdrop-blur-md px-3 py-1 rounded-none text-[9px] font-black uppercase tracking-widest text-[#F27D26] border border-white/10 z-10">
                          {fruit.category}
                        </div>

                        {/* Botón de favoritos */}
                        <button 
                          onClick={(e) => handleToggleFavorite(fruit.id, e)}
                          className="absolute top-3 right-3 p-2 bg-black/85 border border-white/10 rounded-none shadow-xs hover:scale-115 transition-transform text-[#be0036] z-10"
                        >
                          <Heart size={14} className={fruit.isFavorite ? "fill-[#be0036]" : ""} />
                        </button>

                        <div className="relative aspect-video overflow-hidden bg-[#0d0d0d]">
                          <img 
                            src={fruit.imageUrl} 
                            alt={fruit.name} 
                            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-700 ease-out"
                          />
                        </div>

                        <div className="p-6 flex flex-col flex-grow space-y-4">
                          <div className="space-y-1">
                            <h2 className="text-lg font-black uppercase tracking-widest text-white flex items-center gap-2 font-display">
                              {fruit.name}
                              {fruit.isAiGenerated && (
                                <span className="bg-[#F27D26]/10 text-[#F27D26] text-[8px] font-black uppercase tracking-wider px-2 py-0.5 border border-[#F27D26]/20 rounded-none" title="Generada por IA">IA</span>
                              )}
                            </h2>
                            <p className="text-[10px] font-mono uppercase tracking-wider text-white/40 italic">{fruit.scientificName}</p>
                          </div>

                          <p className="text-xs text-white/60 leading-relaxed flex-grow font-sans">
                            {fruit.description}
                          </p>

                          {/* Estilo de tooltip para dato curioso */}
                          {fruit.fact && (
                            <div className="p-4 bg-black/50 rounded-none border border-white/5 space-y-1.5">
                              <span className="text-[9px] font-black text-primary uppercase tracking-[0.2em] block">SABÍAS QUE:</span>
                              <p className="text-[10px] text-white/70 leading-relaxed font-sans italic">
                                "{fruit.fact}"
                              </p>
                            </div>
                          )}

                          <div className="space-y-3 mt-auto">
                            <div className="flex flex-wrap gap-1.5">
                              {fruit.nutrients.map((n, idx) => (
                                <span key={idx} className="bg-[#121212] py-1 px-2.5 rounded-none text-[9px] uppercase font-bold tracking-wider text-white/60 border border-white/5">
                                  {n}
                                </span>
                              ))}
                            </div>

                            <div className="space-y-1.5 pt-3.5 border-t border-white/10">
                              <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-wider text-white/60">
                                <span>PERFIL NUTRICIONAL</span>
                                <span className="text-primary">{fruit.nutritionalValue}%</span>
                              </div>
                              <div className="w-full bg-[#121212] rounded-none h-1.5">
                                <div 
                                  className="bg-primary h-1.5 rounded-none transition-all duration-1000" 
                                  style={{ width: `${fruit.nutritionalValue}%` }}
                                />
                              </div>
                            </div>
                          </div>

                        </div>
                      </article>
                    ))}
                  </div>
                )}

              </div>

            </div>

          </div>
        )}


        {/* ================= CALCULATOR TAB VIEW ================= */}
        {activeTab === "calculator" && (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            
            {/* Descripción del Encabezado */}
            <div className="col-span-1 md:col-span-12 mb-4 text-center space-y-2">
              <h1 className="text-3xl md:text-4xl font-black font-display text-white uppercase tracking-wider">Calculadora Nutricional Inteligente</h1>
              <p className="text-[10px] uppercase tracking-widest font-mono text-white/50 max-w-2xl mx-auto">
                Descubre tu porción diaria recomendada de frescura botánica. Ingresa tus variables físicas y obtén informes personalizados sugeridos por la Inteligencia Artificial.
              </p>
            </div>

            {/* Izquierda: Formulario de parámetros de entrada */}
            <section className="col-span-1 md:col-span-5 bg-surface-container border border-white/10 rounded-none p-6 md:p-8 space-y-6">
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#F27D26] border-b border-white/10 pb-3.5 flex items-center gap-1.5">
                <Sliders size={16} /> Parámetros Nutricionales
              </h3>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-[10px] font-black text-white/50 uppercase tracking-[0.2em] mb-2">EDAD (Años)</label>
                  <input 
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value ? Number(e.target.value) : "")}
                    placeholder="Ej. 28"
                    className="w-full px-4.5 py-3 bg-[#121212] border border-white/15 text-white rounded-none focus:outline-none focus:ring-1 focus:ring-primary text-sm placeholder:text-white/20"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-white/50 uppercase tracking-[0.2em] mb-2">NIVEL DE ACTIVIDAD</label>
                  <div className="space-y-2">
                    <label className={`flex items-center space-x-3 p-3.5 rounded-none hover:bg-white hover:text-black cursor-pointer transition-all border ${activity === "low" ? "border-primary bg-primary text-black" : "border-white/10 text-white"}`}>
                      <input 
                        type="radio"
                        checked={activity === "low"}
                        onChange={() => setActivity("low")}
                        className="accent-black h-4 w-4"
                      />
                      <div>
                        <span className="font-extrabold text-xs uppercase tracking-wider block">Sedentario</span>
                        <span className={`text-[10px] ${activity === "low" ? "text-black/80" : "text-white/50"}`}>Poco o ningún ejercicio semanal</span>
                      </div>
                    </label>

                    <label className={`flex items-center space-x-3 p-3.5 rounded-none hover:bg-white hover:text-black cursor-pointer transition-all border ${activity === "medium" ? "border-primary bg-primary text-black" : "border-white/10 text-white"}`}>
                      <input 
                        type="radio" 
                        checked={activity === "medium"}
                        onChange={() => setActivity("medium")}
                        className="accent-black h-4 w-4"
                      />
                      <div>
                        <span className="font-extrabold text-xs uppercase tracking-wider block">Moderado</span>
                        <span className={`text-[10px] ${activity === "medium" ? "text-black/80" : "text-white/50"} font-sans`}>Actividad física 2 a 3 veces por semana</span>
                      </div>
                    </label>

                    <label className={`flex items-center space-x-3 p-3.5 rounded-none hover:bg-white hover:text-black cursor-pointer transition-all border ${activity === "high" ? "border-primary bg-primary text-black" : "border-white/10 text-white"}`}>
                      <input 
                        type="radio" 
                        checked={activity === "high"}
                        onChange={() => setActivity("high")}
                        className="accent-black h-4 w-4"
                      />
                      <div>
                        <span className="font-extrabold text-xs uppercase tracking-wider block">Activo</span>
                        <span className={`text-[10px] ${activity === "high" ? "text-black/80" : "text-white/50"}`}>Ejercicio diario intenso o deporte</span>
                      </div>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-white/50 uppercase tracking-[0.2em] mb-2">OBJETIVO PRINCIPAL</label>
                  <select 
                    value={goal}
                    onChange={(e) => setGoal(e.target.value as any)}
                    className="w-full px-4.5 py-3 bg-[#121212] border border-white/15 text-white rounded-none focus:outline-none focus:ring-1 focus:ring-primary text-sm"
                  >
                    <option value="health" className="bg-[#121212]">Inmunidad y Salud General</option>
                    <option value="energy" className="bg-[#121212]">Aumentar Energía y Rendimiento</option>
                    <option value="recovery" className="bg-[#121212]">Recuperación Celular y Muscular</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleCalculatePortions}
                disabled={!age}
                className="w-full bg-primary text-black py-4 rounded-none font-black text-xs uppercase tracking-widest hover:bg-white hover:text-black disabled:opacity-50 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Calculator size={14} /> Calcular plan con IA
              </button>
            </section>

            {/* Derecha: Resultados + Panel de salida clínica dinámica de la IA */}
            <section className="col-span-1 md:col-span-7 space-y-6">
              
              {portionResult === null ? (
                // Initial state
                <div className="bg-surface-container border border-white/10 rounded-none p-10 text-center flex flex-col justify-center items-center space-y-4 min-h-[380px]">
                  <div className="p-4 bg-primary/10 text-primary rounded-none">
                    <Calculator size={40} />
                  </div>
                  <h3 className="text-lg font-black uppercase tracking-wider text-white">Calculadora Lista</h3>
                  <p className="text-xs text-white/50 max-w-sm font-sans leading-relaxed">
                    Completa el formulario nutricional con tu edad y objetivos para diseñar tu recomendación frutal e informe clínico instantáneo.
                  </p>
                </div>
              ) : (
                // Solved result card
                <div className="space-y-6 animate-fadeIn">
                  
                  {/* Tarjeta de puntuación de porción base */}
                  <div className="bg-surface-container border border-white/10 rounded-none p-6 md:p-8 flex flex-col sm:flex-row items-center gap-6 justify-between">
                    <div className="space-y-2 text-center sm:text-left">
                      <span className="text-[10px] font-black uppercase tracking-widest bg-primary/10 text-[#F27D26] py-1.5 px-3.5 border border-primary/20 rounded-none">Recomendación Oficial</span>
                      <h2 className="text-xl font-black uppercase tracking-wider text-white">Tu porción diaria ideal</h2>
                      <p className="text-xs text-white/60 max-w-xs font-sans">
                        Equilibra tu dieta semanal incluyendo esta dosificación como aperitivos o raciones culinarias frescas.
                      </p>
                    </div>

                    <div className="p-6 bg-black/65 rounded-none border border-white/10 flex flex-col items-center justify-center min-w-[140px]">
                      <span className="text-5xl font-black text-[#F27D26] font-display">{portionResult}</span>
                      <span className="text-[10px] font-black uppercase tracking-wider text-white/80 mt-1">Porciones</span>
                    </div>
                  </div>

                  {/* Tarjeta de respuesta del dietista IA */}
                  <div className="bg-surface-container border border-white/10 rounded-none p-6 md:p-8 space-y-4 shadow-none">
                    <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#F27D26] flex items-center gap-1.5">
                      <Sparkles size={14} /> Consultorio IA de Mundo Frutal
                    </h3>

                    {isCalculatorLoading ? (
                      <div className="py-10 flex flex-col items-center justify-center space-y-3">
                        <Loader2 size={36} className="text-primary animate-spin" />
                        <p className="text-xs font-black uppercase tracking-wider text-white/50 animate-pulse font-mono">
                          Consultando guía botánica de Gemini...
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="text-xs text-white/80 leading-relaxed font-sans bg-[#121212] p-5 rounded-none border border-white/10 italic">
                          "{aiAdvise}"
                        </div>
                        <div className="flex items-center gap-1.5 text-[9px] text-white/45 uppercase tracking-wider font-mono">
                          <Check size={12} className="text-primary" />
                          <span>Guía dietética generada en base a normas de nutrición de la OMS.</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Atajo al catálogo de sugerencias */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-black uppercase tracking-widest text-[#ABABAB]">Frutas sugeridas para tu objetivo</h4>
                    <div className="grid grid-cols-2 gap-4">
                      {fruits.slice(0, 2).map((fruit, idx) => (
                        <div 
                          key={idx}
                          onClick={() => {
                            setSearchQuery(fruit.name);
                            setActiveTab("dictionary");
                          }}
                          className="bg-surface-container border border-white/10 rounded-none p-4 flex items-center gap-3.5 hover:border-primary/50 cursor-pointer transition-all"
                        >
                          <img src={fruit.imageUrl} alt={fruit.name} className="w-10 h-10 rounded-none border border-white/10 object-cover" />
                          <div>
                            <h5 className="font-extrabold text-xs text-white uppercase tracking-wider">{fruit.name}</h5>
                            <span className="text-[9px] text-[#F27D26] uppercase font-black tracking-wider font-mono">{fruit.category}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}


        {/* ================= ARTICLES / BLOG TAB VIEW ================= */}
        {activeTab === "blog" && (
          <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-8 animate-fadeIn">
            
            <div className="text-center space-y-2">
              <h1 className="text-3xl md:text-4xl font-black font-display text-white uppercase tracking-wider">Artículos y Blog Educativo</h1>
              <p className="text-[10px] uppercase tracking-widest font-mono text-white/50 max-w-xl mx-auto">
                Profundiza tus conocimientos con lecturas redactadas por botánicos y especialistas para sacar el máximo rendimiento a tus frutas.
              </p>
            </div>

            {/* Artículo Destacado (Hero) */}
            <section 
              onClick={() => setSelectedArticle(BLOG_ARTICLES[0])}
              className="relative rounded-none border border-white/10 overflow-hidden aspect-video lg:aspect-21/9 h-[380px] md:h-[460px] flex items-end cursor-pointer group shadow-xs"
            >
              <img 
                src={BLOG_ARTICLES[0].imageUrl} 
                alt="Featured blog article" 
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-103"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
              
              <div className="relative z-10 w-full md:w-3/4 p-6 md:p-10 text-white space-y-4">
                <span className="bg-primary text-black text-[9px] font-black uppercase tracking-widest px-3.5 py-1.5 rounded-none border border-white/10">
                  {BLOG_ARTICLES[0].category}
                </span>
                <h2 className="text-2xl md:text-4xl font-black font-display text-white tracking-widest uppercase leading-none">
                  {BLOG_ARTICLES[0].title}
                </h2>
                <p className="text-xs text-white/70 line-clamp-2 leading-relaxed font-sans">
                  {BLOG_ARTICLES[0].excerpt}
                </p>
                <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#F27D26] group-hover:underline">
                  Leer artículo completo <ArrowRight size={14} />
                </div>
              </div>
            </section>

            {/* Rejilla tipo Bento para entradas estáticas */}
            <section className="space-y-4">
              <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-primary">Sección de Lecturas</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {BLOG_ARTICLES.slice(1).map((art) => (
                  <article 
                    key={art.id}
                    onClick={() => setSelectedArticle(art)}
                    className="bg-surface-container border border-white/10 rounded-none overflow-hidden hover:border-primary/50 cursor-pointer flex flex-col md:flex-row gap-4 transition-all group p-4"
                  >
                    <div className="w-full md:w-40 aspect-video md:aspect-square bg-black rounded-none overflow-hidden self-stretch min-h-[140px]">
                      <img src={art.imageUrl} alt={art.title} className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500" />
                    </div>
                    <div className="flex-grow flex flex-col justify-between py-2 space-y-3">
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono tracking-widest uppercase text-[#F27D26] block">{art.category}</span>
                        <h4 className="text-base font-black uppercase tracking-wider text-white group-hover:text-primary transition-colors line-clamp-2">{art.title}</h4>
                      </div>
                      <p className="text-xs text-white/60 line-clamp-2 leading-relaxed font-sans">
                        {art.excerpt}
                      </p>
                      <div className="text-[10px] font-black uppercase tracking-widest text-[#F27D26] flex items-center gap-0.5 group-hover:underline">
                        Saber más <ChevronRight size={12} />
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Caja de Newsletter */}
            <section className="bg-[#0c0c0c] border border-white/10 rounded-none p-8 md:p-12 relative text-center space-y-6 overflow-hidden">
              <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 2px 2px, #F27D26 1px, transparent 0)", backgroundSize: "24px 24px" }} />
              
              <div className="p-3.5 bg-primary/10 border border-primary/20 text-primary w-fit mx-auto rounded-none">
                <Mail size={24} />
              </div>
              
              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="text-xl font-black uppercase tracking-wider text-white">Dosis semanal de frescura</h3>
                <p className="text-xs text-[#ababab] leading-relaxed font-sans">
                  Únete a más de 12,000 lectores y recibe los mejores tips botánicos, investigaciones de la OMS y recetas directamente en tu correo.
                </p>
              </div>

              <form onSubmit={handleNewsletterSubmit} className="flex max-w-md mx-auto relative z-10 border border-white/15 rounded-none overflow-hidden shadow-xs bg-[#121212] focus-within:ring-1 focus-within:ring-primary">
                <input 
                  type="email"
                  required
                  placeholder="Tu correo electrónico..."
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="flex-grow px-4.5 py-3 text-xs text-white placeholder:text-white/20 focus:outline-none bg-transparent"
                />
                <button 
                  type="submit"
                  className="bg-primary text-black font-black uppercase tracking-widest text-xs px-6 py-3 hover:bg-white hover:text-black transition-all cursor-pointer"
                >
                  Suscribirme
                </button>
              </form>

              {isSubscribed && (
                <div className="text-[10px] font-black uppercase tracking-wide text-[#F27D26] bg-[#F27D26]/10 p-3 rounded-none border border-[#F27D26]/20 w-fit mx-auto animate-fadeIn flex items-center gap-1.5">
                  <Check size={14} /> ¡Felicidades! Te has suscrito exitosamente a la dosis de frescura semanal.
                </div>
              )}
            </section>

          </div>
        )}


        {/* ================= AI CHAT ASSISTANT TAB VIEW ================= */}
        {activeTab === "assistant" && (
          <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 animate-fadeIn flex flex-col h-[calc(100vh-140px)] min-h-[480px]">
            
            {/* Información del encabezado */}
            <div className="text-center space-y-2">
              <span className="text-[10px] bg-[#F27D26]/10 text-[#F27D26] font-black px-4 py-1.5 border border-[#F27D26]/20 rounded-none uppercase tracking-[0.2em] font-mono inline-block">MUNDO FRUTAL DIRECTO IA</span>
              <h1 className="text-2xl md:text-3xl font-black font-display text-white uppercase tracking-wider">Consultorio Botánico & Dietista</h1>
              <p className="text-[10px] uppercase tracking-widest font-mono text-white/50 max-w-xl mx-auto">
                Pregunta libremente al especialista de Mundo Frutal sobre aportaciones, nutrición, metabolismo o dudas diarias.
              </p>
            </div>

            {/* Consola del tablero de chat */}
            <div className="flex-grow bg-surface-container border border-white/10 rounded-none overflow-hidden flex flex-col shadow-none min-h-[300px]">
              
              {/* Título activo superior */}
              <div className="bg-[#0c0c0c] border-b border-white/10 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-[10px] font-black uppercase tracking-widest text-white">Botánico Especialista Activo</span>
                </div>
                {apiOnline === false && (
                  <span className="text-[8px] bg-amber-400/10 text-amber-400 font-bold uppercase tracking-wider py-1 px-3 border border-amber-400/20 rounded-none">Demostración local</span>
                )}
              </div>

              {/* Áreas de flujo de chat */}
              <div className="flex-grow p-6 overflow-y-auto space-y-4 max-h-[460px]">
                {chatMessages.map((msg) => (
                  <div 
                    key={msg.id}
                    className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"} animate-fadeIn`}
                  >
                    <div 
                      className={`max-w-[85%] rounded-none p-4 text-xs leading-relaxed font-sans ${msg.sender === "user" ? "bg-primary text-black font-semibold animate-slideUp" : "bg-[#121212] text-white/80 border border-white/5"}`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                
                {isChatLoading && (
                  <div className="flex justify-start animate-pulse">
                    <div className="bg-[#121212] p-4 rounded-none flex items-center gap-2 border border-white/5">
                      <Loader2 size={12} className="animate-spin text-primary" />
                      <span className="text-xs text-white/50 font-sans">Pensando respuesta...</span>
                    </div>
                  </div>
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Barra de preguntas sugeridas */}
              <div className="bg-[#0c0c0c] px-6 py-3 border-t border-white/10 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-none">
                {[
                  "¿Qué fruta aporta más energía para hacer pesas?",
                  "¿Ideame un batido verde detox?",
                  "¿La fructosa de la fruta engorda?",
                  "¿Qué frutas previenen los calambres musculares?"
                ].map((sug, idx) => (
                  <button
                    key={idx}
                    disabled={isChatLoading}
                    onClick={() => handleSendChatMessage(sug)}
                    className="bg-[#121212] hover:bg-white hover:text-black text-[10px] uppercase tracking-wider font-extrabold py-2 px-3.5 border border-white/10 text-white/85 transition-all cursor-pointer whitespace-nowrap inline-block inline-flex items-center gap-1.5 disabled:opacity-50 rounded-none"
                  >
                    <Sparkles size={10} className="text-primary" /> {sug}
                  </button>
                ))}
              </div>

              {/* Entrada de prompt en la parte inferior */}
              <div className="p-4 bg-surface-container border-t border-white/10 flex items-center gap-3">
                <input 
                  type="text"
                  placeholder="Ej. ¿Cuánta piña debo consumir al día?..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleSendChatMessage();
                  }}
                  disabled={isChatLoading}
                  className="flex-grow px-4.5 py-3.5 text-xs bg-[#121212] text-white rounded-none border border-white/15 focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-white/20"
                />
                <button
                  onClick={() => handleSendChatMessage()}
                  disabled={!chatInput.trim() || isChatLoading}
                  className="p-3.5 bg-primary text-black rounded-none hover:bg-white hover:text-black disabled:opacity-40 transition-all cursor-pointer"
                  aria-label="Enviar mensaje"
                >
                  <Send size={14} />
                </button>
              </div>

            </div>

          </div>
        )}

        {/* ================= AUTHENTICATION / SIGN UP TAB VIEW ================= */}
        {activeTab === "auth" && (
          <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 animate-fadeIn flex justify-center items-center h-[calc(100vh-140px)] min-h-[500px]">
            
            <div className="w-full max-w-3xl bg-surface-container border border-white/10 rounded-none overflow-hidden grid grid-cols-1 md:grid-cols-2 shadow-none min-h-[420px]">
              
              {/* Left Column Graphic Branding panel */}
              <div 
                className="hidden md:flex flex-col justify-center p-8 text-white relative bg-cover bg-center rounded-none"
                style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDofsmZ1Bzl3CfEZy5Am0AkeG5WWI8J633FXBvyQQk6VIveLKEpK459hkP2fp6mMd-zh8wzZ8RIz63_01nNXMlvlhICbSVzG81e46Rzz3s4vhAWdLhqhdkoHDwR9DCtHMTpqA5ubAJ7ZRR7d8CvaadDvmf2VsOptCuzwCi33fcF2K2TpYROTuOTiswmANQrZmwasd2-ZJbns8swrHxk51MksAga8cXiz2tcO8j3g6Rjl_a2KR4yeX4RCG_11-sd7RuIeDc_1jA7QnA')" }}
              >
                <div className="absolute inset-0 bg-[#0c0c0c]/85 backdrop-blur-[1px]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent/10" />
                
                <div className="relative z-10 text-center text-white space-y-4">
                  <div className="p-3.5 bg-primary/10 border border-primary/20 text-primary w-fit mx-auto rounded-none shadow-none">
                    <Leaf size={24} />
                  </div>
                  <h2 className="text-xl md:text-2xl font-black font-display text-white uppercase tracking-widest leading-none">Bienvenido</h2>
                  <p className="text-[10px] text-white/50 leading-relaxed max-w-xs mx-auto font-mono uppercase tracking-wider">
                    Inicia sesión para registrar tu progreso dietético, guardar tus frutas favoritas y expandir tus consultas botánicas.
                  </p>
                </div>
              </div>

              {/* Columna Derecha: Consola del formulario de autenticación */}
              <form onSubmit={handleAuthenticate} className="p-6 md:p-10 flex flex-col justify-center space-y-5 bg-[#0c0c0c] border-l border-white/5">
                <div className="space-y-1">
                  <h3 className="text-lg font-black text-white font-display uppercase tracking-wider">{isRegistering ? "Crea tu Cuenta" : "Iniciar Sesión"}</h3>
                  <p className="text-[10px] text-white/50 font-mono uppercase tracking-wider">
                    {isRegistering ? "Sé parte de la comunidad Mundo Frutal" : "Accede a tus privilegios botánicos de salud"}
                  </p>
                </div>

                <div className="space-y-4">
                  
                  {isRegistering && (
                    <div>
                      <label className="block text-[9px] font-black text-white/50 uppercase tracking-[0.2em] mb-1.5">Nombre Completo</label>
                      <input 
                        type="text"
                        required
                        value={nameInput}
                        onChange={(e) => setNameInput(e.target.value)}
                        placeholder="Ej. Carlos Mendoza"
                        className="w-full text-xs px-4 py-3 bg-[#121212] border border-white/15 text-white rounded-none focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-white/20"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-[9px] font-black text-white/50 uppercase tracking-[0.2em] mb-1.5">Correo Electrónico</label>
                    <input 
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="tu@correo.com"
                      className="w-full text-xs px-4 py-3 bg-[#121212] border border-white/15 text-white rounded-none focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-white/20"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-black text-white/50 uppercase tracking-[0.2em] mb-1.5">Contraseña (Mínimo 6 caracteres)</label>
                    <input 
                      type="password"
                      required
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full text-xs px-4 py-3 bg-[#121212] border border-white/15 text-white rounded-none focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-white/20"
                    />
                  </div>

                </div>

                <button 
                  type="submit"
                  className="w-full bg-primary text-black text-xs font-black py-4 rounded-none hover:bg-white hover:text-black cursor-pointer flex items-center justify-center gap-1.5 uppercase tracking-widest"
                >
                  {isRegistering ? "Registrarme" : "Acceder ahora"} <ArrowRight size={14} />
                </button>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => setIsRegistering(!isRegistering)}
                    className="text-[11px] font-black text-white/60 hover:text-primary uppercase tracking-wider font-mono cursor-pointer transition-all"
                  >
                    {isRegistering ? "¿Ya tienes una cuenta? Inicia Sesión" : "¿No tienes una cuenta aún? Regístrate gratis"}
                  </button>
                </div>
              </form>

            </div>

          </div>
        )}
      </main>
      {selectedArticle && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xs flex justify-center items-center p-4 z-50 animate-fadeIn overflow-y-auto">
          <div className="bg-[#0c0c0c] border border-white/10 rounded-none max-w-2xl w-full p-6 md:p-8 space-y-6 relative max-h-[90vh] overflow-y-auto shadow-none text-white font-sans">
            
            <button 
              onClick={() => setSelectedArticle(null)}
              className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white hover:text-black rounded-none text-white transition-all cursor-pointer"
              aria-label="Cerrar modal"
            >
              <X size={16} />
            </button>

            <div className="space-y-4">
              <span className="inline-block bg-primary text-black text-[9px] font-black uppercase tracking-widest py-1.5 px-3 rounded-none border border-white/10">
                {selectedArticle.category}
              </span>
              <h2 className="text-xl md:text-2xl font-black font-display text-white uppercase tracking-wider">{selectedArticle.title}</h2>
              <div className="aspect-video w-full rounded-none overflow-hidden bg-[#121212] border border-white/10">
                <img src={selectedArticle.imageUrl} alt={selectedArticle.title} className="w-full h-full object-cover" />
              </div>
            </div>

            <div className="space-y-4 leading-relaxed text-xs text-white/85 font-sans">
              <p className="font-extrabold text-white">{selectedArticle.excerpt}</p>
              <p>{selectedArticle.content}</p>
              <p className="p-5 bg-primary/10 rounded-none border border-primary/20 italic text-[11px] text-[#F27D26] font-mono leading-relaxed">
                *Nota Educativa: El contenido publicado en 'Mundo Frutal' es validado continuamente por nutricionistas sobre directrices de la OMS, no reemplaza la consulta con un profesional médico calificado.
              </p>
            </div>
          </div>
        </div>
      )}


      {/* 5. BARRA DE NAVEGACIÓN INFERIOR RESPONSIVA PARA MÓVILES (CUMPLE CON REGLAS DE SUPRESIÓN AUTOMÁTICA) */}
      <nav id="mobile-nav" className="md:hidden fixed bottom-4 left-4 right-4 z-40 bg-[#0c0c0c]/90 border border-white/10 py-3.5 px-4 flex justify-around items-center backdrop-blur-md rounded-none">
        
        <button 
          onClick={() => setActiveTab("home")}
          className={`flex flex-col items-center cursor-pointer transition-transform duration-200 active:scale-95 ${activeTab === "home" ? "text-primary font-black" : "text-white/50"}`}
        >
          <Leaf size={20} className={activeTab === "home" ? "fill-primary/20" : ""} />
          <span className="text-[9px] font-black uppercase tracking-widest mt-1 font-mono">Inicio</span>
        </button>

        <button 
          onClick={() => setActiveTab("dictionary")}
          className={`flex flex-col items-center cursor-pointer transition-transform duration-200 active:scale-95 ${activeTab === "dictionary" ? "text-primary font-black" : "text-white/50"}`}
        >
          <Search size={20} />
          <span className="text-[9px] font-black uppercase tracking-widest mt-1 font-mono">Buscar</span>
        </button>

        <button 
          onClick={() => setActiveTab("calculator")}
          className={`flex flex-col items-center cursor-pointer transition-transform duration-200 active:scale-95 ${activeTab === "calculator" ? "text-primary font-black" : "text-white/50"}`}
        >
          <Calculator size={20} />
          <span className="text-[9px] font-black uppercase tracking-widest mt-1 font-mono">Calc IA</span>
        </button>

        <button 
          onClick={() => setActiveTab("assistant")}
          className={`flex flex-col items-center cursor-pointer transition-transform duration-200 active:scale-95 ${activeTab === "assistant" ? "text-[#F27D26] font-black" : "text-white/50"}`}
        >
          <Sparkles size={20} />
          <span className="text-[9px] font-black uppercase tracking-widest mt-1 font-mono">Asistente</span>
        </button>

        <button 
          onClick={() => setActiveTab(user ? "home" : "auth")}
          className={`flex flex-col items-center cursor-pointer transition-transform duration-200 active:scale-95 ${activeTab === "auth" ? "text-primary font-black" : "text-white/50"}`}
        >
          <User size={20} />
          <span className="text-[9px] font-black uppercase tracking-widest mt-1 font-mono">Perfil</span>
        </button>

      </nav>


      {/* 6. PIE DE PÁGINA GLOBAL ESTÉTICO CON ETIQUETAS DE ENLACE DE CRÉDITO DISCIPLINADAS */}
      <footer id="global-footer" className="bg-[#090909] border-t border-white/10 px-4 py-8 md:p-8 mt-auto z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="space-y-1 text-center md:text-left">
            <h4 className="text-xs font-black text-white font-display flex items-center gap-1.5 justify-center md:justify-start uppercase tracking-wider">
              <Leaf size={12} className="fill-current text-primary" /> Mundo Frutal
            </h4>
            <p className="text-[9px] font-mono text-white/45 uppercase tracking-wider">
              © {new Date().getFullYear()} Mundo Frutal. Freshly Squeezed Knowledge.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-1 justify-center items-center text-[9px] uppercase tracking-wider font-mono text-white/60">
            <button className="hover:text-primary transition-colors hover:underline">Privacy Policy</button>
            <span>•</span>
            <button className="hover:text-primary transition-colors hover:underline">Terms of Service</button>
            <span>•</span>
            <button className="hover:text-primary transition-colors hover:underline">Contact Us</button>
            <span>•</span>
            <button className="hover:text-primary transition-colors hover:underline">Sitemap</button>
          </div>
        </div>
      </footer>

    </div>
  );
}
