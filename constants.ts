import { type Character } from './types';

export const CHARACTERS: Character[] = [
  { name: 'Nhà Thám Hiểm', avatar: 'explorer' },
  { name: 'Phi Hành Gia', avatar: 'astronaut' },
  { name: 'Hiệp Sĩ Rồng', avatar: 'knight' },
  { name: 'Phù Thủy Tí Hon', avatar: 'wizard' },
];

export const AVATAR_MAP: { [key: string]: string } = {
  explorer: 'https://img.icons8.com/plasticine/100/adventurer.png',
  astronaut: 'https://img.icons8.com/plasticine/100/astronaut.png',
  knight: 'https://img.icons8.com/plasticine/100/knight.png',
  wizard: 'https://img.icons8.com/plasticine/100/wizard.png',
}