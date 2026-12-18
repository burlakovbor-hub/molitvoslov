import type {
  DailySlot,
  DayOfWeek,
  OfferingPrompt,
  PatristicQuote,
  PrayerMode,
} from '../types';

export const PATRISTIC_QUOTES_LIST: PatristicQuote[] = [
  // no_strength («Нет сил»)
  {
    id: 'q-ns-anthony-1',
    text: 'Если у тебя совсем нет сил молиться, просто сядь перед Богом и скажи Ему: «Господи, я здесь, и я больше не могу». Это уже настоящая молитва.',
    author: 'митр. Антоний Сурожский',
    modes: ['no_strength'],
    slots: ['morning', 'evening', 'hour_3', 'hour_6', 'hour_9'],
    tags: ['exhaustion'],
  },
  {
    id: 'q-ns-theophan-1',
    text: 'Бог не требует от уставшего тела больше, чем оно может вынести; Ему драгоценно и одно короткое обращение сердца.',
    author: 'свт. Феофан Затворник',
    modes: ['no_strength'],
    slots: ['morning', 'evening'],
  },
  {
    id: 'q-ns-ambrose-1',
    text: 'Когда изнемогаешь и не можешь нести правило, скажи от глубины сердца хотя бы «Господи, помилуй!» — и Господь примет это как великую жертву.',
    author: 'прп. Амвросий Оптинский',
    modes: ['no_strength'],
    slots: ['morning', 'evening'],
  },
  {
    id: 'q-ns-silouan-1',
    text: 'Душа, которая устала и просто тихо вздыхает ко Господу, уже находится под Его бережным взглядом.',
    author: 'прп. Силуан Афонский',
    modes: ['no_strength'],
    slots: ['evening', 'morning'],
  },

  // hard_times («Тяжело»)
  {
    id: 'q-ht-anthony-1',
    text: 'Не пытайся изображать перед Богом мир и благочестие, если внутри шторм. Бог ждёт не красивых слов, а твоей правды и боли.',
    author: 'митр. Антоний Сурожский',
    modes: ['hard_times'],
    slots: ['morning', 'evening', 'hour_6'],
  },
  {
    id: 'q-ht-isaac-1',
    text: 'Когда приходят скорби, Бог ближе всего к сокрушённому сердцу, даже если кажется, что небо молчит.',
    author: 'прп. Исаак Сирин',
    modes: ['hard_times'],
    slots: ['morning', 'evening'],
  },
  {
    id: 'q-ht-chrysostom-1',
    text: 'Не смущайся тем, что слёзы и тяжесть не проходят сразу: иногда само терпеливое стояние в буре и есть твоя самая глубокая молитва.',
    author: 'свт. Иоанн Златоуст',
    modes: ['hard_times'],
    slots: ['morning', 'hour_6'],
  },
  {
    id: 'q-ht-ignatius-1',
    text: 'Слава Богу за всё — это слово не для холодного безразличия, а спасательный круг в буре, за который хватается душа, чтобы не утонуть в отчаянии.',
    author: 'свт. Игнатий Брянчанинов',
    modes: ['hard_times'],
    slots: ['evening', 'morning'],
  },
  {
    id: 'q-ht-anthony-2',
    text: 'Если тебе больно или страшно — не уходи от Бога, чтобы «собраться», а приди к Нему именно с этой раной и растерянностью.',
    author: 'митр. Антоний Сурожский',
    modes: ['hard_times'],
    slots: ['hour_6', 'evening'],
  },

  // first_steps («Первые шаги»)
  {
    id: 'q-fs-theophan-1',
    text: 'Главное в молитве — не количество прочитанных страниц, а чтобы ум сошёл в сердце и хоть на немного остановился перед Живым Богом.',
    author: 'свт. Феофан Затворник',
    modes: ['first_steps'],
    slots: ['morning'],
  },
  {
    id: 'q-fs-anthony-1',
    text: 'Не говори слов быстрее, чем поспевает за ними твоё сердце: лучше две строки со вниманием, чем целая книга в спешке.',
    author: 'митр. Антоний Сурожский',
    modes: ['first_steps'],
    slots: ['morning', 'evening'],
  },
  {
    id: 'q-fs-ambrose-1',
    text: 'Начинай день с простого мира и не требуй от себя великих подвигов сразу: маленькая верность каждый день строит дом души.',
    author: 'прп. Амвросий Оптинский',
    modes: ['first_steps'],
    slots: ['morning'],
  },
  {
    id: 'q-fs-chrysostom-1',
    text: 'Перед сном достаточно примириться с ближними и поблагодарить Бога хотя бы за один дар прожитого дня.',
    author: 'свт. Иоанн Златоуст',
    modes: ['first_steps'],
    slots: ['evening'],
  },
  {
    id: 'q-fs-basil-1',
    text: 'Молитва просит не красивого красноречия, а искреннего расположения, с которым ребёнок обращается к Отцу.',
    author: 'свт. Василий Великий',
    modes: ['first_steps'],
    slots: ['morning', 'evening'],
  },

  // living_rhythm («Живой ритм»)
  {
    id: 'q-lr-isaac-1',
    text: 'Молитва — это дыхание души: как телу нужен воздух в течение всего дня, так и сердцу нужно время от времени вспоминать, Чьё оно.',
    author: 'прп. Исаак Сирин',
    modes: ['living_rhythm'],
    slots: ['morning', 'hour_3', 'hour_6', 'hour_9'],
  },
  {
    id: 'q-lr-theophan-1',
    text: 'Часы посреди дня даны для того, чтобы житейская суета не заслонила свет лица Божия и чтобы сердце не остыло к вечеру.',
    author: 'свт. Феофан Затворник',
    modes: ['living_rhythm'],
    slots: ['hour_3', 'hour_6', 'hour_9'],
  },
  {
    id: 'q-lr-basil-1',
    text: 'Утро пусть начинается с посвящения дел Богу, чтобы весь труд дня стал тихим служением любви, а не суетой.',
    author: 'свт. Василий Великий',
    modes: ['living_rhythm'],
    slots: ['morning'],
  },
  {
    id: 'q-lr-anthony-1',
    text: 'Вечером посмотри на прожитый день глазами милости Божией: поблагодари за светлое и спокойно принеси Богу свои падения.',
    author: 'митр. Антоний Сурожский',
    modes: ['living_rhythm'],
    slots: ['evening'],
  },
  {
    id: 'q-lr-ambrose-1',
    text: 'Жить по силам и с рассуждением — значит не надрываться сегодня, чтобы и завтра иметь мирное сердце к молитве.',
    author: 'прп. Амвросий Оптинский',
    modes: ['living_rhythm'],
    slots: ['morning', 'evening'],
  },

  // deep_rhythm («Глубокий ритм»)
  {
    id: 'q-dr-silouan-1',
    text: 'Благодать не за количество поклонов даётся, а за смирение и тихое внимание сердца, которое не спешит уйти от Бога.',
    author: 'прп. Силуан Афонский',
    modes: ['deep_rhythm'],
    slots: ['morning', 'evening'],
  },
  {
    id: 'q-dr-ignatius-1',
    text: 'Читай молитвы святых отцов неспешно, пока их слова не станут твоим собственным дыханием и покаянием.',
    author: 'свт. Игнатий Брянчанинов',
    modes: ['deep_rhythm'],
    slots: ['morning'],
  },
  {
    id: 'q-dr-basil-1',
    text: 'Как тело питается хлебом, так душа питается неторопливым созерцанием Псалтири и Писания в утренней тишине.',
    author: 'свт. Василий Великий',
    modes: ['deep_rhythm'],
    slots: ['morning'],
  },
  {
    id: 'q-dr-chrysostom-1',
    text: 'Молитва — мать всех добродетелей и тихая гавань вечера, в которой утихают дневные волны помыслов и тревог.',
    author: 'свт. Иоанн Златоуст',
    modes: ['deep_rhythm'],
    slots: ['evening'],
  },
  {
    id: 'q-dr-isaac-1',
    text: 'Возлюби безмолвие прежде слов: из глубокой тишины рождается та молитва, которая исцеляет ум.',
    author: 'прп. Исаак Сирин',
    modes: ['deep_rhythm'],
    slots: ['hour_3', 'hour_6', 'hour_9', 'evening'],
  },
  {
    id: 'q-dr-theophan-1',
    text: 'Ни одно слово молитвы не должно пролетать мимо сердца: если одно прошение коснулось души, постой на нём без спешки.',
    author: 'свт. Феофан Затворник',
    modes: ['deep_rhythm'],
    slots: ['morning', 'evening'],
  },
];

