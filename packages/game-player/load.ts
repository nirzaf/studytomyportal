import type { ComponentType } from 'react';
import { isGameId, type GameId } from '@studytomy/game-engine/ids';
import type { GameDefinition } from '@studytomy/game-engine/types';
import type { ModelProps, SceneProps } from './scene-kit';
import type { Model3D } from './three-d/model';

export interface LoadedGame {
  readonly game: GameDefinition;
  readonly Opening?: ComponentType;
  readonly Tools?: ComponentType<SceneProps>;
  readonly Scene: ComponentType<SceneProps>;
  /** Describes the same picture in 3D, for games that offer a 3D view. */
  readonly model?: (props: ModelProps) => Model3D;
}

const from = async (
  rules: Promise<GameDefinition>,
  picture: Promise<ComponentType<SceneProps>>,
): Promise<LoadedGame> => {
  const [game, Scene] = await Promise.all([rules, picture]);
  return { game, Scene };
};
/** For games whose scene module also exports a 3D model. */
const with3D = async (
  rules: Promise<GameDefinition>,
  scene: Promise<{
    Opening?: ComponentType;
    Tools?: ComponentType<SceneProps>;
    Scene: ComponentType<SceneProps>;
    model: (props: ModelProps) => Model3D;
  }>,
): Promise<LoadedGame> => {
  const [game, { Scene, Opening, Tools, model }] = await Promise.all([
    rules,
    scene,
  ]);
  return { game, Scene, Opening, Tools, model };
};
/** For games whose 3D model lives in its own module, beside the flat picture. */
const withModel = async (
  rules: Promise<GameDefinition>,
  picture: Promise<ComponentType<SceneProps>>,
  shape: Promise<{ model: (props: ModelProps) => Model3D }>,
): Promise<LoadedGame> => {
  const [game, Scene, { model }] = await Promise.all([rules, picture, shape]);
  return { game, Scene, model };
};
const firstScenes = async (id: keyof typeof import('./scenes').scenes) =>
  (await import('./scenes')).scenes[id];

