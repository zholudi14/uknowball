// All interface text, per language.
// To add a language: add it to LANGUAGES and give it the same keys as "en".


export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "uk", label: "Українська" },
] as const;


export type Language = (typeof LANGUAGES)[number]["code"];


const en = {
  nav_modes: "Modes",
  nav_how: "How to play",
  nav_credits: "Credits",
  language: "Language",

  hero_kicker: "an archive fashion guessing game",
  hero_title: "Name the house.",
  hero_text: "One photo. Four brands. No labels. How well do you really know the archive?",
  hero_cta: "Choose a mode",
  hero_scroll: "scroll",

  modes_title: "Choose your ground",
  mode_avant_garde: "avant-garde",
  mode_avant_garde_text: "Deconstruction, volume and silhouettes that argue back.",
  mode_luxury: "luxury",
  mode_luxury_text: "Leather, cashmere and the quiet confidence of a big price tag.",
  mode_everyday: "everyday",
  mode_everyday_text: "Tees, knits and trousers: the archive people actually wear.",

  how_title: "How to play",
  how_look: "Look",
  how_look_text: "A piece from someone's archive. No tags, no logos in frame.",
  how_choose: "Choose",
  how_choose_text: "Four houses on the table. Only one of them made it.",
  how_share: "Share",
  how_share_text: "Keep your streak alive and post the result.",

  footer_photos: "Test photos: Wikimedia Commons, used under their licenses.",
  footer_credits: "Photo credits",
};


export type Dictionary = typeof en;


const uk: Dictionary = {
  nav_modes: "Режими",
  nav_how: "Як грати",
  nav_credits: "Автори фото",
  language: "Мова",

  hero_kicker: "гра-вгадайка про архівну моду",
  hero_title: "Назви бренд.",
  hero_text: "Одне фото. Чотири бренди. Жодних бірок. Наскільки добре ти знаєш архів?",
  hero_cta: "Обрати режим",
  hero_scroll: "гортай",

  modes_title: "Обери свій стиль",
  mode_avant_garde: "авангард",
  mode_avant_garde_text: "Деконструкція, об'єм і силуети, що сперечаються з тобою.",
  mode_luxury: "люкс",
  mode_luxury_text: "Шкіра, кашемір і тиха впевненість великої ціни.",
  mode_everyday: "повсякдення",
  mode_everyday_text: "Футболки, светри й штани: архів, який справді носять.",

  how_title: "Як грати",
  how_look: "Дивись",
  how_look_text: "Річ із чийогось архіву. Без бірок і логотипів у кадрі.",
  how_choose: "Обирай",
  how_choose_text: "Чотири бренди на вибір. Лише один із них її створив.",
  how_share: "Ділись",
  how_share_text: "Тримай серію перемог і публікуй результат.",

  footer_photos: "Тестові фото: Wikimedia Commons, за їхніми ліцензіями.",
  footer_credits: "Автори фото",
};


export const DICTIONARY: Record<Language, Dictionary> = { en, uk };
