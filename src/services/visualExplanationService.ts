import { VisualModelConfig, VisualType } from '../types/visualEngine';

export const PRESET_VISUAL_MODELS: VisualModelConfig[] = [
  // ─── 1. ALGEBRA BALANCE SCALE ───
  {
    id: 'algebra_linear_balance',
    type: 'algebra_balance',
    title: 'Visual Equation Balance: Solving 2x + 4 = 10',
    subtitle: 'The Axiom of Equality — Whatever you do to one side, you must do to the other.',
    topic: 'algebra',
    governingLatex: '2x + 4 = 10 \\implies 2x = 6 \\implies x = 3',
    description: 'An interactive physical pan balance where unknown boxes (x) and unit weights must remain in equilibrium. Observe how subtracting weights or dividing splits maintains horizontal balance.',
    params: [
      { key: 'coefficient', label: 'Coefficient (x count)', min: 1, max: 5, step: 1, defaultVal: 2 },
      { key: 'constantLeft', label: 'Left Constant (+c)', min: 0, max: 10, step: 1, defaultVal: 4 },
      { key: 'rightSide', label: 'Right Side Total', min: 4, max: 20, step: 1, defaultVal: 10 }
    ],
    currentParams: { coefficient: 2, constantLeft: 4, rightSide: 10 },
    steps: [
      {
        stepNumber: 1,
        title: 'Initial Equilibrium',
        description: 'The scale is balanced. On the left pan: 2 mystery boxes (x) plus 4 weight units. On the right pan: 10 weight units.',
        mathLatex: '2x + 4 = 10',
        dynamicParams: { coefficient: 2, constantLeft: 4, rightSide: 10 }
      },
      {
        stepNumber: 2,
        title: 'Subtract 4 from Both Sides',
        description: 'Remove 4 weights from both pans simultaneously. The beam remains perfectly horizontal. Now 2x equals 6.',
        mathLatex: '2x + 4 - 4 = 10 - 4 \\implies 2x = 6',
        dynamicParams: { coefficient: 2, constantLeft: 0, rightSide: 6 }
      },
      {
        stepNumber: 3,
        title: 'Divide by 2 to Isolate x',
        description: 'Divide both pans into 2 equal piles. One mystery box (x) balances exactly 3 weight units!',
        mathLatex: '\\frac{2x}{2} = \\frac{6}{2} \\implies x = 3',
        dynamicParams: { coefficient: 1, constantLeft: 0, rightSide: 3 }
      }
    ],
    realWorld: {
      field: 'Chemistry & Law of Conservation',
      headline: 'Chemical Equation Stoichiometry',
      story: 'Just like balancing algebraic equations, chemical reactions must conserve mass. 2H₂ + O₂ = 2H₂O balances 4 Hydrogen atoms and 2 Oxygen atoms across both sides of the reaction balance.',
      latexFormulation: '2\\text{H}_2 + \\text{O}_2 \\longrightarrow 2\\text{H}_2\\text{O}'
    },
    misconception: {
      title: 'Only Subtracting from One Side',
      wrongMath: '2x + 4 = 10 \\implies 2x = 10 \\quad \\text{(Incorrect!)}',
      correctMath: '2x + 4 - 4 = 10 - 4 \\implies 2x = 6',
      explanation: 'If you subtract 4 units from the left pan without doing the exact same to the right pan, the scale tips immediately and equality is destroyed.',
      visualNote: 'Notice the left pan lifting and the scale falling out of horizontal level.'
    }
  },

  // ─── 2. ALGEBRA GEOMETRIC IDENTITY (a + b)^2 ───
  {
    id: 'algebra_geometric_square',
    type: 'algebra_geometric_identity',
    title: 'Visual Proof of (a + b)² = a² + 2ab + b²',
    subtitle: 'Why (a + b)² is NEVER equal to a² + b² — The Missing Rectangles',
    topic: 'algebra',
    governingLatex: '(a + b)^2 = a^2 + 2ab + b^2',
    description: 'A geometric square with side length (a + b). Slicing the square reveals four sub-regions: a large square a², a small square b², and two identical rectangles each of area ab.',
    params: [
      { key: 'a', label: 'Side a', min: 2, max: 8, step: 0.5, defaultVal: 5, unit: 'units' },
      { key: 'b', label: 'Side b', min: 1, max: 6, step: 0.5, defaultVal: 3, unit: 'units' }
    ],
    currentParams: { a: 5, b: 3 },
    steps: [
      {
        stepNumber: 1,
        title: 'Construct Big Square of Side (a + b)',
        description: 'The total area of a square with side length (a + b) is (a + b) × (a + b).',
        mathLatex: '\\text{Total Area} = (a + b)^2'
      },
      {
        stepNumber: 2,
        title: 'Partition into 4 Geometric Regions',
        description: 'Drop vertical and horizontal dividing lines at distance a. The square divides cleanly into four quadrilaterals: a², ab, ab, and b².',
        mathLatex: '\\text{Area} = a^2 + ab + ab + b^2'
      },
      {
        stepNumber: 3,
        title: 'Combine Like Rectangles',
        description: 'The two rectangles of area (ab) combine to form 2ab. This completes the universal algebraic identity.',
        mathLatex: '(a + b)^2 = a^2 + 2ab + b^2'
      }
    ],
    realWorld: {
      field: 'Urban Planning & Architecture',
      headline: 'Expanding Building Plots',
      story: 'When an architect expands a square building lot of 50m by adding 10m on each side, the new area is not just 50² + 10² = 2600m². It is (50+10)² = 3600m²! The extra 1000m² comes from the two 50×10m side corridors.',
      latexFormulation: '(50 + 10)^2 = 2500 + 2(50)(10) + 100 = 3600\\,\\text{m}^2'
    },
    misconception: {
      title: 'The Freshman Dream Error: (a + b)² = a² + b²',
      wrongMath: '(a + b)^2 = a^2 + b^2 \\quad \\text{(Common Trap!)}',
      correctMath: '(a + b)^2 = a^2 + 2ab + b^2',
      explanation: 'Omitting 2ab physically discards the two rectangular side extensions of the geometric square, leaving an empty missing L-shaped hole.',
      visualNote: 'Watch the two orange rectangles disappear when this error is made.'
    }
  },

  // ─── 3. 3D GEOMETRY MANIPULATOR (CYLINDER / CONE / SPHERE) ───
  {
    id: 'geometry_cylinder_3d',
    type: 'geometry_3d_solid',
    title: '3D Cylinder: Volume, Lateral Area & Cross-Sections',
    subtitle: 'Interactive Three.js Solid with Dynamic Slicing & Dimension Sliders',
    topic: 'geometry',
    governingLatex: 'V = \\pi r^2 h, \\quad A = 2\\pi r h + 2\\pi r^2',
    description: 'Rotate, zoom, and inspect a 3D cylinder. Adjust the radius r and height h, inspect circular top/bottom caps, and unroll the curved lateral sheet into a flat rectangle of width 2πr.',
    params: [
      { key: 'radius', label: 'Radius (r)', min: 1, max: 6, step: 0.5, defaultVal: 3, unit: 'cm' },
      { key: 'height', label: 'Height (h)', min: 2, max: 10, step: 0.5, defaultVal: 6, unit: 'cm' },
      { key: 'sliceZ', label: 'Cross-Section Plane', min: -3, max: 3, step: 0.2, defaultVal: 0 }
    ],
    currentParams: { radius: 3, height: 6, sliceZ: 0 },
    threeGeometryType: 'cylinder',
    steps: [
      {
        stepNumber: 1,
        title: 'Base Area Calculation',
        description: 'The base is a 2D circle with area A = πr². For r = 3, Base Area = 9π ≈ 28.27 cm².',
        mathLatex: 'A_{\\text{base}} = \\pi r^2'
      },
      {
        stepNumber: 2,
        title: 'Extruding Through Height (Volume)',
        description: 'Stacking circular cross-sections continuously through height h gives the total 3D capacity.',
        mathLatex: 'V = A_{\\text{base}} \\times h = \\pi r^2 h \\approx 169.65\\,\\text{cm}^3'
      },
      {
        stepNumber: 3,
        title: 'Unrolling the Lateral Surface Area',
        description: 'Unwrapping the curved wall of the cylinder unrolls into a rectangle with width equal to circumference (2πr) and height h.',
        mathLatex: 'A_{\\text{lateral}} = 2\\pi r h, \\quad A_{\\text{total}} = 2\\pi r h + 2\\pi r^2'
      }
    ],
    realWorld: {
      field: 'Engineering & Industrial Design',
      headline: 'Optimization of Beverage Cans',
      story: 'Engineers design standard 355mL aluminum soda cans by optimizing the surface-area-to-volume ratio to minimize aluminum manufacturing costs while withstanding 6 atmospheres of carbonation pressure.',
      latexFormulation: '\\min A(r, h) = 2\\pi r^2 + 2\\pi r h \\quad \\text{subject to} \\quad \\pi r^2 h = 355'
    },
    misconception: {
      title: 'Confusing 2πr with πr²',
      wrongMath: 'V = 2\\pi r h \\quad \\text{(Incorrect!)}',
      correctMath: 'V = \\pi r^2 h \\quad \\text{and} \\quad A_{\\text{lateral}} = 2\\pi r h',
      explanation: 'Circumference (2πr) is a 1D linear perimeter; area (πr²) is 2D square units. Multiplying perimeter by height gives surface area, NOT volume!',
      visualNote: 'Check the units: cm × cm = cm² for area, cm² × cm = cm³ for volume.'
    }
  },

  // ─── 4. CALCULUS DERIVATIVE & TANGENT SLOPE ───
  {
    id: 'calculus_tangent_slope',
    type: 'calculus_tangent_derivative',
    title: 'Visual Derivative: Instantaneous Tangent of f(x) = x²',
    subtitle: 'From Secant Average Rate of Change to Tangent Instantaneous Slope',
    topic: 'calculus',
    governingLatex: 'f\'(x) = \\lim_{\\Delta x \\to 0} \\frac{f(x + \\Delta x) - f(x)}{\\Delta x} = 2x',
    description: 'Slide the probe point x and drag Δx towards zero. Watch the secant line rotate into the true tangent line whose slope equals exactly 2x.',
    params: [
      { key: 'probeX', label: 'Point of Tangency (x)', min: -3, max: 3, step: 0.2, defaultVal: 1.5 },
      { key: 'deltaX', label: 'Secant Step (Δx)', min: 0.05, max: 2, step: 0.05, defaultVal: 0.8 },
      { key: 'curvature', label: 'Coefficient a (ax²)', min: 0.5, max: 2, step: 0.25, defaultVal: 1 }
    ],
    currentParams: { probeX: 1.5, deltaX: 0.8, curvature: 1 },
    steps: [
      {
        stepNumber: 1,
        title: 'Choose Tangency Point P(x, f(x))',
        description: 'At x = 1.5, the height of the parabola is y = (1.5)² = 2.25.',
        mathLatex: 'P = (1.5, 2.25)'
      },
      {
        stepNumber: 2,
        title: 'Construct Secant Line to Q(x + Δx, f(x + Δx))',
        description: 'The average slope between P and a nearby point Q is Δy / Δx = ((x+Δx)² - x²) / Δx = 2x + Δx.',
        mathLatex: 'm_{\\text{secant}} = \\frac{f(x+\\Delta x) - f(x)}{\\Delta x} = 2x + \\Delta x'
      },
      {
        stepNumber: 3,
        title: 'Take the Limit as Δx → 0 (The Derivative)',
        description: 'As Δx shrinks to 0, point Q merges into P. The secant line becomes the tangent line with slope m = 2(1.5) = 3.0.',
        mathLatex: 'f\'(1.5) = 2(1.5) = 3.00'
      }
    ],
    realWorld: {
      field: 'Automotive & Telemetry',
      headline: 'Speedometer vs Odometer in a Tesla',
      story: 'Your car odometer measures total distance traveled (f(t)). The dashboard speedometer displays the instantaneous derivative f\'(t) = ds/dt: your exact speed at that precise microsecond.',
      latexFormulation: 'v(t) = \\lim_{\\Delta t \\to 0} \\frac{\\Delta s}{\\Delta t} = \\frac{ds}{dt}'
    },
    misconception: {
      title: 'Confusing Function Value with Slope',
      wrongMath: '\\text{Slope at } x=1.5 \\text{ is } 2.25 \\quad \\text{(False!)}',
      correctMath: 'f(1.5) = 2.25, \\quad \\text{but } f\'(1.5) = 3.0',
      explanation: 'f(x) answers "where are you?" (height), while f\'(x) answers "how fast are you rising?" (steepness).',
      visualNote: 'Notice that at x=0, height is 0 and the slope is 0 (flat horizontal tangent).'
    }
  },

  // ─── 5. CALCULUS RIEMANN SUM & ACCUMULATION ───
  {
    id: 'calculus_riemann_integral',
    type: 'calculus_riemann_integral',
    title: 'Visual Accumulation: Definite Integral via Riemann Sums',
    subtitle: 'From Finite Rectangles to Continuous Exact Area Under f(x) = x²',
    topic: 'calculus',
    governingLatex: '\\int_0^3 x^2 \\, dx = \\lim_{n \\to \\infty} \\sum_{i=1}^n f(x_i^*) \\Delta x = \\left[ \\frac{x^3}{3} \\right]_0^3 = 9',
    description: 'Increase the number of subinterval rectangles n from 4 to 100. Watch the jagged staircase converge smoothly to the exact smooth area of 9 square units.',
    params: [
      { key: 'n', label: 'Number of Rectangles (n)', min: 4, max: 64, step: 4, defaultVal: 8 },
      { key: 'b', label: 'Upper Limit (b)', min: 1, max: 4, step: 0.5, defaultVal: 3 },
      { key: 'rule', label: 'Evaluation Rule (0:Left, 1:Midpoint, 2:Right)', min: 0, max: 2, step: 1, defaultVal: 1 }
    ],
    currentParams: { n: 8, b: 3, rule: 1 },
    steps: [
      {
        stepNumber: 1,
        title: 'Partition the Interval [0, 3] into n Slices',
        description: 'Each rectangle has width Δx = (b - a)/n = 3 / n.',
        mathLatex: '\\Delta x = \\frac{b - a}{n}'
      },
      {
        stepNumber: 2,
        title: 'Sum the Rectangular Areas',
        description: 'Approximate the area by summing height × width for all n bars.',
        mathLatex: 'S_n = \\sum_{i=1}^n f(x_i) \\Delta x'
      },
      {
        stepNumber: 3,
        title: 'Pass to the Continuum Limit (FTC)',
        description: 'As n → ∞, error strips vanish and the sum equals the exact definite integral [x³/3] from 0 to 3 = 27/3 = 9.',
        mathLatex: '\\int_0^3 x^2 \\, dx = \\left[ \\frac{x^3}{3} \\right]_0^3 = \\frac{27}{3} - 0 = 9.00'
      }
    ],
    realWorld: {
      field: 'Medical Cardiology & Cardiac Output',
      headline: 'Dye Dilution Measuring Blood Flow',
      story: 'Cardiologists inject indicator dye into the bloodstream and measure dye concentration over time. The definite integral of the concentration curve gives the exact cardiac output volume pumped by the human heart.',
      latexFormulation: '\\text{Cardiac Output} = \\frac{\\text{Dye Amount}}{\\int_0^T c(t)\\,dt}'
    },
    misconception: {
      title: 'Thinking Integrals Only Calculate Static Shapes',
      wrongMath: '\\text{Integrals are just geometry formulas}',
      correctMath: '\\int_a^b f(t)\\,dt = \\text{Total Accumulated Change}',
      explanation: 'Integrals do not just find geometric 2D areas: integrating velocity yields position, integrating power yields energy, and integrating flow rate yields total volume.',
      visualNote: 'Watch the total area number match the accumulated physical quantity.'
    }
  },

  // ─── 6. TRIGONOMETRY UNIT CIRCLE & SINE WAVE ───
  {
    id: 'trig_unit_circle_wave',
    type: 'trig_unit_circle',
    title: 'The Unit Circle: Connecting Rotation to Waveform',
    subtitle: 'Coordinates (cos θ, sin θ) Projecting into Continuous Harmonic Sine Waves',
    topic: 'trigonometry',
    governingLatex: 'x = \\cos\\theta, \\quad y = \\sin\\theta, \\quad \\sin^2\\theta + \\cos^2\\theta = 1',
    description: 'Rotate the angle vector θ around the unit circle. Watch the vertical projection (sin θ) trace out an unbroken sine wave, while the reference right triangle verifies the Pythagorean theorem.',
    params: [
      { key: 'thetaDeg', label: 'Angle θ (Degrees)', min: 0, max: 360, step: 5, defaultVal: 45, unit: '°' },
      { key: 'amplitude', label: 'Radius / Amplitude', min: 1, max: 2, step: 0.25, defaultVal: 1 }
    ],
    currentParams: { thetaDeg: 45, amplitude: 1 },
    steps: [
      {
        stepNumber: 1,
        title: 'Angle in Standard Position',
        description: 'Ray rotates counter-clockwise from the positive x-axis by angle θ.',
        mathLatex: '\\theta = 45^\\circ = \\frac{\\pi}{4}\\,\\text{rad}'
      },
      {
        stepNumber: 2,
        title: 'Terminal Point Coordinates',
        description: 'The coordinates of the point on the unit circle are defined as (cos θ, sin θ).',
        mathLatex: '(\\cos 45^\\circ, \\sin 45^\\circ) = \\left(\\frac{\\sqrt{2}}{2}, \\frac{\\sqrt{2}}{2}\\right) \\approx (0.707, 0.707)'
      },
      {
        stepNumber: 3,
        title: 'Continuous Wave Projection',
        description: 'As θ advances uniformly in time, the vertical y-height plots a continuous sinusoidal transverse wave.',
        mathLatex: 'y(t) = A \\sin(\\omega t + \\phi)'
      }
    ],
    realWorld: {
      field: 'Acoustics & Radio Telecommunications',
      headline: 'Audio Synthesis & AC Electricity',
      story: 'Every alternating current (AC) power outlet in your home oscillates at 60 Hz (377 rad/s) governed by V(t) = 170 sin(377t), derived directly from electric generator turbine rotation around a circular stator.',
      latexFormulation: 'V(t) = V_{\\text{peak}} \\sin(2\\pi f t)'
    },
    misconception: {
      title: 'Restricting Trig to Right Triangles < 90°',
      wrongMath: '\\sin(150^\\circ) \\text{ is impossible because triangles can\'t have two obtuse angles}',
      correctMath: '\\sin(150^\\circ) = +\\frac{1}{2}, \\quad \\cos(150^\\circ) = -\\frac{\\sqrt{3}}{2}',
      explanation: 'SOH-CAH-TOA only works for acute angles 0° to 90°. The Unit Circle extends trigonometric functions to all real angles from -∞ to +∞ including negative and obtuse rotations.',
      visualNote: 'Watch the reference triangle flip cleanly into Quadrant II with negative x (cos) and positive y (sin).'
    }
  },

  // ─── 7. STATISTICS NORMAL DISTRIBUTION (BELL CURVE) ───
  {
    id: 'stats_normal_bell_curve',
    type: 'stats_normal_distribution',
    title: 'The Gaussian Normal Distribution & 68-95-99.7 Rule',
    subtitle: 'Interactive Probability Density Function with Dynamic Standard Deviation',
    topic: 'statistics',
    governingLatex: 'f(x) = \\frac{1}{\\sigma \\sqrt{2\\pi}} e^{-\\frac{1}{2}\\left(\\frac{x - \\mu}{\\sigma}\\right)^2}',
    description: 'Manipulate the mean μ and standard deviation σ. Observe how 68.2% of all data falls within ±1σ, 95.4% within ±2σ, and 99.7% within ±3σ.',
    params: [
      { key: 'mean', label: 'Mean (μ)', min: 50, max: 150, step: 5, defaultVal: 100 },
      { key: 'sd', label: 'Standard Deviation (σ)', min: 5, max: 30, step: 1, defaultVal: 15 },
      { key: 'cutoffX', label: 'Z-Cutoff Threshold (X)', min: 70, max: 130, step: 1, defaultVal: 115 }
    ],
    currentParams: { mean: 100, sd: 15, cutoffX: 115 },
    steps: [
      {
        stepNumber: 1,
        title: 'Center at the Mean (μ)',
        description: 'The bell curve is symmetric around the mean μ = 100. Exactly 50% of values lie on either side.',
        mathLatex: '\\mu = 100, \\quad P(X \\le \\mu) = 0.50'
      },
      {
        stepNumber: 2,
        title: 'Calculate Z-Score',
        description: 'A value of X = 115 is exactly 1 standard deviation above the mean: z = (115 - 100)/15 = +1.00.',
        mathLatex: 'z = \\frac{X - \\mu}{\\sigma} = \\frac{115 - 100}{15} = +1.00'
      },
      {
        stepNumber: 3,
        title: 'Cumulative Probability Shaded',
        description: 'By the standard normal CDF, the shaded area below z = +1.00 is approximately 84.13%.',
        mathLatex: 'P(X \\le 115) = \\Phi(1.0) \\approx 0.8413'
      }
    ],
    realWorld: {
      field: 'Psychometrics & Quality Control',
      headline: 'Six Sigma Manufacturing Defect Rates',
      story: 'Motorola and Intel use Six Sigma quality control: ensuring process variability is so narrow that 6 standard deviations fit within tolerance limits, resulting in fewer than 3.4 defective chips per million produced.',
      latexFormulation: 'P(|X - \\mu| > 6\\sigma) \\approx 2 \\times 10^{-9}'
    },
    misconception: {
      title: 'Confusing Height of Curve with Probability',
      wrongMath: 'f(100) = \\text{Probability that } X = 100',
      correctMath: 'P(X = 100) = 0, \\quad P(a \\le X \\le b) = \\int_a^b f(x)\\,dx',
      explanation: 'In continuous probability distributions, the probability of any single exact real number is 0. Probability is AREA under the curve over an interval, not point height.',
      visualNote: 'Watch the shaded blue area change as you drag the cutoff threshold.'
    }
  },

  // ─── 8. REAL-WORLD BASKETBALL PROJECTILE MOTION ───
  {
    id: 'realworld_basketball_projectile',
    type: 'realworld_projectile',
    title: 'NBA 3-Point Shot: Parabolic Kinematics & Gravity',
    subtitle: 'Connecting Quadratic Equations to Optimal Basketball Release Angles',
    topic: 'physics_realworld',
    governingLatex: 'y(x) = h_0 + x \\tan\\theta - \\frac{g x^2}{2 v_0^2 \\cos^2\\theta}',
    description: 'Interactive basketball court simulation. Adjust release height h₀, launch angle θ, and launch speed v₀ to swish the ball cleanly through the 10ft rim located 23.75ft away.',
    params: [
      { key: 'angleDeg', label: 'Launch Angle (θ)', min: 30, max: 70, step: 1, defaultVal: 52, unit: '°' },
      { key: 'velocity', label: 'Initial Velocity (v₀)', min: 6, max: 12, step: 0.1, defaultVal: 8.8, unit: 'm/s' },
      { key: 'releaseHeight', label: 'Release Height (h₀)', min: 1.5, max: 2.5, step: 0.1, defaultVal: 2.1, unit: 'm' }
    ],
    currentParams: { angleDeg: 52, velocity: 8.8, releaseHeight: 2.1 },
    steps: [
      {
        stepNumber: 1,
        title: 'Decompose Initial Velocity Vector',
        description: 'Launch velocity v₀ splits into horizontal component v_x = v₀ cos θ and vertical component v_y = v₀ sin θ.',
        mathLatex: 'v_x = v_0 \\cos\\theta, \\quad v_y = v_0 \\sin\\theta'
      },
      {
        stepNumber: 2,
        title: 'Apex (Maximum Trajectory Height)',
        description: 'At the apex, vertical velocity vy = 0. Maximum height H = h₀ + (v₀ sin θ)² / (2g).',
        mathLatex: 'H_{\\text{max}} = h_0 + \\frac{v_0^2 \\sin^2\\theta}{2g}'
      },
      {
        stepNumber: 3,
        title: 'Hoop Entry Angle',
        description: 'A higher arc (~52°) gives a steeper descent angle into the 18-inch hoop, maximizing the effective target area of the basket rim.',
        mathLatex: '\\theta_{\\text{entry}} = \\arctan\\left(\\frac{v_y(x_{\\text{rim}})}{v_x}\\right)'
      }
    ],
    realWorld: {
      field: 'Sports Science & NASA Ballistics',
      headline: 'Stephen Curry & The Physics of Shooting',
      story: 'Sports science analytics showed Stephen Curry shoots with an average release angle of 52.5° at 8.7 m/s, yielding a 45° entry angle into the basket, making the rim appear 22% larger than a flat shot.',
      latexFormulation: '\\text{Effective Diameter} = D_{\\text{rim}} \\sin(\\theta_{\\text{entry}})'
    },
    misconception: {
      title: 'Thinking Gravity Slows Down Horizontal Speed',
      wrongMath: 'v_x(t) \\text{ decreases as the ball flies}',
      correctMath: 'v_x = \\text{constant}, \\quad a_x = 0, \\quad a_y = -9.8\\,\\text{m/s}^2',
      explanation: 'Ignoring air drag, gravity ONLY accelerates downwards in the y-direction. Horizontal speed vx remains completely constant throughout flight.',
      visualNote: 'Watch the horizontal spacing between trajectory points stay perfectly uniform.'
    }
  },

  // ─── 9. REAL-WORLD COMPOUND INTEREST ───
  {
    id: 'realworld_compound_interest',
    type: 'realworld_compound_interest',
    title: 'Compound Interest: Exponential Growth vs Linear Saving',
    subtitle: 'Albert Einstein: "Compound interest is the eighth wonder of the world."',
    topic: 'physics_realworld',
    governingLatex: 'A(t) = P \\left(1 + \\frac{r}{n}\\right)^{nt} \\quad \\xrightarrow{n \\to \\infty} \\quad P e^{rt}',
    description: 'Compare simple interest (linear line) with monthly compound interest and continuous compounding (Euler e). Slide years and annual APR rate to see exponential divergence.',
    params: [
      { key: 'principal', label: 'Principal ($)', min: 1000, max: 20000, step: 1000, defaultVal: 5000, unit: '$' },
      { key: 'ratePct', label: 'Annual Rate (r)', min: 2, max: 15, step: 0.5, defaultVal: 8, unit: '%' },
      { key: 'years', label: 'Duration (t)', min: 5, max: 40, step: 1, defaultVal: 20, unit: 'years' }
    ],
    currentParams: { principal: 5000, ratePct: 8, years: 20 },
    steps: [
      {
        stepNumber: 1,
        title: 'Initial Principal Investment',
        description: 'You start with an initial deposit P = $5,000.',
        mathLatex: 'P = \\$5,000'
      },
      {
        stepNumber: 2,
        title: 'Simple Linear Interest',
        description: 'Simple interest only pays on the original $5,000. After 20 years at 8%: Total = $5,000 + (5000 × 0.08 × 20) = $13,000.',
        mathLatex: 'A_{\\text{simple}} = P(1 + rt) = 5000(1 + 0.08 \\times 20) = \\$13,000'
      },
      {
        stepNumber: 3,
        title: 'Exponential Compounding Effect',
        description: 'Compound interest pays interest ON prior interest. After 20 years at 8% monthly compounding: Total = $24,634 — almost double the linear return!',
        mathLatex: 'A = 5000\\left(1 + \\frac{0.08}{12}\\right)^{12 \\times 20} \\approx \\$24,634'
      }
    ],
    realWorld: {
      field: 'Global Financial Markets & Retirement',
      headline: 'The Rule of 72 in Wealth Building',
      story: 'Investors use the Rule of 72 to estimate doubling time: Years to double ≈ 72 / APR. At 8% annual return, an index fund doubles your wealth every 9 years: $10k → $20k → $40k → $80k.',
      latexFormulation: 'T_{\\text{double}} \\approx \\frac{72}{r}'
    },
    misconception: {
      title: 'Thinking a 1% Fee is Negligible',
      wrongMath: '\\text{A 1% fund fee only costs 1% of my wealth}',
      correctMath: '\\frac{(1.07)^{30}}{(1.08)^{30}} \\approx 0.76 \\implies \\text{Lose 24% of your total lifetime retirement!}',
      explanation: 'Compounded over 30 years, a tiny 1% drag drastically curbs the exponential curve exponent, erasing nearly a quarter of your total portfolio.',
      visualNote: 'Watch the exponential gap widen dramatically after 15 years.'
    }
  }
];

