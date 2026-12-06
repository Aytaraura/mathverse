import { VisualModelConfig } from '../types/visualEngine';
import { matchVisualModelFromPrompt } from './visualExplanationService';

export type AcademicDiscipline =
  | 'mathematics'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'earth_science'
  | 'english'
  | 'computer_science'
  | 'interdisciplinary';

export type StudentLevel = 'beginner' | 'intermediate' | 'advanced';
export type TeachingStyle = 'socratic' | 'balanced' | 'direct';

export interface SocraticContext {
  activeDiscipline: AcademicDiscipline;
  activeTopic: string;
  studentLevel: StudentLevel;
  teachingStyle: TeachingStyle;
  turnCount: number;
  strengths: string[];
  knowledgeGaps: string[];
  lastQuestionAsked?: string;
  lastExpectedConcept?: string;
}

export interface SocraticResponse {
  text: string;
  latex?: string;
  steps?: { label: string; content: string; latex?: string }[];
  guidingQuestion?: string;
  progressiveHints?: string[];
  analogy?: string;
  interdisciplinaryLink?: string;
  visualModel?: VisualModelConfig;
  updatedContext: SocraticContext;
  detectedIntent: string;
}

interface KnowledgeModule {
  id: string;
  discipline: AcademicDiscipline;
  topic: string;
  keywords: string[];
  beginnerText: string;
  intermediateText: string;
  advancedText: string;
  latex?: string;
  analogy: string;
  interdisciplinaryLink: string;
  steps: { label: string; content: string; latex?: string }[];
  guidingQuestion: string;
  hints: string[];
  hasVisual?: boolean;
}