/** Each game is fetched only when its lesson is played. */
const loaders: Readonly<Record<GameId, () => Promise<LoadedGame>>> = {
  'sideways-city': () =>
    with3D(
      import('@studytomy/game-engine/sideways-city').then(
        (m) => m.sidewaysCity,
      ),
      import('./scenes/sideways-city'),
    ),
  'coupling-yard': () =>
    with3D(
      import('@studytomy/game-engine/coupling-yard').then(
        (m) => m.couplingYard,
      ),
      import('./scenes/coupling-yard'),
    ),
  'glass-detective': () =>
    with3D(
      import('@studytomy/game-engine/glass-detective').then(
        (m) => m.glassDetective,
      ),
      import('./scenes/glass-detective'),
    ),
  'noon-gate': () =>
    with3D(
      import('@studytomy/game-engine/noon-gate').then((m) => m.noonGate),
      import('./scenes/noon-gate'),
    ),
  'invisible-seats': () =>
    with3D(
      import('@studytomy/game-engine/invisible-seats').then(
        (m) => m.invisibleSeats,
      ),
      import('./scenes/invisible-seats'),
    ),
  'enthalpy-hotel': () =>
    with3D(
      import('@studytomy/game-engine/enthalpy-hotel').then(
        (m) => m.enthalpyHotel,
      ),
      import('./scenes/enthalpy-hotel'),
    ),
  'carbon-tailor': () =>
    with3D(
      import('@studytomy/game-engine/carbon-tailor').then(
        (m) => m.carbonTailor,
      ),
      import('./scenes/carbon-tailor'),
    ),
  'colour-of-ash': () =>
    with3D(
      import('@studytomy/game-engine/colour-of-ash').then((m) => m.colourOfAsh),
      import('./scenes/colour-of-ash'),
    ),
  'midnight-leaf': () =>
    with3D(
      import('@studytomy/game-engine/midnight-leaf').then(
        (m) => m.midnightLeaf,
      ),
      import('./scenes/midnight-leaf'),
    ),
  'meridian-relay': () =>
    with3D(
      import('@studytomy/game-engine/meridian-relay').then(
        (m) => m.meridianRelay,
      ),
      import('./scenes/meridian-relay'),
    ),
  'room-in-words': () =>
    with3D(
      import('@studytomy/game-engine/room-in-words').then((m) => m.roomInWords),
      import('./scenes/room-in-words'),
    ),
  'plank-bridge': () =>
    withModel(
      import('@studytomy/game-engine/plank-bridge').then((m) => m.plankBridge),
      firstScenes('plank-bridge'),
      import('./scenes/models/plank-bridge'),
    ),
  'droplet-journey': () =>
    withModel(
      import('@studytomy/game-engine/droplet-journey').then(
        (m) => m.dropletJourney,
      ),
      firstScenes('droplet-journey'),
      import('./scenes/models/droplet-journey'),
    ),
  'beam-keeper': () =>
    withModel(
      import('@studytomy/game-engine/beam-keeper').then((m) => m.beamKeeper),
      import('./scenes/beam-keeper').then((m) => m.Scene),
      import('./scenes/models/beam-keeper'),
    ),
  'greenhouse-rescue': () =>
    withModel(
      import('@studytomy/game-engine/greenhouse-rescue').then(
        (m) => m.greenhouseRescue,
      ),
      firstScenes('greenhouse-rescue'),
      import('./scenes/models/greenhouse-rescue'),
    ),
  'sliding-lab': () =>
    withModel(
      import('@studytomy/game-engine/sliding-lab').then((m) => m.slidingLab),
      firstScenes('sliding-lab'),
      import('./scenes/models/sliding-lab'),
    ),
  'key-keepers': () =>
    withModel(
      import('@studytomy/game-engine/key-keepers').then((m) => m.keyKeepers),
      import('./scenes/key-keepers').then((m) => m.Scene),
      import('./scenes/models/key-keepers'),
    ),
  'bone-workshop': () =>
    withModel(
      import('@studytomy/game-engine/bone-workshop').then(
        (m) => m.boneWorkshop,
      ),
      import('./scenes/bone-workshop').then((m) => m.Scene),
      import('./scenes/models/bone-workshop'),
    ),
  'sunny-patch': () =>
    withModel(
      import('@studytomy/game-engine/sunny-patch').then((m) => m.sunnyPatch),
      import('./scenes/sunny-patch').then((m) => m.Scene),
      import('./scenes/models/sunny-patch'),
    ),
  'meadow-web': () =>
    withModel(
      import('@studytomy/game-engine/meadow-web').then((m) => m.meadowWeb),
      import('./scenes/meadow-web').then((m) => m.Scene),
      import('./scenes/models/meadow-web'),
    ),
  'weather-workshop': () =>
    withModel(
      import('@studytomy/game-engine/weather-workshop').then(
        (m) => m.weatherWorkshop,
      ),
      import('./scenes/weather-workshop').then((m) => m.Scene),
      import('./scenes/models/weather-workshop'),
    ),
  'circuit-town': () =>
    withModel(
      import('@studytomy/game-engine/circuit-town').then((m) => m.circuitTown),
      import('./scenes/circuit-town').then((m) => m.Scene),
      import('./scenes/models/circuit-town'),
    ),
  'sound-studio': () =>
    withModel(
      import('@studytomy/game-engine/sound-studio').then((m) => m.soundStudio),
      import('./scenes/sound-studio').then((m) => m.Scene),
      import('./scenes/models/sound-studio'),
    ),
  'bloom-valley': () =>
    withModel(
      import('@studytomy/game-engine/bloom-valley').then((m) => m.bloomValley),
      import('./scenes/bloom-valley').then((m) => m.Scene),
      import('./scenes/models/bloom-valley'),
    ),
  'life-nursery': () =>
    withModel(
      import('@studytomy/game-engine/life-nursery').then((m) => m.lifeNursery),
      import('./scenes/life-nursery').then((m) => m.Scene),
      import('./scenes/models/life-nursery'),
    ),
  'salvage-lab': () =>
    withModel(
      import('@studytomy/game-engine/salvage-lab').then((m) => m.salvageLab),
      import('./scenes/salvage-lab').then((m) => m.Scene),
      import('./scenes/models/salvage-lab'),
    ),
  'undo-machine': () =>
    withModel(
      import('@studytomy/game-engine/undo-machine').then((m) => m.undoMachine),
      import('./scenes/undo-machine').then((m) => m.Scene),
      import('./scenes/models/undo-machine'),
    ),
  'sky-sea-rescue': () =>
    withModel(
      import('@studytomy/game-engine/sky-sea-rescue').then(
        (m) => m.skySeaRescue,
      ),
      import('./scenes/sky-sea-rescue').then((m) => m.Scene),
      import('./scenes/models/sky-sea-rescue'),
    ),
  'orbit-station': () =>
    withModel(
      import('@studytomy/game-engine/orbit-station').then(
        (m) => m.orbitStation,
      ),
      import('./scenes/orbit-station').then((m) => m.Scene),
      import('./scenes/models/orbit-station'),
    ),
  'mixture-mission': () =>
    with3D(
      import('@studytomy/game-engine/mixture-mission').then(
        (m) => m.mixtureMission,
      ),
      import('./scenes/mixture-mission'),
    ),
  skykeepers: () =>
    with3D(
      import('@studytomy/game-engine/skykeepers').then((m) => m.skykeepers),
      import('./scenes/skykeepers'),
    ),
  lightkeepers: () =>
    with3D(
      import('@studytomy/game-engine/lightkeepers').then((m) => m.lightkeepers),
      import('./scenes/lightkeepers'),
    ),
  'garden-of-discovery': () =>
    with3D(
      import('@studytomy/game-engine/garden-of-discovery').then(
        (m) => m.gardenOfDiscovery,
      ),
      import('./scenes/garden-of-discovery'),
    ),
  'travelling-workshop': () =>
    with3D(
      import('@studytomy/game-engine/travelling-workshop').then(
        (m) => m.travellingWorkshop,
      ),
      import('./scenes/travelling-workshop'),
    ),
  'lighthouse-letter': () =>
    with3D(
      import('@studytomy/game-engine/lighthouse-letter').then(
        (m) => m.lighthouseLetter,
      ),
      import('./scenes/lighthouse-letter'),
    ),
  'toy-parade': () =>
    with3D(
      import('@studytomy/game-engine/toy-parade').then((m) => m.toyParade),
      import('./scenes/toy-parade'),
    ),
  'mosaic-ferry': () =>
    with3D(
      import('@studytomy/game-engine/mosaic-ferry').then((m) => m.mosaicFerry),
      import('./scenes/mosaic-ferry'),
    ),
  'moonlit-puppet-post': () =>
    with3D(
      import('@studytomy/game-engine/moonlit-puppet-post').then(
        (m) => m.moonlitPuppetPost,
      ),
      import('./scenes/moonlit-puppet-post'),
    ),
  'firefly-freight': () =>
    with3D(
      import('@studytomy/game-engine/firefly-freight').then(
        (m) => m.fireflyFreight,
      ),
      import('./scenes/firefly-freight'),
    ),
  'rainline-radio': () =>
    with3D(
      import('@studytomy/game-engine/rainline-radio').then(
        (m) => m.rainlineRadio,
      ),
      import('./scenes/rainline-radio'),
    ),
  'kites-of-wind-point': () =>
    with3D(
      import('@studytomy/game-engine/kites-of-wind-point').then(
        (m) => m.kitesOfWindPoint,
      ),
      import('./scenes/kites-of-wind-point'),
    ),
  'ribbon-loom': () =>
    with3D(
      import('@studytomy/game-engine/ribbon-loom').then((m) => m.ribbonLoom),
      import('./scenes/ribbon-loom'),
    ),
  'shadow-archive': () =>
    with3D(
      import('@studytomy/game-engine/shadow-archive').then(
        (m) => m.shadowArchive,
      ),
      import('./scenes/shadow-archive'),
    ),
  'lotus-bend': () =>
    with3D(
      import('@studytomy/game-engine/lotus-bend').then((m) => m.lotusBend),
      import('./scenes/lotus-bend'),
    ),
  'glowstep-crew': () =>
    with3D(
      import('@studytomy/game-engine/glowstep-crew').then(
        (m) => m.glowstepCrew,
      ),
      import('./scenes/glowstep-crew'),
    ),
  'lantern-arcade': () =>
    with3D(
      import('@studytomy/game-engine/lantern-arcade').then(
        (m) => m.lanternArcade,
      ),
      import('./scenes/lantern-arcade'),
    ),
  'windseed-park': () =>
    with3D(
      import('@studytomy/game-engine/windseed-park').then(
        (m) => m.windseedPark,
      ),
      import('./scenes/windseed-park'),
    ),
  'courtyard-press': () =>
    with3D(
      import('@studytomy/game-engine/courtyard-press').then(
        (m) => m.courtyardPress,
      ),
      import('./scenes/courtyard-press'),
    ),
  'robot-games': () =>
    with3D(
      import('@studytomy/game-engine/robot-games').then((m) => m.robotGames),
      import('./scenes/robot-games'),
    ),
  'floating-gallery': () =>
    with3D(
      import('@studytomy/game-engine/floating-gallery').then(
        (m) => m.floatingGallery,
      ),
      import('./scenes/floating-gallery'),
    ),
  'moon-dial': () =>
    with3D(
      import('@studytomy/game-engine/moon-dial').then((m) => m.moonDial),
      import('./scenes/moon-dial'),
    ),
  'bitwing-cinema': () =>
    with3D(
      import('@studytomy/game-engine/bitwing-cinema').then(
        (m) => m.bitwingCinema,
      ),
      import('./scenes/bitwing-cinema'),
    ),
  'rainwhale-atlas': () =>
    with3D(
      import('@studytomy/game-engine/rainwhale-atlas').then(
        (m) => m.rainwhaleAtlas,
      ),
      import('./scenes/rainwhale-atlas'),
    ),
  'walking-grove': () =>
    with3D(
      import('@studytomy/game-engine/walking-grove').then(
        (m) => m.walkingGrove,
      ),
      import('./scenes/walking-grove'),
    ),
  'paper-rainmakers': () =>
    with3D(
      import('@studytomy/game-engine/paper-rainmakers').then(
        (m) => m.paperRainmakers,
      ),
      import('./scenes/paper-rainmakers'),
    ),
  'vanishing-carriage': () =>
    with3D(
      import('@studytomy/game-engine/vanishing-carriage').then(
        (m) => m.vanishingCarriage,
      ),
      import('./scenes/vanishing-carriage'),
    ),
  'clayback-parade': () =>
    with3D(
      import('@studytomy/game-engine/clayback-parade').then(
        (m) => m.claybackParade,
      ),
      import('./scenes/clayback-parade'),
    ),
  'glass-reef': () =>
    with3D(
      import('@studytomy/game-engine/glass-reef').then((m) => m.glassReef),
      import('./scenes/glass-reef'),
    ),
  'sugarwing-studio': () =>
    with3D(
      import('@studytomy/game-engine/sugarwing-studio').then(
        (m) => m.sugarwingStudio,
      ),
      import('./scenes/sugarwing-studio'),
    ),
  'city-in-a-drop': () =>
    with3D(
      import('@studytomy/game-engine/city-in-a-drop').then(
        (m) => m.cityInADrop,
      ),
      import('./scenes/city-in-a-drop'),
    ),
  'rain-graffiti-club': () =>
    with3D(
      import('@studytomy/game-engine/rain-graffiti-club').then(
        (m) => m.rainGraffitiClub,
      ),
      import('./scenes/rain-graffiti-club'),
    ),
  'verb-foundry': () =>
    with3D(
      import('@studytomy/game-engine/verb-foundry').then((m) => m.verbFoundry),
      import('./scenes/verb-foundry'),
    ),
  'tomorrow-has-two-doors': () =>
    with3D(
      import('@studytomy/game-engine/tomorrow-has-two-doors').then(
        (m) => m.tomorrowHasTwoDoors,
      ),
      import('./scenes/tomorrow-has-two-doors'),
    ),
  'ten-shirt-derby': () =>
    with3D(
      import('@studytomy/game-engine/ten-shirt-derby').then(
        (m) => m.tenShirtDerby,
      ),
      import('./scenes/ten-shirt-derby'),
    ),
  'brass-menagerie': () =>
    with3D(
      import('@studytomy/game-engine/brass-menagerie').then(
        (m) => m.brassMenagerie,
      ),
      import('./scenes/brass-menagerie'),
    ),
  'echo-shells': () =>
    with3D(
      import('@studytomy/game-engine/echo-shells').then((m) => m.echoShells),
      import('./scenes/echo-shells'),
    ),
  'hollow-sea': () =>
    with3D(
      import('@studytomy/game-engine/hollow-sea').then((m) => m.hollowSea),
      import('./scenes/hollow-sea'),
    ),
  'afterimage-harbour': () =>
    with3D(
      import('@studytomy/game-engine/afterimage-harbour').then(
        (m) => m.afterimageHarbour,
      ),
      import('./scenes/afterimage-harbour'),
    ),
  'foldaway-sky': () =>
    with3D(
      import('@studytomy/game-engine/foldaway-sky').then((m) => m.foldawaySky),
      import('./scenes/foldaway-sky'),
    ),
  'borrowed-minute': () =>
    with3D(
      import('@studytomy/game-engine/borrowed-minute').then(
        (m) => m.borrowedMinute,
      ),
      import('./scenes/borrowed-minute'),
    ),
  'tandem-drift': () =>
    with3D(
      import('@studytomy/game-engine/tandem-drift').then((m) => m.tandemDrift),
      import('./scenes/tandem-drift'),
    ),
  'parcel-zero': () =>
    with3D(
      import('@studytomy/game-engine/parcel-zero').then((m) => m.parcelZero),
      import('./scenes/parcel-zero'),
    ),
  'neon-ravine': () =>
    with3D(
      import('@studytomy/game-engine/neon-ravine').then((m) => m.neonRavine),
      import('./scenes/neon-ravine'),
    ),
  'hush-line': () =>
    with3D(
      import('@studytomy/game-engine/hush-line').then((m) => m.hushLine),
      import('./scenes/hush-line'),
    ),
  'last-green-roof': () =>
    with3D(
      import('@studytomy/game-engine/last-green-roof').then(
        (m) => m.lastGreenRoof,
      ),
      import('./scenes/last-green-roof'),
    ),
  'tens-harbour': () =>
    withModel(
      import('@studytomy/game-engine/tens-harbour').then((m) => m.tensHarbour),
      import('./scenes/tens-harbour').then((m) => m.Scene),
      import('./scenes/models/tens-harbour'),
    ),
  'market-change': () =>
    withModel(
      import('@studytomy/game-engine/market-change').then(
        (m) => m.marketChange,
      ),
      import('./scenes/market-change').then((m) => m.Scene),
      import('./scenes/models/market-change'),
    ),
  'array-orchard': () =>
    withModel(
      import('@studytomy/game-engine/array-orchard').then(
        (m) => m.arrayOrchard,
      ),
      import('./scenes/array-orchard').then((m) => m.Scene),
      import('./scenes/models/array-orchard'),
    ),
  'picnic-sharing': () =>
    withModel(
      import('@studytomy/game-engine/picnic-sharing').then(
        (m) => m.picnicSharing,
      ),
      import('./scenes/picnic-sharing').then((m) => m.Scene),
      import('./scenes/models/picnic-sharing'),
    ),
  'quilt-quarters': () =>
    withModel(
      import('@studytomy/game-engine/quilt-quarters').then(
        (m) => m.quiltQuarters,
      ),
      import('./scenes/quilt-quarters').then((m) => m.Scene),
      import('./scenes/models/quilt-quarters'),
    ),
  'workshop-measures': () =>
    from(
      import('@studytomy/game-engine/workshop-measures').then(
        (m) => m.workshopMeasures,
      ),
      import('./scenes/workshop-measures').then((m) => m.Scene),
    ),
  'turning-tile-yard': () =>
    from(
      import('@studytomy/game-engine/turning-tile-yard').then(
        (m) => m.turningTileYard,
      ),
      import('./scenes/turning-tile-yard').then((m) => m.Scene),
    ),
  'birdwatch-chart': () =>
    from(
      import('@studytomy/game-engine/birdwatch-chart').then(
        (m) => m.birdwatchChart,
      ),
      import('./scenes/birdwatch-chart').then((m) => m.Scene),
    ),
  'rainbow-lunchbox': () =>
    from(
      import('@studytomy/game-engine/rainbow-lunchbox').then(
        (m) => m.rainbowLunchbox,
      ),
      import('./scenes/rainbow-lunchbox').then((m) => m.Scene),
    ),
  'healthy-habits': () =>
    from(
      import('@studytomy/game-engine/healthy-habits').then(
        (m) => m.healthyHabits,
      ),
      import('./scenes/healthy-habits').then((m) => m.Scene),
    ),
  'growing-up-hollow': () =>
    withModel(
      import('@studytomy/game-engine/growing-up-hollow').then(
        (m) => m.growingUpHollow,
      ),
      import('./scenes/growing-up-hollow').then((m) => m.Scene),
      import('./scenes/models/growing-up-hollow'),
    ),
  'slipstream-station': () =>
    withModel(
      import('@studytomy/game-engine/slipstream-station').then(
        (m) => m.slipstreamStation,
      ),
      import('./scenes/slipstream-station').then((m) => m.Scene),
      import('./scenes/models/slipstream-station'),
    ),
  'aurora-switchworks': () =>
    with3D(
      import('@studytomy/game-engine/aurora-switchworks').then(
        (m) => m.auroraSwitchworks,
      ),
      import('./scenes/aurora-switchworks'),
    ),
  'microbe-commons': () =>
    withModel(
      import('@studytomy/game-engine/microbe-commons').then(
        (m) => m.microbeCommons,
      ),
      import('./scenes/microbe-commons').then((m) => m.Scene),
      import('./scenes/models/microbe-commons'),
    ),
  'pulse-courier': () =>
    from(
      import('@studytomy/game-engine/pulse-courier').then(
        (m) => m.pulseCourier,
      ),
      import('./scenes/pulse-courier').then((m) => m.Scene),
    ),
  'digit-lift-depot': () =>
    from(
      import('@studytomy/game-engine/digit-lift-depot').then(
        (m) => m.digitLiftDepot,
      ),
      import('./scenes/digit-lift-depot').then((m) => m.Scene),
    ),
  'twin-sample-studio': () =>
    from(
      import('@studytomy/game-engine/twin-sample-studio').then(
        (m) => m.twinSampleStudio,
      ),
      import('./scenes/twin-sample-studio').then((m) => m.Scene),
    ),
  'texture-trail': () =>
    from(
      import('@studytomy/game-engine/texture-trail').then(
        (m) => m.textureTrail,
      ),
      import('./scenes/texture-trail').then((m) => m.Scene),
    ),
  'raincoat-workshop': () =>
    from(
      import('@studytomy/game-engine/raincoat-workshop').then(
        (m) => m.raincoatWorkshop,
      ),
      import('./scenes/raincoat-workshop').then((m) => m.Scene),
    ),
  'hedgerow-homes': () =>
    from(
      import('@studytomy/game-engine/hedgerow-homes').then(
        (m) => m.hedgerowHomes,
      ),
      import('./scenes/hedgerow-homes').then((m) => m.Scene),
    ),
  'sprout-station': () =>
    from(
      import('@studytomy/game-engine/sprout-station').then(
        (m) => m.sproutStation,
      ),
      import('./scenes/sprout-station').then((m) => m.Scene),
    ),
  'season-wheel': () =>
    from(
      import('@studytomy/game-engine/season-wheel').then((m) => m.seasonWheel),
      import('./scenes/season-wheel').then((m) => m.Scene),
    ),
  'hundreds-observatory': () =>
    with3D(
      import('@studytomy/game-engine/hundreds-observatory').then(
        (m) => m.hundredsObservatory,
      ),
      import('./scenes/hundreds-observatory'),
    ),
  'parcel-post-office': () =>
    with3D(
      import('@studytomy/game-engine/parcel-post-office').then(
        (m) => m.parcelPostOffice,
      ),
      import('./scenes/parcel-post-office'),
    ),
  'honeycomb-works': () =>
    with3D(
      import('@studytomy/game-engine/honeycomb-works').then(
        (m) => m.honeycombWorks,
      ),
      import('./scenes/honeycomb-works'),
    ),
  'expedition-supplies': () =>
    with3D(
      import('@studytomy/game-engine/expedition-supplies').then(
        (m) => m.expeditionSupplies,
      ),
      import('./scenes/expedition-supplies'),
    ),
  'potion-measures': () =>
    with3D(
      import('@studytomy/game-engine/potion-measures').then(
        (m) => m.potionMeasures,
      ),
      import('./scenes/potion-measures'),
    ),
  'festival-grounds': () =>
    with3D(
      import('@studytomy/game-engine/festival-grounds').then(
        (m) => m.festivalGrounds,
      ),
      import('./scenes/festival-grounds'),
    ),
  'angle-architects': () =>
    with3D(
      import('@studytomy/game-engine/angle-architects').then(
        (m) => m.angleArchitects,
      ),
      import('./scenes/angle-architects'),
    ),
  'library-data-desk': () =>
    with3D(
      import('@studytomy/game-engine/library-data-desk').then(
        (m) => m.libraryDataDesk,
      ),
      import('./scenes/library-data-desk'),
    ),
  'clue-lanterns': () =>
    with3D(
      import('@studytomy/game-engine/clue-lanterns').then(
        (m) => m.clueLanterns,
      ),
      import('./scenes/clue-lanterns'),
    ),
  'story-bridge': () =>
    with3D(
      import('@studytomy/game-engine/story-bridge').then((m) => m.storyBridge),
      import('./scenes/story-bridge'),
    ),
  'word-garden': () =>
    with3D(
      import('@studytomy/game-engine/word-garden').then((m) => m.wordGarden),
      import('./scenes/word-garden'),
    ),
  'sentence-forge': () =>
    with3D(
      import('@studytomy/game-engine/sentence-forge').then(
        (m) => m.sentenceForge,
      ),
      import('./scenes/sentence-forge'),
    ),
  'punctuation-post': () =>
    with3D(
      import('@studytomy/game-engine/punctuation-post').then(
        (m) => m.punctuationPost,
      ),
      import('./scenes/punctuation-post'),
    ),
  'noticeboard-studio': () =>
    with3D(
      import('@studytomy/game-engine/noticeboard-studio').then(
        (m) => m.noticeboardStudio,
      ),
      import('./scenes/noticeboard-studio'),
    ),
  'simile-studio': () =>
    with3D(
      import('@studytomy/game-engine/simile-studio').then(
        (m) => m.simileStudio,
      ),
      import('./scenes/simile-studio'),
    ),
  'spelling-harbour': () =>
    with3D(
      import('@studytomy/game-engine/spelling-harbour').then(
        (m) => m.spellingHarbour,
      ),
      import('./scenes/spelling-harbour'),
    ),
};

const loaded = new Map<GameId, Promise<LoadedGame>>();

/** Always gives the same promise for a game, so React can wait for it. */
export function loadGame(id: string): Promise<LoadedGame> {
  if (!isGameId(id)) return Promise.reject(new Error('Unknown game'));
  let game = loaded.get(id);
  if (!game) {
    game = loaders[id]().catch((error: unknown) => {
      loaded.delete(id);
      throw error;
    });
    loaded.set(id, game);
  }
  return game;
}
