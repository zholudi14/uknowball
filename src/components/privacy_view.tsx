"use client";

// Privacy policy, in the current site language.
// Keep this in sync with what the site actually collects.

import { useLanguage } from "@/lib/i18n/language_provider";


// TODO before launch: replace with a real contact address you check.
const CONTACT_EMAIL = "privacy@uknowball.example";
const UPDATED = "2026-11-15";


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
          "You can play every mode without an account. We then store nothing about you on our servers.",
          "Your browser remembers your chosen language (in local storage). It never leaves your device.",
        ],
      },
      {
        title: "If you create an account",
        text: [
          "Email address: to log you in with a one-time link.",
          "If you log in with Google: your email and profile picture from Google.",
          "Username, total score, games played, and current and best streak: to save your progress and show the leaderboard.",
          "Each finished game: mode, score and date.",
          "Your username, score and best streak are public on the leaderboard. Your email is never shown.",
        ],
      },
      {
        title: "Who processes the data",
        text: [
          "Supabase stores accounts and scores in the EU.",
          "Vercel hosts the website and keeps short technical logs (such as IP addresses) to run it securely.",
          "Google handles the login if you choose \"Continue with Google\".",
          "We don't sell your data and there are no ads or ad trackers.",
        ],
      },
      {
        title: "Your rights",
        text: [
          "You can ask for a copy of your data, a correction, or deletion of your account at any time by emailing us. Deleting your account removes your profile and all your games.",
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
          "Во все режимы можно играть без аккаунта. Тогда мы ничего о тебе не храним на своих серверах.",
          "Браузер запоминает выбранный язык (в local storage). Эти данные не покидают твоё устройство.",
        ],
      },
      {
        title: "Если ты создаёшь аккаунт",
        text: [
          "Email: чтобы входить по одноразовой ссылке.",
          "При входе через Google: email и фото профиля из Google.",
          "Имя пользователя, общий счёт, число игр, текущая и лучшая серия: чтобы сохранять прогресс и показывать рейтинг.",
          "Каждая завершённая игра: режим, счёт и дата.",
          "Имя пользователя, счёт и лучшая серия видны всем в рейтинге. Email никогда не показывается.",
        ],
      },
      {
        title: "Кто обрабатывает данные",
        text: [
          "Supabase хранит аккаунты и результаты в ЕС.",
          "Vercel размещает сайт и ведёт короткие технические логи (например, IP-адреса) для безопасной работы.",
          "Google обрабатывает вход, если ты выбираешь «Войти через Google».",
          "Мы не продаём данные, рекламы и рекламных трекеров нет.",
        ],
      },
      {
        title: "Твои права",
        text: [
          "Ты можешь в любой момент запросить копию данных, их исправление или удаление аккаунта, написав нам. Удаление аккаунта стирает профиль и все игры.",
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
