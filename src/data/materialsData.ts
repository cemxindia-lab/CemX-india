import { MaterialConfig, MaterialName } from '../types';

export const ALL_MATERIALS: MaterialName[] = [
  'Admixture',
  'Cement OPC 53',
  'GGBS',
  '10MM',
  '20MM',
  'CSS',
  'Fly Ash',
  'Alcofort Liquid'
];

export const MATERIAL_CONFIGS: Record<MaterialName, MaterialConfig> = {
  'Cement OPC 53': {
    name: 'Cement OPC 53',
    category: 'Cementitious',
    unit: 'MT',
    defaultMinThreshold: 50,
    color: '#0F6A3D', // Dark green primary
    iconName: 'Building2'
  },
  'GGBS': {
    name: 'GGBS',
    category: 'Cementitious',
    unit: 'MT',
    defaultMinThreshold: 40,
    color: '#15803d',
    iconName: 'Layers'
  },
  'Fly Ash': {
    name: 'Fly Ash',
    category: 'Cementitious',
    unit: 'MT',
    defaultMinThreshold: 35,
    color: '#16a34a',
    iconName: 'Wind'
  },
  '10MM': {
    name: '10MM',
    category: 'Aggregates',
    unit: 'MT',
    defaultMinThreshold: 120,
    color: '#22c55e',
    iconName: 'Boxes'
  },
  '20MM': {
    name: '20MM',
    category: 'Aggregates',
    unit: 'MT',
    defaultMinThreshold: 150,
    color: '#4ade80',
    iconName: 'Grid'
  },
  'CSS': {
    name: 'CSS',
    category: 'Aggregates',
    unit: 'MT',
    defaultMinThreshold: 180,
    color: '#86efac',
    iconName: 'Filter'
  },
  'Admixture': {
    name: 'Admixture',
    category: 'Admixtures',
    unit: 'Ltr',
    defaultMinThreshold: 800,
    color: '#10b981',
    iconName: 'Droplets'
  },
  'Alcofort Liquid': {
    name: 'Alcofort Liquid',
    category: 'Admixtures',
    unit: 'Ltr',
    defaultMinThreshold: 400,
    color: '#059669',
    iconName: 'FlaskConical'
  }
};
