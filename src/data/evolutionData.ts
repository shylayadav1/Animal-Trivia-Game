export type ChapterId = 1 | 2 | 3 | 4;

export type CatalystCategory = 'environment' | 'trait' | 'event';

export type DietBadge =
  | 'Filter Feeder'
  | 'Herbivore'
  | 'Carnivore'
  | 'Omnivore'
  | 'Sunlight / Nutrients';

export interface ChapterInfo {
  id: ChapterId;
  title: string;
  subtitle: string;
  eraLabel: string;
  unlockRequirementLabel: string;
}

export interface Organism {
  id: string;
  chapter: ChapterId;
  parentId: string | null;
  explorer: {
    name: string;
    tagline: string;
    sizeComparison: string;
    diet: DietBadge;
    habitat: string;
    story: string;
  };
  scientist: {
    cladeName: string;
    epochAndMa: string;
    synapomorphy: string;
    scienceCheck: string;
  };
}

export interface Catalyst {
  id: string;
  name: string;
  category: CatalystCategory;
  chapter: ChapterId;
  explorerHint: string;
  scientistNote: string;
}

export interface EvolutionRecipe {
  id: string;
  organismId: string;
  catalystId: string;
  resultId: string;
  riddleHint: string;
}

export interface SamePairRecipe {
  id: string;
  inputId: string;
  inputKind: 'organism' | 'catalyst';
  resultId: string;
  resultKind: 'organism' | 'catalyst';
  riddleHint: string;
}

export interface EvolutionQuest {
  id: string;
  title: string;
  description: string;
  targetOrganismIds: string[];
  sparkReward: number;
}

export const CHAPTERS: ChapterInfo[] = [
  {
    id: 1,
    title: 'Chapter 1: Ancient Oceans',
    subtitle: 'From microscopic cells to jawed, lobe-finned swimmers',
    eraLabel: 'Precambrian – Devonian',
    unlockRequirementLabel: 'Starting Era',
  },
  {
    id: 2,
    title: 'Chapter 2: Conquering Land',
    subtitle: 'Fins become legs, eggs get shells, and dinosaurs take flight',
    eraLabel: 'Late Devonian – Cretaceous',
    unlockRequirementLabel: 'Discover 7 Ancient Ocean species to unlock Shallow Swamp',
  },
  {
    id: 3,
    title: 'Chapter 3: The Asteroid & Rise of Mammals',
    subtitle: 'After 66 Ma, tiny survivors inherit the Earth',
    eraLabel: 'Paleogene – Pleistocene',
    unlockRequirementLabel: 'Discover 8 Chapter 2 species to unlock Asteroid Strike',
  },
  {
    id: 4,
    title: 'Chapter 4: Modern Marvels & Deep Branches',
    subtitle: 'Whales return to the sea, bats take the sky, and hominins stand upright',
    eraLabel: 'Neogene – Present',
    unlockRequirementLabel: 'Discover 6 Chapter 3 species to unlock final traits',
  },
];

