import type { EverydayPrayer } from '../types';

export const EVERYDAY_PRAYERS: EverydayPrayer[] = [
  // 1. Краткие «стрелы» в искушениях
  {
    id: 'arrow-obsessive-thoughts',
    group: 'crisis_arrows',
    situation: 'При навязчивых мыслях о человеке',
    title: {
      ru: 'Отпустить навязчивую мысль в руки Божии',
    },
    stanzas: [
      {
        id: 'ar-obs-1',
        kind: 'prayer',
        lines: {
          ru: [
            'Господи, я снова и снова возвращаюсь мыслью к этому человеку.',
            'Отдаю его и наши отношения в Твои руки — сотвори с нами, как Ты знаешь лучше.',
            'А мне верни тишину ума.',
          ],
        },
      },
    ],
    tags: ['anxiety_and_fear', 'when_hard'],
  },
  {
    id: 'arrow-murmur-despondency',
    group: 'crisis_arrows',
    situation: 'При ропоте и унынии',
    title: {
      ru: 'Вздох посреди уныния',
    },
    stanzas: [
      {
        id: 'ar-mur-1',
        kind: 'prayer',
        lines: {
          ru: [
            'Господи, внутри сейчас темнота и ропот, мне трудно благодарить.',
            'Не требуй от меня силы, которой нет, — просто подержи меня Сам.',
          ],
        },
      },
    ],
    tags: ['when_hard', 'exhaustion'],
  },
  {
    id: 'arrow-anxiety-loved-ones',
    group: 'crisis_arrows',
    situation: 'При тревоге за близких',
    title: {
      ru: 'Предать близких под Покров Божий',
    },
    stanzas: [
      {
        id: 'ar-anx-1',
        kind: 'prayer',
        lines: {
          ru: [
            'Господи, я не могу всё проконтролировать и защитить тех, кого люблю,',
            'но Ты рядом с ними прямо сейчас. Укрой их Твоей любовью и сохрани от беды.',
          ],
        },
      },
    ],
    tags: ['anxiety_and_fear', 'protection_and_peace'],
  },
  {
    id: 'arrow-resentment',
    group: 'crisis_arrows',
    situation: 'При обиде',
    title: {
      ru: 'Когда задели и больно внутри',
    },
    stanzas: [
      {
        id: 'ar-res-1',
        kind: 'prayer',
        lines: {
          ru: [
            'Господи, мне сейчас обидно и горячо на сердце.',
            'Не дай злости затвердеть во мне. Остуди боль и научи не отвечать злом на зло.',
          ],
        },
      },
    ],
    tags: ['when_hard', 'protection_and_peace'],
  },
  {
    id: 'arrow-guilt',
    group: 'crisis_arrows',
    situation: 'При чувстве вины',
    title: {
      ru: 'Когда съедает самообвинение',
    },
    stanzas: [
      {
        id: 'ar-guilt-1',
        kind: 'prayer',
        lines: {
          ru: [
            'Господи, я оступился и мне тяжело от собственной неправоты.',
            'Отдели покаяние от безнадёжного самоедства: прости меня и помоги встать.',
          ],
        },
      },
    ],
    tags: ['repentance', 'when_hard'],
  },

  // 2. Освящение обыденных моментов
  {
    id: 'daily-before-work',
    group: 'daily_sanctification',
    situation: 'Перед началом работы',
    title: {
      ru: 'На всякое доброе дело',
    },
    stanzas: [
      {
        id: 'ds-work-1',
        kind: 'prayer',
        lines: {
          ru: [
            'Господи, благослови этот труд.',
            'Дай ясности ума, терпения к людям и радости делать дело честно — как для Тебя.',
          ],
        },
      },
    ],
    tags: ['trust_and_hope'],
  },
  {
    id: 'daily-hard-conversation',
    group: 'daily_sanctification',
    situation: 'Перед трудным разговором',
    title: {
      ru: 'О правде и бережности в словах',
    },
    stanzas: [
      {
        id: 'ds-conv-1',
        kind: 'prayer',
        lines: {
          ru: [
            'Господи, научи меня и слышать другого, и не терять правды.',
            'Поставь стражу устам моим, чтобы слово не ранило, а служило миру.',
          ],
        },
      },
    ],
    tags: ['protection_and_peace'],
  },
  {
    id: 'daily-fatigue',
    group: 'daily_sanctification',
    situation: 'При сильной усталости',
    title: {
      ru: 'Короткая передышка в изнеможении',
    },
    stanzas: [
      {
        id: 'ds-fat-1',
        kind: 'prayer',
        lines: {
          ru: [
            'Господи, силы закончились, а день ещё идёт.',
            'Прими эту усталость и будь моей тихой опорой на оставшиеся часы.',
          ],
        },
      },
    ],
    tags: ['exhaustion'],
  },
  {
    id: 'daily-insomnia',
    group: 'daily_sanctification',
    situation: 'При бессоннице ночью',
    title: {
      ru: 'Если не приходит сон',
    },
    stanzas: [
      {
        id: 'ds-ins-1',
        kind: 'prayer',
        lines: {
          ru: [
            'Господи, мысли не дают уснуть.',
            'Преврати эту бессонную минуту в спокойное пребывание с Тобой и даруй тихий отдых.',
          ],
        },
      },
    ],
    tags: ['anxiety_and_fear', 'protection_and_peace'],
  },
  {
    id: 'daily-before-meal',
    group: 'daily_sanctification',
    situation: 'Перед едой',
    title: {
      ru: 'Благодарение перед трапезой',
    },
    stanzas: [
      {
        id: 'ds-meal-1',
        kind: 'prayer',
        lines: {
          ru: [
            'Господи Иисусе Христе, Боже наш,',
            'благослови пищу и питие сие и подай благодарное сердце.',
          ],
        },
      },
    ],
    tags: ['gratitude'],
  },
  {
    id: 'daily-travel',
    group: 'daily_sanctification',
    situation: 'В дороге и перед поездкой',
    title: {
      ru: 'О добром пути',
    },
    stanzas: [
      {
        id: 'ds-road-1',
        kind: 'prayer',
        lines: {
          ru: [
            'Господи, будь нашим Спутником в этой дороге,',
            'сохрани от всякой опасности и приведи благополучно к месту назначения.',
          ],
        },
      },
    ],
    tags: ['protection_and_peace'],
  },
  {
    id: 'daily-family-quarrel',
    group: 'daily_sanctification',
    situation: 'При ссоре в семье',
    title: {
      ru: 'О мире в доме',
    },
    stanzas: [
      {
        id: 'ds-fam-1',
        kind: 'prayer',
        lines: {
          ru: [
            'Господи, в доме сейчас натянуто и больно.',
            'Помоги мне первому сделать шаг к мягкости и не искать победы над тем, кого люблю.',
          ],
        },
      },
    ],
    tags: ['when_hard', 'protection_and_peace'],
  },
];
