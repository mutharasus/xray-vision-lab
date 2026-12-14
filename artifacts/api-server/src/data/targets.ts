export interface BandMeta {
  label: string;
  energyRange: string;
  imageUrl: string;
  defaultColor: string;
  defaultBlack: number;
  defaultGamma: number;
  defaultWhite: number;
  meaning: string;
}

export interface TargetHotspot {
  id: string;
  x: number;
  y: number;
  title: string;
  energyType: string;
  description: string;
}

export interface MissionStep {
  stepNumber: number;
  title: string;
  tip: string;
  targetAction: string;
}

export interface QuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CosmicTarget {
  slug: string;
  name: string;
  subtitle: string;
  category: string;
  distanceLightYears: string;
  constellation: string;
  difficulty: string;
  summary: string;
  scienceStory: string;
  nasaCredit: string;
  nasaImageUrl: string;
  bands: {
    low: BandMeta;
    medium: BandMeta;
    high: BandMeta;
  };
  hotspots: TargetHotspot[];
  missionSteps: MissionStep[];
  quizQuestion: QuizQuestion;
}

export const COSMIC_TARGETS: CosmicTarget[] = [
  {
    slug: "cas-a",
    name: "Cassiopeia A",
    subtitle: "The Shattered Supernova Shell",
    category: "Supernova Remnant",
    distanceLightYears: "11,000 light-years",
    constellation: "Cassiopeia",
    difficulty: "Beginner",
    summary:
      "The glowing debris of a massive star that exploded about 350 years ago. It is the exact NASA tutorial target featured in the Science Buddies X-Ray Vision project.",
    scienceStory:
      "When this giant star exploded as a supernova, it blasted super-heated gas outward at millions of miles per hour. Low-energy X-rays (red) trace cooler iron and silicon debris, medium X-rays (green) glow from sulfur and silicon clouds, and high-energy X-rays (blue) reveal the ultra-hot outer shock wave racing into space.",
    nasaCredit: "NASA/CXC/SAO/D.Patnaude et al.",
    nasaImageUrl: "data/cas-a/nasa.jpg",
    bands: {
      low: {
        label: "Low Energy (Soft)",
        energyRange: "0.5–1.5 keV",
        imageUrl: "data/cas-a/low.png",
        defaultColor: "#ef4444",
        defaultBlack: 4,
        defaultGamma: 1.55,
        defaultWhite: 220,
        meaning: "Cooler glowing silicon and iron debris left inside the explosion.",
      },
      medium: {
        label: "Medium Energy",
        energyRange: "1.5–3.0 keV",
        imageUrl: "data/cas-a/med.png",
        defaultColor: "#22c55e",
        defaultBlack: 4,
        defaultGamma: 1.5,
        defaultWhite: 225,
        meaning: "Hot clouds of sulfur and silicon heated to millions of degrees.",
      },
      high: {
        label: "High Energy (Hard)",
        energyRange: "4.0–6.0 keV",
        imageUrl: "data/cas-a/high.png",
        defaultColor: "#3b82f6",
        defaultBlack: 3,
        defaultGamma: 1.65,
        defaultWhite: 215,
        meaning: "The ultra-hot outer blast wave accelerating electrons to near light speed.",
      },
    },
    hotspots: [
      {
        id: "cas-shock",
        x: 78,
        y: 30,
        title: "Outer Blast Wave",
        energyType: "High Energy (Blue)",
        description:
          "A thin, razor-sharp blue ring where the supernova shock wave slams into interstellar gas at over 10 million mph.",
      },
      {
        id: "cas-core",
        x: 50,
        y: 50,
        title: "Central Neutron Star",
        energyType: "Medium & High Energy",
        description:
          "A tiny, super-dense collapsed star core left behind at the center — only about 12 miles wide but heavier than our Sun!",
      },
      {
        id: "cas-ejecta",
        x: 34,
        y: 62,
        title: "Glowing Star Debris",
        energyType: "Low & Medium Energy (Red/Green)",
        description:
          "Elements forged inside the dying star — like silicon, sulfur, and iron — blasted outward to seed future planets.",
      },
    ],
    missionSteps: [
      {
        stepNumber: 1,
        title: "Inspect the Raw X-Ray Bands",
        tip: "Turn off False Color and toggle Low, Medium, and High bands one by one. Notice how raw telescope data starts as dark black-and-white images!",
        targetAction: "Toggle bands or switch to Grayscale",
      },
      {
        stepNumber: 2,
        title: "Boost Levels to Reveal the Shell",
        tip: "Slide Midtone Gamma higher and lower the White Point slightly to brighten faint X-ray clouds while keeping empty space pitch black.",
        targetAction: "Adjust Levels sliders",
      },
      {
        stepNumber: 3,
        title: "Smooth Out Sensor Noise",
        tip: "Real X-ray telescopes catch individual photons, which can look speckled. Nudge the Smooth slider to make the glowing gas look silky.",
        targetAction: "Adjust Smoothing",
      },
      {
        stepNumber: 4,
        title: "Turn On False Color",
        tip: "Assign Red to Low Energy, Green to Medium, and Blue to High Energy (or try a custom palette!) to reveal which regions are hottest.",
        targetAction: "Enable False Color",
      },
      {
        stepNumber: 5,
        title: "Compare with NASA & Save",
        tip: "Open Compare with NASA to slide between your creation and NASA's official image, then save your work to the Lab Notebook!",
        targetAction: "Compare & Save",
      },
    ],
    quizQuestion: {
      prompt: "In NASA's classic false-color image of Cassiopeia A, what does the thin blue outer ring represent?",
      options: [
        "Cold ice crystals floating around the star",
        "The ultra-hot high-energy X-ray blast wave from the explosion",
        "Blue light reflected from Earth's oceans",
        "Empty space with no X-rays at all",
      ],
      correctIndex: 1,
      explanation:
        "Blue represents the highest-energy X-rays (4.0–6.0 keV), tracing the super-hot outer shock wave racing outward from the supernova!",
    },
  },
  {
    slug: "orion",
    name: "Orion Nebula",
    subtitle: "A Nursery of Baby Stars",
    category: "Stellar Nursery",
    distanceLightYears: "1,344 light-years",
    constellation: "Orion",
    difficulty: "Beginner",
    summary:
      "Over 1,000 fiery young stars bursting to life inside a giant cloud of gas and dust — many shooting out massive X-ray super-flares.",
    scienceStory:
      "Young stars are wild and stormy compared to our middle-aged Sun! Chandra's X-ray vision peers straight through thick dust clouds that block visible light, revealing hundreds of newborn stars flaring fiercely in X-rays.",
    nasaCredit: "NASA/CXC/Penn State/E.Feigelson & K.Getman et al.",
    nasaImageUrl: "data/orion/nasa.jpg",
    bands: {
      low: {
        label: "Low Energy (Soft)",
        energyRange: "0.3–1.0 keV",
        imageUrl: "data/orion/low.png",
        defaultColor: "#ef4444",
        defaultBlack: 3,
        defaultGamma: 1.75,
        defaultWhite: 205,
        meaning: "Soft X-rays from less dusty, foreground young stars and warm nebula gas.",
      },
      medium: {
        label: "Medium Energy",
        energyRange: "1.0–3.0 keV",
        imageUrl: "data/orion/med.png",
        defaultColor: "#22c55e",
        defaultBlack: 3,
        defaultGamma: 1.7,
        defaultWhite: 210,
        meaning: "Bright X-ray flares from hundreds of newly formed Sun-like stars.",
      },
      high: {
        label: "High Energy (Hard)",
        energyRange: "3.0–8.0 keV",
        imageUrl: "data/orion/high.png",
        defaultColor: "#3b82f6",
        defaultBlack: 3,
        defaultGamma: 1.85,
        defaultWhite: 200,
        meaning: "Penetrating hard X-rays punching straight through thick dust cocoons around baby stars.",
      },
    },
    hotspots: [
      {
        id: "orion-trapezium",
        x: 50,
        y: 49,
        title: "The Trapezium Cluster",
        energyType: "All X-Ray Energies (Bright White)",
        description:
          "A tight knot of massive, scorching-hot young stars at the heart of Orion that light up the entire nebula.",
      },
      {
        id: "orion-flares",
        x: 68,
        y: 35,
        title: "X-Ray Super-Flares",
        energyType: "High Energy (Blue)",
        description:
          "Baby stars unleash magnetic flares thousands of times stronger than our Sun's — which may actually help young planets survive!",
      },
      {
        id: "orion-dust",
        x: 32,
        y: 66,
        title: "Dust-Shrouded Protostars",
        energyType: "Hard X-Rays",
        description:
          "Only high-energy X-rays can escape these dense dust clouds, letting astronomers count stars invisible to Hubble.",
      },
    ],
    missionSteps: [
      {
        stepNumber: 1,
        title: "Spot the Hidden Stars",
        tip: "Switch to Grayscale and check the High Energy band — those pinpoint dots are individual baby stars shining through cosmic dust!",
        targetAction: "Inspect High Energy band",
      },
      {
        stepNumber: 2,
        title: "Lift the Faint Starlight",
        tip: "Raise Midtone Gamma to reveal hundreds of fainter young stars scattered around the bright central cluster.",
        targetAction: "Adjust Levels",
      },
      {
        stepNumber: 3,
        title: "Keep Stars Sharp",
        tip: "Try a tiny bit of smoothing (0 to 1) so the pinpoint stars stay crisp instead of blurring together.",
        targetAction: "Fine-tune Smoothing",
      },
      {
        stepNumber: 4,
        title: "Colorize by Energy",
        tip: "Turn on False Color! Notice how stars buried deeper behind dust appear bluer because dust absorbs low-energy red X-rays.",
        targetAction: "Apply False Color",
      },
      {
        stepNumber: 5,
        title: "Compare with NASA",
        tip: "Slide the NASA comparison bar and record how many star clusters you spotted in your Lab Notebook.",
        targetAction: "Compare & Save",
      },
    ],
    quizQuestion: {
      prompt: "Why do young stars in the Orion Nebula shine so brightly in X-rays?",
      options: [
        "They are much colder than older stars",
        "Young stars are magnetically active and unleash huge X-ray flares",
        "They are reflecting X-rays from Jupiter",
        "X-rays only come from dead stars",
      ],
      correctIndex: 1,
      explanation:
        "Newborn stars spin fast and have intense magnetic fields, producing giant X-ray flares that Chandra can detect right through thick dust clouds!",
    },
  },
  {
    slug: "centaurus-a",
    name: "Centaurus A",
    subtitle: "Black Hole Firing a Cosmic Jet",
    category: "Active Galaxy",
    distanceLightYears: "12 million light-years",
    constellation: "Centaurus",
    difficulty: "Explorer",
    summary:
      "A giant galaxy with a supermassive black hole at its core, blasting a 13,000-light-year jet of high-energy particles straight into space.",
    scienceStory:
      "At the center of Centaurus A sits a monster black hole weighing 55 million times our Sun. As gas spirals in, magnetic fields launch a fierce diagonal X-ray jet across the galaxy, surrounded by hundreds of X-ray binary star systems.",
    nasaCredit: "NASA/CXC/CfA/R.Kraft et al.",
    nasaImageUrl: "data/centaurus-a/nasa.jpg",
    bands: {
      low: {
        label: "Low Energy (Soft)",
        energyRange: "0.5–1.0 keV",
        imageUrl: "data/centaurus-a/low.png",
        defaultColor: "#ef4444",
        defaultBlack: 4,
        defaultGamma: 1.7,
        defaultWhite: 210,
        meaning: "Warm diffuse gas glowing across the galaxy's dusty inner region.",
      },
      medium: {
        label: "Medium Energy",
        energyRange: "1.0–1.5 keV",
        imageUrl: "data/centaurus-a/med.png",
        defaultColor: "#22c55e",
        defaultBlack: 4,
        defaultGamma: 1.7,
        defaultWhite: 215,
        meaning: "Shock-heated gas shells and glowing knots along the black hole jet.",
      },
      high: {
        label: "High Energy (Hard)",
        energyRange: "1.5–2.0 keV",
        imageUrl: "data/centaurus-a/high.png",
        defaultColor: "#3b82f6",
        defaultBlack: 3,
        defaultGamma: 1.85,
        defaultWhite: 205,
        meaning: "The blazing supermassive black hole core, its powerful jet, and X-ray binary stars.",
      },
    },
    hotspots: [
      {
        id: "cena-core",
        x: 50,
        y: 50,
        title: "Supermassive Black Hole Core",
        energyType: "Extreme High Energy",
        description:
          "Matter spiraling toward a 55-million-solar-mass black hole heats up to millions of degrees and blazes in X-rays.",
      },
      {
        id: "cena-jet",
        x: 34,
        y: 30,
        title: "13,000-Light-Year Cosmic Jet",
        energyType: "High Energy (Blue/White)",
        description:
          "A beam of particles shooting out from near the black hole at nearly half the speed of light!",
      },
      {
        id: "cena-binaries",
        x: 68,
        y: 66,
        title: "X-Ray Binary Stars",
        energyType: "Medium & High Energy",
        description:
          "Bright pinpoint dots around the galaxy are smaller black holes or neutron stars pulling gas off companion stars.",
      },
    ],
    missionSteps: [
      {
        stepNumber: 1,
        title: "Hunt for the Diagonal Jet",
        tip: "Look closely at the raw High Energy band — can you trace the straight beam shooting out from the bright center?",
        targetAction: "Inspect High Energy band",
      },
      {
        stepNumber: 2,
        title: "Pull the Jet Out of the Dark",
        tip: "Adjust Midtone Gamma and White Point on each band so both the faint galaxy glow and the bright jet stand out.",
        targetAction: "Adjust Levels",
      },
      {
        stepNumber: 3,
        title: "Tame the Background Noise",
        tip: "Use a light touch of Smoothing and nudge Black Point up slightly to keep deep space crisp and dark.",
        targetAction: "Smooth & Black Point",
      },
      {
        stepNumber: 4,
        title: "Highlight the Black Hole Jet",
        tip: "Enable False Color! Try boosting Blue (High Energy) or experimenting with Thermal Glow to make the jet pop.",
        targetAction: "Colorize bands",
      },
      {
        stepNumber: 5,
        title: "Compare & Log Your Discovery",
        tip: "Compare your image with NASA's Centaurus A release and write what you noticed about the jet in your Lab Notebook.",
        targetAction: "Compare & Save",
      },
    ],
    quizQuestion: {
      prompt: "What powers the giant diagonal X-ray jet shooting out of Centaurus A?",
      options: [
        "A comet passing near Earth",
        "A supermassive black hole at the galaxy's center",
        "A ring of asteroids",
        "Reflected sunlight from the Milky Way",
      ],
      correctIndex: 1,
      explanation:
        "The supermassive black hole at Centaurus A's core launches a colossal jet of super-fast particles that glows intensely in X-rays!",
    },
  },
  {
    slug: "tarantula",
    name: "Tarantula Nebula",
    subtitle: "Super-Bubbles of Exploding Stars",
    category: "Giant Nebula",
    distanceLightYears: "160,000 light-years",
    constellation: "Dorado",
    difficulty: "Explorer",
    summary:
      "The largest and most energetic star-forming region in our cosmic neighborhood, carved into glowing X-ray super-bubbles by massive stars.",
    scienceStory:
      "Also called 30 Doradus, this gigantic nebula lives in the Large Magellanic Cloud, a nearby dwarf galaxy. Fierce winds from monster stars and repeated supernova explosions blow huge cavities filled with million-degree X-ray gas.",
    nasaCredit: "NASA/CXC/Penn State/L.Townsley et al.",
    nasaImageUrl: "data/tarantula/nasa.jpg",
    bands: {
      low: {
        label: "Low Energy (Soft)",
        energyRange: "0.5–0.7 keV",
        imageUrl: "data/tarantula/low.png",
        defaultColor: "#ef4444",
        defaultBlack: 3,
        defaultGamma: 1.8,
        defaultWhite: 205,
        meaning: "Sprawling clouds of cooler X-ray gas filling giant blown-out cavities.",
      },
      medium: {
        label: "Medium Energy",
        energyRange: "0.7–1.1 keV",
        imageUrl: "data/tarantula/med.png",
        defaultColor: "#22c55e",
        defaultBlack: 4,
        defaultGamma: 1.65,
        defaultWhite: 215,
        meaning: "Million-degree super-bubbles carved by colliding stellar winds.",
      },
      high: {
        label: "High Energy (Hard)",
        energyRange: "1.1–2.0 keV",
        imageUrl: "data/tarantula/high.png",
        defaultColor: "#3b82f6",
        defaultBlack: 3,
        defaultGamma: 1.85,
        defaultWhite: 200,
        meaning: "The hottest star clusters and shock-heated pockets deep inside the nebula.",
      },
    },
    hotspots: [
      {
        id: "tar-r136",
        x: 52,
        y: 50,
        title: "R136 Monster Star Cluster",
        energyType: "High Energy (Blue)",
        description:
          "Home to some of the most massive stars ever discovered — over 100 times heavier than our Sun!",
      },
      {
        id: "tar-bubbles",
        x: 34,
        y: 42,
        title: "X-Ray Super-Bubbles",
        energyType: "Low & Medium Energy (Red/Green)",
        description:
          "Enormous glowing caverns hundreds of light-years wide, inflated by stellar winds and past supernovas.",
      },
      {
        id: "tar-rim",
        x: 70,
        y: 62,
        title: "Expanding Gas Filaments",
        energyType: "Medium Energy (Green)",
        description:
          "Wispy tendrils of hot plasma that gave the Tarantula Nebula its spidery nickname.",
      },
    ],
    missionSteps: [
      {
        stepNumber: 1,
        title: "Explore the Spidery Clouds",
        tip: "View each grayscale energy band separately to see how Low and Medium bands trace huge misty clouds while High pinpoints hot clusters.",
        targetAction: "Toggle bands",
      },
      {
        stepNumber: 2,
        title: "Balance the Super-Bubbles",
        tip: "Boost Midtone Gamma so the wispy outer bubbles glow without blowing out the bright central cluster.",
        targetAction: "Adjust Levels",
      },
      {
        stepNumber: 3,
        title: "Smooth the Misty Gas",
        tip: "Try a smoothing level of 1.5 to 2.5 — nebulae look wonderfully cloud-like when photon noise is smoothed!",
        targetAction: "Adjust Smoothing",
      },
      {
        stepNumber: 4,
        title: "Paint with False Color",
        tip: "Try both NASA Classic RGB and Cosmic Violet to see how different color palettes highlight the bubbles.",
        targetAction: "Choose a palette",
      },
      {
        stepNumber: 5,
        title: "Compare & Save",
        tip: "Compare against NASA's official Tarantula Nebula image and save your favorite color version!",
        targetAction: "Compare & Save",
      },
    ],
    quizQuestion: {
      prompt: "What carved out the giant X-ray super-bubbles inside the Tarantula Nebula?",
      options: [
        "Fierce winds from massive stars and supernova explosions",
        "Black holes orbiting Earth",
        "Frozen methane clouds",
        "Gravity from the Moon",
      ],
      correctIndex: 0,
      explanation:
        "Powerful winds from monster stars and repeated supernova blasts sweep out giant caverns filled with million-degree X-ray gas!",
    },
  },
  {
    slug: "cosmic-hand",
    name: "PSR B1509-58",
    subtitle: "The Cosmic Hand Pulsar",
    category: "Pulsar Wind Nebula",
    distanceLightYears: "17,000 light-years",
    constellation: "Circinus",
    difficulty: "Astro-Pro",
    summary:
      "A tiny spinning neutron star — just 12 miles wide, spinning 7 times every second — powering a glowing X-ray cloud shaped like a giant reaching hand!",
    scienceStory:
      "This pulsar is a super-magnetized dynamo left behind by a supernova. Its magnetic field is 15 trillion times stronger than Earth's, whipping particles into a 150-light-year-wide X-ray cloud with finger-like filaments pointing toward a neighboring gas cloud.",
    nasaCredit: "NASA/CXC/SAO/P.Slane et al.",
    nasaImageUrl: "data/cosmic-hand/nasa.jpg",
    bands: {
      low: {
        label: "Low Energy (Soft)",
        energyRange: "0.5–1.7 keV",
        imageUrl: "data/cosmic-hand/low.png",
        defaultColor: "#ef4444",
        defaultBlack: 5,
        defaultGamma: 1.5,
        defaultWhite: 225,
        meaning: "Cooler red-glowing gas clouds near the fingertips where the pulsar wind collides with space dust.",
      },
      medium: {
        label: "Medium Energy",
        energyRange: "1.7–3.0 keV",
        imageUrl: "data/cosmic-hand/med.png",
        defaultColor: "#22c55e",
        defaultBlack: 5,
        defaultGamma: 1.5,
        defaultWhite: 225,
        meaning: "The glowing palm and finger-like magnetic filaments of the pulsar nebula.",
      },
      high: {
        label: "High Energy (Hard)",
        energyRange: "3.0–8.0 keV",
        imageUrl: "data/cosmic-hand/high.png",
        defaultColor: "#3b82f6",
        defaultBlack: 4,
        defaultGamma: 1.6,
        defaultWhite: 220,
        meaning: "The fiercely energetic pulsar core and its brightest jet streaming down the wrist.",
      },
    },
    hotspots: [
      {
        id: "hand-pulsar",
        x: 50,
        y: 54,
        title: "Spinning Pulsar Engine",
        energyType: "High Energy (Bright Blue/White)",
        description:
          "A 12-mile-wide neutron star spinning nearly 7 times per second, acting like a cosmic lighthouse!",
      },
      {
        id: "hand-fingers",
        x: 46,
        y: 26,
        title: "The Reaching Fingers",
        energyType: "Low & Medium Energy (Red/Green)",
        description:
          "Streams of energetic particles channeling along magnetic lines, lighting up a nearby cloud of gas.",
      },
      {
        id: "hand-jet",
        x: 56,
        y: 74,
        title: "Pulsar Jet (The Wrist)",
        energyType: "High Energy (Blue)",
        description:
          "A focused beam of high-energy particles shooting away from the pulsar's magnetic pole.",
      },
    ],
    missionSteps: [
      {
        stepNumber: 1,
        title: "Find the Hand Shape",
        tip: "Inspect the raw grayscale layers — look for the bright pulsar in the palm and the fingers stretching upward!",
        targetAction: "Inspect raw layers",
      },
      {
        stepNumber: 2,
        title: "Sculpt the Contrast",
        tip: "Raise Black Point slightly to darken the background sky, then boost Gamma to make the fingers glow vividly.",
        targetAction: "Adjust Levels",
      },
      {
        stepNumber: 3,
        title: "Polish the Filaments",
        tip: "Add gentle Smoothing (1–2) to blend the X-ray speckles into smooth, glowing cosmic tendrils.",
        targetAction: "Adjust Smoothing",
      },
      {
        stepNumber: 4,
        title: "Colorize the Cosmic Hand",
        tip: "Try NASA's classic Blue-Green-Red or switch to Solar Flare to give the hand a fiery golden look!",
        targetAction: "Apply False Color",
      },
      {
        stepNumber: 5,
        title: "Compare & Complete Mission",
        tip: "Compare your Cosmic Hand with NASA's official image, pass the quick quiz, and save it to the Explorer Gallery!",
        targetAction: "Compare & Save",
      },
    ],
    quizQuestion: {
      prompt: "How fast does the tiny neutron star at the center of the Cosmic Hand spin?",
      options: [
        "Once every year",
        "Nearly 7 times every single second",
        "Once every 24 hours like Earth",
        "It does not spin at all",
      ],
      correctIndex: 1,
      explanation:
        "PSR B1509-58 spins almost 7 times every second, generating a massive magnetic field that lights up a 150-light-year X-ray cloud!",
    },
  },
  {
    slug: "christmas-tree",
    name: "Christmas Tree Cluster",
    subtitle: "NGC 2264 · Sparkling Star Nursery",
    category: "Star Cluster",
    distanceLightYears: "2,500 light-years",
    constellation: "Monoceros",
    difficulty: "Beginner",
    summary:
      "A festive cluster of baby stars only 1 to 5 million years old, rotated and color-mapped from real NASA Chandra X-ray, optical, and infrared data so it glows like a cosmic Christmas tree.",
    scienceStory:
      "NGC 2264 is a stellar nursery inside our Milky Way where hundreds of young stars are still forming. Astronomers combined three kinds of light: infrared reveals foreground and background stars, optical light traces billowing green gas clouds like pine needles, and NASA's Chandra X-ray Observatory catches volatile baby stars sparkling like blue and white holiday lights.",
    nasaCredit:
      "X-ray: NASA/CXC/SAO; Optical: T.A. Rector (NRAO/AUI/NSF & NOIRLab/NSF/AURA) & B.A. Wolpa (NOIRLab/NSF/AURA); Infrared: NASA/NSF/IPAC/CalTech/Univ. of Massachusetts; Image Processing: NASA/CXC/SAO/L. Frattare & J. Major",
    nasaImageUrl: "data/christmas-tree/nasa.jpg",
    bands: {
      low: {
        label: "Infrared (2MASS)",
        energyRange: "1.2–2.2 μm",
        imageUrl: "data/christmas-tree/low.png",
        defaultColor: "#f59e0b",
        defaultBlack: 8,
        defaultGamma: 1.15,
        defaultWhite: 235,
        meaning: "Foreground and background stars peeking through dusty space in infrared light.",
      },
      medium: {
        label: "Optical (WIYN)",
        energyRange: "Visible Light",
        imageUrl: "data/christmas-tree/med.png",
        defaultColor: "#22c55e",
        defaultBlack: 4,
        defaultGamma: 1.45,
        defaultWhite: 215,
        meaning: "Glowing hydrogen gas clouds that form the emerald 'pine needles' of the tree.",
      },
      high: {
        label: "X-Ray (Chandra)",
        energyRange: "0.5–7.0 keV",
        imageUrl: "data/christmas-tree/high.png",
        defaultColor: "#38bdf8",
        defaultBlack: 2,
        defaultGamma: 1.85,
        defaultWhite: 195,
        meaning: "Volatile baby stars only 1–5 million years old flaring brightly in high-energy X-rays.",
      },
    },
    hotspots: [
      {
        id: "tree-crown",
        x: 46,
        y: 26,
        title: "Tree-Top Star Nursery",
        energyType: "X-Ray & Optical",
        description:
          "A dense cluster of newborn stars near the crown of the tree blasting X-rays and sculpting the surrounding gas.",
      },
      {
        id: "tree-ornaments",
        x: 38,
        y: 39,
        title: "Sparkling X-Ray Lights",
        energyType: "Chandra X-Ray (Blue)",
        description:
          "Young stars undergo huge magnetic flares that make them twinkle in X-ray light — like cosmic holiday ornaments!",
      },
      {
        id: "tree-needles",
        x: 52,
        y: 58,
        title: "Emerald Pine-Needle Gas",
        energyType: "Optical Light (Green)",
        description:
          "Vast clouds of interstellar gas heated by bright cluster stars give NGC 2264 its unmistakable evergreen silhouette.",
      },
    ],
    missionSteps: [
      {
        stepNumber: 1,
        title: "Reveal All 3 Telescope Layers",
        tip: "Right now you only see the raw Infrared starfield. Switch on the Optical (Middle) and Chandra X-Ray (High) bands to bring out the tree and its sparkling stars!",
        targetAction: "Turn on Optical & X-Ray bands",
      },
      {
        stepNumber: 2,
        title: "Brighten the Tree & Stars",
        tip: "Select the Optical and X-Ray bands and raise Gamma so the pine-needle gas and faint young X-ray stars pop out of the dark sky.",
        targetAction: "Adjust Levels",
      },
      {
        stepNumber: 3,
        title: "Soften the Nebula Glow",
        tip: "Add gentle Smoothing (0.5–1.5) to give the gas clouds a soft glow while keeping the X-ray stars crisp.",
        targetAction: "Adjust Smoothing",
      },
      {
        stepNumber: 4,
        title: "Light Up the Christmas Tree",
        tip: "Turn on False Color! Watch the Optical gas turn emerald green and the Chandra X-ray stars sparkle icy blue.",
        targetAction: "Apply False Color",
      },
      {
        stepNumber: 5,
        title: "Compare with NASA & Save",
        tip: "Slide the Compare view against NASA's official NGC 2264 composite, pass the quick quiz, and save your cosmic tree!",
        targetAction: "Compare & Save",
      },
    ],
    quizQuestion: {
      prompt: "In NASA's Christmas Tree Cluster (NGC 2264) image, what do the sparkling blue and white Chandra X-ray lights represent?",
      options: [
        "Icy comets orbiting our Sun",
        "Young, energetic baby stars flaring with X-rays",
        "Distant spiral galaxies behind the Milky Way",
        "Satellites passing in front of the telescope",
      ],
      correctIndex: 1,
      explanation:
        "Those sparkling blue and white lights are young stars (only 1 to 5 million years old) with powerful magnetic flares detected by NASA's Chandra X-ray Observatory!",
    },
  },
];

export function findTargetBySlug(slug: string): CosmicTarget | undefined {
  return COSMIC_TARGETS.find((t) => t.slug === slug);
}