export const ORGANISMS: Organism[] = [
  // ================= CHAPTER 1: ANCIENT OCEANS =================
  {
    id: 'single-cell',
    chapter: 1,
    parentId: null,
    explorer: {
      name: 'Single Cell',
      tagline: 'Where every animal family tree begins',
      sizeComparison: 'Smaller than a speck of dust',
      diet: 'Sunlight / Nutrients',
      habitat: 'Ancient Seas',
      story:
        'Over three billion years ago, tiny microscopic cells floated through warm primordial oceans. Every fish, dinosaur, bird, and human on Earth shares a single-celled ancestor from these early waters.',
    },
    scientist: {
      cladeName: 'Opisthokonta (Basal Eukaryote)',
      epochAndMa: 'Proterozoic • ~1,000 Ma',
      synapomorphy: 'Membrane-bound nucleus and single posterior flagellum',
      scienceCheck:
        'Molecular clocks and choanoflagellate comparisons confirm animals evolved from single-celled aquatic protists.',
    },
  },
  {
    id: 'sea-sponge',
    chapter: 1,
    parentId: 'single-cell',
    explorer: {
      name: 'Sea Sponge',
      tagline: 'First team of cells working together',
      sizeComparison: 'Size of a loaf of bread',
      diet: 'Filter Feeder',
      habitat: 'Warm Ocean',
      story:
        'Cells teamed up in warm oceans to build porous bodies that pump seawater for food. Sponges are the earliest-branching animals alive today, with no brains or muscles yet!',
    },
    scientist: {
      cladeName: 'Porifera',
      epochAndMa: 'Cryogenian – Ediacaran • ~650 Ma',
      synapomorphy: 'Aquiferous canal system lined with collar cells (choanocytes)',
      scienceCheck:
        'Fossil biomarkers and sponge spicules place Porifera near the base of Metazoa.',
    },
  },
  {
    id: 'jellyfish',
    chapter: 1,
    parentId: 'single-cell',
    explorer: {
      name: 'Jellyfish',
      tagline: 'Drifting bells with stinging tentacles',
      sizeComparison: 'Size of a dinner plate',
      diet: 'Carnivore',
      habitat: 'Warm Ocean',
      story:
        'By evolving stinging cells and a simple nerve net, jellyfish became the ocean\'s first active hunters. Their wheel-shaped bodies can sense light and drift gracefully with currents.',
    },
    scientist: {
      cladeName: 'Cnidaria (Medusozoa)',
      epochAndMa: 'Ediacaran – Cambrian • ~580 Ma',
      synapomorphy: 'Cnidocytes (stinging nematocysts) and radial symmetry',
      scienceCheck:
        'Exceptionally preserved Cambrian medusae show jellyfish body plans stayed stable for over 500 million years.',
    },
  },
  {
    id: 'coral-colony',
    chapter: 1,
    parentId: 'jellyfish',
    explorer: {
      name: 'Coral Colony',
      tagline: 'Thousands of tiny jellyfish cousins building underwater cities',
      sizeComparison: 'From a boulder to reefs visible from space',
      diet: 'Filter Feeder',
      habitat: 'Warm Ocean',
      story:
        'Close cousins to jellyfish settled onto sunlit rocks and teamed up by the thousands! Together, tiny coral polyps build stone skeletons that shelter a quarter of all ocean fish.',
    },
    scientist: {
      cladeName: 'Cnidaria · Anthozoa (Scleractinia)',
      epochAndMa: 'Ordovician – Present • ~460 Ma',
      synapomorphy: 'Colonial calcium-carbonate corallite skeletons',
      scienceCheck:
        'Colonial anthozoans form massive bioconstructed reef ecosystems observable in Paleozoic limestone strata.',
    },
  },
  {
    id: 'flatworm',
    chapter: 1,
    parentId: 'sea-sponge',
    explorer: {
      name: 'Flatworm',
      tagline: 'First animal with a front, back, left, and right',
      sizeComparison: 'Size of a fingernail',
      diet: 'Carnivore',
      habitat: 'Seafloor Mud',
      story:
        'Instead of floating in circles like jellyfish, flatworms evolved a clear head and tail so they could crawl forward on purpose. Putting eyespots at the front let them steer toward food!',
    },
    scientist: {
      cladeName: 'Bilateria (Platyhelminthes)',
      epochAndMa: 'Ediacaran • ~555 Ma',
      synapomorphy: 'Bilateral symmetry, cephalization, and three germ layers',
      scienceCheck:
        'Ediacaran trace fossils like Ikaria wariootia preserve tiny worm burrows showing directed forward movement.',
    },
  },
  {
    id: 'trilobite',
    chapter: 1,
    parentId: 'flatworm',
    explorer: {
      name: 'Trilobite',
      tagline: 'Armored crawlers of the Cambrian Explosion',
      sizeComparison: 'Size of your hand (some up to a dinner tray)',
      diet: 'Omnivore',
      habitat: 'Cambrian Reefs',
      story:
        'With tough jointed armor and crystal compound eyes, trilobites ruled ancient seafloors for 270 million years. They could even curl up into a tight armored ball like giant sea pillbugs!',
    },
    scientist: {
      cladeName: 'Arthropoda · Trilobita',
      epochAndMa: 'Early Cambrian • 521 Ma',
      synapomorphy: 'Three-lobed calcified exoskeleton and calcite-lens compound eyes',
      scienceCheck:
        'Over 20,000 fossil trilobite species document rapid Cambrian diversification before their Permian extinction.',
    },
  },
  {
    id: 'horseshoe-crab',
    chapter: 1,
    parentId: 'trilobite',
    explorer: {
      name: 'Horseshoe Crab',
      tagline: 'Armored ocean survivor older than dinosaurs',
      sizeComparison: 'Size of a bicycle helmet',
      diet: 'Omnivore',
      habitat: 'Sandy Shallows',
      story:
        'Close cousins to spiders and scorpions, horseshoe crabs kept their dome shells and blue copper-based blood across hundreds of millions of years. Every spring they still crawl onto beaches to lay eggs.',
    },
    scientist: {
      cladeName: 'Chelicerata · Xiphosura',
      epochAndMa: 'Late Ordovician • ~445 Ma',
      synapomorphy: 'Horseshoe-shaped prosoma, book gills, and spike telson',
      scienceCheck:
        'Ordovician fossils like Lunataspis aurora closely match modern Limulus polyphemus anatomy.',
    },
  },
  {
    id: 'jawless-fish',
    chapter: 1,
    parentId: 'flatworm',
    explorer: {
      name: 'Jawless Fish',
      tagline: 'First swimmers with a flexible backbone',
      sizeComparison: 'Size of a thumb',
      diet: 'Filter Feeder',
      habitat: 'Ancient Seas',
      story:
        'A stiff rod along the back gave early fish the power to wiggle swiftly away from predators. Without jaws yet, they sucked up tiny particles from muddy water.',
    },
    scientist: {
      cladeName: 'Vertebrata (Agnatha)',
      epochAndMa: 'Early Cambrian • 518 Ma',
      synapomorphy: 'Notochord, segmented myomeres, and cartilaginous cranium',
      scienceCheck:
        'Chengjiang fossils of Haikouichthys and Myllokunmingia preserve the oldest known vertebrate heads and gill slits.',
    },
  },
  {
    id: 'armored-fish',
    chapter: 1,
    parentId: 'jawless-fish',
    explorer: {
      name: 'Armored Fish (Placoderm)',
      tagline: 'First predators with hinged jaws and bone armor',
      sizeComparison: 'Size of a kayak (up to a school bus for Dunkleosteus)',
      diet: 'Carnivore',
      habitat: 'Devonian Seas',
      story:
        'Front gill arches evolved into hinged jaws, turning gentle filter feeders into chomping ocean hunters. Heavy bony plates shielded their heads like medieval knights.',
    },
    scientist: {
      cladeName: 'Gnathostomata · Placodermi',
      epochAndMa: 'Silurian – Devonian • ~420 Ma',
      synapomorphy: 'Articulated jaws derived from anterior pharyngeal arches',
      scienceCheck:
        'Fossil placoderms such as Entelognathus and Dunkleosteus reveal the earliest true gnathostome jaw bones.',
    },
  },
  {
    id: 'lobe-finned-fish',
    chapter: 1,
    parentId: 'armored-fish',
    explorer: {
      name: 'Lobe-Finned Fish',
      tagline: 'Sturdy muscular fins built on real arm bones',
      sizeComparison: 'Size of a golden retriever',
      diet: 'Carnivore',
      habitat: 'Devonian Lagoons',
      story:
        'Unlike thin ray-finned fish, lobe-finned fish grew thick muscular fins supported by a single upper bone and paired lower bones. Those exact bone patterns live on inside your arms and legs today!',
    },
    scientist: {
      cladeName: 'Sarcopterygii',
      epochAndMa: 'Early Devonian • ~410 Ma',
      synapomorphy: 'Monobasal fleshy lobed fins with humerus/femur homologs',
      scienceCheck:
        'Devonian Eusthenopteron fossils preserve the classic "one bone, two bones, lots of bones" limb blueprint.',
    },
  },
  {
    id: 'coelacanth',
    chapter: 1,
    parentId: 'lobe-finned-fish',
    explorer: {
      name: 'Coelacanth',
      tagline: 'Deep-sea "living fossil" thought extinct for 66 million years',
      sizeComparison: 'Size of a human',
      diet: 'Carnivore',
      habitat: 'Deep Ocean Caves',
      story:
        'Scientists only knew coelacanths from ancient rock fossils until a fishing boat hauled up a live blue one in 1938! They paddle slowly through deep dark caves using alternating paired fins.',
    },
    scientist: {
      cladeName: 'Actinistia · Latimeria',
      epochAndMa: 'Devonian – Present • ~400 Ma',
      synapomorphy: 'Intracranial joint and three-lobed diphycercal tail',
      scienceCheck:
        'Rediscovered off South Africa in 1938, Latimeria shares lobed fin anatomy with Paleozoic sarcopterygians.',
    },
  },

  // ================= CHAPTER 2: CONQUERING LAND =================
  {
    id: 'tiktaalik',
    chapter: 2,
    parentId: 'lobe-finned-fish',
    explorer: {
      name: 'Tiktaalik',
      tagline: 'The "fishapod" that did push-ups in shallow swamps',
      sizeComparison: 'Size of an alligator',
      diet: 'Carnivore',
      habitat: 'Shallow Swamp',
      story:
        'With a flat crocodile-like head, a real bending neck, and wrist bones inside its fins, Tiktaalik could prop itself up in muddy shallows. It bridges the gap between swimming fish and walking land animals!',
    },
    scientist: {
      cladeName: 'Tetrapodomorpha · Elpistostegalia',
      epochAndMa: 'Late Devonian • 375 Ma',
      synapomorphy: 'Free neck (loss of opercular bones) and weight-bearing wrist joints',
      scienceCheck:
        'Discovered in Arctic Canada in 2004 by predicting exact 375 Ma river-delta rock layers.',
    },
  },
  {
    id: 'early-amphibian',
    chapter: 2,
    parentId: 'tiktaalik',
    explorer: {
      name: 'Early Amphibian (Ichthyostega)',
      tagline: 'First four-legged vertebrates exploring mossy shores',
      sizeComparison: 'Size of a Labrador retriever',
      diet: 'Carnivore',
      habitat: 'Swampy Forests',
      story:
        'With lungs for breathing air and four sturdy legs with toes, early amphibians crawled out of swampy pools onto land. Still, just like modern frogs, they had to return to water to lay soft jelly eggs.',
    },
    scientist: {
      cladeName: 'Stegocephalia · Ichthyostega',
      epochAndMa: 'Late Devonian • 365 Ma',
      synapomorphy: 'True dactyly (digits on limbs) and weight-bearing pelvic girdle',
      scienceCheck:
        'Greenland fossils show Ichthyostega possessed seven-toed hind feet alongside a fish-like tail fin.',
    },
  },
  {
    id: 'first-reptile',
    chapter: 2,
    parentId: 'early-amphibian',
    explorer: {
      name: 'First Reptile (Hylonomus)',
      tagline: 'Hard-shelled eggs unlock dry continents',
      sizeComparison: 'Size of a gecko',
      diet: 'Carnivore',
      habitat: 'Dry Forests',
      story:
        'By evolving a watertight egg with its own built-in pond inside, the first reptiles no longer needed swamps to raise babies. That breakthrough let vertebrates spread deep into dry forests and deserts!',
    },
    scientist: {
      cladeName: 'Amniota · Sauropsida (Hylonomus)',
      epochAndMa: 'Late Carboniferous • 312 Ma',
      synapomorphy: 'Amniotic egg with protective shell and keratinized scales',
      scienceCheck:
        'Fossilized inside hollow lycopod tree stumps at Joggins, Nova Scotia—the oldest confirmed reptile.',
    },
  },
  {
    id: 'dimetrodon',
    chapter: 2,
    parentId: 'first-reptile',
    explorer: {
      name: 'Dimetrodon',
      tagline: 'Sail-backed cousin closer to mammals than dinosaurs',
      sizeComparison: 'Size of a pickup truck',
      diet: 'Carnivore',
      habitat: 'Permian Floodplains',
      story:
        'Though often sold in dinosaur toy packs, Dimetrodon lived 40 million years before dinosaurs and had a single mammal-style skull opening behind its eye. Its towering back sail helped warm up or show off!',
    },
    scientist: {
      cladeName: 'Synapsida · Sphenacodontidae',
      epochAndMa: 'Early Permian • ~295–272 Ma',
      synapomorphy: 'Single lower temporal fenestra and differentiated teeth',
      scienceCheck:
        'Dimetrodon belongs to Synapsida, making it a stem-mammal relative rather than a dinosaur.',
    },
  },
  {
    id: 'ichthyosaur',
    chapter: 2,
    parentId: 'first-reptile',
    explorer: {
      name: 'Ichthyosaur',
      tagline: 'Land reptiles that evolved back into dolphin-shaped swimmers',
      sizeComparison: 'Size of a dolphin (giants up to a whale)',
      diet: 'Carnivore',
      habitat: 'Mesozoic Oceans',
      story:
        'Millions of years before whales existed, reptiles called ichthyosaurs returned to the open sea. Their legs became sleek paddles, and they even gave birth to live babies underwater!',
    },
    scientist: {
      cladeName: 'Ichthyosauria',
      epochAndMa: 'Early Triassic – Cretaceous • ~250–90 Ma',
      synapomorphy: 'Hydrodynamic fusiform body, dorsal fin, and viviparity',
      scienceCheck:
        'Convergent evolution shaped ichthyosaurs almost identically to dolphins; fossils preserve embryos inside mothers.',
    },
  },
  {
    id: 'early-archosaur',
    chapter: 2,
    parentId: 'first-reptile',
    explorer: {
      name: 'Early Archosaur',
      tagline: 'Upright-legged ancestor of crocodiles and dinosaurs',
      sizeComparison: 'Size of a coyote',
      diet: 'Carnivore',
      habitat: 'Triassic Plains',
      story:
        'Instead of sprawling out sideways like lizards, archosaurs tucked their legs straight underneath their bodies for faster running. From this single group sprouted crocodiles, pterosaurs, and every dinosaur!',
    },
    scientist: {
      cladeName: 'Archosauria',
      epochAndMa: 'Early Triassic • ~250 Ma',
      synapomorphy: 'Antorbital fenestra, socketed teeth, and upright ankle hinge',
      scienceCheck:
        'Triassic archosaurs rapidly radiated after the end-Permian extinction into croc-line and bird-line branches.',
    },
  },
  {
    id: 'pterosaur',
    chapter: 2,
    parentId: 'early-archosaur',
    explorer: {
      name: 'Pterosaur',
      tagline: 'First backboned animals to fly with skin wings',
      sizeComparison: 'From sparrow-sized to giraffe-tall',
      diet: 'Carnivore',
      habitat: 'Coastal Skies',
      story:
        'Pterosaurs stretched one super-long pinky finger to support a leathery wing membrane—soaring over oceans long before birds appeared. They were flying reptile cousins of dinosaurs, not dinosaurs themselves!',
    },
    scientist: {
      cladeName: 'Pterosauria (Avemetatarsalia)',
      epochAndMa: 'Late Triassic – Cretaceous • ~228–66 Ma',
      synapomorphy: 'Hyper-elongated fourth manual digit supporting patagium wing',
      scienceCheck:
        'Hollow air-filled bones and pycnofiber fuzz show pterosaurs were warm-blooded active flyers.',
    },
  },
  {
    id: 'theropod-dinosaur',
    chapter: 2,
    parentId: 'early-archosaur',
    explorer: {
      name: 'Theropod Dinosaur',
      tagline: 'Swift two-legged hunters like Velociraptor and T. rex',
      sizeComparison: 'From turkey-sized to 40-foot giants',
      diet: 'Carnivore',
      habitat: 'Mesozoic Woodlands',
      story:
        'Walking upright on two hollow-boned legs freed theropods\' front arms for grasping prey. Many theropods grew fluffy proto-feathers for warmth long before any dinosaur ever flew.',
    },
    scientist: {
      cladeName: 'Dinosauria · Theropoda',
      epochAndMa: 'Late Triassic – Present • ~230 Ma',
      synapomorphy: 'Hollow pneumatic bones, furcula (wishbone), and tridactyl pes',
      scienceCheck:
        'Fossil beds in Liaoning preserve downy feathers on non-avian theropods like Sinosauropteryx.',
    },
  },
  {
    id: 'ornithischian-dinosaur',
    chapter: 2,
    parentId: 'early-archosaur',
    explorer: {
      name: 'Stegosaurus / Triceratops',
      tagline: 'Armored plant-eating dinosaurs with plates, horns, and beaks',
      sizeComparison: 'Size of a city bus',
      diet: 'Herbivore',
      habitat: 'Fern Prairies',
      story:
        'While theropods hunted on two legs, plant-eating dinosaurs evolved cropping beaks, spiky tails, bony shields, and triple horns to defend against giants like Allosaurus and T. rex.',
    },
    scientist: {
      cladeName: 'Dinosauria · Ornithischia',
      epochAndMa: 'Jurassic – Cretaceous • ~200–66 Ma',
      synapomorphy: 'Predentary beak bone and backward-pointing pubis',
      scienceCheck:
        'Dental batteries and armor osteoderms show specialized herbivory and predator deterrence.',
    },
  },
  {
    id: 'archaeopteryx',
    chapter: 2,
    parentId: 'theropod-dinosaur',
    explorer: {
      name: 'Archaeopteryx',
      tagline: '150-million-year-old feathered dinosaur taking wing',
      sizeComparison: 'Size of a crow',
      diet: 'Carnivore',
      habitat: 'Jurassic Islands',
      story:
        'Discovered just two years after Darwin\'s book, Archaeopteryx had asymmetric flight feathers like a modern bird—alongside dinosaur teeth, wing claws, and a long bony tail!',
    },
    scientist: {
      cladeName: 'Avialae · Archaeopteryx',
      epochAndMa: 'Late Jurassic • 150 Ma',
      synapomorphy: 'Asymmetric flight remiges combined with toothed jaws and bony tail',
      scienceCheck:
        'Solnhofen limestone fossils preserve feather impressions down to individual barbules.',
    },
  },
  {
    id: 'cynodont',
    chapter: 2,
    parentId: 'dimetrodon',
    explorer: {
      name: 'Cynodont (Proto-Mammal)',
      tagline: 'Warm-blooded burrowers with whiskers and chewing teeth',
      sizeComparison: 'Size of a house cat',
      diet: 'Carnivore',
      habitat: 'Triassic Burrows',
      story:
        'Cynodonts evolved a roof inside their mouth so they could breathe while chewing food—a huge boost for warm-blooded energy! Tiny pits on their snouts even suggest they grew whiskers.',
    },
    scientist: {
      cladeName: 'Cynodontia (Thrinaxodon)',
      epochAndMa: 'Late Permian – Triassic • ~260–200 Ma',
      synapomorphy: 'Secondary bony palate, enlarged dentary, and lumbar rib reduction',
      scienceCheck:
        'Transitional jaw joints in cynodont fossils document how reptile jaw bones migrated into the mammal middle ear.',
    },
  },
  {
    id: 'early-burrowing-mammal',
    chapter: 2,
    parentId: 'cynodont',
    explorer: {
      name: 'Early Burrowing Mammal',
      tagline: 'Clever nocturnal survivors hiding under dinosaur feet',
      sizeComparison: 'Size of a mouse or chipmunk',
      diet: 'Omnivore',
      habitat: 'Nocturnal Forest',
      story:
        'For over 150 million years while giant dinosaurs ruled the day, tiny furry mammals hunted bugs at night. Big ears, sharp noses, and warm fur helped them thrive in dark burrows!',
    },
    scientist: {
      cladeName: 'Mammaliaformes (Morganucodon)',
      epochAndMa: 'Late Triassic – Jurassic • ~205 Ma',
      synapomorphy: 'Three-ossicle middle ear, diphyodont teeth, and lactation',
      scienceCheck:
        'Jurassic fossils like Juramaia and Castorocauda reveal early mammal fur and diverse ecological niches.',
    },
  },

  // ================= CHAPTER 3: ASTEROID & RISE OF MAMMALS =================
  {
    id: 'fossil-hall',
    chapter: 3,
    parentId: 'theropod-dinosaur',
    explorer: {
      name: 'Fossil Ammonite & T-Rex Skeleton',
      tagline: 'Stone time capsules from the 66-million-year-old asteroid layer',
      sizeComparison: '40-foot skeletons preserved in stone',
      diet: 'Carnivore',
      habitat: 'Fossil Layer (K-Pg)',
      story:
        'When a city-sized asteroid struck Yucatan 66 million years ago, wildfires and dark skies wiped out all non-bird dinosaurs and ocean ammonites. Their bones and shells turned into fossils that teach us Earth\'s story!',
    },
    scientist: {
      cladeName: 'K-Pg Extinction Horizon (Iridium Anomaly)',
      epochAndMa: 'End-Cretaceous • 66.0 Ma',
      synapomorphy: 'Global iridium-rich clay boundary marking mass extinction',
      scienceCheck:
        'No non-avian dinosaur or ammonite fossils occur above the 66 Ma Chicxulub impact layer.',
    },
  },
  {
    id: 'cenozoic-mammal-boom',
    chapter: 3,
    parentId: 'early-burrowing-mammal',
    explorer: {
      name: 'Cenozoic Mammal Boom',
      tagline: 'With giant dinosaurs gone, mammals grow big and branch fast',
      sizeComparison: 'From badger-sized to bear-sized',
      diet: 'Omnivore',
      habitat: 'Recovered Forests',
      story:
        'Within a few million years after the asteroid impact, mammals stepped out of their burrows and grew from mouse-sized to cow-sized. Empty forests, plains, and coasts sparked an explosion of new mammal shapes!',
    },
    scientist: {
      cladeName: 'Placentalia (Adaptive Radiation)',
      epochAndMa: 'Paleocene • 66–56 Ma',
      synapomorphy: 'Chorioallantoic placenta and rapid body-mass diversification',
      scienceCheck:
        'Corral Bluffs fossils in Colorado show mammal body size tripled within 700,000 years post-impact.',
    },
  },
  {
    id: 'early-primate',
    chapter: 3,
    parentId: 'cenozoic-mammal-boom',
    explorer: {
      name: 'Early Primate',
      tagline: 'Grasping hands and 3D vision built for treetop leaps',
      sizeComparison: 'Size of a squirrel',
      diet: 'Omnivore',
      habitat: 'Eocene Treetops',
      story:
        'Living high in leafy canopies favored flat fingernails instead of claws and forward-facing eyes to judge branch distances. Every monkey, ape, and human traces back to nimble tree-dwelling pioneers!',
    },
    scientist: {
      cladeName: 'Euprimates (Notharctus / Teilhardina)',
      epochAndMa: 'Early Eocene • 56 Ma',
      synapomorphy: 'Opposable hallux/pollex, flat nails, and convergent orbits',
      scienceCheck:
        'Postorbital bar skulls and grasping toe bones appear simultaneously across warm Eocene rainforests.',
    },
  },
  {
    id: 'pakicetus',
    chapter: 3,
    parentId: 'cenozoic-mammal-boom',
    explorer: {
      name: 'Pakicetus (Land Whale Ancestor)',
      tagline: 'Wolf-sized hoofed mammal wading along ancient rivers',
      sizeComparison: 'Size of a medium dog',
      diet: 'Carnivore',
      habitat: 'Ancient Riverbanks',
      story:
        'Believe it or not, whales started out as four-legged hoofed land mammals hunting fish near riverbanks! A special snail-shaped ear bone inside Pakicetus\'s skull matches only one living group: whales and dolphins.',
    },
    scientist: {
      cladeName: 'Cetacea · Pakicetidae',
      epochAndMa: 'Early Eocene • ~50 Ma',
      synapomorphy: 'Dense involucrum tympanic bulla and artiodactyl double-pulley ankle',
      scienceCheck:
        'Pakicetus fossils preserve both whale-specific inner-ear bone density and even-toed hoofed ankle bones.',
    },
  },
  {
    id: 'ambulocetus',
    chapter: 3,
    parentId: 'pakicetus',
    explorer: {
      name: 'Ambulocetus ("Walking Whale")',
      tagline: 'Webbed-footed swimmer that ambushed prey like a crocodile',
      sizeComparison: 'Size of a saltwater crocodile',
      diet: 'Carnivore',
      habitat: 'Shallow Coastal Seas',
      story:
        'Ambulocetus spent half its life walking awkwardly on webbed feet and half paddling through coastal bays with an undulating spine. Its nostrils were already shifting slightly upward on its snout.',
    },
    scientist: {
      cladeName: 'Cetacea · Ambulocetidae',
      epochAndMa: 'Early–Middle Eocene • ~48 Ma',
      synapomorphy: 'Enlarged paddle-like hind feet and flexible lumbar spine',
      scienceCheck:
        'Oxygen isotopes in Ambulocetus teeth record movement between freshwater rivers and salty coastal seas.',
    },
  },
  {
    id: 'early-carnivoran',
    chapter: 3,
    parentId: 'cenozoic-mammal-boom',
    explorer: {
      name: 'Early Carnivoran',
      tagline: 'Tree-climbing meat-eater with scissor-like slicing teeth',
      sizeComparison: 'Size of a pine marten',
      diet: 'Carnivore',
      habitat: 'Eocene Woodlands',
      story:
        'Specialized back teeth worked like sharp kitchen shears for slicing meat, launching the entire Carnivora family. From humble ancestors like Miacis branched all cats, dogs, bears, seals, and otters!',
    },
    scientist: {
      cladeName: 'Carnivoramorpha (Miacis)',
      epochAndMa: 'Paleocene – Eocene • ~55 Ma',
      synapomorphy: 'Carnassial shear pair (P4 upper premolar and m1 lower molar)',
      scienceCheck:
        'Retractable semi-arboreal claws and carnassial teeth mark the split into cat-like and dog-like clades.',
    },
  },
  {
    id: 'saber-toothed-cat',
    chapter: 3,
    parentId: 'early-carnivoran',
    explorer: {
      name: 'Saber-Toothed Cat (Smilodon)',
      tagline: 'Stocky Ice Age ambush hunter with 7-inch canine blades',
      sizeComparison: 'Heavy as a grizzly bear, shaped like a muscular lion',
      diet: 'Carnivore',
      habitat: 'Ice Age Grasslands',
      story:
        'Smilodon didn\'t chase prey over long miles like cheetahs—it used bear-like front paws to pin down bison and deliver a precise bite with curved saber teeth. Thousands of fossils survive in the La Brea Tar Pits!',
    },
    scientist: {
      cladeName: 'Felidae · Machairodontinae (Smilodon)',
      epochAndMa: 'Pleistocene • 2.5 Ma – 10,000 yrs ago',
      synapomorphy: 'Hypertrophied serrated upper canines and 120° jaw gape',
      scienceCheck:
        'Healed fractures in La Brea Smilodon skeletons suggest pack cooperation while recovering from injuries.',
    },
  },
  {
    id: 'woolly-mammoth',
    chapter: 3,
    parentId: 'cenozoic-mammal-boom',
    explorer: {
      name: 'Woolly Mammoth',
      tagline: 'Shaggy Ice Age cousin of Asian elephants with curved tusks',
      sizeComparison: 'Tall as a double-decker bus',
      diet: 'Herbivore',
      habitat: 'Frozen Tundra',
      story:
        'Tiny frost-proof ears, thick fat layers, and long shaggy coats let mammoths graze icy grasslands right alongside early humans. Their giant curved tusks swept snow off winter grass!',
    },
    scientist: {
      cladeName: 'Proboscidea · Mammuthus primigenius',
      epochAndMa: 'Pleistocene – Holocene • ~400,000 – 4,000 yrs ago',
      synapomorphy: 'High-crowned ridged molars and dense double-layer pelage',
      scienceCheck:
        'Permafrost mummies and ancient DNA confirm woolly mammoths are closer to Asian elephants than African elephants.',
    },
  },

  // ================= CHAPTER 4: MODERN MARVELS & DEEP BRANCHES =================
  {
    id: 'modern-birds',
    chapter: 4,
    parentId: 'archaeopteryx',
    explorer: {
      name: 'Modern Birds',
      tagline: 'Living dinosaurs that conquered every sky, forest, and sea',
      sizeComparison: 'From hummingbird-sized to 9-foot ostriches',
      diet: 'Omnivore',
      habitat: 'Every Continent',
      story:
        'Toothless beaks and fast-growing eggs helped avian dinosaurs survive the asteroid winter when their giant cousins vanished. Every sparrow, eagle, and penguin today is literally a living dinosaur!',
    },
    scientist: {
      cladeName: 'Aves (Neornithes)',
      epochAndMa: 'Late Cretaceous – Present • ~70 Ma',
      synapomorphy: 'Toothless keratinous beak, fused pygostyle, and keeled sternum',
      scienceCheck:
        'Fossils like Vegavis and Asteriornis prove crown-group birds existed before the 66 Ma extinction.',
    },
  },
  {
    id: 'modern-whale',
    chapter: 4,
    parentId: 'ambulocetus',
    explorer: {
      name: 'Modern Whale (Blue Whale)',
      tagline: 'Largest animal ever to live—born from a land-walking ancestor',
      sizeComparison: 'Long as three school buses end to end',
      diet: 'Filter Feeder',
      habitat: 'Deep Ocean',
      story:
        'Over 50 million years, whale front legs reshaped into flippers, nostrils slid onto the top of the head as blowholes, and tiny hip bones stayed hidden inside as clues to their walking past.',
    },
    scientist: {
      cladeName: 'Cetacea · Mysticeti (Balaenoptera musculus)',
      epochAndMa: 'Oligocene – Present • ~34 Ma – Present',
      synapomorphy: 'Telescoped cranial blowhole, tail flukes, and vestigial pelvis',
      scienceCheck:
        'Modern baleen whales still grow hind-limb buds briefly as embryos—evidence of four-legged ancestors.',
    },
  },
  {
    id: 'sea-turtle',
    chapter: 4,
    parentId: 'first-reptile',
    explorer: {
      name: 'Sea Turtle',
      tagline: 'Ocean-crossing reptiles wrapped in fused rib armor',
      sizeComparison: 'Size of a kitchen table',
      diet: 'Omnivore',
      habitat: 'Tropical Oceans',
      story:
        'Turtle shells aren\'t backpacks—they are the turtle\'s own broadened ribs and spine fused together! Sea turtles flatten their shells and turn front legs into sleek flippers to migrate thousands of miles.',
    },
    scientist: {
      cladeName: 'Testudines · Chelonioidea',
      epochAndMa: 'Early Cretaceous – Present • ~120 Ma',
      synapomorphy: 'Carapace formed from fused ribs/vertebrae inside shoulder girdle',
      scienceCheck:
        'Fossil protostegids and early stem turtles like Eunotosaurus trace the stepwise broadening of ribs into a shell.',
    },
  },
  {
    id: 'great-ape',
    chapter: 4,
    parentId: 'early-primate',
    explorer: {
      name: 'Great Ape',
      tagline: 'Tailless canopy thinkers with big brains and flexible shoulders',
      sizeComparison: 'Size of a chimpanzee to a silverback gorilla',
      diet: 'Omnivore',
      habitat: 'Tropical Forests',
      story:
        'Great apes traded tails for wide swinging shoulders, complex social friendships, and tool use like cracking nuts or fishing for termites with twigs. Orangutans, gorillas, chimps, and humans all belong to this family!',
    },
    scientist: {
      cladeName: 'Hominidae',
      epochAndMa: 'Miocene – Present • ~18 Ma',
      synapomorphy: 'Absence of external tail, Y-5 molar cusps, and mobile shoulder joint',
      scienceCheck:
        'Shared chromosomal and morphological traits unite chimpanzees and bonobos as humans\' closest living relatives.',
    },
  },
  {
    id: 'early-hominin',
    chapter: 4,
    parentId: 'early-primate',
    explorer: {
      name: 'Early Hominin',
      tagline: 'Walking upright on two feet across open savannas',
      sizeComparison: 'About 3.5 to 5 feet tall',
      diet: 'Omnivore',
      habitat: 'African Savanna',
      story:
        'Long before giant brains or stone cities evolved, early hominins like Lucy stood upright on two legs across woodland savannas. Walking upright freed hands to carry food, babies, and eventually crafted tools!',
    },
    scientist: {
      cladeName: 'Hominini (Australopithecus afarensis)',
      epochAndMa: 'Pliocene • ~4–3 Ma',
      synapomorphy: 'Anterior foramen magnum, valgus knee, and bowl-shaped pelvis',
      scienceCheck:
        'The 3.6 Ma Laetoli footprints in Tanzania preserve unmistakable human-like bipedal strides.',
    },
  },
  {
    id: 'bat',
    chapter: 4,
    parentId: 'early-burrowing-mammal',
    explorer: {
      name: 'Bat',
      tagline: 'The only mammals capable of true powered flight',
      sizeComparison: 'Wingspan from a ruler to a kite',
      diet: 'Carnivore',
      habitat: 'Night Skies & Caves',
      story:
        'While birds fly using feathers along the whole arm, bats stretch thin skin across four super-long fingers like an umbrella! Many bats also shout high-pitched sonar squeaks to "see" moths in total darkness.',
    },
    scientist: {
      cladeName: 'Chiroptera',
      epochAndMa: 'Early Eocene • 52.5 Ma',
      synapomorphy: 'Elongated metacarpals/phalanges supporting chiropatagium wing',
      scienceCheck:
        'Eocene fossil Onychonycteris finneyi already shows full wings alongside claws on all five digits.',
    },
  },
  {
    id: 'gray-wolf',
    chapter: 4,
    parentId: 'early-carnivoran',
    explorer: {
      name: 'Gray Wolf (Pack Hunter)',
      tagline: 'Teamwork predators that cooperate across forests and tundras',
      sizeComparison: 'Size of a large German shepherd',
      diet: 'Carnivore',
      habitat: 'Northern Forests',
      story:
        'By teaming up in tight family packs, wolves can track, signal, and outsmart prey ten times heavier than a single wolf! Later, friendly wolves living near campsites became the ancestors of all pet dogs.',
    },
    scientist: {
      cladeName: 'Canidae · Canis lupus',
      epochAndMa: 'Pleistocene – Present • ~1 Ma',
      synapomorphy: 'Social pack-hunting coordination and endurance cursorial anatomy',
      scienceCheck:
        'Genetic and archaeological evidence traces domestic dogs (Canis familiaris) directly to Pleistocene gray wolf populations.',
    },
  },
  {
    id: 'modern-human',
    chapter: 4,
    parentId: 'early-hominin',
    explorer: {
      name: 'Modern Human (Homo sapiens)',
      tagline: 'Storytellers, toolmakers, and explorers of every continent',
      sizeComparison: 'About 5 to 6 feet tall',
      diet: 'Omnivore',
      habitat: 'Every Continent',
      story:
        'Sharing language, fire, art, and careful teamwork allowed early human communities to thrive from icy coasts to desert islands. Today we can even dig up fossils to read our own 3-billion-year family tree!',
    },
    scientist: {
      cladeName: 'Hominini · Homo sapiens',
      epochAndMa: 'Late Pleistocene – Present • ~300,000 yrs ago',
      synapomorphy: 'Globular neurocranium, chin, and cumulative symbolic culture',
      scienceCheck:
        'Jebel Irhoud fossils (~300 ka) and genomic data confirm African origins and rapid global dispersal.',
    },
  },
];

