import type {
  Akathist,
  CommunionPrepRule,
  CommunionThanksgiving,
  ConfessionQuestion,
  DailyScripture,
  DailySessionPlan,
  EverydayPrayer,
  GlossaryDictionary,
  OfferingPrompt,
  PatristicQuote,
  PrayerItem,
  PsalmEntry,
  SchoolArticle,
} from '../types';

/**
 * Минимальный эталонный mock-набор для проверки компиляции всех схем данных (Этап 1).
 * Полноценные тексты будут добавлены на следующих этапах.
 */
export const sampleGlossary: GlossaryDictionary = {
  zhivot: {
    id: 'zhivot',
    cslWord: 'живо́т',
    forms: ['живота́', 'животу́', 'живо́т'],
    ruMeaning: 'жизнь (в том числе вечная жизнь), а не часть тела',
    falseFriendNote:
      'Классический «ложный друг переводчика»: в церковнославянском почти всегда означает саму жизнь, бытие.',
    example: {
      csl: 'И дарова́ нам живо́т ве́чный.',
      ru: 'И даровал нам вечную жизнь.',
    },
  },
  prelest: {
    id: 'prelest',
    cslWord: 'пре́лесть',
    forms: ['пре́лести', 'пре́лесть'],
    ruMeaning: 'обман, заблуждение, духовная самонадеянность',
    falseFriendNote:
      'В современном русском — «очарование, нечто прекрасное»; в церковнославянском — «ложь, самообольщение» (от слова «лесть»).',
  },
};

export const sampleQuote: PatristicQuote = {
  id: 'quote-anthony-honesty',
  text: 'Молитва начинается с честности: скажи Богу прямо, что на сердце, даже если там усталость или пустота.',
  author: 'митр. Антоний Сурожский',
  modes: ['no_strength', 'hard_times', 'first_steps'],
  slots: ['morning', 'evening'],
  tags: ['honesty', 'when_hard'],
};

export const sampleOfferingPrompt: OfferingPrompt = {
  id: 'offering-hard-times',
  modes: ['hard_times', 'no_strength'],
  title: 'Акт предложения',
  guidance:
    'Не нужно собираться с силами, чтобы казаться лучше. Просто назови Богу, с чем ты сейчас входишь в молитву.',
  quickStates: ['Тяжело на душе', 'Тревога', 'Нет сил', 'Растерянность'],
  closingWords: 'Господи, я приношу Тебе то, что есть во мне сейчас.',
};

export const samplePrayer: PrayerItem = {
  id: 'prayer-trisagion-short',
  title: {
    ru: 'Краткое начало молитвы',
    csl: 'Нача́ло обы́чное (кра́ткое)',
  },
  category: 'opening',
  modes: ['no_strength', 'hard_times', 'first_steps'],
  introRemark: {
    id: 'remark-breath-pace',
    placement: 'before',
    tone: 'breath',
    text: 'Не торопись: сделай вдох перед первой строкой и выдохни тишину после неё.',
  },
  stanzas: [
    {
      id: 'stanza-trisagion-1',
      kind: 'prayer',
      lines: {
        ru: [
          'Святой Боже,',
          'Святой Крепкий,',
          'Святой Бессмертный,',
          'помилуй нас.',
        ],
        csl: [
          'Святы́й Бо́же,',
          'Святы́й Кре́пкий,',
          'Святы́й Безсме́ртный,',
          'поми́луй нас.',
        ],
      },
      remark: {
        id: 'remark-mercy-meaning',
        placement: 'after',
        tone: 'meaning',
        text: '«Помилуй» здесь — не судебная просьба, а «обними любовью, исцели, согрей».',
      },
    },
  ],
  estimatedSeconds: 30,
};

export const samplePsalm: PsalmEntry = {
  id: 'psalm-22',
  numberLxx: 22,
  numberMasoretic: 23,
  title: {
    ru: 'Псалом 22 — Господь — Пастырь мой',
    csl: 'Псало́м 22',
  },
  soulStates: ['when_hard', 'trust_and_hope', 'protection_and_peace'],
  athanasiusNote:
    'Свт. Афанасий Великий советует читать этот псалом, когда душе нужна тихая опора и уверенность в заботе Божией.',
  translationCredit: 'По образцу поэтических переводов С.С. Аверинцева и Е. и Е. Бирюковых',
  stanzas: [
    {
      id: 'ps-22-1',
      verseNumber: 1,
      kind: 'verse',
      lines: {
        ru: ['Господь — Пастырь мой,', 'я ни в чём не буду нуждаться.'],
        csl: ['Госпо́дь пасе́т мя,', 'и ничто́же мя лиши́т.'],
      },
    },
  ],
  recommendedModes: ['hard_times', 'first_steps', 'living_rhythm'],
};

export const sampleScripture: DailyScripture = {
  id: 'scripture-matt-11-28',
  testament: 'gospel',
  zachalo: 'Зач. 43',
  calendarLabel: 'Седмица 1-я по Пятидесятнице, вторник',
  book: 'Евангелие от Матфея',
  dayOfWeek: 'mon',
  reference: 'Мф. 11:28–30',
  title: 'О покое утомлённым',
  stanzas: [
    {
      id: 'matt-11-28',
      verseNumber: 28,
      kind: 'verse',
      lines: {
        ru: [
          'Придите ко Мне все труждающиеся и обременённые,',
          'и Я успокою вас.',
        ],
        csl: [
          'Прииди́те ко Мне вси тружда́ющиися и обремене́ннии,',
          'и Аз упоко́ю вы.',
        ],
      },
    },
  ],
  historicalContext:
    'Христос обращается к уставшим от множества формальных предписаний и предлагает личное ученичество.',
  patristicCommentaries: [
    {
      author: 'свт. Иоанн Златоуст',
      focus: 'moral',
      text: 'Господь обещает не праздность, а освобождение от изнуряющей одинокой тяжести.',
    },
  ],
  silenceQuestion:
    'Какую свою усталость или ношу ты можешь прямо сейчас передать Христу?',
};

