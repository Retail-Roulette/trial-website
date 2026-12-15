import { Coffee, Droplets, Flame, Flower2, Frame, Hammer, Leaf, Palette, Scissors, Utensils, Wheat } from 'lucide-react';

/** Maps each `icon` key used in our data files to a Lucide icon component. */
const ICONS = {
  coffee: Coffee,
  craft: Palette,
  food: Utensils,
  print: Frame,
  candle: Flame,
  textile: Scissors,
  metal: Hammer,
  botanical: Leaf,
  honey: Flower2,
  bath: Droplets,
  grain: Wheat,
};

/** Decorative product icon. Hidden from screen readers because the item name is always shown next to it. */
export function ItemIcon({ icon, className = 'h-5 w-5' }) {
  const Icon = ICONS[icon] ?? Utensils;
  return <Icon className={className} aria-hidden="true" focusable="false" />;
}
