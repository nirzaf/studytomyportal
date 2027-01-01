import { sidewaysCity } from './sideways-city';
import { couplingYard } from './coupling-yard';
import { glassDetective } from './glass-detective';
import { noonGate } from './noon-gate';
import { invisibleSeats } from './invisible-seats';
import { enthalpyHotel } from './enthalpy-hotel';
import { carbonTailor } from './carbon-tailor';
import { colourOfAsh } from './colour-of-ash';
import { midnightLeaf } from './midnight-leaf';
import { roomInWords } from './room-in-words';
import { meridianRelay } from './meridian-relay';
import { tensHarbour } from './tens-harbour';
import { marketChange } from './market-change';
import { arrayOrchard } from './array-orchard';
import { picnicSharing } from './picnic-sharing';
import { quiltQuarters } from './quilt-quarters';
import { workshopMeasures } from './workshop-measures';
import { turningTileYard } from './turning-tile-yard';
import { birdwatchChart } from './birdwatch-chart';
import { rainbowLunchbox } from './rainbow-lunchbox';
import { healthyHabits } from './healthy-habits';
import { growingUpHollow } from './growing-up-hollow';
import { pulseCourier } from './pulse-courier';
import { microbeCommons } from './microbe-commons';
import { auroraSwitchworks } from './aurora-switchworks';
import { slipstreamStation } from './slipstream-station';
import { digitLiftDepot } from './digit-lift-depot';
import { twinSampleStudio } from './twin-sample-studio';
import { textureTrail } from './texture-trail';
import { raincoatWorkshop } from './raincoat-workshop';
import { hedgerowHomes } from './hedgerow-homes';
import { sproutStation } from './sprout-station';
import { seasonWheel } from './season-wheel';
import { hundredsObservatory } from './hundreds-observatory';
import { parcelPostOffice } from './parcel-post-office';
import { honeycombWorks } from './honeycomb-works';
import { expeditionSupplies } from './expedition-supplies';
import { potionMeasures } from './potion-measures';
import { festivalGrounds } from './festival-grounds';
import { angleArchitects } from './angle-architects';
import { libraryDataDesk } from './library-data-desk';
import { clueLanterns } from './clue-lanterns';
import { storyBridge } from './story-bridge';
import { wordGarden } from './word-garden';
import { sentenceForge } from './sentence-forge';
import { punctuationPost } from './punctuation-post';
import { noticeboardStudio } from './noticeboard-studio';
import { simileStudio } from './simile-studio';
import { spellingHarbour } from './spelling-harbour';
import type { GameId } from './ids';
import type { GameDefinition } from './types';
import { beamKeeper } from './beam-keeper';
import { dropletJourney } from './droplet-journey';
import { greenhouseRescue } from './greenhouse-rescue';
import { plankBridge } from '@studytomy/game-engine/plank-bridge';
import { slidingLab } from './sliding-lab';
import { keyKeepers } from './key-keepers';
import { boneWorkshop } from './bone-workshop';
import { sunnyPatch } from './sunny-patch';
import { meadowWeb } from './meadow-web';
import { weatherWorkshop } from './weather-workshop';
import { circuitTown } from './circuit-town';
import { soundStudio } from './sound-studio';
import { bloomValley } from './bloom-valley';
import { lifeNursery } from './life-nursery';
import { salvageLab } from './salvage-lab';
import { undoMachine } from './undo-machine';
import { skySeaRescue } from './sky-sea-rescue';
import { orbitStation } from './orbit-station';
import { mixtureMission } from './mixture-mission';
import { skykeepers } from './skykeepers';
import { lightkeepers } from './lightkeepers';
import { gardenOfDiscovery } from './garden-of-discovery';
import { travellingWorkshop } from './travelling-workshop';
import { lighthouseLetter } from './lighthouse-letter';
import { toyParade } from './toy-parade';
import { mosaicFerry } from './mosaic-ferry';
import { moonlitPuppetPost } from './moonlit-puppet-post';
import { fireflyFreight } from './firefly-freight';
import { rainlineRadio } from './rainline-radio';
import { kitesOfWindPoint } from './kites-of-wind-point';
import { ribbonLoom } from './ribbon-loom';
import { shadowArchive } from './shadow-archive';
import { lotusBend } from './lotus-bend';
import { glowstepCrew } from './glowstep-crew';
import { lanternArcade } from './lantern-arcade';
import { windseedPark } from './windseed-park';
import { courtyardPress } from './courtyard-press';
import { robotGames } from './robot-games';
import { floatingGallery } from './floating-gallery';
import { moonDial } from './moon-dial';
import { bitwingCinema } from './bitwing-cinema';
import { rainwhaleAtlas } from './rainwhale-atlas';
import { walkingGrove } from './walking-grove';
import { paperRainmakers } from './paper-rainmakers';
import { vanishingCarriage } from './vanishing-carriage';
import { claybackParade } from './clayback-parade';
import { glassReef } from './glass-reef';
import { sugarwingStudio } from './sugarwing-studio';
import { cityInADrop } from './city-in-a-drop';
import { rainGraffitiClub } from './rain-graffiti-club';
import { verbFoundry } from './verb-foundry';
import { tomorrowHasTwoDoors } from './tomorrow-has-two-doors';
import { tenShirtDerby } from './ten-shirt-derby';
import { brassMenagerie } from './brass-menagerie';
import { echoShells } from './echo-shells';
import { hollowSea } from './hollow-sea';
import { afterimageHarbour } from './afterimage-harbour';
import { foldawaySky } from './foldaway-sky';
import { borrowedMinute } from './borrowed-minute';
import { tandemDrift } from './tandem-drift';
import { parcelZero } from './parcel-zero';
import { neonRavine } from './neon-ravine';
import { hushLine } from './hush-line';
import { lastGreenRoof } from './last-green-roof';

