import type { OfferingPrompt } from '../types';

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