// Helper: Intelligently match any user prompt to a visual model
export function matchVisualModelFromPrompt(prompt: string): VisualModelConfig {
  const p = prompt.toLowerCase();

  // Basketball / Projectile
  if (p.includes('basketball') || p.includes('projectile') || p.includes('trajectory') || p.includes('cannon') || p.includes('parabolic path') || p.includes('throw') || p.includes('kinematics')) {
    return PRESET_VISUAL_MODELS.find(m => m.id === 'realworld_basketball_projectile') || PRESET_VISUAL_MODELS[0];
  }

  // Compound Interest / Finance
  if (p.includes('interest') || p.includes('compound') || p.includes('exponential growth') || p.includes('investment') || p.includes('apr') || p.includes('bank')) {
    return PRESET_VISUAL_MODELS.find(m => m.id === 'realworld_compound_interest') || PRESET_VISUAL_MODELS[0];
  }

  // Binomial Square / Identity: (a+b)^2
  if (p.includes('(a+b)^2') || p.includes('(a + b)^2') || p.includes('a^2 + b^2') || p.includes('binomial') || p.includes('polynomial identity') || p.includes('why is (a+b)^2')) {
    return PRESET_VISUAL_MODELS.find(m => m.id === 'algebra_geometric_square') || PRESET_VISUAL_MODELS[0];
  }

  // Linear Equations / Balances
  if (p.includes('solve') || p.includes('balance') || p.includes('equation') || p.includes('2x') || p.includes('linear equation') || p.includes('variable')) {
    return PRESET_VISUAL_MODELS.find(m => m.id === 'algebra_linear_balance') || PRESET_VISUAL_MODELS[0];
  }

  // Derivatives / Tangents / Slopes
  if (p.includes('derivative') || p.includes('tangent') || p.includes('slope') || p.includes('d/dx') || p.includes('rate of change') || p.includes('secant')) {
    return PRESET_VISUAL_MODELS.find(m => m.id === 'calculus_tangent_slope') || PRESET_VISUAL_MODELS[0];
  }

  // Integrals / Areas / Riemann sums
  if (p.includes('integral') || p.includes('riemann') || p.includes('area under') || p.includes('\\int') || p.includes('accumulation') || p.includes('antiderivative')) {
    return PRESET_VISUAL_MODELS.find(m => m.id === 'calculus_riemann_integral') || PRESET_VISUAL_MODELS[0];
  }

  // Unit Circle / Trig
  if (p.includes('unit circle') || p.includes('sin') || p.includes('cos') || p.includes('trig') || p.includes('angle') || p.includes('radian') || p.includes('wave')) {
    return PRESET_VISUAL_MODELS.find(m => m.id === 'trig_unit_circle_wave') || PRESET_VISUAL_MODELS[0];
  }

  // Normal distribution / Stats
  if (p.includes('normal') || p.includes('gaussian') || p.includes('bell curve') || p.includes('standard deviation') || p.includes('mean') || p.includes('probability') || p.includes('z-score')) {
    return PRESET_VISUAL_MODELS.find(m => m.id === 'stats_normal_bell_curve') || PRESET_VISUAL_MODELS[0];
  }

  // 3D Solids / Cylinder / Geometry
  if (p.includes('cylinder') || p.includes('volume') || p.includes('surface area') || p.includes('solid') || p.includes('geometry') || p.includes('3d shape') || p.includes('cube') || p.includes('sphere')) {
    return PRESET_VISUAL_MODELS.find(m => m.id === 'geometry_cylinder_3d') || PRESET_VISUAL_MODELS[0];
  }

  // Default to Algebra Balance
  return PRESET_VISUAL_MODELS[0];
}
