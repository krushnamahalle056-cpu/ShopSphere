import {
  Smartphone,
  Headphones,
  Shirt,
  UtensilsCrossed,
  BookOpen,
  Dumbbell,
  Tag,
} from "lucide-react";

// The first keyword found in the category slug decides the icon
const ICONS = [
  ["electronic", Smartphone],
  ["audio", Headphones],
  ["fashion", Shirt],
  ["kitchen", UtensilsCrossed],
  ["home", UtensilsCrossed],
  ["book", BookOpen],
  ["sport", Dumbbell],
  ["fitness", Dumbbell],
];

export const getCategoryIcon = (slug = "") => {
  const match = ICONS.find(([keyword]) => slug.includes(keyword));
  return match ? match[1] : Tag;
};
