import { getAllCreatures } from '../data/creatures';
import { Creature } from '../types/critter';
import { deterministicShuffle } from './puzzleEngine';

export type TriviaQuestionKind =
  | 'behavior-hook'
  | 'trickster-file'
  | 'odd-one-out'
  | 'survival-pick';

export interface CuratedQuestionSpec {
  id: string;
  kind: TriviaQuestionKind;
  badge: string;
  prompt: string;
  scientistPrompt: string;
  choiceIds: [string, string, string, string];
  correctId: string;
  explanation: string;
  scientistNote: string;
}

export interface TriviaQuestion {
  id: string;
  kind: TriviaQuestionKind;
  badge: string;
  prompt: string;
  scientistPrompt: string;
  choices: Creature[];
  correctId: string;
  explanation: string;
  scientistNote: string;
}

export interface TriviaRound {
  id: string;
  mode: 'daily' | 'bonus';
  dateKey?: string;
  questions: TriviaQuestion[];
}

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, (d || 1) - 1);
  return getLocalDateKey(dt);
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Curated NYT-style trivia questions grounded directly in creatures.json.
 * Every prompt is hand-crafted for punchy clarity, zero awkward word-masking,
 * and fair, unambiguous choices.
 */
export const CURATED_QUESTIONS: CuratedQuestionSpec[] = [
  {
    id: 'q-cleaner-spa',
    kind: 'behavior-hook',
    badge: 'Reef Deal',
    prompt: 'Which tiny reef fish runs a "cleaning spa" inside giant sharks\' mouths without getting eaten?',
    scientistPrompt: 'Which coral-reef labrid maintains an iterated mutualistic cleaning station for predatory sharks?',
    choiceIds: ['cleaner-wrasse', 'ocellaris-clownfish', 'stoplight-parrotfish', 'red-lionfish'],
    correctId: 'cleaner-wrasse',
    explanation: 'Cleaner wrasses eat parasites off sharks; sharks spare them because honest cleaners keep reefs healthy.',
    scientistNote: 'Labroides dimidiatus — Repeated visits stabilize cooperation; client fish punish cheating cleaners by leaving.',
  },
  {
    id: 'q-eagle-pirate',
    kind: 'trickster-file',
    badge: 'Sky Pirate',
    prompt: 'Which bird is famous for hijacking freshly caught fish mid-air straight from smaller ospreys?',
    scientistPrompt: 'Which raptor routinely uses producer-scrounger kleptoparasitism against smaller ospreys?',
    choiceIds: ['bald-eagle', 'atlantic-puffin', 'scarlet-macaw', 'mute-swan'],
    correctId: 'bald-eagle',
    explanation: 'Bald eagles frequently pirate fish from ospreys in mid-air rather than diving for every meal themselves.',
    scientistNote: 'Haliaeetus leucocephalus — Kleptoparasitism saves flight energy whenever stealing beats hunting.',
  },
  {
    id: 'q-bolas-lasso',
    kind: 'trickster-file',
    badge: 'Clever Trap',
    prompt: 'Which spider skips spinning a web and swings a sticky silk lasso after faking moth perfume?',
    scientistPrompt: 'Which arachnid performs aggressive chemical mimicry combined with a single-thread silk bola?',
    choiceIds: ['bolas-spider', 'peacock-spider', 'orchid-mantis', 'leafcutter-ant'],
    correctId: 'bolas-spider',
    explanation: 'The bolas spider emits female moth pheromones and whips a sticky silk ball to catch fooled moths.',
    scientistNote: 'Mastophora — Aggressive mimicry exploits male moths\' mate-seeking sensory bias.',
  },
  {
    id: 'q-mantis-punch',
    kind: 'survival-pick',
    badge: 'Heavy Hitter',
    prompt: 'Which rainbow-armored ocean creature punches faster than a speeding bullet to smash crab shells?',
    scientistPrompt: 'Which stomatopod uses spring-loaded raptorial appendages with cavitation-producing acceleration?',
    choiceIds: ['peacock-mantis-shrimp', 'pom-pom-crab', 'tiger-pistol-shrimp', 'giant-cuttlefish'],
    correctId: 'peacock-mantis-shrimp',
    explanation: 'The peacock mantis shrimp strikes so fast it boils the water around its club and cracks tough shells.',
    scientistNote: 'Odontodactylus scyllarus — Spring-latched dactyl clubs store elastic energy for lethal strike power.',
  },
  {
    id: 'q-drongo-alarm',
    kind: 'trickster-file',
    badge: 'Con Artist',
    prompt: 'Which desert bird mimics meerkat alarm calls just to scare meerkats into dropping their bugs?',
    scientistPrompt: 'Which passerine uses tactical false-alarm acoustic mimicry to kleptoparasitize meerkats?',
    choiceIds: ['fork-tailed-drongo', 'burrowing-owl', 'red-billed-oxpecker', 'northern-mockingbird'],
    correctId: 'fork-tailed-drongo',
    explanation: 'The fork-tailed drongo cries wolf in meerkat language, then swoops down to snatch the dropped meal.',
    scientistNote: 'Dicrurus adsimilis — Mixing honest sentinel calls with occasional lies keeps meerkats responding.',
  },
  {
    id: 'q-frigatebird-soggy',
    kind: 'trickster-file',
    badge: 'Ocean Raider',
    prompt: 'Which seabird gets waterlogged if it lands on waves, so it chases other birds mid-air to steal dinner?',
    scientistPrompt: 'Which pelagic seabird lacks waterproof plumage oil and relies on aerial kleptoparasitism?',
    choiceIds: ['magnificent-frigatebird', 'atlantic-puffin', 'emperor-penguin', 'arctic-tern'],
    correctId: 'magnificent-frigatebird',
    explanation: 'Because its feathers soak up seawater, the magnificent frigatebird pirates fish from other seabirds on the wing.',
    scientistNote: 'Fregata magnificens — High wing-loading agility lets it outmaneuver gulls and boobies.',
  },
  {
    id: 'q-bombardier-pop',
    kind: 'survival-pick',
    badge: 'Chemical Blast',
    prompt: 'Which insect mixes chemicals inside its belly to blast boiling-hot spray at predators with a loud POP?',
    scientistPrompt: 'Which carabid beetle catalyzes hydroquinone and hydrogen peroxide into a 100°C defensive jet?',
    choiceIds: ['bombardier-beetle', 'sacred-scarab', 'monarch-butterfly', 'deathstalker-scorpion'],
    correctId: 'bombardier-beetle',
    explanation: 'When a toad tries to swallow it, the bombardier beetle fires a 100°C chemical burst that makes the toad spit it out.',
    scientistNote: 'Brachinus — Exothermic chemical defense is backed by rapid pulsed valve control.',
  },
  {
    id: 'q-pom-pom-crab',
    kind: 'survival-pick',
    badge: 'Bodyguards',
    prompt: 'Which tiny reef crab carries two live stinging sea anemones on its claws like cheerleader pom-poms?',
    scientistPrompt: 'Which xanthid crab practices defensive mutualism by wielding live Triactis sea anemones on its chelipeds?',
    choiceIds: ['pom-pom-crab', 'ocellaris-clownfish', 'leafy-seadragon', 'porcupinefish'],
    correctId: 'pom-pom-crab',
    explanation: 'The pom-pom crab waves stinging anemones at attackers, while the anemones catch drifting food scraps.',
    scientistNote: 'Lybia tessellata — If it loses one anemone, it splits the remaining one to regrow a matching pair.',
  },
  {
    id: 'q-wood-frog-freeze',
    kind: 'survival-pick',
    badge: 'Deep Freeze',
    prompt: 'Which tiny frog can freeze solid under Arctic winter snow, then thaw out and hop away in spring?',
    scientistPrompt: 'Which North American anuran survives winter cryostasis using glucose cryoprotectants?',
    choiceIds: ['wood-frog', 'red-eyed-tree-frog', 'desert-rain-frog', 'tomato-frog'],
    correctId: 'wood-frog',
    explanation: 'Wood frogs flood their cells with natural sugar antifreeze so their heart can stop all winter without cell damage.',
    scientistNote: 'Lithobates sylvaticus — High hepatic glycogen mobilization prevents lethal intracellular ice crystals.',
  },
  {
    id: 'q-leafcutter-farmers',
    kind: 'behavior-hook',
    badge: 'Tiny Farmers',
    prompt: 'Which jungle ants cut thousands of leaves not to eat them, but to feed underground mushroom farms?',
    scientistPrompt: 'Which attine ants cultivate obligate fungal symbionts using harvested foliar mulch?',
    choiceIds: ['leafcutter-ant', 'weaver-ant', 'honeypot-ant', 'mound-termite'],
    correctId: 'leafcutter-ant',
    explanation: 'Leafcutter ants chewed up leaves into compost to grow nutritious fungus gardens deep inside their nest.',
    scientistNote: 'Atta cephalotes — Obligate ant-fungus mutualism predates human agriculture by tens of millions of years.',
  },
  {
    id: 'q-parrotfish-sand',
    kind: 'behavior-hook',
    badge: 'Beach Maker',
    prompt: 'Which colorful coral-reef fish crunches rock-hard algae all day and poops out soft white beach sand?',
    scientistPrompt: 'Which scarid reef herbivore bioerodes dead coral limestone into fine carbonate sand?',
    choiceIds: ['stoplight-parrotfish', 'blue-ringed-octopus', 'giant-manta-ray', 'atlantic-herring'],
    correctId: 'stoplight-parrotfish',
    explanation: 'A single parrotfish grinds up dead coral while grazing algae, producing hundreds of pounds of white sand each year.',
    scientistNote: 'Sparisoma viride — Grazing keeps fast-growing algae from smothering living coral reefs.',
  },
  {
    id: 'q-thorny-devil-decoy',
    kind: 'trickster-file',
    badge: 'Decoy Trick',
    prompt: 'Which spiky Australian desert lizard grows a fake head on the back of its neck to fool predators?',
    scientistPrompt: 'Which agamid reptile displays a nuchal cephalic decoy to redirect predatory strikes away from vital organs?',
    choiceIds: ['thorny-devil', 'frilled-lizard', 'gila-monster', 'texas-horned-lizard'],
    correctId: 'thorny-devil',
    explanation: 'When threatened, the thorny devil tucks its real head between its front legs and offers up the spiky knob on its neck.',
    scientistNote: 'Moloch horridus — Redirecting strikes to armored non-vital anatomy raises escape odds.',
  },
  {
    id: 'q-horned-lizard-blood',
    kind: 'survival-pick',
    badge: 'Wild Defense',
    prompt: 'Which spiky desert lizard defends itself against coyotes by squirting a stream of blood from its eyes?',
    scientistPrompt: 'Which phrynosomatid reptile ruptures orbital sinuses to eject foul-tasting blood at canid predators?',
    choiceIds: ['texas-horned-lizard', 'veiled-chameleon', 'emerald-tree-boa', 'tuatara'],
    correctId: 'texas-horned-lizard',
    explanation: 'The Texas horned lizard builds pressure behind its eyelids and sprays bitter-tasting blood up to several feet.',
    scientistNote: 'Phrynosoma cornutum — Blood carries ant-derived defensive compounds specifically distasteful to canids.',
  },
  {
    id: 'q-pistol-shrimp-goby',
    kind: 'behavior-hook',
    badge: 'Roommates',
    prompt: 'Which nearly blind ocean shrimp digs a sandy burrow while a goby fish stands guard at the door?',
    scientistPrompt: 'Which alpheid crustacean trades burrow excavation for sentinel tail-flick alerts from a mutualistic goby?',
    choiceIds: ['tiger-pistol-shrimp', 'peacock-mantis-shrimp', 'cleaner-wrasse', 'mimic-octopus'],
    correctId: 'tiger-pistol-shrimp',
    explanation: 'The tiger pistol shrimp keeps one antenna touching its goby roommate so it feels every danger warning flick.',
    scientistNote: 'Alpheus bellulus — Classic division of labor: excavation engineering paired with visual vigilance.',
  },
  {
    id: 'q-vampire-bat-share',
    kind: 'behavior-hook',
    badge: 'Food Sharing',
    prompt: 'Which cave-dwelling mammal shares a sip of its meal with a starving neighbor so neither goes hungry?',
    scientistPrompt: 'Which chiropteran exhibits reciprocal food-sharing altruism within stable roosting networks?',
    choiceIds: ['vampire-bat', 'red-squirrel', 'meerkat', 'three-toed-sloth'],
    correctId: 'vampire-bat',
    explanation: 'Well-fed vampire bats regurgitate blood meals to roostmates who missed a hunt—and those friends return the favor later.',
    scientistNote: 'Desmodus rotundus — Reciprocal altruism buffers nightly foraging variance in tight social groups.',
  },
  {
    id: 'q-cuttlefish-sneaker',
    kind: 'trickster-file',
    badge: 'Disguise',
    prompt: 'Which clever ocean mollusk paints female stripes on its skin to sneak right past giant guard males?',
    scientistPrompt: 'Which cephalopod uses dynamic chromatophore sexual mimicry in an alternative mating strategy?',
    choiceIds: ['giant-cuttlefish', 'mimic-octopus', 'blue-ringed-octopus', 'porcupinefish'],
    correctId: 'giant-cuttlefish',
    explanation: 'Smaller male cuttlefish disguise themselves in female colors on one side to slip past massive rivals unchallenged.',
    scientistNote: 'Sepia apama — Sneaker-male crypsis bypasses costly physical Hawk-Hawk contests.',
  },
  {
    id: 'q-squirrel-fake-bury',
    kind: 'trickster-file',
    badge: 'Sleight of Paw',
    prompt: 'Which forest mammal pretends to bury a nut while neighbors watch, then sneaks off to hide it elsewhere?',
    scientistPrompt: 'Which sciurid uses deceptive cache-mimicking behavior to deter eavesdropping conspecific pilferers?',
    choiceIds: ['red-squirrel', 'meerkat', 'striped-skunk', 'snowshoe-hare'],
    correctId: 'red-squirrel',
    explanation: 'When a red squirrel spots another squirrel watching, it digs a decoy hole and hides the real nut secretly.',
    scientistNote: 'Sciurus vulgaris — Tactical deception reduces cache pilferage in competitive scatter-hoarding.',
  },
  {
    id: 'q-hognose-drama',
    kind: 'trickster-file',
    badge: 'Drama Queen',
    prompt: 'Which harmless snake flattens its neck like a cobra, hisses loudly, and plays belly-up dead if scared?',
    scientistPrompt: 'Which colubrid escalates from deimatic hood-flattening to thanatosis when bluffing fails?',
    choiceIds: ['eastern-hognose-snake', 'scarlet-kingsnake', 'eastern-coral-snake', 'western-diamondback'],
    correctId: 'eastern-hognose-snake',
    explanation: 'If its cobra impression doesn\'t scare predators off, the eastern hognose flips onto its back with its tongue hanging out.',
    scientistNote: 'Heterodon platirhinos — Multi-stage signaling combines Batesian hood mimicry with thanatosis.',
  },
  {
    id: 'q-burrowing-owl-buzz',
    kind: 'trickster-file',
    badge: 'Sound Double',
    prompt: 'Which tiny bird hides in underground tunnels and buzzes like an angry rattlesnake to scare off badgers?',
    scientistPrompt: 'Which subterranean owl uses acoustic Batesian mimicry of Crotalus rattles to deter burrow predators?',
    choiceIds: ['burrowing-owl', 'northern-mockingbird', 'hooded-pitohui', 'wild-turkey'],
    correctId: 'burrowing-owl',
    explanation: 'Baby burrowing owls hiss just like a rattlesnake inside dark burrows so hungry predators back right out.',
    scientistNote: 'Athene cunicularia — Acoustic mimicry borrows the lethal deterrent reputation of sympatric pit vipers.',
  },
  {
    id: 'q-spotted-salamander-algae',
    kind: 'behavior-hook',
    badge: 'Green Power',
    prompt: 'Which forest amphibian has helpful green algae living right inside its eggs, breathing oxygen to its babies?',
    scientistPrompt: 'Which ambystomatid amphibian hosts intracellular endosymbiotic algae inside embryonic capsules?',
    choiceIds: ['spotted-salamander', 'fire-salamander', 'axolotl', 'cane-toad'],
    correctId: 'spotted-salamander',
    explanation: 'Photosynthetic algae inside spotted salamander eggs trade fresh oxygen for nitrogen waste from the embryos.',
    scientistNote: 'Ambystoma maculatum — The only known vertebrate with an intracellular algal endosymbiont.',
  },
  {
    id: 'q-honeypot-ant-jars',
    kind: 'behavior-hook',
    badge: 'Living Pantry',
    prompt: 'Which desert insects hang from cave ceilings like swollen golden honey jars to feed their colony in droughts?',
    scientistPrompt: 'Which formicine ants use specialized replete workers as living carbohydrate reservoirs?',
    choiceIds: ['honeypot-ant', 'leafcutter-ant', 'western-honeybee', 'cuckoo-bee'],
    correctId: 'honeypot-ant',
    explanation: 'Replete honeypot ants swell up with nectar and feed thirsty nestmates drop by drop during dry months.',
    scientistNote: 'Myrmecocystus — Sterile worker specialization maximizes colony survival through extreme desert scarcity.',
  },
  {
    id: 'q-nile-croc-bird',
    kind: 'behavior-hook',
    badge: 'Unlikely Allies',
    prompt: 'Which fierce river predator lets brave water dikkop birds nest right next to its eggs as noisy guards?',
    scientistPrompt: 'Which apex crocodilian tolerates ground-nesting plovers beside its clutch for mutual nest defense?',
    choiceIds: ['nile-crocodile', 'komodo-dragon', 'galapagos-tortoise', 'green-sea-turtle'],
    correctId: 'nile-crocodile',
    explanation: 'Nile crocodiles protect dikkop nests from monitor lizards, while the noisy birds warn crocs of egg thieves.',
    scientistNote: 'Crocodylus niloticus — Commensal-mutualistic nesting reduces predation pressure for both species.',
  },
  {
    id: 'q-zebra-ostrich-team',
    kind: 'behavior-hook',
    badge: 'Buddy System',
    prompt: 'Which two savanna animals pair up so one spots lions over tall grass while the other listens and sniffs?',
    scientistPrompt: 'Which grazing mammal forms mixed-species vigilance herds with tall ratite birds on open grasslands?',
    choiceIds: ['plains-zebra', 'hippopotamus', 'dromedary-camel', 'polar-bear'],
    correctId: 'plains-zebra',
    explanation: 'Zebras have sharp hearing and smell, while ostriches have towering eyesight—together they catch ambush predators early.',
    scientistNote: 'Equus quagga — Complementary sensory modalities boost detection range in mixed savanna herds.',
  },
  {
    id: 'q-otter-hold-paws',
    kind: 'behavior-hook',
    badge: 'Ocean Nap',
    prompt: 'Which furry ocean mammal holds paws with friends while floating on its back so they don\'t drift apart asleep?',
    scientistPrompt: 'Which marine mustelid forms resting rafts and acts as a keystone urchin predator in kelp forests?',
    choiceIds: ['sea-otter', 'bottlenose-dolphin', 'beluga-whale', 'greenland-shark'],
    correctId: 'sea-otter',
    explanation: 'Sea otters wrap up in kelp or hold paws while napping, and by eating sea urchins they keep kelp forests thriving.',
    scientistNote: 'Enhydra lutris — Trophic-cascade keystone species protecting coastal kelp ecosystems.',
  },
  {
    id: 'q-hooded-pitohui',
    kind: 'survival-pick',
    badge: 'Toxic Feathers',
    prompt: 'Which rare jungle bird carries poison right in its bright orange-and-black feathers to deter hawks?',
    scientistPrompt: 'Which passerine sequesters homobatrachotoxin alkaloids in its plumage as aposematic defense?',
    choiceIds: ['hooded-pitohui', 'indian-peafowl', 'scarlet-macaw', 'greater-flamingo'],
    correctId: 'hooded-pitohui',
    explanation: 'The hooded pitohui gets toxins from beetles it eats, making its feathers numb anything that bites it.',
    scientistNote: 'Pitohui dichrous — One of the very few confirmed chemically defended aposematic birds.',
  },
  {
    id: 'q-sloth-fur-garden',
    kind: 'behavior-hook',
    badge: 'Walking Ecosystem',
    prompt: 'Which slow jungle mammal grows green algae and hosts helpful moths right inside its cozy fur?',
    scientistPrompt: 'Which arboreal xenarthran supports a specialized moth-and-algae fur mutualism for crypsis?',
    choiceIds: ['three-toed-sloth', 'vampire-bat', 'indian-peafowl', 'veiled-chameleon'],
    correctId: 'three-toed-sloth',
    explanation: 'Green algae give three-toed sloths leafy green camouflage high in the rainforest canopy.',
    scientistNote: 'Bradypus tridactylus — Moths fertilize fur algae, turning the sloth into a living canopy camouflage system.',
  },
  {
    id: 'q-emperor-huddle',
    kind: 'behavior-hook',
    badge: 'Fair Turns',
    prompt: 'Which Arctic or Antarctic bird huddles in giant blizzards and slowly rotates so everyone gets a turn inside?',
    scientistPrompt: 'Which flightless spheniscid uses coordinated convective huddling to share thermoregulatory costs?',
    choiceIds: ['emperor-penguin', 'atlantic-puffin', 'arctic-tern', 'bald-eagle'],
    correctId: 'emperor-penguin',
    explanation: 'Emperor penguins shuffle in slow waves so birds freezing on the outside rotate into the warm center.',
    scientistNote: 'Aptenodytes forsteri — Cooperative heat-sharing lets colonies survive temperatures below -40°C.',
  },
  {
    id: 'q-mimic-octopus-actor',
    kind: 'trickster-file',
    badge: 'Master Actor',
    prompt: 'Which shapeshifting octopus impersonates venomous sea snakes, lionfish, or flatfish depending on who watches?',
    scientistPrompt: 'Which cephalopod switches dynamically among multiple Batesian mimicry models in real time?',
    choiceIds: ['mimic-octopus', 'blue-ringed-octopus', 'giant-cuttlefish', 'leafy-seadragon'],
    correctId: 'mimic-octopus',
    explanation: 'The mimic octopus rearranges its arms and skin patterns to imitate whichever dangerous neighbor scares its attacker.',
    scientistNote: 'Thaumoctopus mimicus — Context-dependent multimodal Batesian mimicry.',
  },
  {
    id: 'q-orchid-mantis-flower',
    kind: 'trickster-file',
    badge: 'Living Blossom',
    prompt: 'Which jungle hunter shapes and colors itself like a pink flower petal so hungry bees fly right into its lap?',
    scientistPrompt: 'Which mantodean employs floral aggressive mimicry that out-attracts real blossoms to pollinators?',
    choiceIds: ['orchid-mantis', 'viceroy-butterfly', 'monarch-butterfly', 'io-moth'],
    correctId: 'orchid-mantis',
    explanation: 'The orchid mantis looks even brighter than real jungle flowers, luring pollinating insects straight to it.',
    scientistNote: 'Hymenopus coronatus — Exploits pollinator supernormal floral color preferences.',
  },
  {
    id: 'q-weaver-ant-chain',
    kind: 'behavior-hook',
    badge: 'Living Bridge',
    prompt: 'Which jungle ants hold onto each other in living chains to pull tree leaves together into leafy forts?',
    scientistPrompt: 'Which arboreal ants form cooperative biomechanical chains and use larval silk to weave canopy nests?',
    choiceIds: ['weaver-ant', 'leafcutter-ant', 'mound-termite', 'sacred-scarab'],
    correctId: 'weaver-ant',
    explanation: 'Asian weaver ants bridge gaps with their own bodies while nestmates glue leaves shut with silk from their larvae.',
    scientistNote: 'Oecophylla smaragdina — Multi-worker coordination achieves tensile forces impossible for individuals.',
  },
  {
    id: 'q-skunk-handstand',
    kind: 'survival-pick',
    badge: 'Fair Warning',
    prompt: 'Which black-and-white forest mammal does a handstand as a final warning before spraying its stinky mist?',
    scientistPrompt: 'Which mephitid performs an aposematic handstand display before discharging sulfur-rich defense spray?',
    choiceIds: ['striped-skunk', 'crested-porcupine', 'red-squirrel', 'meerkat'],
    correctId: 'striped-skunk',
    explanation: 'Skunks stomp and do a handstand first so predators back away without making the skunk waste its spray.',
    scientistNote: 'Mephitis mephitis — Honest warning displays conserve costly chemical reserves.',
  },
  {
    id: 'q-cuckoo-bee-raid',
    kind: 'trickster-file',
    badge: 'Nest Intruder',
    prompt: 'Which bee skips building a hive altogether and sneaks her egg into another bee\'s pollen-filled nest?',
    scientistPrompt: 'Which cleptoparasitic bee lays eggs inside heterospecific burrows to exploit stored provisions?',
    choiceIds: ['cuckoo-bee', 'western-honeybee', 'arctic-bumblebee', 'leafcutter-ant'],
    correctId: 'cuckoo-bee',
    explanation: 'A nomad cuckoo bee slips into a solitary bee\'s nest so her larva eats the food collected by the hard-working host.',
    scientistNote: 'Nomada — Brood parasitism bypasses nest construction and foraging costs.',
  },
  {
    id: 'q-muskox-circle',
    kind: 'behavior-hook',
    badge: 'Horned Shield',
    prompt: 'Which Arctic herd locks shoulder-to-shoulder in a horned circle with all the babies tucked safely inside?',
    scientistPrompt: 'Which Arctic bovids form a cooperative phalanx ring to repel pack-hunting wolves?',
    choiceIds: ['muskox', 'polar-bear', 'snowshoe-hare', 'dromedary-camel'],
    correctId: 'muskox',
    explanation: 'When wolves approach, adult muskoxen face outward with sharp horns lowered to shield calves in the middle.',
    scientistNote: 'Ovibos moschatus — Defensive geometry denies predators an isolated target.',
  },
  {
    id: 'q-african-bullfrog-canals',
    kind: 'behavior-hook',
    badge: 'Frog Dad',
    prompt: 'Which giant frog dad guards thousands of tadpoles and even digs mud rescue canals to reach deeper water?',
    scientistPrompt: 'Which pyxicephalid amphibian excavates hydrological channels to save stranded offspring from desiccation?',
    choiceIds: ['african-bullfrog', 'american-bullfrog', 'cane-toad', 'surinam-toad'],
    correctId: 'african-bullfrog',
    explanation: 'African bullfrog fathers chase off birds and dig channels between drying puddles so tadpoles survive.',
    scientistNote: 'Pyxicephalus adspersus — Paternal care drastically increases offspring survival in ephemeral savanna pools.',
  },
  {
    id: 'q-odd-mammals-bird',
    kind: 'odd-one-out',
    badge: 'Odd One Out',
    prompt: 'Three of these are Mammals. Which one is NOT?',
    scientistPrompt: 'Three species belong to Class Mammalia. Identify the non-mammalian taxon.',
    choiceIds: ['polar-bear', 'beluga-whale', 'vampire-bat', 'emperor-penguin'],
    correctId: 'emperor-penguin',
    explanation: 'The Emperor Penguin is a bird! Polar bears, beluga whales, and vampire bats are all mammals.',
    scientistNote: 'Aptenodytes forsteri (Aves) vs. Ursus maritimus, Delphinapterus leucas, and Desmodus rotundus (Mammalia).',
  },
  {
    id: 'q-odd-birds-bat',
    kind: 'odd-one-out',
    badge: 'Odd One Out',
    prompt: 'All four of these fly or glide, yet only ONE is a mammal—not a bird. Which is it?',
    scientistPrompt: 'Three species are avian (Class Aves); identify the sole volant mammal.',
    choiceIds: ['scarlet-macaw', 'bald-eagle', 'atlantic-puffin', 'vampire-bat'],
    correctId: 'vampire-bat',
    explanation: 'The Common Vampire Bat is a mammal with fur and wings made of skin, while the other three are feathered birds.',
    scientistNote: 'Desmodus rotundus (Chiroptera) evolved powered flight independently from birds.',
  },
  {
    id: 'q-odd-ocean-mammal-fish',
    kind: 'odd-one-out',
    badge: 'Odd One Out',
    prompt: 'Three of these breath air with lungs like you! Which one breathes underwater with gills?',
    scientistPrompt: 'Three ocean species are air-breathing marine mammals; select the gill-breathing elasmobranch.',
    choiceIds: ['sea-otter', 'bottlenose-dolphin', 'beluga-whale', 'great-white-shark'],
    correctId: 'great-white-shark',
    explanation: 'The Great White Shark is a fish with gills; sea otters, dolphins, and belugas are mammals that surface to breathe air.',
    scientistNote: 'Carcharodon carcharias (Chondrichthyes) uses branchial gills unlike marine mammals.',
  },
  {
    id: 'q-odd-reptiles-amphibian',
    kind: 'odd-one-out',
    badge: 'Odd One Out',
    prompt: 'Three of these have dry scales or shells as Reptiles. Which one is a smooth-skinned Amphibian?',
    scientistPrompt: 'Three species are scaled amniotes (Reptilia); identify the lissamphibian.',
    choiceIds: ['frilled-lizard', 'galapagos-tortoise', 'nile-crocodile', 'axolotl'],
    correctId: 'axolotl',
    explanation: 'The Axolotl is an amphibian salamander; the lizard, tortoise, and crocodile are all reptiles.',
    scientistNote: 'Ambystoma mexicanum (Amphibia) retains aquatic gills through neoteny.',
  },
  {
    id: 'q-odd-herbivores-predator',
    kind: 'odd-one-out',
    badge: 'Odd One Out',
    prompt: 'Three of these are peaceful plant-eaters. Which one is a meat-eating hunter?',
    scientistPrompt: 'Three species are strict herbivores; select the obligate carnivore.',
    choiceIds: ['african-elephant', 'plains-zebra', 'three-toed-sloth', 'komodo-dragon'],
    correctId: 'komodo-dragon',
    explanation: 'The Komodo Dragon is a fierce carnivore, while elephants, zebras, and sloths eat plants.',
    scientistNote: 'Varanus komodoensis is an apex reptile predator unlike those herbivorous mammals.',
  },
  {
    id: 'q-odd-bugs-frog',
    kind: 'odd-one-out',
    badge: 'Odd One Out',
    prompt: 'Three of these tiny critters are Bugs/Insects. Which one is actually a Frog?',
    scientistPrompt: 'Three taxa are insects/arthropods; identify the vertebrate anuran.',
    choiceIds: ['monarch-butterfly', 'western-honeybee', 'orchid-mantis', 'poison-dart-frog'],
    correctId: 'poison-dart-frog',
    explanation: 'The Blue Poison Dart Frog is an amphibian vertebrate, whereas the butterfly, bee, and mantis are bugs.',
    scientistNote: 'Dendrobates tinctorius (Amphibia) vs. three hexapod insects.',
  },
  {
    id: 'q-size-giant-whale',
    kind: 'survival-pick',
    badge: 'Size Check',
    prompt: 'Which of these four animals grows up to be by far the LARGEST?',
    scientistPrompt: 'Which species is the largest megafaunal predator among these four options?',
    choiceIds: ['great-white-shark', 'sea-otter', 'cleaner-wrasse', 'atlantic-puffin'],
    correctId: 'great-white-shark',
    explanation: 'Great white sharks can reach around 20 feet long—far larger than sea otters, puffins, or tiny wrasses.',
    scientistNote: 'Carcharodon carcharias (Giant tier) vastly outweighs mesopredators and reef cleaners.',
  },
  {
    id: 'q-size-smallest-spider',
    kind: 'survival-pick',
    badge: 'Tiny Titan',
    prompt: 'Which of these colorful animals is smaller than a human fingernail?',
    scientistPrompt: 'Which micro-scale arthropod measures under 6 mm despite its elaborate courtship display?',
    choiceIds: ['peacock-spider', 'indian-peafowl', 'scarlet-macaw', 'frilled-lizard'],
    correctId: 'peacock-spider',
    explanation: 'Despite sharing the "peacock" name and rainbow dance, the peacock spider is smaller than a fingernail!',
    scientistNote: 'Maratus volans — Extreme miniaturization paired with complex visual courtship displays.',
  },
  {
    id: 'q-arctic-bumblebee',
    kind: 'survival-pick',
    badge: 'Cold Survivor',
    prompt: 'Which fuzzy little pollinator warms up its own flight muscles to survive in freezing Arctic tundra?',
    scientistPrompt: 'Which cold-adapted hymenopteran uses dense pile insulation and shivering thermogenesis in the Arctic?',
    choiceIds: ['arctic-bumblebee', 'western-honeybee', 'monarch-butterfly', 'orchid-mantis'],
    correctId: 'arctic-bumblebee',
    explanation: 'Arctic bumblebees wear a thick furry coat and vibrate their wing muscles to stay warm in icy winds.',
    scientistNote: 'Bombus polaris — Facultative endothermy enables pollination near the North Pole.',
  },
  {
    id: 'q-greenland-shark-age',
    kind: 'survival-pick',
    badge: 'Living History',
    prompt: 'Which slow, deep-diving Arctic giant can live for hundreds of years in pitch-black icy seas?',
    scientistPrompt: 'Which Arctic somniosid shark holds the longest known vertebrate lifespan?',
    choiceIds: ['greenland-shark', 'great-white-shark', 'beluga-whale', 'lions-mane-jellyfish'],
    correctId: 'greenland-shark',
    explanation: 'Greenland sharks glide slowly through cold Arctic depths and can live over 250–400 years!',
    scientistNote: 'Somniosus microcephalus — Cold-water metabolic slowdown supports multi-century longevity.',
  },
  {
    id: 'q-io-moth-eyes',
    kind: 'trickster-file',
    badge: 'Startle Flash',
    prompt: 'Which moth rests disguised like a plain brown leaf, then flashes two giant owl eyespots when poked?',
    scientistPrompt: 'Which saturniid moth deploys deimatic hindwing eyespots to mimic avian predators?',
    choiceIds: ['io-moth', 'viceroy-butterfly', 'monarch-butterfly', 'western-honeybee'],
    correctId: 'io-moth',
    explanation: 'By hiding bright eyespots under dull forewings until startled, the Io moth gives hungry birds a sudden fright.',
    scientistNote: 'Automeris io — Combining cryptic rest posture with startle deimatic eyespots.',
  },
  {
    id: 'q-termite-drum',
    kind: 'behavior-hook',
    badge: 'Tunnel Alarm',
    prompt: 'Which tiny soldier insect bangs its head against mud tunnel walls like a drum to warn its skyscraper city?',
    scientistPrompt: 'Which isopteran soldier caste transmits substrate-borne vibrational alarm signals through mound galleries?',
    choiceIds: ['mound-termite', 'weaver-ant', 'honeypot-ant', 'sacred-scarab'],
    correctId: 'mound-termite',
    explanation: 'Soldier termites drum rapidly against mud walls when anteaters attack, sending vibrations down the mound.',
    scientistNote: 'Macrotermes — Seismic tunnel drumming alerts sterile worker castes faster than chemical trails.',
  },
  {
    id: 'q-parrotfish-vs-clam-no-tomato',
    kind: 'survival-pick',
    badge: 'Sticky Escape',
    prompt: 'Which bright red jungle frog puffs up like a ripe fruit and oozes sticky white glue so snakes let go?',
    scientistPrompt: 'Which microhylid frog combines aposematic scarlet coloration with adhesive dermal secretions?',
    choiceIds: ['tomato-frog', 'red-eyed-tree-frog', 'wood-frog', 'desert-rain-frog'],
    correctId: 'tomato-frog',
    explanation: 'The Madagascar tomato frog swells up and secretes thick gluey mucus that gums up a snake\'s jaws.',
    scientistNote: 'Dyscophus antongilii — Mechanical adhesive defense pairs with bright red warning coloration.',
  },
  {
    id: 'q-fruit-eating-frog',
    kind: 'behavior-hook',
    badge: 'Rare Diet',
    prompt: 'Unlike almost every other frog on Earth, which tiny treefrog eats sweet jungle berries and spreads plant seeds?',
    scientistPrompt: 'Which rare frugivorous hylid acts as an amphibian seed-dispersal mutualist?',
    choiceIds: ['izecksohns-treefrog', 'poison-dart-frog', 'american-bullfrog', 'african-bullfrog'],
    correctId: 'izecksohns-treefrog',
    explanation: 'The Brazilian fruit-eating frog munches berries inside bromeliad plants and helps rainforest trees spread seeds!',
    scientistNote: 'Xenohyla truncata — One of the very few documented frugivorous frogs.',
  },
  {
    id: 'q-coral-vs-kingsnake',
    kind: 'trickster-file',
    badge: 'Copycat Stripes',
    prompt: 'Which harmless snake borrows the red, yellow, and black stripes of the venomous coral snake to stay safe?',
    scientistPrompt: 'Which non-venomous colubrid practices Batesian mimicry of Micrurus fulvius?',
    choiceIds: ['scarlet-kingsnake', 'eastern-coral-snake', 'eastern-hognose-snake', 'emerald-tree-boa'],
    correctId: 'scarlet-kingsnake',
    explanation: 'The harmless scarlet kingsnake copies coral snake warning rings so predators decide not to risk a bite.',
    scientistNote: 'Lampropeltis elapsoides — Classic Batesian mimicry piggybacking on honest aposematism.',
  },
  {
    id: 'q-galapagos-tortoise-finch',
    kind: 'behavior-hook',
    badge: 'Tall Stretch',
    prompt: 'Which giant reptile stands straight up on pillar-like legs so tiny finches can hop up and pick off ticks?',
    scientistPrompt: 'Which insular chelonian performs a cooperative soliciting posture for ectoparasite-cleaning Darwin\'s finches?',
    choiceIds: ['galapagos-tortoise', 'nile-crocodile', 'komodo-dragon', 'green-sea-turtle'],
    correctId: 'galapagos-tortoise',
    explanation: 'Galapagos giant tortoises stretch their long necks high so finches can safely clean every wrinkle.',
    scientistNote: 'Chelonoidis niger — Mutualistic grooming lowers parasite load while feeding cleaning birds.',
  },
];

