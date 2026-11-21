"use client";

// Upload terms and takedown contact, in the current site language.
// The upload checkbox links here. Bump TERMS_VERSION when this text changes.

import { CONTACT_EMAIL, TERMS_VERSION } from "@/data/legal";
import { useLanguage } from "@/lib/i18n/language_provider";


type Section = { id?: string; title: string; text: string[] };


const CONTENT: Record<"en" | "ru", { title: string; updated: string; sections: Section[] }> = {
  en: {
    title: "Upload terms",
    updated: "Version",
    sections: [
      {
        title: "In short",
        text: [
          "Only upload photos you took yourself, of pieces you own. You keep the rights to your photo. You let uknowball use it in the game, with credit to you.",
        ],
      },
      {
        title: "What you can upload",
        text: [
          "Photos you took yourself. Not photos from shops, listings, lookbooks, runways, magazines or other people's accounts.",
          "One clothing piece or accessory per photo, with the brand you believe is correct.",
          "No faces or other people in the frame unless they agreed. No addresses, names or other personal details in view.",
          "Nothing offensive, sexual or illegal, and no fakes presented as the real brand.",
          "You must be at least 16 years old to upload.",
        ],
      },
      {
        title: "What you allow us to do",
        text: [
          "By ticking the box on the upload form, you give uknowball a free, non-exclusive, worldwide licence to show your photo in the game, including daily puzzles and shared results.",
          "This includes resizing, cropping, compressing and covering tags or logos with stickers or blur, so the brand isn't given away.",
          "We may also use the photo to promote uknowball, for example in a social media post. We always credit you as @username.",
          "You still own your photo and can use it anywhere else.",
        ],
      },
      {
        title: "What we do with your photo",
        text: [
          "We strip location (GPS) and camera data before storing it. We only keep the stickered version, never your original file.",
          "Every photo is checked by a person before it goes into the game. We can reject or remove any photo without giving a reason.",
          "If players report a wrong brand, we may correct it or remove the photo.",
        ],
      },
      {
        title: "Removing your photo",
        text: [
          `You can ask us to remove your photo at any time: email ${CONTACT_EMAIL} from the address on your account. We take it out of the game within 14 days.`,
          "Results that players have already shared may still show it.",
        ],
      },
      {
        id: "takedown",
        title: "Your photo was uploaded without permission?",
        text: [
          `Email ${CONTACT_EMAIL} with a description of the photo (or a screenshot from the game) and a short explanation of why it's yours, such as the original file or a link to where you first posted it.`,
          "We hide the photo while we check, usually within 3 days, and remove it for good if the claim holds up. Accounts that upload other people's photos are blocked.",
          "You can also use the \"report\" button under any photo in the game.",
        ],
      },
    ],
  },

  ru: {
    title: "Правила загрузки",
    updated: "Версия",
    sections: [
      {
        title: "Коротко",
        text: [
          "Загружай только свои фото своих вещей. Права на фото остаются у тебя. Ты разрешаешь uknowball показывать его в игре с указанием автора.",
        ],
      },
      {
        title: "Что можно загружать",
        text: [
          "Только фото, которые ты сделал сам. Не фото из магазинов, объявлений, лукбуков, показов, журналов или чужих аккаунтов.",
          "Одна вещь или аксессуар на фото и бренд, который ты считаешь верным.",
          "Без лиц и других людей в кадре без их согласия. Без адресов, имён и других личных данных.",
          "Ничего оскорбительного, сексуального или незаконного. Никаких подделок под видом оригинала.",
          "Загружать фото можно с 16 лет.",
        ],
      },
      {
        title: "Что ты разрешаешь нам",
        text: [
          "Отмечая галочку в форме загрузки, ты даёшь uknowball бесплатную, неисключительную, всемирную лицензию показывать фото в игре, включая ежедневные задания и результаты, которыми делятся игроки.",
          "Сюда входит изменение размера, обрезка, сжатие и закрытие бирок и логотипов стикерами или размытием, чтобы бренд не был виден.",
          "Мы также можем использовать фото для продвижения uknowball, например в постах в соцсетях. Мы всегда указываем тебя как @username.",
          "Фото остаётся твоим, ты можешь использовать его где угодно.",
        ],
      },
      {
        title: "Что мы делаем с фото",
        text: [
          "Перед сохранением мы удаляем геолокацию (GPS) и данные камеры. Мы храним только версию со стикерами, оригинал не сохраняется.",
          "Каждое фото проверяет человек, прежде чем оно попадёт в игру. Мы можем отклонить или удалить любое фото без объяснения причин.",
          "Если игроки сообщат о неверном бренде, мы можем исправить его или удалить фото.",
        ],
      },
      {
        title: "Удаление фото",
        text: [
          `Ты можешь в любой момент попросить удалить фото: напиши на ${CONTACT_EMAIL} с адреса своего аккаунта. Мы уберём его из игры в течение 14 дней.`,
          "В результатах, которыми игроки уже поделились, оно может остаться.",
        ],
      },
      {
        id: "takedown",
        title: "Твоё фото загрузили без разрешения?",
        text: [
          `Напиши на ${CONTACT_EMAIL}: опиши фото (или пришли скриншот из игры) и коротко объясни, почему оно твоё, например приложи оригинал или ссылку, где ты его впервые опубликовал.`,
          "Мы скроем фото на время проверки, обычно в течение 3 дней, и удалим насовсем, если всё подтвердится. Аккаунты, которые загружают чужие фото, блокируются.",
          "Также можно нажать «пожаловаться» под любым фото в игре.",
        ],
      },
    ],
  },
};


export function TermsView() {
  const { language } = useLanguage();
  const content = CONTENT[language];

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-16 text-blood">
      <h1 className="font-display font-light text-5xl">{content.title}</h1>

      <p className="mt-2 text-sm font-light opacity-70">
        {content.updated}: {TERMS_VERSION}
      </p>

      {content.sections.map((section) => (
        <section key={section.title} id={section.id} className="mt-10 scroll-mt-24">
          <h2 className="font-display font-light text-3xl">{section.title}</h2>

          {section.text.map((line) => (
            <p key={line} className="mt-3 font-light leading-relaxed">{line}</p>
          ))}
        </section>
      ))}
    </main>
  );
}