export const CATALYSTS: Catalyst[] = [
  // Chapter 1
  {
    id: 'warm-ocean',
    name: 'Warm Ocean',
    category: 'environment',
    chapter: 1,
    explorerHint: 'Sunlit prehistoric seas teeming with nutrients',
    scientistNote: 'Shallow epicontinental marine shelf habitat',
  },
  {
    id: 'stinging-cells',
    name: 'Stinging Cells',
    category: 'trait',
    chapter: 1,
    explorerHint: 'Tiny harpoon-like cells for catching drifting prey',
    scientistNote: 'Cnidocyte stinging organelles & radial body plan',
  },
  {
    id: 'bilateral-symmetry',
    name: 'Bilateral Symmetry',
    category: 'trait',
    chapter: 1,
    explorerHint: 'A clear head end, tail end, and matching left/right sides',
    scientistNote: 'Cephalization & directed locomotion axis',
  },
  {
    id: 'hard-shell',
    name: 'Hard Shell',
    category: 'trait',
    chapter: 1,
    explorerHint: 'Protective mineral armor or fused bony plates',
    scientistNote: 'Biomineralized exoskeleton / dermal armor',
  },
  {
    id: 'backbone',
    name: 'Backbone',
    category: 'trait',
    chapter: 1,
    explorerHint: 'A flexible internal support rod along the back',
    scientistNote: 'Notochord & segmental vertebral elements',
  },
  {
    id: 'jaws',
    name: 'Jaws',
    category: 'trait',
    chapter: 1,
    explorerHint: 'Hinged mouthparts for biting and gripping prey',
    scientistNote: 'Gnathostome mandibular arch modification',
  },
  {
    id: 'muscular-fins',
    name: 'Muscular Fins',
    category: 'trait',
    chapter: 1,
    explorerHint: 'Fleshy fins built over sturdy arm-like bones',
    scientistNote: 'Sarcopterygian monobasal endoskeletal fin',
  },
  {
    id: 'deep-ocean',
    name: 'Deep Ocean',
    category: 'environment',
    chapter: 1,
    explorerHint: 'Cold, dark open ocean depths far from shallow shores',
    scientistNote: 'Bathypelagic & abyssal marine niche',
  },
  {
    id: 'shallow-swamp',
    name: 'Shallow Swamp',
    category: 'environment',
    chapter: 2,
    explorerHint: 'Muddy, plant-choked riverbanks where water meets land',
    scientistNote: 'Devonian deltaic wetland transition zone',
  },

  // Chapter 2
  {
    id: 'lungs-four-legs',
    name: 'Lungs & Four Legs',
    category: 'trait',
    chapter: 2,
    explorerHint: 'Air-breathing lungs plus weight-bearing limbs and toes',
    scientistNote: 'Tetrapod dactyly & pulmonary respiration',
  },
  {
    id: 'hard-shelled-egg',
    name: 'Hard-Shelled Egg',
    category: 'trait',
    chapter: 2,
    explorerHint: 'A watertight egg with its own built-in pond inside',
    scientistNote: 'Amniotic membrane & calcified/leathery shell',
  },
  {
    id: 'sail-fin-dry-land',
    name: 'Sail Fin & Dry Land',
    category: 'trait',
    chapter: 2,
    explorerHint: 'Tall spine-sail adaptation for warm sunbaked plains',
    scientistNote: 'Synapsid neural-spine sail & terrestrial dispersal',
  },
  {
    id: 'ocean-return',
    name: 'Ocean Return',
    category: 'environment',
    chapter: 2,
    explorerHint: 'Adapting a land-bred body back to open sea hunting',
    scientistNote: 'Secondary marine adaptation (convergent hydrodynamics)',
  },
  {
    id: 'upright-legs',
    name: 'Upright Legs',
    category: 'trait',
    chapter: 2,
    explorerHint: 'Legs tucked straight under the body for fast strides',
    scientistNote: 'Parasagittal posture & rotary/hinge ankle',
  },
  {
    id: 'wing-membrane',
    name: 'Wing Membrane',
    category: 'trait',
    chapter: 2,
    explorerHint: 'Leathery skin stretched over an extra-long wing finger',
    scientistNote: 'Actinofibril-reinforced patagium membrane',
  },
  {
    id: 'swift-bipedal',
    name: 'Swift Two-Legged Stance',
    category: 'trait',
    chapter: 2,
    explorerHint: 'Running fast on two hind legs with grasping hands free',
    scientistNote: 'Obligate cursorial bipedalism',
  },
  {
    id: 'plant-diet-armor',
    name: 'Plant Diet & Armor',
    category: 'trait',
    chapter: 2,
    explorerHint: 'Cropping beaks plus horns, spikes, or heavy shields',
    scientistNote: 'Predentary herbivory & defensive osteoderms',
  },
  {
    id: 'feathers',
    name: 'Feathers',
    category: 'trait',
    chapter: 2,
    explorerHint: 'Light, interlocking plumes for warmth and gliding',
    scientistNote: 'Pennaceous asymmetric flight feathers',
  },
  {
    id: 'fur-warm-blood',
    name: 'Fur & Warm Blood',
    category: 'trait',
    chapter: 2,
    explorerHint: 'Cozy body hair and steady internal warmth day and night',
    scientistNote: 'Endothermy, whiskers & sebaceous pelage',
  },
  {
    id: 'nocturnal-forest',
    name: 'Nocturnal Forest',
    category: 'environment',
    chapter: 2,
    explorerHint: 'Cool dark woodlands safe from giant daytime reptiles',
    scientistNote: 'Nocturnal bottleneck niche partitioning',
  },

  // Chapter 3
  {
    id: 'asteroid-strike',
    name: 'Asteroid Strike (66 Ma)',
    category: 'event',
    chapter: 3,
    explorerHint: 'A giant space rock ends the Age of Dinosaurs in fire & dust',
    scientistNote: 'Chicxulub K-Pg mass extinction event (66.0 Ma)',
  },
  {
    id: 'treetops',
    name: 'Treetops',
    category: 'environment',
    chapter: 3,
    explorerHint: 'High leafy branches favoring gripping hands and 3D sight',
    scientistNote: 'Arboreal angiosperm canopy niche',
  },
  {
    id: 'hooves-grasslands',
    name: 'Hooves & Grasslands',
    category: 'trait',
    chapter: 3,
    explorerHint: 'Swift hoofed feet roaming wide riverbanks and plains',
    scientistNote: 'Artiodactyl cursorial limb specialization',
  },
  {
    id: 'shallow-sea',
    name: 'Shallow Sea',
    category: 'environment',
    chapter: 3,
    explorerHint: 'Warm coastal bays and lagoons rich with fish',
    scientistNote: 'Estuarine & shallow marine transition habitat',
  },
  {
    id: 'carnassial-teeth',
    name: 'Sharp Carnassial Teeth',
    category: 'trait',
    chapter: 3,
    explorerHint: 'Scissor-like back teeth built for slicing meat',
    scientistNote: 'P4/m1 carnassial shearing complex',
  },
  {
    id: 'ice-age',
    name: 'Ice Age',
    category: 'event',
    chapter: 3,
    explorerHint: 'Freezing Pleistocene tundras and sprawling snowy steppes',
    scientistNote: 'Pleistocene glacial-steppe biome',
  },

  // Chapter 4
  {
    id: 'savanna-upright',
    name: 'Savanna & Upright Walk',
    category: 'trait',
    chapter: 4,
    explorerHint: 'Standing tall on two legs across open African grasslands',
    scientistNote: 'Habitual bipedalism in mosaic savanna habitats',
  },
  {
    id: 'night-echolocation',
    name: 'Night Sky & Echolocation',
    category: 'trait',
    chapter: 4,
    explorerHint: 'Skin-finger wings plus sound-wave sonar for night hunting',
    scientistNote: 'Laryngeal echolocation & chiropteran flight',
  },
];

