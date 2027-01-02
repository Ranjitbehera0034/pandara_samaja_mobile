import type { Festival } from '../../data/odiaFestivals';

export const scenes = {
  lotus: {
    poster: require('../../../assets/celebration/lotus.png'),
    turn: require('../../../assets/celebration/lotus-turn.webp'),
    sky: '#106962', night: '#073F40', base: '#052D34', glow: '#A9F8BA',
    od: 'ପଦ୍ମ ଫୁଲ', en: 'Lotus',
  },
  chariot: {
    poster: require('../../../assets/celebration/chariot.png'),
    turn: require('../../../assets/celebration/chariot-turn.webp'),
    sky: '#145E85', night: '#103557', base: '#0C203F', glow: '#FFDE89',
    od: 'ରଥ', en: 'Chariot',
  },
  lamp: {
    poster: require('../../../assets/celebration/lamp.png'),
    turn: require('../../../assets/celebration/lamp-turn.webp'),
    sky: '#83264E', night: '#481339', base: '#280F2B', glow: '#FFAB34',
    od: 'ଦୀପ', en: 'Diya',
  },
};
export type Scene = typeof scenes[keyof typeof scenes];

export function sceneFor(day: Festival | null): Scene {
  switch (day?.imageKey) {
    case 'diwali': return scenes.lamp;
    case 'ratha_yatra': return scenes.chariot;
    default: return scenes.lotus;
  }
}
