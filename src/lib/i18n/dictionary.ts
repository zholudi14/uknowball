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

  mode_soon: "coming soon",

  game_round: "Round",
  game_score: "Score",
  game_question: "Which house made this?",
  game_correct: "Correct.",
  game_wrong: "Not quite. It was",
  game_next: "Next round",
  game_finish: "See result",
  game_loading: "Laying out the pieces…",

  result_title: "Your result",
  result_text: "pieces named correctly",
  result_share: "Share result",
  result_copied: "Copied to clipboard",
  result_again: "Play again",
  result_back: "Back to modes",
  result_saved: "Saved to your profile. Streak:",
  result_login: "Log in to save your score and keep a streak",
  result_save_error: "Couldn't save this game.",

  nav_leaderboard: "Leaderboard",
  nav_login: "Log in",

  login_title: "Log in",
  login_text: "Save your scores, keep a daily streak and join the leaderboard.",
  login_google: "Continue with Google",
  login_or: "or",
  login_email: "Email",
  login_email_button: "Email me a login link",
  login_sent: "Check your inbox: we sent you a login link.",
  login_error: "That didn't work. Please try again.",
  login_unavailable: "Accounts aren't switched on yet.",
  login_agree: "By logging in you agree to our",
  login_privacy_link: "privacy policy",

  profile_title: "Your profile",
  profile_username: "Username",
  profile_username_help: "3-20 characters: lowercase letters, numbers and _",
  profile_save: "Save",
  profile_saved: "Saved",
  profile_taken: "That username is taken.",
  profile_invalid: "Use 3-20 lowercase letters, numbers or _.",
  profile_total: "Total score",
  profile_games: "Games played",
  profile_streak: "Current streak",
  profile_best: "Best streak",
  profile_days: "days",
  profile_logout: "Log out",
  profile_login_needed: "Log in to see your profile.",

  leaderboard_title: "Leaderboard",
  leaderboard_text: "Each mode has its own ranking, by total score in that mode.",
  leaderboard_champion: "Champion",
  leaderboard_you: "you",
  leaderboard_player: "Player",
  leaderboard_score: "Score",
  leaderboard_points: "points",
  leaderboard_games: "Games",
  leaderboard_empty: "No scores yet. Be the first.",
  leaderboard_play: "Play this mode",
  leaderboard_loading: "Loading…",
  leaderboard_error: "Couldn't load the leaderboard. Please try again later.",
  leaderboard_full: "Full leaderboard",
  leaderboard_carousel: "Leaderboards by game mode",

  footer_privacy: "Privacy",
  footer_terms: "Upload terms",
  loading: "Loading…",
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

  mode_soon: "скоро",

  game_round: "Раунд",
  game_score: "Счёт",
  game_question: "Какой бренд это создал?",
  game_correct: "Верно.",
  game_wrong: "Не совсем. Это",
  game_next: "Следующий раунд",
  game_finish: "Результат",
  game_loading: "Раскладываем вещи…",

  result_title: "Твой результат",
  result_text: "вещей угадано",
  result_share: "Поделиться",
  result_copied: "Скопировано",
  result_again: "Играть снова",
  result_back: "К режимам",
  result_saved: "Сохранено в профиле. Серия:",
  result_login: "Войди, чтобы сохранить счёт и держать серию",
  result_save_error: "Не удалось сохранить игру.",

  nav_leaderboard: "Рейтинг",
  nav_login: "Войти",

  login_title: "Вход",
  login_text: "Сохраняй счёт, держи ежедневную серию и попади в рейтинг.",
  login_google: "Войти через Google",
  login_or: "или",
  login_email: "Email",
  login_email_button: "Прислать ссылку для входа",
  login_sent: "Проверь почту: мы отправили ссылку для входа.",
  login_error: "Не получилось. Попробуй ещё раз.",
  login_unavailable: "Аккаунты пока не включены.",
  login_agree: "Входя, ты соглашаешься с нашей",
  login_privacy_link: "политикой конфиденциальности",

  profile_title: "Твой профиль",
  profile_username: "Имя пользователя",
  profile_username_help: "3-20 символов: строчные латинские буквы, цифры и _",
  profile_save: "Сохранить",
  profile_saved: "Сохранено",
  profile_taken: "Это имя уже занято.",
  profile_invalid: "Используй 3-20 строчных латинских букв, цифр или _.",
  profile_total: "Общий счёт",
  profile_games: "Сыграно игр",
  profile_streak: "Текущая серия",
  profile_best: "Лучшая серия",
  profile_days: "дн.",
  profile_logout: "Выйти",
  profile_login_needed: "Войди, чтобы увидеть профиль.",

  leaderboard_title: "Рейтинг",
  leaderboard_text: "У каждого режима свой рейтинг: по общему счёту в этом режиме.",
  leaderboard_champion: "Чемпион",
  leaderboard_you: "ты",
  leaderboard_player: "Игрок",
  leaderboard_score: "Счёт",
  leaderboard_points: "очков",
  leaderboard_games: "Игры",
  leaderboard_empty: "Пока никого. Будь первым.",
  leaderboard_play: "Играть в этот режим",
  leaderboard_loading: "Загрузка…",
  leaderboard_error: "Не удалось загрузить рейтинг. Попробуй позже.",
  leaderboard_full: "Весь рейтинг",
  leaderboard_carousel: "Рейтинги по режимам",

  footer_privacy: "Конфиденциальность",
  footer_terms: "Правила загрузки",
  loading: "Загрузка…",
};


export const DICTIONARY: Record<Language, Dictionary> = { en, ru };