export const RECIPES: EvolutionRecipe[] = [
  {
    id: 'r1',
    organismId: 'single-cell',
    catalystId: 'warm-ocean',
    resultId: 'sea-sponge',
    riddleHint: 'Combine the first microscopic life with warm sunlit seas.',
  },
  {
    id: 'r2',
    organismId: 'single-cell',
    catalystId: 'stinging-cells',
    resultId: 'jellyfish',
    riddleHint: 'Give a tiny ocean cell drifting tentacles armed with harpoons.',
  },
  {
    id: 'r3',
    organismId: 'sea-sponge',
    catalystId: 'bilateral-symmetry',
    resultId: 'flatworm',
    riddleHint: 'Organize a sponge into a creature with a distinct front and back.',
  },
  {
    id: 'r4',
    organismId: 'flatworm',
    catalystId: 'hard-shell',
    resultId: 'trilobite',
    riddleHint: 'Give an ancient seafloor worm segmented mineral armor.',
  },
  {
    id: 'r5',
    organismId: 'trilobite',
    catalystId: 'warm-ocean',
    resultId: 'horseshoe-crab',
    riddleHint: 'An armored arthropod persists into modern warm coastal waters.',
  },
  {
    id: 'r6',
    organismId: 'flatworm',
    catalystId: 'backbone',
    resultId: 'jawless-fish',
    riddleHint: 'Add an internal support rod along a swimming worm\'s back.',
  },
  {
    id: 'r7',
    organismId: 'jawless-fish',
    catalystId: 'jaws',
    resultId: 'armored-fish',
    riddleHint: 'Upgrade the first backboned swimmer with hinged biting mouthparts.',
  },
  {
    id: 'r8',
    organismId: 'armored-fish',
    catalystId: 'muscular-fins',
    resultId: 'lobe-finned-fish',
    riddleHint: 'Give an ancient armored predator sturdy, bone-filled fleshy fins.',
  },
  {
    id: 'r9',
    organismId: 'lobe-finned-fish',
    catalystId: 'deep-ocean',
    resultId: 'coelacanth',
    riddleHint: 'Hide a lobe-finned fish in dark ocean depths for millions of years.',
  },
  {
    id: 'r10',
    organismId: 'lobe-finned-fish',
    catalystId: 'shallow-swamp',
    resultId: 'tiktaalik',
    riddleHint: 'Bring a sturdy-finned fish into muddy, plant-choked shallows!',
  },
  {
    id: 'r11',
    organismId: 'tiktaalik',
    catalystId: 'lungs-four-legs',
    resultId: 'early-amphibian',
    riddleHint: 'Help the "walking fish" breathe air on true four-toed legs.',
  },
  {
    id: 'r12',
    organismId: 'early-amphibian',
    catalystId: 'hard-shelled-egg',
    resultId: 'first-reptile',
    riddleHint: 'Free an amphibian from laying eggs in water by sealing the egg.',
  },
  {
    id: 'r13',
    organismId: 'first-reptile',
    catalystId: 'sail-fin-dry-land',
    resultId: 'dimetrodon',
    riddleHint: 'Give an early dry-land amniote a giant warming sail on its back.',
  },
  {
    id: 'r14',
    organismId: 'first-reptile',
    catalystId: 'ocean-return',
    resultId: 'ichthyosaur',
    riddleHint: 'Send an early reptile back into the sea to swim like a dolphin.',
  },
  {
    id: 'r15',
    organismId: 'first-reptile',
    catalystId: 'hard-shell',
    resultId: 'sea-turtle',
    riddleHint: 'Fuse an ocean-going reptile\'s ribs into protective armor.',
  },
  {
    id: 'r16',
    organismId: 'first-reptile',
    catalystId: 'upright-legs',
    resultId: 'early-archosaur',
    riddleHint: 'Tuck a reptile\'s legs straight underneath it for fast strides.',
  },
  {
    id: 'r17',
    organismId: 'early-archosaur',
    catalystId: 'wing-membrane',
    resultId: 'pterosaur',
    riddleHint: 'Stretch leathery flying skin over an archosaur\'s elongated finger.',
  },
  {
    id: 'r18',
    organismId: 'early-archosaur',
    catalystId: 'swift-bipedal',
    resultId: 'theropod-dinosaur',
    riddleHint: 'Stand an upright archosaur onto two swift hunting hind legs.',
  },
  {
    id: 'r19',
    organismId: 'early-archosaur',
    catalystId: 'plant-diet-armor',
    resultId: 'ornithischian-dinosaur',
    riddleHint: 'Give an archosaur a leaf-cropping beak, plates, and defensive horns.',
  },
  {
    id: 'r20',
    organismId: 'theropod-dinosaur',
    catalystId: 'feathers',
    resultId: 'archaeopteryx',
    riddleHint: 'Clothe a nimble two-legged dinosaur in asymmetric flight plumes.',
  },
  {
    id: 'r21',
    organismId: 'dimetrodon',
    catalystId: 'fur-warm-blood',
    resultId: 'cynodont',
    riddleHint: 'Give the sail-backed mammal cousin warm blood and whiskers.',
  },
  {
    id: 'r22',
    organismId: 'cynodont',
    catalystId: 'nocturnal-forest',
    resultId: 'early-burrowing-mammal',
    riddleHint: 'Hide a furry proto-mammal in cool dark forests under dinosaur feet.',
  },
  {
    id: 'r23',
    organismId: 'theropod-dinosaur',
    catalystId: 'asteroid-strike',
    resultId: 'fossil-hall',
    riddleHint: 'What happens to giant non-bird dinosaurs when the 66 Ma rock hits?',
  },
  {
    id: 'r24',
    organismId: 'archaeopteryx',
    catalystId: 'asteroid-strike',
    resultId: 'modern-birds',
    riddleHint: 'Small feathered flyers survive the asteroid extinction!',
  },
  {
    id: 'r25',
    organismId: 'early-burrowing-mammal',
    catalystId: 'asteroid-strike',
    resultId: 'cenozoic-mammal-boom',
    riddleHint: 'With giant reptiles gone after the impact, tiny burrowers boom!',
  },
  {
    id: 'r26',
    organismId: 'cenozoic-mammal-boom',
    catalystId: 'treetops',
    resultId: 'early-primate',
    riddleHint: 'Send booming mammals up into leafy canopy branches.',
  },
  {
    id: 'r27',
    organismId: 'cenozoic-mammal-boom',
    catalystId: 'hooves-grasslands',
    resultId: 'pakicetus',
    riddleHint: 'Give post-asteroid mammals hoofed feet near ancient riverbanks.',
  },
  {
    id: 'r28',
    organismId: 'pakicetus',
    catalystId: 'shallow-sea',
    resultId: 'ambulocetus',
    riddleHint: 'Lead the wolf-sized land whale ancestor into coastal bays.',
  },
  {
    id: 'r29',
    organismId: 'ambulocetus',
    catalystId: 'deep-ocean',
    resultId: 'modern-whale',
    riddleHint: 'Send the walking whale permanently out into deep open oceans.',
  },
  {
    id: 'r30',
    organismId: 'cenozoic-mammal-boom',
    catalystId: 'carnassial-teeth',
    resultId: 'early-carnivoran',
    riddleHint: 'Equip booming mammals with scissor-like meat-slicing teeth.',
  },
  {
    id: 'r31',
    organismId: 'early-carnivoran',
    catalystId: 'ice-age',
    resultId: 'saber-toothed-cat',
    riddleHint: 'Put an ancient meat-eater into frozen Pleistocene grasslands.',
  },
  {
    id: 'r32',
    organismId: 'cenozoic-mammal-boom',
    catalystId: 'ice-age',
    resultId: 'woolly-mammoth',
    riddleHint: 'Adapt booming mammals to snowy Ice Age steppes with shaggy fur.',
  },
  {
    id: 'r33',
    organismId: 'early-primate',
    catalystId: 'upright-legs',
    resultId: 'great-ape',
    riddleHint: 'Evolve a large, tailless canopy primate with versatile posture.',
  },
  {
    id: 'r34',
    organismId: 'early-primate',
    catalystId: 'savanna-upright',
    resultId: 'early-hominin',
    riddleHint: 'Bring a nimble primate onto open grasslands on two feet.',
  },
  {
    id: 'r35',
    organismId: 'early-burrowing-mammal',
    catalystId: 'night-echolocation',
    resultId: 'bat',
    riddleHint: 'Give a tiny nocturnal mammal skin-finger wings and sonar squeaks!',
  },
  // Scientifically valid alternate evolutionary paths
  {
    id: 'alt-ichthyosaur-shallow',
    organismId: 'first-reptile',
    catalystId: 'shallow-sea',
    resultId: 'ichthyosaur',
    riddleHint: 'Send an early reptile swimming into shallow coastal seas.',
  },
  {
    id: 'alt-ichthyosaur-deep',
    organismId: 'first-reptile',
    catalystId: 'deep-ocean',
    resultId: 'ichthyosaur',
    riddleHint: 'Adapt an early reptile to hunt in deep open oceans.',
  },
  {
    id: 'alt-sea-turtle-ocean',
    organismId: 'first-reptile',
    catalystId: 'warm-ocean',
    resultId: 'sea-turtle',
    riddleHint: 'Adapt an armored reptile to warm tropical oceans.',
  },
  {
    id: 'alt-archaeopteryx-archosaur',
    organismId: 'early-archosaur',
    catalystId: 'feathers',
    resultId: 'archaeopteryx',
    riddleHint: 'Cover an agile archosaur in feathers to glide between trees.',
  },
  {
    id: 'alt-primate-mammal',
    organismId: 'early-burrowing-mammal',
    catalystId: 'treetops',
    resultId: 'early-primate',
    riddleHint: 'Send nimble small mammals climbing up into leafy canopies.',
  },
  {
    id: 'alt-hominin-boom',
    organismId: 'cenozoic-mammal-boom',
    catalystId: 'savanna-upright',
    resultId: 'early-hominin',
    riddleHint: 'Evolve upright-walking mammals onto open grassy savannas.',
  },
];