const KNOWLEDGE_MODULES: KnowledgeModule[] = [
  // ─── MATHEMATICS ───
  {
    id: 'math_derivatives',
    discipline: 'mathematics',
    topic: 'Derivatives & Instantaneous Rate of Change',
    keywords: ['derivative', 'differentiate', 'tangent', 'slope', 'rate of change', 'd/dx', 'chain rule', 'power rule'],
    beginnerText: 'Think of a derivative as a mathematical speedometer. While average speed looks at a whole trip, the derivative zooms in on a single instant to measure how steeply a curve is rising or falling right at that point.',
    intermediateText: 'The derivative $f\'(x)$ measures the instantaneous rate of change of $f(x)$ with respect to $x$. Geometrically, it is the slope of the tangent line obtained by taking the limit of secant slopes as $\\Delta x \\to 0$.',
    advancedText: 'Formally, $f$ is differentiable at $x_0$ if the difference quotient limit exists. Locally, $f(x_0 + h) = f(x_0) + f\'(x_0)h + o(h)$, meaning the derivative provides the best linear approximation to $f$ near $x_0$.',
    latex: "f'(x) = \\lim_{h \\to 0} \\frac{f(x + h) - f(x)}{h}",
    analogy: 'Compare an odometer (total distance traveled) to a speedometer (instantaneous rate of change right now).',
    interdisciplinaryLink: 'In Physics, velocity is the derivative of position ($v = ds/dt$), and acceleration is the derivative of velocity ($a = dv/dt$). In Economics, marginal cost is the derivative of total cost.',
    steps: [
      { label: '1. Form the Difference Quotient', content: 'Measure the average slope between $x$ and $x + h$.', latex: '\\frac{f(x+h) - f(x)}{h}' },
      { label: '2. Simplify Algebraically', content: 'Cancel $h$ from the denominator before evaluating.', latex: '\\text{e.g., } \\frac{(x+h)^2 - x^2}{h} = 2x + h' },
      { label: '3. Take the Limit as h → 0', content: 'Let the secant interval collapse to an exact tangent.', latex: '\\lim_{h \\to 0}(2x + h) = 2x' }
    ],
    guidingQuestion: 'If a ball is thrown straight up and reaches its highest peak for a split second before falling, what must its derivative (vertical velocity) equal at that exact peak?',
    hints: [
      'Notice the ball stops moving upward and has not yet started moving downward.',
      'Geometrically, the tangent line at the top of a smooth hill is completely flat (horizontal).',
      'A horizontal line has a slope of 0 — so $f\'(x) = 0$ at a smooth local maximum!'
    ],
    hasVisual: true
  },
  {
    id: 'math_integrals',
    discipline: 'mathematics',
    topic: 'Integrals & Continuous Accumulation',
    keywords: ['integral', 'integrate', 'riemann', 'area under', 'antiderivative', 'ftc', 'fundamental theorem'],
    beginnerText: 'If differentiation breaks motion into tiny instants, integration adds all those tiny pieces back together. It calculates total accumulation — like finding the exact area under a curved roof by slicing it into thinner and thinner rectangles.',
    intermediateText: 'The definite integral $\\int_a^b f(x)\\,dx$ is the limit of Riemann sums as the partition width approaches zero. By the Fundamental Theorem of Calculus, we evaluate it cleanly using an antiderivative $F(x)$: $F(b) - F(a)$.',
    advancedText: 'Riemann integrability requires upper and lower Darboux sums to converge to a common value as mesh $\\|P\\| \\to 0$. The Fundamental Theorem links local linear rates ($F\'=f$) with global measure accumulation across $[a,b]$.',
    latex: '\\int_a^b f(x)\\,dx = \\lim_{n \\to \\infty} \\sum_{i=1}^n f(x_i^*)\\Delta x = F(b) - F(a)',
    analogy: 'Imagine filling a water tank with a variable faucet: knowing the flow rate at every second lets the integral compute the exact total gallons accumulated.',
    interdisciplinaryLink: 'In Medicine, cardiologists integrate dye-concentration curves over time to measure cardiac blood output. In Probability, integrating a density curve yields total probability.',
    steps: [
      { label: '1. Partition the Interval', content: 'Split $[a, b]$ into $n$ subintervals of width $\\Delta x = (b-a)/n$.', latex: '\\Delta x = \\frac{b-a}{n}' },
      { label: '2. Find an Antiderivative F(x)', content: 'Reverse the differentiation rule so $F\'(x) = f(x)$.', latex: '\\int x^n\\,dx = \\frac{x^{n+1}}{n+1} + C' },
      { label: '3. Apply FTC Boundaries', content: 'Subtract the antiderivative at the lower bound from the upper bound.', latex: 'F(b) - F(a)' }
    ],
    guidingQuestion: 'Suppose you drive at a steady 60 mph for 2 hours, and then 30 mph for 1 hour. Before using calculus symbols, how does finding total distance relate to the area under a speed-vs-time graph?',
    hints: [
      'Each segment forms a rectangle: height = speed, width = time.',
      'Area of rectangle 1 is 60 × 2 = 120; area of rectangle 2 is 30 × 1 = 30.',
      'Total area = 150 miles — which is why the integral of velocity is total displacement!'
    ],
    hasVisual: true
  },
  {
    id: 'math_algebra_equations',
    discipline: 'mathematics',
    topic: 'Algebraic Equations & Symmetry',
    keywords: ['algebra', 'solve', 'equation', 'quadratic', 'variable', 'balance', '(a+b)^2', 'factor', 'vieta'],
    beginnerText: 'An algebraic equation is a balanced scale. Whatever operation you perform on the left side, you must mirror identically on the right side so the truth of the equality never tips.',
    intermediateText: 'Solving equations isolates unknown variables using inverse operations while preserving equivalence. For quadratics $ax^2 + bx + c = 0$, factoring, completing the square, or Vieta’s formulas reveal how roots relate to coefficients.',
    advancedText: 'Polynomial roots over $\\mathbb{C}$ are guaranteed by the Fundamental Theorem of Algebra. Elementary symmetric polynomials in the roots ($r_1+r_2 = -b/a$, $r_1r_2 = c/a$) allow invariants to be computed without solving explicitly.',
    latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}, \\quad (a+b)^2 = a^2 + 2ab + b^2',
    analogy: 'Think of unwrapping a gift box in reverse: the last layer wrapped around $x$ is the first layer you unwrap using its inverse operation.',
    interdisciplinaryLink: 'In Chemistry, stoichiometry balances molecular equations using the exact same conservation-of-equality principle.',
    steps: [
      { label: '1. Simplify Both Sides', content: 'Expand parentheses and combine like terms cleanly.', latex: '2x + 4 = 10' },
      { label: '2. Undo Addition/Subtraction', content: 'Apply the inverse operation to both sides.', latex: '2x = 6' },
      { label: '3. Isolate the Variable', content: 'Divide or factor to reveal the solution.', latex: 'x = 3' }
    ],
    guidingQuestion: 'Why is $(a + b)^2$ never equal to $a^2 + b^2$ when $a$ and $b$ are positive numbers? If you draw a square of side $(a+b)$, what two pieces are missing?',
    hints: [
      'Split a square of side $(a+b)$ into a grid by cutting at length $a$ horizontally and vertically.',
      'You get a square of $a^2$ and a square of $b^2$, plus two leftover corner rectangles.',
      'Each leftover rectangle has dimensions $a \\times b$, giving the missing $+2ab$!'
    ],
    hasVisual: true
  },
  {
    id: 'math_olympiad',
    discipline: 'mathematics',
    topic: 'Olympiad Reasoning & Invariants',
    keywords: ['olympiad', 'am-gm', 'cauchy', 'pigeonhole', 'invariant', 'modular', 'prime', 'proof', 'inequality'],
    beginnerText: 'Olympiad mathematics is less about memorizing formulas and more about spotting hidden patterns, symmetry, or quantities that never change (invariants) even as a system transforms.',
    intermediateText: 'Core Olympiad tools include the Pigeonhole Principle, Modular Arithmetic ($a \\equiv b \\pmod m$), and classical inequalities such as AM-GM and Cauchy-Schwarz. Every inequality proof hinges on identifying when equality holds.',
    advancedText: 'By Jensen’s inequality for convex functions and Cauchy-Schwarz in inner product spaces ($\\langle u, v\\rangle^2 \\le \\|u\\|^2\\|v\\|^2$), seemingly intractable symmetric sums collapse into sharp bounds.',
    latex: '\\frac{a_1 + a_2 + \\dots + a_n}{n} \\ge \\sqrt[n]{a_1 a_2 \\cdots a_n}',
    analogy: 'If you have 13 socks and only 12 drawers, at least one drawer must hold 2 socks — that is the Pigeonhole Principle in action.',
    interdisciplinaryLink: 'Modular arithmetic underpins modern RSA internet encryption in Computer Science, while invariants govern conservation laws in Physics.',
    steps: [
      { label: '1. Test Small Cases', content: 'Plug in $n=1, 2, 3$ to feel the structure and spot equality cases.', latex: 'a = b \\implies \\text{AM} = \\text{GM}' },
      { label: '2. Look for Symmetry or Invariants', content: 'Check parity (even/odd), modulo remainders, or conserved sums.', latex: 'x^2 \\equiv 0, 1 \\pmod 4' },
      { label: '3. Construct a Clean Bound', content: 'Apply AM-GM or Cauchy-Schwarz aligned with the equality condition.', latex: '(\\sum a_i^2)(\\sum b_i^2) \\ge (\\sum a_i b_i)^2' }
    ],
    guidingQuestion: 'If a chessboard has two opposite corners removed (leaving 62 squares), can you cover it completely with 31 dominoes of size $1 \\times 2$? Hint: think about the colors of the two removed corners!',
    hints: [
      'A standard chessboard has 32 white and 32 black squares.',
      'Opposite corners on a chessboard are always the SAME color (say, both white).',
      'Every $1\\times 2$ domino must cover 1 white and 1 black square — but removing two white corners leaves 30 white and 32 black, so it is impossible!'
    ]
  },

  // ─── SCIENCE: PHYSICS ───
  {
    id: 'science_physics',
    discipline: 'physics',
    topic: 'Classical Mechanics, Forces & Projectile Motion',
    keywords: ['physics', 'newton', 'force', 'gravity', 'velocity', 'acceleration', 'momentum', 'energy', 'projectile', 'quantum'],
    beginnerText: 'Physics explains how objects move and interact. Newton’s Second Law ($F = ma$) tells us that a net force causes an object’s velocity to change — heavier objects resist acceleration more.',
    intermediateText: 'In 2D kinematics (like a thrown basketball), horizontal and vertical motions are completely independent: $v_x$ remains constant while gravity accelerates $v_y$ downward at $g \\approx 9.81\\,\\text{m/s}^2$. Conservation of energy ($K + U = \\text{const}$) often solves problems faster than force equations.',
    advancedText: 'From Newton’s laws to Lagrangian mechanics ($\\mathcal{L} = T - V$), physical trajectories extremize the action integral $S = \\int \\mathcal{L}\\,dt$ via the Euler-Lagrange equations.',
    latex: '\\vec{F}_{\\text{net}} = m\\vec{a}, \\qquad y(x) = h_0 + x\\tan\\theta - \\frac{gx^2}{2v_0^2\\cos^2\\theta}',
    analogy: 'Pushing an empty shopping cart takes little force to accelerate, whereas pushing a full cart requires much more force for the same acceleration.',
    interdisciplinaryLink: 'Kinematics is pure Calculus in disguise: position, velocity, and acceleration are successive derivatives, and projectile paths are quadratic parabolas.',
    steps: [
      { label: '1. Decompose Vectors', content: 'Separate horizontal ($x$) and vertical ($y$) components.', latex: 'v_x = v_0\\cos\\theta,\\quad v_y = v_0\\sin\\theta' },
      { label: '2. Identify Forces & Conservation', content: 'Check if gravity is the only force (mechanical energy conserved).', latex: '\\frac{1}{2}mv^2 + mgh = E_{\\text{total}}' },
      { label: '3. Solve for Target Quantity', content: 'Use time $t$ as the bridge between $x$ and $y$ motion.', latex: 't = \\frac{x}{v_x}' }
    ],
    guidingQuestion: 'Suppose you drop one bullet straight down from waist height at the exact instant you fire another bullet horizontally from the same height. Ignoring air resistance, which one hits the ground first?',
    hints: [
      'Gravity acts downward in the vertical ($y$) direction only.',
      'Does horizontal speed affect how fast gravity pulls an object downward?',
      'Both start with $v_{y0} = 0$ and fall the exact same vertical distance under $g$, so they hit the ground at the exact same instant!'
    ],
    hasVisual: true
  },

  // ─── SCIENCE: CHEMISTRY ───
  {
    id: 'science_chemistry',
    discipline: 'chemistry',
    topic: 'Stoichiometry, Atomic Bonding & Equilibrium',
    keywords: ['chemistry', 'atom', 'molecule', 'mole', 'stoichiometry', 'acid', 'base', 'ph', 'reaction', 'electron', 'bond'],
    beginnerText: 'Chemistry is the study of how atoms rearrange like LEGO bricks. In any chemical reaction, atoms are never created or destroyed — they just trade partners to form new molecules.',
    intermediateText: 'Stoichiometry uses balanced molar ratios (via Avogadro’s number, $6.022 \\times 10^{23}$) to convert between mass, moles, and limiting reactants. Meanwhile, pH measures hydrogen ion concentration on a logarithmic scale: $\\text{pH} = -\\log_{10}[\\text{H}^+]$.',
    advancedText: 'Chemical spontaneity is governed by Gibbs free energy ($\\Delta G = \\Delta H - T\\Delta S$), balancing enthalpy and entropy to determine equilibrium constants ($\\Delta G^\\circ = -RT\\ln K$).',
    latex: 'PV = nRT, \\qquad \\text{pH} = -\\log_{10}[\\text{H}^+], \\qquad \\Delta G = \\Delta H - T\\Delta S',
    analogy: 'If a sandwich requires 2 slices of bread and 1 slice of cheese, and you have 10 slices of bread but only 3 slices of cheese, cheese is your limiting reactant — you can only make 3 sandwiches.',
    interdisciplinaryLink: 'The pH scale is a direct real-world application of base-10 Logarithms from Algebra, and reaction balancing mirrors linear systems in Linear Algebra.',
    steps: [
      { label: '1. Balance the Equation', content: 'Ensure equal atom counts on reactant and product sides.', latex: '2\\text{H}_2 + \\text{O}_2 \\to 2\\text{H}_2\\text{O}' },
      { label: '2. Convert Grams to Moles', content: 'Divide mass by molar mass from the periodic table.', latex: 'n = \\frac{m}{M}' },
      { label: '3. Apply Molar Ratios', content: 'Multiply by the stoichiometric coefficient ratio to find yield.', latex: 'n_{\\text{product}} = n_{\\text{limiting}} \\times \\frac{c_{\\text{prod}}}{c_{\\text{lim}}}' }
    ],
    guidingQuestion: 'If a solution’s pH drops from 6 to 4, it becomes more acidic. By what factor did the concentration of hydrogen ions $[\\text{H}^+]$ increase?',
    hints: [
      'Remember that pH is a base-10 logarithmic scale, not linear.',
      'Each drop of 1 pH unit multiplies $[\\text{H}^+]$ by 10.',
      'A drop of 2 pH units (from 6 to 4) means $10^2 = 100$ times more $[\\text{H}^+]$ ions!'
    ]
  },

  // ─── SCIENCE: BIOLOGY & EARTH SCIENCE ───
  {
    id: 'science_biology',
    discipline: 'biology',
    topic: 'Cellular Energetics, Genetics & Evolution',
    keywords: ['biology', 'cell', 'dna', 'rna', 'gene', 'genetics', 'mitosis', 'photosynthesis', 'evolution', 'protein', 'atp'],
    beginnerText: 'Living cells are tiny self-replicating factories. DNA acts as the master blueprint, RNA carries the instructions to ribosomes, and ATP serves as the rechargeable energy currency powering every reaction.',
    intermediateText: 'The Central Dogma of molecular biology flows from DNA $\\xrightarrow{\\text{transcription}}$ mRNA $\\xrightarrow{\\text{translation}}$ Protein. In genetics, Punnett squares model probability distributions of inherited alleles.',
    advancedText: 'Population genetics quantifies evolution via Hardy-Weinberg equilibrium ($p^2 + 2pq + q^2 = 1$), measuring how natural selection, genetic drift, and mutation shift allele frequencies over generations.',
    latex: '6\\text{CO}_2 + 6\\text{H}_2\\text{O} \\xrightarrow{\\text{light}} \\text{C}_6\\text{H}_{12}\\text{O}_6 + 6\\text{O}_2, \\qquad p^2 + 2pq + q^2 = 1',
    analogy: 'DNA is the master architectural blueprint locked inside the library (nucleus); mRNA is a photocopy sent to the construction site (ribosome) to build proteins.',
    interdisciplinaryLink: 'Mendelian genetics and Hardy-Weinberg equilibrium are direct applications of Binomial Probability $(p+q)^2$ from Algebra and Statistics.',
    steps: [
      { label: '1. Identify the Biological Level', content: 'Determine whether the question is molecular (DNA/ATP), cellular, or ecological.', latex: '\\text{DNA} \\to \\text{mRNA} \\to \\text{Protein}' },
      { label: '2. Trace Energy or Information Flow', content: 'Follow base-pairing (A-T/U, C-G) or ATP energy transfer.', latex: 'A=T,\\quad C\\equiv G' },
      { label: '3. Connect Structure to Function', content: 'Explain why the shape of an enzyme or organelle enables its role.', latex: '\\text{Structure} \\iff \\text{Function}' }
    ],
    guidingQuestion: 'If both parents are heterozygous carriers ($Aa$) for a recessive trait, what is the probability their child inherits the recessive phenotype ($aa$)?',
    hints: [
      'Each parent passes either $A$ or $a$ with 50% (1/2) probability independently.',
      'Write out the four equally likely combinations: $AA, Aa, aA, aa$.',
      'Only 1 out of 4 combinations ($aa$) gives the recessive phenotype — 25%!'
    ]
  },
  {
    id: 'science_earth',
    discipline: 'earth_science',
    topic: 'Plate Tectonics, Atmosphere & Earth Systems',
    keywords: ['earth', 'tectonic', 'volcano', 'earthquake', 'rock', 'climate', 'atmosphere', 'weather', 'ocean'],
    beginnerText: 'Earth is a dynamic heat engine. Convection currents deep inside the mantle slowly move tectonic plates on the surface, creating mountains, ocean trenches, earthquakes, and volcanoes.',
    intermediateText: 'Tectonic boundaries come in three main types: divergent (plates pull apart, forming mid-ocean ridges), convergent (plates collide/subduct, forming mountains and trenches), and transform (plates slide past each other).',
    advancedText: 'Earth’s radiative energy balance ($S_0(1-\\alpha)/4 = \\sigma T^4$) couples solar insolation, planetary albedo $\\alpha$, and greenhouse infrared absorption to regulate global climate equilibria.',
    analogy: 'Tectonic plates float on the slowly churning mantle much like cracked pieces of thick ice drifting atop simmering soup.',
    interdisciplinaryLink: 'Earthquake triangulation uses Geometry (intersecting circles/hyperbolas) and Trigonometry, while carbon dating uses Exponential Decay from Calculus.',
    steps: [
      { label: '1. Identify the Earth System', content: 'Lithosphere (rock/plates), Hydrosphere (water), Atmosphere (air), or Biosphere.', latex: '\\text{Energy + Matter Cycles}' },
      { label: '2. Trace the Driving Force', content: 'Internal geothermal heat drives tectonics; solar radiation drives weather.', latex: '\\Delta T \\implies \\text{Convection}' },
      { label: '3. Predict Surface Impact', content: 'Connect plate boundary type or pressure gradient to observable landforms.', latex: '\\text{Convergent} \\implies \\text{Subduction/Orogeny}' }
    ],
    guidingQuestion: 'Why do most deep earthquakes and volcanic arcs occur along the Pacific "Ring of Fire" rather than in the middle of continents?',
    hints: [
      'Think about what happens where dense oceanic plates meet lighter continental plates.',
      'Along the Ring of Fire, oceanic plates are diving beneath neighboring plates (subduction).',
      'Subduction generates intense friction (earthquakes) and releases water that melts rock into magma (volcanoes)!'
    ]
  },

  // ─── ENGLISH & WRITING ───
  {
    id: 'english_writing',
    discipline: 'english',
    topic: 'Rhetoric, Essay Structure, Grammar & Literary Analysis',
    keywords: ['english', 'essay', 'grammar', 'thesis', 'literature', 'metaphor', 'poem', 'writing', 'paragraph', 'vocabulary', 'tone'],
    beginnerText: 'Strong writing is clear thinking made visible. Every great paragraph needs one clear central claim (topic sentence), specific evidence to back it up, and your own explanation showing why that evidence matters.',
    intermediateText: 'An effective analytical essay moves beyond summarizing plot to interpreting *how* an author’s choices—diction, syntax, imagery, and metaphor—create meaning and shape the reader’s emotional response.',
    advancedText: 'Sophisticated rhetoric balances *logos* (logical progression), *ethos* (credibility via precise evidence), and *pathos* (resonant style), using syntactic variety and nuanced counterargument synthesis.',
    analogy: 'A thesis statement is the spine of an essay: every paragraph is a rib that must connect directly back to it to hold the argument upright.',
    interdisciplinaryLink: 'Just like a mathematical proof starts with axioms and builds step-by-step to a Q.E.D., a persuasive essay states a thesis and proves it logically through textual evidence.',
    steps: [
      { label: '1. Craft a Defensible Thesis', content: 'State a specific, arguable claim rather than a mere fact or plot summary.' },
      { label: '2. Anchor with Evidence', content: 'Quote or reference concrete details precisely.' },
      { label: '3. Analyze the "How" & "Why"', content: 'Unpack specific word choices or literary devices instead of leaving quotes unexplained.' }
    ],
    guidingQuestion: 'Compare these two thesis statements: (A) "Shakespeare uses metaphors in Macbeth." vs. (B) "Through recurring imagery of blood and ill-fitting garments, Shakespeare exposes how Macbeth’s unchecked ambition fractures his moral identity." What makes (B) dramatically stronger?',
    hints: [
      'Notice whether statement (A) can be argued against — it is just a bare observation.',
      'Statement (B) names *specific* devices (blood, garments) AND explains *why* they matter (moral fracture).',
      'A strong thesis always answers both "What technique?" and "So what?"'
    ]
  },

  // ─── COMPUTER SCIENCE ───
  {
    id: 'cs_algorithms',
    discipline: 'computer_science',
    topic: 'Algorithms, Complexity (Big-O) & Recursion',
    keywords: ['code', 'programming', 'algorithm', 'big-o', 'recursion', 'binary search', 'array', 'graph', 'tree', 'python', 'javascript', 'logic'],
    beginnerText: 'An algorithm is a step-by-step recipe for solving a problem reliably. Computer scientists measure how fast an algorithm scales as the input grows — searching 1 million items one-by-one is slow ($O(n)$), while cutting the list in half each step ($O(\\log n)$) takes only 20 checks!',
    intermediateText: 'Algorithmic efficiency is expressed with Big-O notation. Binary Search achieves $O(\\log n)$ by halving a sorted array; Merge Sort achieves $O(n\\log n)$ via divide-and-conquer recursion. Choosing the right data structure (Hash Map vs Tree vs Graph) often turns an $O(n^2)$ bottleneck into $O(n)$.',
    advancedText: 'Dynamic Programming optimizes overlapping subproblems with optimal substructure ($T(n) = O(n)$ vs exponential $O(2^n)$), while Master Theorem solves divide-and-conquer recurrences $T(n) = aT(n/b) + f(n)$.',
    latex: 'T(n) = 2T\\left(\\frac{n}{2}\\right) + O(n) \\implies O(n\\log n)',
    analogy: 'Looking up a word in a dictionary by flipping straight to the middle and discarding the wrong half each time is Binary Search ($O(\\log n)$). Reading from page 1 onward is Linear Search ($O(n)$).',
    interdisciplinaryLink: 'Algorithmic complexity directly relies on Logarithms and Recurrence Relations from Algebra, and Graph Algorithms apply Combinatorics.',
    steps: [
      { label: '1. Clarify Inputs & Edge Cases', content: 'Check empty inputs, duplicates, and sorted vs unsorted constraints.' },
      { label: '2. Design Brute Force First', content: 'Establish a correct baseline before optimizing.' },
      { label: '3. Optimize with Data Structures', content: 'Use Hash Maps ($O(1)$ lookup), Binary Search ($O(\\log n)$), or DP memoization.' }
    ],
    guidingQuestion: 'If you have a sorted phonebook of 1,024 names and use Binary Search (cutting the remaining names in half every guess), what is the MAXIMUM number of guesses needed to find any name?',
    hints: [
      'Each guess cuts the search space by a factor of 2.',
      'Ask yourself: 2 raised to what power equals 1,024?',
      '$2^{10} = 1024$, so $\\log_2(1024) = 10$ — at most 10 or 11 guesses!'
    ]
  }
];