function resolveCuratedQuestion(
  spec: CuratedQuestionSpec,
  byId: Map<string, Creature>,
  seed: number
): TriviaQuestion | null {
  const choices = spec.choiceIds
    .map((id) => byId.get(id))
    .filter((c): c is Creature => Boolean(c));
  if (choices.length !== 4) return null;
  if (!byId.has(spec.correctId)) return null;

  return {
    id: spec.id,
    kind: spec.kind,
    badge: spec.badge,
    prompt: spec.prompt,
    scientistPrompt: spec.scientistPrompt,
    choices: deterministicShuffle(choices, seed),
    correctId: spec.correctId,
    explanation: spec.explanation,
    scientistNote: spec.scientistNote,
  };
}

function selectFiveCurated(
  seed: number,
  creatures: Creature[],
  downvotedIds: Iterable<string> = []
): TriviaQuestion[] {
  const byId = new Map(creatures.map((c) => [c.id, c]));
  const downvoted = new Set(downvotedIds);

  // Prefer non-downvoted questions first, then fall back if needed
  const preferred = CURATED_QUESTIONS.filter((q) => !downvoted.has(q.id));
  const fallback = CURATED_QUESTIONS.filter((q) => downvoted.has(q.id));
  const orderedSpecs = [
    ...deterministicShuffle(preferred, seed),
    ...deterministicShuffle(fallback, seed + 99),
  ];

  const picked: TriviaQuestion[] = [];
  const usedCorrectIds = new Set<string>();
  const kindCounts = new Map<TriviaQuestionKind, number>();

  for (let i = 0; i < orderedSpecs.length && picked.length < 5; i++) {
    const spec = orderedSpecs[i];
    if (usedCorrectIds.has(spec.correctId)) continue;

    // Keep variety across question kinds (at most 2 of any single kind)
    const count = kindCounts.get(spec.kind) ?? 0;
    if (count >= 2 && preferred.length >= 10) continue;

    const resolved = resolveCuratedQuestion(spec, byId, seed + i * 17);
    if (resolved) {
      usedCorrectIds.add(spec.correctId);
      kindCounts.set(spec.kind, count + 1);
      picked.push(resolved);
    }
  }

  return picked;
}

export function generateDailyFiveRound(
  dateKey: string = getLocalDateKey(),
  creatures: Creature[] = getAllCreatures(),
  downvotedIds: Iterable<string> = []
): TriviaRound {
  const seed = hashString(`daily-5-${dateKey}`);
  return {
    id: `daily-${dateKey}`,
    mode: 'daily',
    dateKey,
    questions: selectFiveCurated(seed, creatures, downvotedIds),
  };
}

export function generateBonusFiveRound(
  roundNumber: number,
  creatures: Creature[] = getAllCreatures(),
  downvotedIds: Iterable<string> = []
): TriviaRound {
  const seed = hashString(`bonus-round-${roundNumber}`);
  return {
    id: `bonus-${roundNumber}`,
    mode: 'bonus',
    questions: selectFiveCurated(seed, creatures, downvotedIds),
  };
}