export const SAME_PAIR_RECIPES: SamePairRecipe[] = [
  {
    id: 'sp-single-cell',
    inputId: 'single-cell',
    inputKind: 'organism',
    resultId: 'sea-sponge',
    resultKind: 'organism',
    riddleHint: 'Two identical cells teaming up become the first multicellular sponge!',
  },
  {
    id: 'sp-warm-ocean',
    inputId: 'warm-ocean',
    inputKind: 'catalyst',
    resultId: 'deep-ocean',
    resultKind: 'catalyst',
    riddleHint: 'Combine two Warm Oceans to form vast, dark ocean depths.',
  },
  {
    id: 'sp-jellyfish',
    inputId: 'jellyfish',
    inputKind: 'organism',
    resultId: 'coral-colony',
    resultKind: 'organism',
    riddleHint: 'Group jellyfish cousins together into a stony reef city!',
  },
  {
    id: 'sp-primate',
    inputId: 'early-primate',
    inputKind: 'organism',
    resultId: 'great-ape',
    resultKind: 'organism',
    riddleHint: 'Social primate troops evolve bigger brains and tailless agility.',
  },
  {
    id: 'sp-carnivoran',
    inputId: 'early-carnivoran',
    inputKind: 'organism',
    resultId: 'gray-wolf',
    resultKind: 'organism',
    riddleHint: 'Two early meat-eaters teaming up evolve cooperative pack hunting!',
  },
  {
    id: 'sp-hominin',
    inputId: 'early-hominin',
    inputKind: 'organism',
    resultId: 'modern-human',
    resultKind: 'organism',
    riddleHint: 'Cooperative hominin communities share language, fire, and culture!',
  },
  {
    id: 'sp-forest',
    inputId: 'nocturnal-forest',
    inputKind: 'catalyst',
    resultId: 'treetops',
    resultKind: 'catalyst',
    riddleHint: 'Stack forests taller and taller into a soaring leafy canopy.',
  },
];