/** Every game, for tests and specifications. The app loads one at a time. */
export const games: Readonly<Record<GameId, GameDefinition>> = {
  'plank-bridge': plankBridge,
  'droplet-journey': dropletJourney,
  'beam-keeper': beamKeeper,
  'greenhouse-rescue': greenhouseRescue,
  'sliding-lab': slidingLab,
  'key-keepers': keyKeepers,
  'bone-workshop': boneWorkshop,
  'sunny-patch': sunnyPatch,
  'meadow-web': meadowWeb,
  'weather-workshop': weatherWorkshop,
  'circuit-town': circuitTown,
  'sound-studio': soundStudio,
  'bloom-valley': bloomValley,
  'life-nursery': lifeNursery,
  'salvage-lab': salvageLab,
  'undo-machine': undoMachine,
  'sky-sea-rescue': skySeaRescue,
  'orbit-station': orbitStation,
  'mixture-mission': mixtureMission,
  skykeepers,
  lightkeepers,
  'garden-of-discovery': gardenOfDiscovery,
  'travelling-workshop': travellingWorkshop,
  'lighthouse-letter': lighthouseLetter,
  'toy-parade': toyParade,
  'mosaic-ferry': mosaicFerry,
  'moonlit-puppet-post': moonlitPuppetPost,
  'firefly-freight': fireflyFreight,
  'rainline-radio': rainlineRadio,
  'kites-of-wind-point': kitesOfWindPoint,
  'ribbon-loom': ribbonLoom,
  'shadow-archive': shadowArchive,
  'lotus-bend': lotusBend,
  'glowstep-crew': glowstepCrew,
  'lantern-arcade': lanternArcade,
  'windseed-park': windseedPark,
  'courtyard-press': courtyardPress,
  'robot-games': robotGames,
  'floating-gallery': floatingGallery,
  'moon-dial': moonDial,
  'bitwing-cinema': bitwingCinema,
  'rainwhale-atlas': rainwhaleAtlas,
  'walking-grove': walkingGrove,
  'paper-rainmakers': paperRainmakers,
  'vanishing-carriage': vanishingCarriage,
  'clayback-parade': claybackParade,
  'glass-reef': glassReef,
  'sugarwing-studio': sugarwingStudio,
  'city-in-a-drop': cityInADrop,
  'rain-graffiti-club': rainGraffitiClub,
  'verb-foundry': verbFoundry,
  'tomorrow-has-two-doors': tomorrowHasTwoDoors,
  'ten-shirt-derby': tenShirtDerby,
  'brass-menagerie': brassMenagerie,
  'echo-shells': echoShells,
  'hollow-sea': hollowSea,
  'afterimage-harbour': afterimageHarbour,
  'foldaway-sky': foldawaySky,
  'borrowed-minute': borrowedMinute,
  'tandem-drift': tandemDrift,
  'parcel-zero': parcelZero,
  'neon-ravine': neonRavine,
  'hush-line': hushLine,
  'last-green-roof': lastGreenRoof,
  'sideways-city': sidewaysCity,
  'coupling-yard': couplingYard,
  'glass-detective': glassDetective,
  'noon-gate': noonGate,
  'invisible-seats': invisibleSeats,
  'enthalpy-hotel': enthalpyHotel,
  'carbon-tailor': carbonTailor,
  'colour-of-ash': colourOfAsh,
  'midnight-leaf': midnightLeaf,
  'room-in-words': roomInWords,
  'tens-harbour': tensHarbour,
  'market-change': marketChange,
  'array-orchard': arrayOrchard,
  'picnic-sharing': picnicSharing,
  'quilt-quarters': quiltQuarters,
  'workshop-measures': workshopMeasures,
  'turning-tile-yard': turningTileYard,
  'birdwatch-chart': birdwatchChart,
  'rainbow-lunchbox': rainbowLunchbox,
  'healthy-habits': healthyHabits,
  'growing-up-hollow': growingUpHollow,
  'pulse-courier': pulseCourier,
  'microbe-commons': microbeCommons,
  'aurora-switchworks': auroraSwitchworks,
  'slipstream-station': slipstreamStation,
  'digit-lift-depot': digitLiftDepot,
  'twin-sample-studio': twinSampleStudio,
  'texture-trail': textureTrail,
  'raincoat-workshop': raincoatWorkshop,
  'hedgerow-homes': hedgerowHomes,
  'sprout-station': sproutStation,
  'season-wheel': seasonWheel,
  'meridian-relay': meridianRelay,
  'hundreds-observatory': hundredsObservatory,
  'parcel-post-office': parcelPostOffice,
  'honeycomb-works': honeycombWorks,
  'expedition-supplies': expeditionSupplies,
  'potion-measures': potionMeasures,
  'festival-grounds': festivalGrounds,
  'angle-architects': angleArchitects,
  'library-data-desk': libraryDataDesk,
  'clue-lanterns': clueLanterns,
  'story-bridge': storyBridge,
  'word-garden': wordGarden,
  'sentence-forge': sentenceForge,
  'punctuation-post': punctuationPost,
  'noticeboard-studio': noticeboardStudio,
  'simile-studio': simileStudio,
  'spelling-harbour': spellingHarbour,
};