function detectEmotionAndIntent(input: string, ctx: SocraticContext): {
  intent: 'greeting' | 'frustrated' | 'direct_request' | 'followup_why' | 'answer_attempt' | 'new_question';
  isFrustrated: boolean;
} {
  const q = input.toLowerCase().trim();

  if (/^(hi|hello|hey|good morning|good afternoon|good evening|yo|sup)[!.\s]*$/i.test(q)) {
    return { intent: 'greeting', isFrustrated: false };
  }

  const frustrationSignals = [
    "i don't get", "dont get", "confused", "stuck", "lost", "makes no sense",
    "too hard", "help me", "ugh", "what?!", "huh"
  ];
  if (frustrationSignals.some(s => q.includes(s))) {
    return { intent: 'frustrated', isFrustrated: true };
  }

  if (q.includes('just tell me') || q.includes('give me the answer') || q.includes('explain directly') || q.includes('skip the question')) {
    return { intent: 'direct_request', isFrustrated: false };
  }

  if (q.length < 40 && (q.startsWith('why') || q.startsWith('how come') || q.includes('example') || q.includes('hint'))) {
    return { intent: 'followup_why', isFrustrated: false };
  }

  // Short numeric or brief answer attempt when tutor asked a guiding question
  if (ctx.lastQuestionAsked && q.length < 35 && !q.includes('?')) {
    return { intent: 'answer_attempt', isFrustrated: false };
  }

  return { intent: 'new_question', isFrustrated: false };
}