export const FIELD_QUESTS: EvolutionQuest[] = [
  {
    id: 'quest-first-animal',
    title: 'Spark of Multicellular Life',
    description: 'Combine Single Cell and Warm Ocean to discover the first animal.',
    targetOrganismIds: ['sea-sponge'],
    sparkReward: 2,
  },
  {
    id: 'quest-first-steps',
    title: 'First Steps on Land',
    description: 'Evolve Lobe-Finned Fish into Tiktaalik and Early Amphibian.',
    targetOrganismIds: ['tiktaalik', 'early-amphibian'],
    sparkReward: 2,
  },
  {
    id: 'quest-cousins-before-dinos',
    title: 'Cousins Before Dinosaurs',
    description: 'Discover sail-backed Dimetrodon and warm-blooded Cynodont.',
    targetOrganismIds: ['dimetrodon', 'cynodont'],
    sparkReward: 2,
  },
  {
    id: 'quest-survive-asteroid',
    title: 'Survive the Asteroid',
    description: 'Witness the 66 Ma impact unlock Modern Birds and the Cenozoic Mammal Boom.',
    targetOrganismIds: ['modern-birds', 'cenozoic-mammal-boom'],
    sparkReward: 2,
  },
  {
    id: 'quest-land-back-to-sea',
    title: 'From Land Back to Sea',
    description: 'Trace whale evolution from Pakicetus through Ambulocetus to Modern Whale.',
    targetOrganismIds: ['pakicetus', 'ambulocetus', 'modern-whale'],
    sparkReward: 2,
  },
  {
    id: 'quest-three-ways-to-fly',
    title: 'Three Ways to Fly',
    description: 'Independently evolve Pterosaur, Modern Birds, and Bat.',
    targetOrganismIds: ['pterosaur', 'modern-birds', 'bat'],
    sparkReward: 2,
  },
  {
    id: 'quest-ice-age-giants',
    title: 'Ice Age Giants',
    description: 'Discover Saber-Toothed Cat and Woolly Mammoth.',
    targetOrganismIds: ['saber-toothed-cat', 'woolly-mammoth'],
    sparkReward: 2,
  },
  {
    id: 'quest-stand-upright',
    title: 'Walk Upright',
    description: 'Branch from Early Primate to Great Ape, Early Hominin, and Modern Human.',
    targetOrganismIds: ['great-ape', 'early-hominin', 'modern-human'],
    sparkReward: 2,
  },
  {
    id: 'quest-strength-in-numbers',
    title: 'Strength in Numbers (Double Up!)',
    description: 'Combine two identical organisms to unlock Coral Colony and Gray Wolf.',
    targetOrganismIds: ['coral-colony', 'gray-wolf'],
    sparkReward: 2,
  },
];

