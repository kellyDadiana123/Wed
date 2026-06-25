// Interfaz principal para representar una Fruta y sus atributos botánicos/nutricionales
export interface Fruit {
  id: string; // Identificador único
  name: string; // Nombre común (ej. Manzana)
  scientificName: string; // Nombre científico botánico
  category: string; // Categoría (Pomo, Tropical, Cítrico, etc.)
  description: string; // Resumen de beneficios y características
  nutrients: string[]; // Lista de nutrientes principales
  nutritionalValue: number; // Porcentaje de densidad nutricional (0-100)
  fact?: string; // Dato curioso o científico
  imageUrl: string; // URL de la imagen representativa
  isFavorite?: boolean; // Marcar si es favorita del usuario
  isAiGenerated?: boolean; // Indica si fue creada dinámicamente por la IA
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
}

export interface BlogArticle {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  excerpt: string;
  content: string;
  iconName?: string;
  date: string;
}

// Curated Educational Data
export const INITIAL_FRUITS: Fruit[] = [
  {
    id: "manzana",
    name: "Manzana",
    scientificName: "Malus domestica",
    category: "Pomo",
    description: "Rica en fibra soluble (pectina) que ayuda a regular el colesterol y azúcar en sangre. Excelente para la salud digestiva y una de las frutas más versátiles del mundo.",
    nutrients: ["Fibra", "Vitamina C"],
    nutritionalValue: 85,
    fact: "Contiene una generosa dosis de quercetina, un poderoso antioxidante que promueve la salud de las vías respiratorias y del corazón.",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCa2qaPFqGsW8XB71RjpTVib2lHNza0hDNZIKqOJSuFG2yO5FqZplHSdfjMlXoEjYDyRiTyy89eajb9WMn7JRmwYmyQCdg9Ry964ukrQ8UtcMDkce14gEMqjPm9gGNhCICJ82kcPGTlR94qx_nZIPcGOerzyruxEPKj23kGpMHs8bgIaezpwRTaUwSjLbXzuxKuEqmzD5LnBla0LlmObjhRtWYs2Me_qLFKW6e589b0wP3y6fEVs8swMnj3eIkNvGkZhl_L932VJRg",
  },
  {
    id: "platano",
    name: "Plátano",
    scientificName: "Musa × paradisiaca",
    category: "Tropical",
    description: "Fuente rápida de energía natural con carbohidratos saludables. Posee alto contenido en potasio, vital para mantener la función muscular y la presión arterial estable.",
    nutrients: ["Potasio", "Vitamina B6"],
    nutritionalValue: 90,
    fact: "Los plátanos liberan triptófano en el cuerpo, un aminoácido que se convierte en serotonina, propiciando buen ánimo y bienestar.",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAWfjgs5gh34nnWyiX4MX1PWxFA8t8AgztjcOPNaWxzcUXfFU7XRglSg9QCKgXuR7Mn7DkMQ3WfwIQS64d2IG46osqa_XkP6z5bivbDTVMpKKU_Ypi127FBrEl5dMiCirNGOufQn8KBhX1gxHLGwJ3EOhjJBEb5UARm7i87VAxRqDA5sgcFXpot_3h1BqS3QoIlDukv9YH8ZeVvnDfwqMxhOL8Mu-VtkK_mPjJ116I9v5H3c7T0hh06m_r04NCex5fm1orr8e6vlTo",
  },
  {
    id: "arandano",
    name: "Arándano",
    scientificName: "Vaccinium",
    category: "Bayas",
    description: "Considerado un superalimento por su excepcionalmente alto nivel de antioxidantes, especialmente antocianinas que protegen activamente las células frente al daño.",
    nutrients: ["Antioxidantes", "Vitamina K"],
    nutritionalValue: 95,
    fact: "Ayudan notablemente a la retención de memoria y salud cognitiva debido a la estimulación del riego sanguíneo hacia el cerebro.",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuB3Av3xNrzZiD-JTbAbtF1tBmYJLD7GUIqsscSdFKR-fYSti8dXSs5gzs-5nE_5d-GRNu2kDAdQneqF6NTPUuRDuOHs3qOSQGseLZqVxAh4FsI9azwGYWCJ6sYY6tMKCBgxRURLZTHhKlXjrg7Z6H8XHPI-DSCGLGSBKHySQLCxziF35nWJpclBLbMmQtCaiHgaYxHyCy7rSN6YkDJl48SBUeb8e6t0z5jPuawI-SPEr5s24KzheA2TClFZ3v2k9DAszFedFdpaLhM",
  },
  {
    id: "mango",
    name: "Mango",
    scientificName: "Mangifera indica",
    category: "Tropical",
    description: "Llamado popularmente el 'rey de las frutas'. Proporciona más de la dosis diaria recomendada de Vitamina A, esencial para potenciar una visión óptima.",
    nutrients: ["Vitamina A", "Vitamina C"],
    nutritionalValue: 88,
    fact: "Su contenido en enzimas digestivas como las amilasas asiste a descomponer carbohidratos complejos favoreciendo una digestión liviana.",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBRlbEenr8eJlLKy9mro0HzzHyCeZmbahY84JPf-lCSWThwVcR8Z2NaroYMfvRzTXuVPRJ71FJTkjMeoegmKfa-BSjqEQ-WCU4kGRYnclytJUjIM3PmoBgJP5SEQoJn2Of4uX7veFFRT7ksaBOjK6hbr_jdHTJ6HoNziTc2tthfUqiEAAo5YIAxDBcbeKxlezhmc8sNT58bCpv9o4YUlGFwMAyNlr7Z4Z2SwU0wdFkdLx7g0zqpiK9Una5aPP03PEVstOi2bmx6xSg",
  },
  {
    id: "naranja",
    name: "Naranja",
    scientificName: "Citrus × sinensis",
    category: "Cítrico",
    description: "Famosa en todo el globo por su altísimo aporte de Vitamina C, un micronutriente clave para la estimulación de defensas naturales y producción de colágeno.",
    nutrients: ["Vitamina C", "Folato"],
    nutritionalValue: 82,
    fact: "Consumidas juntas con alimentos ricos en hierro vegetal (espinacas, lentejas) multiplican hasta por 3 la absorción de hierro.",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuA1l3p50kT5_9u3RzWNtvPtAkv076DvRvayHCm-dqJ3dcB6GhxkksWYqhGzXzSSdRc2x_qqR58b-hyHkhlCJmbJI1pwsVV-K1pSBoHYtiYLuWiz_vwui3i2YVhcPt-2XaJSO9h09wxy-hOibonw4nW9atDX8ko4mVs6yEmkDENSJ92G3Jk_dGuuN--rZbV2j14eFnwSg_CsFdNz55tZeER1MqPrfcMxddvbFexxZdojqR8rwXJFVCbFyBjG_yL6NDxnPb_HnIEmXpA",
  },
  {
    id: "aguacate",
    name: "Aguacate Hass",
    scientificName: "Persea americana",
    category: "Grasa Saludable",
    description: "Fruta excepcional densa en ácidos grasos monoinsaturados esenciales, que protegen el sistema cardiovascular y contribuyen notablemente a la saciedad.",
    nutrients: ["Grasas Buenas", "Potasio"],
    nutritionalValue: 87,
    fact: "A diferencia de la mayoría de las frutas, el aguacate es sumamente bajo en azúcares libres y alto en grasas limpias ideales para dietas balanceadas.",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDQMO7WPHXcJuio4vC87NlQcNKgpTXAHYfzSXMJz9Y8B99FQquBdRvv4UJRQnP1Vh0hEMypFswagwr-PMmUsliHIeB_KmeYzElmn0uPZdP8EeX_HD7Tve0ue5XYyVuLcV5_QrWmjGn85Fg4LMIz8smJj7u33CVi7Z4RdXnOpWCAMVBaquPuB8dFmMIhYa7qSdQJ26CuM2VokkTQuPpQ7amEOAtiHeJtiWrT31wl3X9rKXxZzFFSB6q95zp9W_4EZR8g1beVitWW2Qo",
  }
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: "season",
    title: "Cómo elegir la mejor fruta de temporada",
    category: "GUÍA DE TEMPORADA",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuD2bSBFpdYq2vl0TlsV388oVJdm4O89fn84MRKPmthJ7pw35W_WZxZr4Lndc8l5avhdeprMlDsqypHaTJRafQVRLq8eucU3hn1aP9e2mn4I9j-dADDdXOAreBKdx04IHOdwpElNR4JqGmTq-zoHo4WhSvrJ8dwZ13jaM76oe9KBJB-HZHaIbnTMgMRc0vfVHBwGQj-Yff3pJkfIfXRBe09v37lNRmNBbJDqQk1Bl0dUOGmgGPwx-HsDptRTxyoArdxEzVsDEYhZkU4",
    excerpt: "Aprende los secretos para seleccionar los productos más frescos, nutritivos y sabrosos según la época del año en un viaje colorido.",
    content: "Comprar fruta en su temporada de cosecha no solo garantiza un sabor dulce natural incomparable, sino que aporta hasta un 40% más de nutrientes activos. La fruta importada en fases tempranas suele madurar artificialmente en almacenes, lo que disminuye sus compuestos fitoquímicos clave. Fíjate siempre en la firmeza agradable, el perfume suave en la base del tallo y los colores intensos homogéneos.",
    date: "10 de junio, 2026"
  },
  {
    id: "detox",
    title: "5 jugos detox naturales para revitalizar tu mañana",
    category: "NUTRICIÓN",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuA_V8unjwTzQuwA1p1dxeAfHafiqwog3zEr_e0qtq-yAzEs7VMXe9g7DpVIjy30Ft-SmnjbZzNyy4BsY3oGjPVAtbPAYTEeZi05CNYrtJkc7j2yXaJJzK52DAWojkn3QE09FYhnxBhIuW3OU-feVyrft5Me3HKmzqGt2QrkFwWbKWeEp4V3ZGec2AUefrolpYaWwWrY5uhgpHCWQGuJ6Tz9yoNgW_emMijQ6DTNX_vJmcFk46ly2QmD1pOQKDmN7rZd3XWmrBWfbmY",
    excerpt: "Descubre combinaciones de frutas y verduras que te ayudarán a limpiar tu organismo y empezar el día con energía limpia.",
    content: "La combinación de hojas verdes con el dulzor y ácidos orgánicos de la manzana verde o la piña desencadena una asimilación rápida de micronutrientes. Introduce zumo de jengibre, naranja fresca de Valencia y espinacas tiernas para activar el metabolismo a nivel mitocondrial en las primeras horas del día sin forzar picos de insulina nocivos.",
    date: "08 de junio, 2026"
  },
  {
    id: "antiox",
    title: "El poder regenerativo de los antioxidantes",
    category: "CIENCIA",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBkbncQNMEqAeXK5TZnbCkNXHJGhQHd_miNfGIDOFRagFUZa5auQuSWau54XL8gxwZUmMnBZxyk5SD9mdtqASaIFuH8zRZO6odB6sOm6Sv1jAYrxe_ba6Hi6EfDsDscVY4w-A8vlxOahjlkcNKAGm6JN4HX7e62cqxIFszMAeg3EckmlEl3fhPUWSc8vrrqizjsz49rRbjpVS3TyoL_pUKCiTzSabKPqgrsVpO9tePLwiULF6deLnbzqdQe6QmWIq8mkRR9EdyF5lw",
    excerpt: "Por qué los frutos rojos son los reyes indiscutibles en la lucha diaria contra el envejecimiento celular prematuro.",
    content: "Las antocianinas presentes en los pequeños frutos azules y rojos protegen las membranas neuronales y el colágeno subcutáneo del estrés oxidativo inducido por la radiación y mala alimentación. Integrar una taza de bayas variadas (arándanos y fresas) aporta nutrientes esenciales que reparan el daño en el ADN mitocondrial.",
    date: "05 de junio, 2026"
  }
];
