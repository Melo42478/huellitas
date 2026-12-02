// Static content shared across multiple pages (Home, Quiénes somos, Cómo adoptar, Donaciones)

export const RESCUE_STEPS = [
  { icon: "🐾", label: "Los llevamos al veterinario", color: "#f4c9cf" },
  { icon: "🐾", label: "Los desparasitamos", color: "#f5d7ad" },
  { icon: "🐾", label: "Los esterilizamos", color: "#d3e5b6" },
  { icon: "🐾", label: "Tratamiento médico si lo necesitan", color: "#c3d7ef" },
  { icon: "🐾", label: "Si es necesario, reciben entrenamiento", color: "#dcccee" },
];

export const ADOPT_STEPS = [
  {
    n: "1",
    title: "Elige a tu perrito",
    text: "Explora la galería y conoce la historia de cada uno para encontrar tu match ideal.",
    color: "#16808A",
  },
  {
    n: "2",
    title: "Escríbenos",
    text: "Contáctanos por WhatsApp o Instagram. Platicaremos sobre tu hogar y tu estilo de vida.",
    color: "#F0A95C",
  },
  {
    n: "3",
    title: "Entrevista y visita",
    text: "Hacemos una breve entrevista y coordinamos que conozcas al perrito en persona.",
    color: "#EF9BB4",
  },
  {
    n: "4",
    title: "Adopción responsable",
    text: "Firmamos carta compromiso y damos seguimiento para asegurar que todo vaya de maravilla.",
    color: "#6FA84E",
  },
];

export const SPONSOR_OPTIONS = [
  { icon: "food", label: "Alimentación", price: "$700", unit: "al mes", bg: "#f4c9cf", color: "#c9463f" },
  { icon: "home", label: "Hogar temporal / pensión", price: "$100", unit: "por noche", bg: "#c3d7ef", color: "#3d6ea8" },
  { icon: "paw", label: "Esterilización", price: "$600", unit: "", bg: "#cfe3d4", color: "#3d7a4e" },
  { icon: "vaccine", label: "Vacunas", price: "$1,200", unit: "esquema completo", bg: "#fbe3b8", color: "#c7791f" },
  { icon: "worm", label: "Desparasitación", price: "$300", unit: "", bg: "#e2d3f0", color: "#8467a8" },
  { icon: "heart", label: "Rescate completo", price: "$3,500", unit: "", bg: "#f4c9cf", color: "#c9463f" },
];

export const DONATE_AMOUNTS = [100, 200, 500, 1000];

export const BANK_ACCOUNTS = [
  {
    banco: "Santander",
    titular: "Esmeralda Guerrero",
    tipo: "CLABE",
    valor: "014680605707418748",
  },
  {
    banco: "Banamex",
    titular: "Analia Susugar",
    tipo: "Tarjeta",
    valor: "5204164360110891",
  },
  {
    banco: "BBVA",
    titular: "Daniela García Bravo",
    tipo: "Tarjeta",
    valor: "4152314632620822",
  },
];

export const AMAZON_WISHLIST_URL = "https://www.amazon.com.mx/hz/wishlist/ls/2Y2P7BKUX933H?ref_=wl_share";