export const ORGANISM_BY_ID = new Map(ORGANISMS.map((o) => [o.id, o]));
export const CATALYST_BY_ID = new Map(CATALYSTS.map((c) => [c.id, c]));

export function getChapterCatalystsToUnlock(
  discoveredOrganismIds: string[],
  currentCatalystIds: string[]
): string[] {
  const discovered = new Set(discoveredOrganismIds);
  const current = new Set(currentCatalystIds);
  const unlocked: string[] = [];

  const addAll = (ids: string[]) => {
    for (const id of ids) {
      if (!current.has(id)) unlocked.push(id);
    }
  };

  // Gradual Chapter 1 milestone waves (2-3 traits at a time)
  if (discovered.has('sea-sponge')) {
    addAll(['stinging-cells', 'bilateral-symmetry']);
  }
  if (discovered.has('flatworm')) {
    addAll(['hard-shell', 'backbone']);
  }
  if (discovered.has('jawless-fish')) {
    addAll(['jaws']);
  }
  if (discovered.has('armored-fish')) {
    addAll(['muscular-fins']);
  }
  if (discovered.has('lobe-finned-fish')) {
    addAll(['deep-ocean']);
  }

  // Chapter 1 (~70% = 7 of 10 species) opens Shallow Swamp transition catalyst
  const ch1Found = ORGANISMS.filter(
    (o) => o.chapter === 1 && discovered.has(o.id)
  ).length;
  if (ch1Found >= 7) {
    addAll(['shallow-swamp']);
  }

  // Gradual Chapter 2 milestone waves
  if (discovered.has('tiktaalik')) {
    addAll(['lungs-four-legs']);
  }
  if (discovered.has('early-amphibian')) {
    addAll(['hard-shelled-egg']);
  }
  if (discovered.has('first-reptile')) {
    addAll(['sail-fin-dry-land', 'ocean-return', 'upright-legs']);
  }
  if (discovered.has('early-archosaur')) {
    addAll(['wing-membrane', 'swift-bipedal', 'plant-diet-armor']);
  }
  if (discovered.has('theropod-dinosaur')) {
    addAll(['feathers']);
  }
  if (discovered.has('dimetrodon')) {
    addAll(['fur-warm-blood']);
  }
  if (discovered.has('cynodont')) {
    addAll(['nocturnal-forest']);
  }

  // Chapter 2 (~70% = 8 of 12 species) opens Asteroid Strike & early Chapter 3 catalysts
  const ch2Found = ORGANISMS.filter(
    (o) => o.chapter === 2 && discovered.has(o.id)
  ).length;
  if (ch2Found >= 8) {
    addAll(['asteroid-strike']);
  }

  // Gradual Chapter 3 milestone waves
  if (discovered.has('cenozoic-mammal-boom')) {
    addAll(['treetops', 'hooves-grasslands', 'carnassial-teeth', 'ice-age']);
  }
  if (discovered.has('pakicetus')) {
    addAll(['shallow-sea']);
  }

  // Chapter 3 (~70% = 6 of 8 species) opens Chapter 4 catalysts
  const ch3Found = ORGANISMS.filter(
    (o) => o.chapter === 3 && discovered.has(o.id)
  ).length;
  if (ch3Found >= 6) {
    addAll(['savanna-upright', 'night-echolocation']);
  }

  return unlocked;
}

