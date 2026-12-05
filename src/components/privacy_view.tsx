"use client";

// Privacy policy, in the current site language.
// Keep this in sync with what the site actually collects.

import { CONTACT_EMAIL } from "@/data/legal";
import { useLanguage } from "@/lib/i18n/language_provider";


const UPDATED = "2026-12-05";


type Section = { title: string; text: string[] };


const CONTENT: Record<"en" | "ru", { title: string; updated: string; sections: Section[] }> = {
  en: {
    title: "Privacy policy",
    updated: "Last updated",
    sections: [
      {
        title: "Who we are",
        text: [
          "uknowball is a guessing game about archive fashion. This page explains what we store about you and why.",
          `Questions or requests: ${CONTACT_EMAIL}`,
        ],
      },
      {
        title: "Playing without an account",
        text: [
          "You can play the daily set without an account. We then store nothing about you on our servers.",
          "Your browser remembers your chosen language and your answers in today's set (in local storage), so you can come back to it. Only the current day is kept, and it never leaves your device.",
          "To check an answer, your browser sends the round and the option you chose. It is not linked to you and not stored.",
        ],
      },
      {
        title: "If you create an account",
        text: [
          "Email address: to log you in with a one-time link.",
          "If you log in with Google: your email and profile picture from Google.",
          "Username, total score, games played, and current and best streak: to save your progress and show the leaderboard.",
          "Your play of each daily set: the option you chose in every round, whether it was right, your score, and when you started and finished. This lets you continue on another device and keeps the leaderboard fair.",
          "Each finished game: score and date.",
          "Your browser keeps a login cookie, so you stay logged in. It is only used for that.",
          "Your username, score and number of games are public on the leaderboards (today and all time). Your email is never shown.",
        ],
      },
      {
        title: "If you upload a photo",
        text: [
          "The photo, after you cover tags and logos with stickers. Your browser removes location (GPS) and camera data before sending it, and our server removes anything left. We never store your original file.",
          "What you tell us about the piece: brand or brands, kind of piece and era, plus the date you agreed to the upload terms and which version.",
          "An automatic check of the photo by Google Cloud Vision: readable text, brand logos, and whether it looks inappropriate. It only helps the admin decide and never rejects a photo by itself.",
          "The review result (waiting, approved, rejected or removed) and an optional note from the admin who checked it.",
          "Approved photos are public: everyone playing can see them, credited as \"Photo by @username\". Photo files get random names that say nothing about you.",
          "You must be at least 16 years old to upload.",
        ],
      },
      {
        title: "If you report a photo",
        text: [
          "The reason, your note and a suggested brand if you gave one, linked to your account so each player can report a photo only once.",
          "Only admins see reports. The uploader never sees who reported their photo.",
        ],
      },
      {
        title: "Why we use your data",
        text: [
          "Your account, scores and games: to run the game you signed up for.",
          "Your photos: because you gave us permission when you ticked the box on the upload form. You can take it back at any time (see below).",
          "Reports, the anti-spam check and technical logs: to keep the game fair and safe. This is our legitimate interest.",
        ],
      },
      {
        title: "How long we keep it",
        text: [
          "Account data, games, uploads and reports: as long as your account exists.",
          "Photos in the game: until you ask us to remove them, or we remove them.",
          "Rejected and removed photos: we keep them so we can handle disputes and stop stolen photos from being uploaded again. Ask us and we delete them.",
          "Technical logs at our hosting provider: kept only for a short time.",
        ],
      },
      {
        title: "Who processes the data",
        text: [
          "Supabase stores accounts, scores, uploads and photos in the EU.",
          "Vercel hosts the website and keeps short technical logs (such as IP addresses) to run it securely.",
          "Google handles the login if you choose \"Sign in with Google\". The login page loads Google's sign-in button, so Google can see that you opened that page.",
          "Google Cloud Vision checks uploaded photos for text, logos and inappropriate content. The text and content checks run in the EU. The logo check runs on Google's global servers, which may be outside the EU. The version Google sees has your stickers as plain blocks and no location or camera data.",
          "Cloudflare Turnstile checks that uploads come from a person, not a bot. It looks at technical signals from your browser and your IP address, only on the upload page, and not for ads.",
          "Some of these companies are based in the US. Transfers are covered by the EU-US Data Privacy Framework or the EU's standard contractual clauses.",
          "We don't sell your data and there are no ads or ad trackers.",
        ],
      },
      {
        title: "Your rights",
        text: [
          "You can ask for a copy of your data, a correction, or deletion of your account at any time by emailing us. Deleting your account removes your profile, your games, your reports, and your uploaded photos with their files.",
          "You can ask us to remove any of your photos without deleting your account. We take it out of the game within 14 days.",
          "If you are in the EU, you can also complain to your local data protection authority.",
        ],
      },
    ],
  },

  ru: {
    title: "Политика конфиденциальности",
    updated: "Обновлено",
    sections: [
      {
        title: "Кто мы",
        text: [
          "uknowball — игра-угадайка об архивной моде. Здесь написано, что мы о тебе храним и зачем.",
          `Вопросы и запросы: ${CONTACT_EMAIL}`,
        ],
      },
      {
        title: "Игра без аккаунта",
        text: [
          "В ежедневный набор можно играть без аккаунта. Тогда мы ничего о тебе не храним на своих серверах.",
          "Браузер запоминает выбранный язык и твои ответы в сегодняшнем наборе (в local storage), чтобы можно было вернуться к игре. Хранится только текущий день, и эти данные не покидают твоё устройство.",
          "Чтобы проверить ответ, браузер отправляет номер раунда и выбранный вариант. Это не связано с тобой и не сохраняется.",
        ],
      },
      {
        title: "Если ты создаёшь аккаунт",
        text: [
          "Email: чтобы входить по одноразовой ссылке.",
          "При входе через Google: email и фото профиля из Google.",
          "Имя пользователя, общий счёт, число игр, текущая и лучшая серия: чтобы сохранять прогресс и показывать рейтинг.",
          "Твоя игра в каждом ежедневном наборе: выбранный вариант в каждом раунде, верный ли он, счёт, время начала и конца. Так можно продолжить на другом устройстве, а рейтинг остаётся честным.",
          "Каждая завершённая игра: счёт и дата.",
          "Браузер хранит cookie входа, чтобы ты оставался в аккаунте. Больше ни для чего он не используется.",
          "Имя пользователя, счёт и число игр видны всем в рейтингах (за сегодня и за всё время). Email никогда не показывается.",
        ],
      },
      {
        title: "Если ты загружаешь фото",
        text: [
          "Само фото, после того как ты закрыл бирки и логотипы стикерами. Браузер удаляет геолокацию (GPS) и данные камеры до отправки, а сервер удаляет всё, что осталось. Оригинальный файл мы никогда не храним.",
          "Что ты указал о вещи: бренд или бренды, тип вещи и эпоху, а также дату согласия с правилами загрузки и их версию.",
          "Автоматическая проверка фото через Google Cloud Vision: читаемый текст, логотипы брендов и не выглядит ли фото неприемлемым. Она только помогает администратору и никогда сама не отклоняет фото.",
          "Результат проверки (ждёт, одобрено, отклонено или удалено) и необязательная заметка администратора, который проверял фото.",
          "Одобренные фото публичны: их видят все игроки, с подписью «Фото: @username». Файлы получают случайные имена, которые ничего о тебе не говорят.",
          "Загружать фото можно с 16 лет.",
        ],
      },
      {
        title: "Если ты жалуешься на фото",
        text: [
          "Причина, твоя заметка и предложенный бренд, если ты его указал. Жалоба привязана к аккаунту, чтобы каждый игрок мог пожаловаться на фото только один раз.",
          "Жалобы видят только администраторы. Автор фото никогда не узнает, кто пожаловался.",
        ],
      },
      {
        title: "Зачем мы используем данные",
        text: [
          "Аккаунт, счёт и игры: чтобы работала игра, в которой ты зарегистрировался.",
          "Фото: потому что ты дал разрешение, отметив галочку в форме загрузки. Его можно отозвать в любой момент (см. ниже).",
          "Жалобы, защита от спама и технические логи: чтобы игра была честной и безопасной. Это наш законный интерес.",
        ],
      },
      {
        title: "Сколько мы храним данные",
        text: [
          "Данные аккаунта, игры, загрузки и жалобы: пока существует аккаунт.",
          "Фото в игре: пока ты не попросишь их убрать или пока мы их не уберём.",
          "Отклонённые и удалённые фото: храним, чтобы разбирать споры и не давать снова загружать украденные фото. Напиши нам, и мы их удалим.",
          "Технические логи у хостинга: хранятся недолго.",
        ],
      },
      {
        title: "Кто обрабатывает данные",
        text: [
          "Supabase хранит аккаунты, результаты, загрузки и фото в ЕС.",
          "Vercel размещает сайт и ведёт короткие технические логи (например, IP-адреса) для безопасной работы.",
          "Google обрабатывает вход, если ты выбираешь «Войти через Google». Страница входа загружает кнопку Google, поэтому Google видит, что ты открыл эту страницу.",
          "Google Cloud Vision проверяет загруженные фото на текст, логотипы и неприемлемое содержание. Проверка текста и содержания проходит в ЕС. Проверка логотипов идёт на глобальных серверах Google, которые могут находиться за пределами ЕС. В версии, которую видит Google, стикеры — просто цветные блоки, без данных о местоположении и камере.",
          "Cloudflare Turnstile проверяет, что фото загружает человек, а не бот. Он смотрит на технические данные браузера и IP-адрес, только на странице загрузки и не для рекламы.",
          "Некоторые из этих компаний находятся в США. Передача данных защищена EU-US Data Privacy Framework или стандартными договорными условиями ЕС.",
          "Мы не продаём данные, рекламы и рекламных трекеров нет.",
        ],
      },
      {
        title: "Твои права",
        text: [
          "Ты можешь в любой момент запросить копию данных, их исправление или удаление аккаунта, написав нам. Удаление аккаунта стирает профиль, игры, жалобы и загруженные фото вместе с файлами.",
          "Можно попросить убрать любое своё фото, не удаляя аккаунт. Мы уберём его из игры в течение 14 дней.",
          "Если ты в ЕС, можно также обратиться в местный орган по защите данных.",
        ],
      },
    ],
  },
};


export function PrivacyView() {
  const { language } = useLanguage();
  const content = CONTENT[language];

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-16 text-blood">
      <h1 className="font-display font-light text-5xl">{content.title}</h1>

      <p className="mt-2 text-sm font-light opacity-70">
        {content.updated}: {UPDATED}
      </p>

      {content.sections.map((section) => (
        <section key={section.title} className="mt-10">
          <h2 className="font-display font-light text-3xl">{section.title}</h2>

          {section.text.map((line) => (
            <p key={line} className="mt-3 font-light leading-relaxed">{line}</p>
          ))}
        </section>
      ))}
    </main>
  );
}
