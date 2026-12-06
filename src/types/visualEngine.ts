export type VisualType =
  | 'algebra_balance'
  | 'algebra_geometric_identity'
  | 'geometry_3d_solid'
  | 'calculus_tangent_derivative'
  | 'calculus_riemann_integral'
  | 'trig_unit_circle'
  | 'stats_normal_distribution'
  | 'realworld_projectile'
  | 'realworld_compound_interest';

export interface VisualStep {
  stepNumber: number;
  title: string;
  description: string;
  mathLatex: string;
  highlightKey?: string;
  dynamicParams?: Record<string, number>;
}

export interface VisualMisconception {
  title: string;
  wrongMath: string;
  correctMath: string;
  explanation: string;
  visualNote: string;
}

export interface RealWorldApplication {
  field: string; // e.g. "Basketball & Ballistics", "Suspension Architecture", "Finance & Banking", "Sound Engineering"
  headline: string;
  story: string;
  latexFormulation: string;
}

export interface VisualParamDef {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  defaultVal: number;
  unit?: string;
}

export interface VisualModelConfig {
  id: string;
  type: VisualType;
  title: string;
  subtitle: string;
  topic: 'algebra' | 'geometry' | 'calculus' | 'trigonometry' | 'statistics' | 'physics_realworld';
  governingLatex: string;
  description: string;
  params: VisualParamDef[];
  currentParams: Record<string, number>;
  steps: VisualStep[];
  realWorld?: RealWorldApplication;
  misconception?: VisualMisconception;
  threeGeometryType?: 'cube' | 'sphere' | 'cylinder' | 'cone' | 'pyramid' | 'prism' | 'torus' | 'dodecahedron';
}