export type AnyCombineResult =
  | {
      recipeId: string;
      resultKind: 'organism';
      organism: Organism;
      riddleHint: string;
    }
  | {
      recipeId: string;
      resultKind: 'catalyst';
      catalyst: Catalyst;
      riddleHint: string;
    };

export function tryCombine(
  organismId: string,
  catalystId: string
): { recipe: EvolutionRecipe; result: Organism } | null {
  const recipe = RECIPES.find(
    (r) => r.organismId === organismId && r.catalystId === catalystId
  );
  if (!recipe) return null;
  const result = ORGANISM_BY_ID.get(recipe.resultId);
  if (!result) return null;
  return { recipe, result };
}

export function tryCombineAny(
  idA: string,
  kindA: 'organism' | 'catalyst',
  idB: string,
  kindB: 'organism' | 'catalyst'
): AnyCombineResult | null {
  if (kindA !== kindB) {
    const organismId = kindA === 'organism' ? idA : idB;
    const catalystId = kindA === 'catalyst' ? idA : idB;
    const match = tryCombine(organismId, catalystId);
    if (!match) return null;
    return {
      recipeId: match.recipe.id,
      resultKind: 'organism',
      organism: match.result,
      riddleHint: match.recipe.riddleHint,
    };
  }

  if (idA !== idB) return null;
  const sameMatch = SAME_PAIR_RECIPES.find(
    (r) => r.inputKind === kindA && r.inputId === idA
  );
  if (!sameMatch) return null;

  if (sameMatch.resultKind === 'organism') {
    const org = ORGANISM_BY_ID.get(sameMatch.resultId);
    if (!org) return null;
    return {
      recipeId: sameMatch.id,
      resultKind: 'organism',
      organism: org,
      riddleHint: sameMatch.riddleHint,
    };
  }

  const cat = CATALYST_BY_ID.get(sameMatch.resultId);
  if (!cat) return null;
  return {
    recipeId: sameMatch.id,
    resultKind: 'catalyst',
    catalyst: cat,
    riddleHint: sameMatch.riddleHint,
  };
}

export function getBranchProgressForOrganism(
  organismId: string,
  discoveredOrganismIds: string[]
): { found: number; total: number } {
  const discovered = new Set(discoveredOrganismIds);
  const resultIds = new Set<string>();
  for (const r of RECIPES) {
    if (r.organismId === organismId) resultIds.add(r.resultId);
  }
  for (const sr of SAME_PAIR_RECIPES) {
    if (sr.inputKind === 'organism' && sr.inputId === organismId && sr.resultKind === 'organism') {
      resultIds.add(sr.resultId);
    }
  }
  const allTargets = Array.from(resultIds);
  const found = allTargets.filter((id) => discovered.has(id)).length;
  return { found, total: allTargets.length };
}

export function getCompatibleCatalystIdsForOrganism(
  organismId: string,
  discoveredOrganismIds: string[],
  unlockedCatalystIds: string[]
): string[] {
  const discovered = new Set(discoveredOrganismIds);
  const unlocked = new Set(unlockedCatalystIds);
  return RECIPES.filter(
    (r) =>
      r.organismId === organismId &&
      unlocked.has(r.catalystId) &&
      !discovered.has(r.resultId)
  ).map((r) => r.catalystId);
}

export function getMismatchFeedback(
  organismId: string,
  catalystId: string,
  discoveredOrganismIds: string[]
): string {
  const organism = ORGANISM_BY_ID.get(organismId);
  const catalyst = CATALYST_BY_ID.get(catalystId);
  if (!organism || !catalyst) {
    return 'Try placing an Ancestor Creature on the left and a Habitat or Trait on the right.';
  }

  const alreadyHasBranches = getBranchProgressForOrganism(
    organismId,
    discoveredOrganismIds
  );

  if (alreadyHasBranches.total === 0) {
    return `${organism.explorer.name} is an end branch of its tree—pick an earlier ancestor with open branches!`;
  }

  if (catalyst.id === 'shallow-swamp' && organism.id !== 'lobe-finned-fish') {
    return 'Only a fish with sturdy, muscular lobe-fins can prop itself up in a Shallow Swamp!';
  }

  if (catalyst.id === 'asteroid-strike' && organism.chapter < 2) {
    return 'The Asteroid Strike shaped dinosaurs, feathered flyers, and burrowing mammals in Chapter 2!';
  }

  if (catalyst.id === 'ice-age' && organism.chapter < 3) {
    return 'Wait for the Cenozoic Mammal Boom after the asteroid before entering the Ice Age!';
  }

  if (organism.chapter === 1 && catalyst.chapter >= 2 && organism.id !== 'lobe-finned-fish') {
    return `${organism.explorer.name} isn't ready for ${catalyst.name} yet—evolve further through Ancient Oceans first!`;
  }

  if (catalyst.category === 'environment') {
    return `${organism.explorer.name} needs a different body trait or era catalyst before thriving in ${catalyst.name}.`;
  }

  return `${organism.explorer.name} + ${catalyst.name} doesn't form a known clade branch—try another pairing!`;
}

export function getMismatchFeedbackAny(
  idA: string,
  kindA: 'organism' | 'catalyst',
  idB: string,
  kindB: 'organism' | 'catalyst',
  discoveredOrganismIds: string[]
): string {
  if (kindA !== kindB) {
    const organismId = kindA === 'organism' ? idA : idB;
    const catalystId = kindA === 'catalyst' ? idA : idB;
    return getMismatchFeedback(organismId, catalystId, discoveredOrganismIds);
  }

  if (kindA === 'organism') {
    const orgA = ORGANISM_BY_ID.get(idA);
    const orgB = ORGANISM_BY_ID.get(idB);
    if (idA === idB && orgA) {
      return `Two ${orgA.explorer.name}s don't form a new species—try adding a Habitat or Trait!`;
    }
    return `${orgA?.explorer.name ?? 'That creature'} + ${orgB?.explorer.name ?? 'that creature'} won't hybridize—combine a Creature with a Habitat, Trait, or matching pair!`;
  }

  const catA = CATALYST_BY_ID.get(idA);
  const catB = CATALYST_BY_ID.get(idB);
  return `${catA?.name ?? 'That trait'} + ${catB?.name ?? 'that trait'} doesn't create a new environment—try combining one with a Creature!`;
}

export function findNextMagnifyingHint(
  discoveredOrganismIds: string[],
  unlockedCatalystIds: string[]
): {
  riddleHint: string;
  organismId?: string;
  catalystId?: string;
} | null {
  const discovered = new Set(discoveredOrganismIds);
  const unlocked = new Set(unlockedCatalystIds);

  for (const recipe of RECIPES) {
    if (
      discovered.has(recipe.organismId) &&
      unlocked.has(recipe.catalystId) &&
      !discovered.has(recipe.resultId)
    ) {
      return {
        riddleHint: recipe.riddleHint,
        organismId: recipe.organismId,
        catalystId: recipe.catalystId,
      };
    }
  }

  for (const sr of SAME_PAIR_RECIPES) {
    if (
      sr.inputKind === 'organism' &&
      discovered.has(sr.inputId) &&
      sr.resultKind === 'organism' &&
      !discovered.has(sr.resultId)
    ) {
      return {
        riddleHint: sr.riddleHint,
        organismId: sr.inputId,
      };
    }
    if (
      sr.inputKind === 'catalyst' &&
      unlocked.has(sr.inputId) &&
      sr.resultKind === 'catalyst' &&
      !unlocked.has(sr.resultId)
    ) {
      return {
        riddleHint: sr.riddleHint,
        catalystId: sr.inputId,
      };
    }
  }
  return null;
}