function findBestModule(query: string, fallbackTopic?: string): KnowledgeModule | null {
  const q = query.toLowerCase();
  let best: KnowledgeModule | null = null;
  let bestScore = 0;

  for (const mod of KNOWLEDGE_MODULES) {
    let score = 0;
    for (const kw of mod.keywords) {
      if (q.includes(kw)) score += kw.length > 5 ? 3 : 2;
    }
    if (score > bestScore) {
      bestScore = score;
      best = mod;
    }
  }

  if (!best && fallbackTopic) {
    best = KNOWLEDGE_MODULES.find(m => m.topic === fallbackTopic) || null;
  }
  return best;
}

export function generateSocraticResponse(
  userInput: string,
  context: SocraticContext
): SocraticResponse {
  const { intent, isFrustrated } = detectEmotionAndIntent(userInput, context);
  const q = userInput.toLowerCase().trim();

  const nextContext: SocraticContext = {
    ...context,
    turnCount: context.turnCount + 1
  };

  // 1. Natural Conversational Greeting (Never robotic)
  if (intent === 'greeting') {
    return {
      text: "Welcome back! I'm **Socratic AI**, your personal tutor in THEOREM. Whether we're untangling a calculus derivative, analyzing a physics trajectory, balancing a chemistry reaction, or sharpening an essay thesis, I'm here to think through it *with* you.\n\nWhat concept or problem is on your mind right now?",
      updatedContext: nextContext,
      detectedIntent: 'greeting'
    };
  }

  // 2. Match Knowledge Module (or stay on active topic for follow-ups)
  const matchedMod = findBestModule(userInput, intent === 'followup_why' || intent === 'answer_attempt' || isFrustrated ? context.activeTopic : undefined);

  if (matchedMod) {
    nextContext.activeDiscipline = matchedMod.discipline;
    nextContext.activeTopic = matchedMod.topic;
  }

  // 3. Handle Frustration / Direct Explanation Request empathetically
  if ((isFrustrated || intent === 'direct_request') && matchedMod) {
    const explanationText =
      context.studentLevel === 'beginner'
        ? matchedMod.beginnerText
        : context.studentLevel === 'advanced'
        ? matchedMod.advancedText
        : matchedMod.intermediateText;

    return {
      text: isFrustrated
        ? `Take a breath — it's completely normal to hit a wall on **${matchedMod.topic}**. Let's drop the Socratic quiz for a moment and build the intuition from the ground up.\n\n${explanationText}`
        : `Of course — let's lay out **${matchedMod.topic}** clearly and directly:\n\n${explanationText}`,
      latex: matchedMod.latex,
      analogy: matchedMod.analogy,
      steps: matchedMod.steps,
      interdisciplinaryLink: matchedMod.interdisciplinaryLink,
      visualModel: matchedMod.hasVisual ? matchVisualModelFromPrompt(userInput + ' ' + matchedMod.topic) : undefined,
      updatedContext: {
        ...nextContext,
        knowledgeGaps: Array.from(new Set([...nextContext.knowledgeGaps, matchedMod.topic]))
      },
      detectedIntent: isFrustrated ? 'empathetic_pivot' : 'direct_explanation'
    };
  }

  // 4. Handle Student's Attempt to Answer the Previous Guiding Question
  if (intent === 'answer_attempt' && matchedMod) {
    const looksCorrect =
      q.includes('0') || q.includes('zero') || q.includes('same') || q.includes('2ab') ||
      q.includes('100') || q.includes('25') || q.includes('10') || q.includes('11') ||
      q.includes('impossible') || q.includes('subduct') || q.includes('specific') || q.includes('area');

    if (looksCorrect) {
      nextContext.strengths = Array.from(new Set([...nextContext.strengths, matchedMod.topic]));
      return {
        text: `Spot on! Your reasoning about **${matchedMod.topic}** hits the core insight directly.\n\nNotice how that connects to the bigger picture: ${matchedMod.interdisciplinaryLink}`,
        latex: matchedMod.latex,
        analogy: matchedMod.analogy,
        visualModel: matchedMod.hasVisual ? matchVisualModelFromPrompt(matchedMod.topic) : undefined,
        guidingQuestion: 'Now that you have that intuition locked in, would you like to try a harder edge case or explore how this connects to another subject?',
        updatedContext: { ...nextContext, lastQuestionAsked: undefined },
        detectedIntent: 'affirm_student_reasoning'
      };
    }

    return {
      text: `Interesting thought! Let's test that idea gently against what we know about **${matchedMod.topic}**.\n\nHere's a hint to nudge your intuition closer without giving it away: **${matchedMod.hints[0]}**`,
      progressiveHints: matchedMod.hints,
      guidingQuestion: matchedMod.guidingQuestion,
      updatedContext: nextContext,
      detectedIntent: 'scaffold_attempt'
    };
  }

  // 5. Handle Follow-up ("Why?", "Example?", "Hint?")
  if (intent === 'followup_why' && matchedMod) {
    if (q.includes('hint')) {
      return {
        text: `Here is a progressive hint ladder for **${matchedMod.topic}** — reveal only what you need:`,
        progressiveHints: matchedMod.hints,
        guidingQuestion: matchedMod.guidingQuestion,
        updatedContext: nextContext,
        detectedIntent: 'progressive_hints'
      };
    }

    return {
      text: `Great question — asking *why* is the hallmark of deep understanding.\n\n**Intuition & Analogy:** ${matchedMod.analogy}\n\n**Cross-Disciplinary Connection:** ${matchedMod.interdisciplinaryLink}`,
      latex: matchedMod.latex,
      steps: matchedMod.steps,
      visualModel: matchedMod.hasVisual ? matchVisualModelFromPrompt(matchedMod.topic) : undefined,
      updatedContext: nextContext,
      detectedIntent: 'deep_followup'
    };
  }

  // 6. Standard Rich Socratic / Adaptive Response for a Matched Topic
  if (matchedMod) {
    const coreText =
      context.studentLevel === 'beginner'
        ? matchedMod.beginnerText
        : context.studentLevel === 'advanced'
        ? matchedMod.advancedText
        : matchedMod.intermediateText;

    const shouldAskSocratic = context.teachingStyle !== 'direct';

    return {
      text: coreText,
      latex: matchedMod.latex,
      analogy: matchedMod.analogy,
      steps: context.teachingStyle === 'socratic' ? undefined : matchedMod.steps,
      progressiveHints: matchedMod.hints,
      interdisciplinaryLink: matchedMod.interdisciplinaryLink,
      guidingQuestion: shouldAskSocratic ? matchedMod.guidingQuestion : undefined,
      visualModel: matchedMod.hasVisual ? matchVisualModelFromPrompt(userInput + ' ' + matchedMod.topic) : undefined,
      updatedContext: {
        ...nextContext,
        lastQuestionAsked: shouldAskSocratic ? matchedMod.guidingQuestion : undefined
      },
      detectedIntent: 'topic_tutoring'
    };
  }

  // 7. Intelligent General Fallback (Analytical Decomposition across Any Subject)
  return {
    text: `Let's analyze **"${userInput}"** carefully rather than rushing to a surface-level answer.\n\nEvery complex question across Mathematics, Science, Computer Science, or Humanities can be unpacked with three clarifying lenses:\n1. **Definitions & Knowns:** What exact terms, constraints, or assumptions are present?\n2. **Core Mechanism:** What underlying law, symmetry, or cause-and-effect governs the system?\n3. **Boundary Cases:** What happens at extreme values or counterexamples?\n\nShare a bit more detail—or tell me which step feels fuzziest—and we'll reason through it together.`,
    guidingQuestion: 'Which part of this problem are you already confident about, and where does the logic first feel uncertain?',
    updatedContext: {
      ...nextContext,
      lastQuestionAsked: 'Which part of this problem are you already confident about?'
    },
    detectedIntent: 'analytical_decomposition'
  };
}