export const PATRISTIC_QUOTES: Record<string, PatristicQuote> = {
  no_strength: PATRISTIC_QUOTES_LIST[0],
  hard_times: PATRISTIC_QUOTES_LIST[4],
  first_steps: PATRISTIC_QUOTES_LIST[9],
  living_rhythm: PATRISTIC_QUOTES_LIST[14],
  deep_rhythm: PATRISTIC_QUOTES_LIST[19],
  communion_prep: {
    id: 'quote-communion-prep',
    text: 'Приступай ко Причастию не как к награде за совершенство, а как больной к Врачу и голодный к живому Хлебу.',
    author: 'свт. Иоанн Златоуст',
    modes: ['first_steps', 'living_rhythm', 'deep_rhythm'],
  },
};

const DAY_INDEX: Record<DayOfWeek, number> = {
  mon: 0,
  tue: 1,
  wed: 2,
  thu: 3,
  fri: 4,
  sat: 5,
  sun: 6,
};

export function selectQuoteForSession(
  mode: PrayerMode,
  slot: DailySlot,
  dayOfWeek: DayOfWeek,
): PatristicQuote {
  const byModeAndSlot = PATRISTIC_QUOTES_LIST.filter(
    (q) => q.modes.includes(mode) && (!q.slots || q.slots.includes(slot)),
  );
  const byMode = PATRISTIC_QUOTES_LIST.filter((q) => q.modes.includes(mode));
  const pool = byModeAndSlot.length > 0 ? byModeAndSlot : byMode;

  if (pool.length === 0) {
    return PATRISTIC_QUOTES.first_steps;
  }

  const slotOffset =
    slot === 'morning' ? 0 : slot === 'evening' ? 1 : slot === 'hour_6' ? 2 : 3;
  const idx = (DAY_INDEX[dayOfWeek] + slotOffset) % pool.length;
  return pool[idx];
}