export const sampleSessionPlan: DailySessionPlan = {
  id: 'plan-hard-times-morning-mon',
  mode: 'hard_times',
  slot: 'morning',
  dayOfWeek: 'mon',
  openingQuoteId: sampleQuote.id,
  offeringPromptId: sampleOfferingPrompt.id,
  items: [
    { kind: 'prayer', prayerId: samplePrayer.id },
    { kind: 'psalm', psalmId: samplePsalm.id, verseRange: [1, 1] },
  ],
  scriptureReadingId: sampleScripture.id,
  steps: [
    'opening_quote',
    'opening_silence',
    'act_of_offering',
    'prayers_and_psalms',
    'daily_scripture',
    'intercession',
    'own_words',
    'closing_silence',
  ],
};

export const sampleCommunionRule: CommunionPrepRule = {
  level: 'short_frequent',
  title: 'Краткий ритм (для частых причастников)',
  subtitle: 'Последование ко Причастию + избранные псалмы, без канонов',
  whoIsItFor:
    'Для тех, кто причащается регулярно и ищет собранной, живой молитвы без перегрузки.',
  estimatedMinutes: { min: 15, max: 20 },
  pastoralNote: {
    id: 'remark-communion-no-canons',
    placement: 'before',
    tone: 'honesty',
    text: 'В этом правиле нет канонов: только псалмы и молитвы Последования, чтобы читать их неспешно и с пониманием.',
  },
  openingQuoteId: sampleQuote.id,
  psalmRefs: [{ psalmId: samplePsalm.id }],
  prayerIds: [samplePrayer.id],
};

export const sampleConfessionQuestion: ConfessionQuestion = {
  id: 'conf-honesty-1',
  category: 'self_and_honesty',
  question: 'Где за последнее время я жил(а) «на автопилоте», не замечая Бога и близких?',
  gentleHint: 'Не для самообвинения, а чтобы увидеть, где нужна живая перемена.',
};

export const sampleCommunionThanksgiving: CommunionThanksgiving = {
  id: 'communion-thanksgiving-main',
  title: {
    ru: 'Благодарственные молитвы по Святом Причащении',
    csl: 'Моли́твы по Святе́м Причаще́нии',
  },
  prayerIds: [samplePrayer.id],
  estimatedMinutes: { min: 7, max: 10 },
};

export const sampleAkathistStub: Akathist = {
  id: 'glory_to_god_for_all',
  title: {
    ru: 'Акафист благодарственный «Слава Богу за всё»',
    csl: 'Ака́фист благода́рственный «Сла́ва Бо́гу за всё»',
  },
  subtitle: 'Гимн благодарения посреди любых обстоятельств',
  sections: [
    {
      number: 1,
      kind: 'kontakion',
      heading: { ru: 'Кондак 1', csl: 'Конда́к 1' },
      stanzas: [
        {
          id: 'akathist-glory-k1',
          kind: 'kontakion',
          lines: {
            ru: ['Вечный Царь, творящий всё ко благу...'],
            csl: ['Ве́чный Царю́, прему́дро стро́ящий пути́ челове́ческия...'],
          },
        },
      ],
      refrain: {
        ru: 'Слава Тебе, Боже, вовеки!',
        csl: 'Сла́ва Тебе́, Бо́же, во ве́ки!',
      },
    },
  ],
  estimatedMinutes: 20,
};

export const sampleEverydayPrayer: EverydayPrayer = {
  id: 'arrow-anxiety',
  group: 'crisis_arrows',
  situation: 'Когда накрывает тревога',
  title: {
    ru: 'Короткий выдох доверия',
    csl: 'Моли́тва кра́ткая в смяте́нии',
  },
  stanzas: [
    {
      id: 'arrow-anxiety-1',
      kind: 'prayer',
      lines: {
        ru: ['Господи, я не вижу выхода, но Ты здесь.', 'Сохрани моё сердце в мире.'],
        csl: ['Го́споди, в ру́це Твои́ предаю́ дух мой,', 'умири́ се́рдце мое́.'],
      },
    },
  ],
  tags: ['when_hard', 'anxiety_and_fear'],
};

export const sampleSchoolArticle: SchoolArticle = {
  id: 'guide-how-to-choose-rhythm',
  slug: 'how-to-choose-rhythm',
  category: 'choosing_rhythm',
  title: 'Как пользоваться приложением и выбирать свой ритм',
  subtitle: 'Почему смена режима на более бережный — это мудрость, а не поражение',
  readingMinutes: 3,
  isFeaturedGuide: true,
  sections: [
    {
      heading: 'Мера по силам, а не экзамен',
      paragraphs: [
        'Пять режимов молитвы созданы не для соревнования. В день болезни или аврала честный выбор — режим «Нет сил», а в скорби — «Тяжело».',
      ],
    },
  ],
  relatedModes: ['no_strength', 'hard_times', 'first_steps', 'living_rhythm', 'deep_rhythm'],
};
