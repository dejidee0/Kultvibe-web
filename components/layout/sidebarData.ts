import type { IconSvgElement } from '@hugeicons/react';
import {
  Home01Icon,
  Compass01Icon,
  Award01Icon,
  StarIcon,
  UserGroupIcon,
  LiveStreaming01Icon,
} from '@hugeicons/core-free-icons';

export type NavItem = { icon: IconSvgElement; label: string; href: string };

/** Main navigation: the existing routes, in their existing order (do not change). */
export const topNavItems: NavItem[] = [
  { icon: Home01Icon,      label: 'Home',      href: '/' },
  { icon: Compass01Icon,   label: 'Discover',  href: '/discover' },
  { icon: Award01Icon,     label: 'Compete',   href: '/compete' },
  { icon: LiveStreaming01Icon, label: 'Streams', href: '/streams' },
  { icon: StarIcon,        label: 'Creators',  href: '/creators' },
  { icon: UserGroupIcon,   label: 'Community', href: '/community' },
];
