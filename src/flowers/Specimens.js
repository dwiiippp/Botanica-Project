import { Flower } from './Flower.js';

export const SPECIMENS = Object.freeze([
  Object.freeze({
    id: 'camellia',
    name: 'Imperial Camellia',
    botanicalName: 'Camellia japonica',
    description: 'A formal layered bloom with rounded petals and a bright central stamen crown.',
    number: '001',
    growthDuration: 14,
    create: (options) => new Flower({ ...options, variant: 'camellia' }),
  }),
  Object.freeze({
    id: 'peony',
    name: 'Royal Peony',
    botanicalName: 'Paeonia lactiflora',
    description: 'Broad, overlapping petals fold around a compact center of carpels and stamens.',
    number: '002',
    growthDuration: 14,
    create: (options) => new Flower({ ...options, variant: 'peony' }),
  }),
  Object.freeze({
    id: 'dahlia',
    name: 'Velvet Dahlia',
    botanicalName: 'Dahlia pinnata',
    description: 'Rounded ray florets stack into a full dome around a tightly packed floral core.',
    number: '003',
    growthDuration: 16,
    create: (options) => new Flower({ ...options, variant: 'dahlia' }),
  }),
  Object.freeze({
    id: 'rose',
    name: 'Crimson Rose',
    botanicalName: 'Rosa x hybrida',
    description: 'A cupped garden rose with broad guard petals and a closely nested center.',
    number: '004',
    growthDuration: 18,
    create: (options) => new Flower({ ...options, variant: 'rose' }),
  }),
]);
