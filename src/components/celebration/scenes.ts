import type { Festival } from '../../data/odiaFestivals';
import { occasionArt } from '../../theme/holiday';

// Metro requires literal asset paths. A poster is enough for the feed.
const artwork = {
  lotus: {
    poster: require('../../../assets/celebration/lotus.png'),
    turn: require('../../../assets/celebration/lotus-turn.webp'),
    en: 'Lotus', od: 'ପଦ୍ମ ଫୁଲ',
  },
  chariot: {
    poster: require('../../../assets/celebration/chariot.png'),
    turn: require('../../../assets/celebration/chariot-turn.webp'),
    en: 'Chariot', od: 'ରଥ',
  },
  lamp: {
    poster: require('../../../assets/celebration/lamp.png'),
    turn: require('../../../assets/celebration/lamp-turn.webp'),
    en: 'Diya', od: 'ଦୀପ',
  },
  moon: {
    poster: require('../../../assets/celebration/moon.png'),
    turn: require('../../../assets/celebration/moon-turn.webp'),
    en: 'Crescent and lantern', od: 'ଚନ୍ଦ୍ର ଓ ଲଣ୍ଠନ',
  },
  memory: {
    poster: require('../../../assets/celebration/memory.png'),
    turn: require('../../../assets/celebration/memory-turn.webp'),
    en: 'Candle', od: 'ମହମବତୀ',
  },
  flag: {
    poster: require('../../../assets/celebration/flag.png'),
    turn: require('../../../assets/celebration/flag-turn.webp'),
    en: 'Indian flag', od: 'ଭାରତର ଜାତୀୟ ପତାକା',
  },
  heart: {
    poster: require('../../../assets/celebration/heart.png'),
    turn: require('../../../assets/celebration/heart-turn.webp'),
    en: 'Heart', od: 'ହୃଦୟ',
  },
  book: {
    poster: require('../../../assets/celebration/book.png'),
    turn: require('../../../assets/celebration/book-turn.webp'),
    en: 'Book', od: 'ପୁସ୍ତକ',
  },
  harvest: {
    poster: require('../../../assets/celebration/harvest.png'),
    turn: require('../../../assets/celebration/harvest-turn.webp'),
    en: 'Harvest', od: 'ଫସଲ',
  },
  tree: {
    poster: require('../../../assets/celebration/tree.png'),
    turn: require('../../../assets/celebration/tree-turn.webp'),
    en: 'Tree', od: 'ବୃକ୍ଷ',
  },
  globe: {
    poster: require('../../../assets/celebration/globe.png'),
    turn: require('../../../assets/celebration/globe-turn.webp'),
    en: 'Earth', od: 'ପୃଥିବୀ',
  },
  gift: {
    poster: require('../../../assets/celebration/gift.png'),
    turn: require('../../../assets/celebration/gift-turn.webp'),
    en: 'Gift', od: 'ଉପହାର',
  },
  star: {
    poster: require('../../../assets/celebration/star.png'),
    turn: require('../../../assets/celebration/star-turn.webp'),
    en: 'Star', od: 'ତାରା',
  },
};

export function sceneFor(day: Festival | null) {
  const key = day?.symbol ?? 'lotus';
  return {
    ...artwork[key === 'peace' ? 'lotus' : key],
    ...(day ? occasionArt(day) : {
      sky: '#106962', night: '#073F40', base: '#052D34', glow: '#A9F8BA',
    }),
  };
}

export type Scene = ReturnType<typeof sceneFor>;