export const OFFERING_PROMPTS: Record<string, OfferingPrompt> = {
  'offering-morning': {
    id: 'offering-morning',
    modes: ['first_steps', 'living_rhythm', 'deep_rhythm'],
    title: 'С чем вы начинаете это утро?',
    guidance:
      'Коротко назовите своё состояние на пороге дня, чтобы молитва началась не с маски, а с живой встречи.',
    quickStates: [
      'Покой',
      'Благодарность',
      'Усталость',
      'Тревога',
      'Сухость',
      'Ожидания дня',
    ],
    closingWords: 'Прими, Господи, этот день и каждое дело в нём.',
  },
  'offering-evening-examen': {
    id: 'offering-evening-examen',
    modes: ['first_steps', 'living_rhythm', 'deep_rhythm'],
    title: 'Вечерний взгляд на день (Examen)',
    guidance:
      'Без самобичевания посмотрите на прожитый день: за что хочется поблагодарить и в чём нужно примириться с Богом и людьми?',
    quickStates: [
      'Благодарность',
      'Усталость',
      'Обида',
      'Сожаление',
      'Мир',
      'Тревога',
    ],
    closingWords: 'Предаю Тебе, Господи, всё, что было в этом дне.',
  },
  'offering-hard-times': {
    id: 'offering-hard-times',
    modes: ['hard_times'],
    title: 'Честный акт предложения',
    guidance:
      'Не вытесняйте боль и не притворяйтесь. Назовите перед Богом то, что сейчас тяжелее всего нести.',
    quickStates: [
      'Тревога',
      'Боль',
      'Растерянность',
      'Усталость',
      'Обида',
      'Сухость',
      'Страх',
    ],
    closingWords: 'Господи, я не понимаю, как быть дальше, но кладу это перед Тобой.',
  },
  'offering-no-strength': {
    id: 'offering-no-strength',
    modes: ['no_strength'],
    title: 'Прийти таким, какой есть',
    guidance:
      'Не нужно собираться с силами. Можно просто отметить, как вам сейчас, или сразу перейти к короткой молитве.',
    quickStates: ['Нет сил', 'Выгорание', 'Болезнь', 'Аврал', 'Пустота', 'Покой'],
    closingWords: 'Господи, я приношу Тебе свою усталость.',
  },
};
