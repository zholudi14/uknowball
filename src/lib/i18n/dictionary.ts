// All interface text, per language.
// To add a language: add it to LANGUAGES and give it the same keys as "en".


export const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "ru", label: "Русский" },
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


const ru: Dictionary = {
  nav_modes: "Режимы",
  nav_how: "Как играть",
  nav_credits: "Авторы фото",
  language: "Язык",

  hero_kicker: "игра-угадайка об архивной моде",
  hero_title: "Назови бренд.",
  hero_text: "Одно фото. Четыре бренда. Никаких бирок. Насколько хорошо ты знаешь архив?",
  hero_cta: "Выбрать режим",
  hero_scroll: "листай",

  modes_title: "Выбери свой стиль",
  mode_avant_garde: "авангард",
  mode_avant_garde_text: "Деконструкция, объём и силуэты, которые спорят с тобой.",
  mode_luxury: "люкс",
  mode_luxury_text: "Кожа, кашемир и тихая уверенность большой цены.",
  mode_everyday: "повседневное",
  mode_everyday_text: "Футболки, свитеры и брюки: архив, который действительно носят.",

  how_title: "Как играть",
  how_look: "Смотри",
  how_look_text: "Вещь из чьего-то архива. Без бирок и логотипов в кадре.",
  how_choose: "Выбирай",
  how_choose_text: "Четыре бренда на выбор. Только один из них её создал.",
  how_share: "Делись",
  how_share_text: "Держи серию побед и публикуй результат.",

  footer_photos: "Тестовые фото: Wikimedia Commons, по их лицензиям.",
  footer_credits: "Авторы фото",
};


export const DICTIONARY: Record<Language, Dictionary> = { en, ru };
