# Slipstream Station: Rescue Test Range

Generated from `../../packages/game-engine/slipstream-station.ts` by `bun run games:specs`. Edit the game definition, not this file.

## Concept

- **Genre:** Coastal force laboratory and controlled trials
- **Setting:** A dusk-lit harbour research station with a spring scale, opposing winches, grip tiles and glass flow tunnels.
- **Player role:** Rescue test engineer
- **Guide:** TOMY, your cheerful orange coastal test assistant
- **Mission:** Investigate weight, force balance, friction, grip and water and air resistance.
- **Victory:** complete all 8 levels. There is no way to lose and no timer.

## Story introduction

> Welcome to Slipstream Station. We need evidence before our rescue practice mission.
>
> Read the payload scale, balance the winches, and test contact surfaces and flow bodies.
>
> These are ideal virtual experiments. Real equipment needs proper safety assessment; model comparisons are not real measurements.

## Educational mapping

| Skill                    | Learning objective                                                                          | Mechanic                                                                                      | Evidence                                                                                                            |
| ------------------------ | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Force instruments        | Recognise weight in newtons, compare opposed horizontal forces, and apply braking friction. | Load the model scale, adjust the opposed trolley winches, and select a matched braking trial. | Reads the instrument, chooses force unit/direction, predicts immediate motion, and selects useful braking friction. |
| Control the contact      | Distinguish useful and unwanted friction and tread grip.                                    | Swap friction contact or sole against a fixed reference while controlling the load or tile.   | Makes the specified fair comparison and predicts the relative response.                                             |
| Compare fluid resistance | Explain how air and water resist relative movement and how streamlining can reduce drag.    | Fit body shapes to twin flow tunnels at matched conditions.                                   | Controls medium and speed and predicts qualitative resistance.                                                      |

## Scene

Model scale, horizontal vector winches, fixed-reference contact/grip and fluid-shape comparison bays. Force arrow length is proportional to the labelled newton values. Proposed direction is clearly marked. Qualitative model observations appear only after testing. No actual safety, drag coefficients, speeds or times are predicted.

## Levels

### Gravity gantry

Tutorial (stage 2). Skill: Force instruments. ID: `ss-weight`.

**TOMY says:** The coastal rescue station needs a checked payload before a practice drop. Read the model spring scale and prepare a proposed gravity marker.

**Player instruction:** Choose the payload whose scale reads 6 N. Point the proposed gravity arrow towards Earth and choose the unit for force.

- **Payload blocks:** 1 to 3 in steps of 1
- **Proposed gravity direction:** Towards Earth / Away from Earth / Along the ground
- **Force unit:** Newtons (N) / Kilograms (kg) / Grams (g)

**Starting setup:** Payload blocks: 2; Proposed gravity direction: Away from Earth; Force unit: Kilograms (kg)

**A correct setup:** Payload blocks: 3; Proposed gravity direction: Towards Earth; Force unit: Newtons (N)

**When it works:** The spring scale measures weight, a force due to gravity. If released, the unsupported object initially falls towards Earth.

**Hints, one at a time:**

1. Each identical payload block adds two newtons to the model reading.
2. Gravity acts towards Earth. The reading is a force, not a mass.
3. Use 3 payload blocks, point towards Earth and select newtons.

**Another way to picture it:** Compare the scale pointer with its graduated markings. The arrow is a proposed answer; gravity itself does not change direction.

### Balance the winches

Guided exploration (stage 3). Skill: Force instruments. ID: `ss-balance`.

**TOMY says:** The service trolley is already rolling to the right. Opposed winches now exert two horizontal pulls. Vertical forces are balanced.

**Player instruction:** Keep both winches pulling and make the horizontal forces balanced. Predict the immediate effect on the moving trolley.

- **Left pull:** 0 to 6N in steps of 2
- **Right pull:** 0 to 6N in steps of 2
- **Predict immediate motion:** Motion stays the same / Speeds up to the right / Slows down first

**Starting setup:** Left pull: 0N; Right pull: 6N; Predict immediate motion: Motion stays the same

**A correct setup:** Left pull: 4N; Right pull: 4N; Predict immediate motion: Motion stays the same

**When it works:** The arrow lengths and predicted change agree. Zero resultant force does not mean a moving object must stop.

**Hints, one at a time:**

1. Arrow length shows the size of a force; arrows point in the direction of the pull.
2. Subtract the smaller opposing pull from the larger one. Equal pulls give a zero resultant.
3. Try a left pull of 4 N and a right pull of 4 N. Motion stays the same.

**Another way to picture it:** Imagine the trolley already moving right. A leftward resultant slows it first; a rightward resultant speeds it up. Two equal opposite pulls do not change its velocity.

### Slow the rolling trolley

Challenge (stage 4). Skill: Force instruments. ID: `ss-slow`.

**TOMY says:** The service trolley is already rolling to the right. Opposed winches now exert two horizontal pulls. Vertical forces are balanced.

**Player instruction:** Keep both winches pulling and make the horizontal forces give a resultant of 2 N to the left. Predict the immediate effect on the moving trolley.

- **Left pull:** 0 to 6N in steps of 2
- **Right pull:** 0 to 6N in steps of 2
- **Predict immediate motion:** Motion stays the same / Speeds up to the right / Slows down first

**Starting setup:** Left pull: 0N; Right pull: 6N; Predict immediate motion: Motion stays the same

**A correct setup:** Left pull: 4N; Right pull: 2N; Predict immediate motion: Slows down first

**When it works:** The arrow lengths and predicted change agree. Zero resultant force does not mean a moving object must stop.

**Hints, one at a time:**

1. Arrow length shows the size of a force; arrows point in the direction of the pull.
2. Subtract the smaller opposing pull from the larger one. Equal pulls give a zero resultant.
3. Try a left pull of 4 N and a right pull of 2 N. Slows down first.

**Another way to picture it:** Imagine the trolley already moving right. A leftward resultant slows it first; a rightward resultant speeds it up. Two equal opposite pulls do not change its velocity.

### Brake-pad trial

Challenge (stage 4). Skill: Force instruments. ID: `ss-brake`.

**TOMY says:** The brake rig has a smooth reference pad. Find a textured contact that supplies greater braking resistance at the same load.

**Player instruction:** Fit the textured contact, keep contact load unchanged and predict the resistance.

- **Fit the contact:** Smooth contact / Textured contact / Lubricated bearing
- **Contact load:** Low contact load / Reference contact load / High contact load
- **Predict model resistance:** More / Less / Same

**Starting setup:** Fit the contact: Smooth contact; Contact load: High contact load; Predict model resistance: Same

**A correct setup:** Fit the contact: Textured contact; Contact load: Reference contact load; Predict model resistance: More

**When it works:** Greater model friction helps braking because it opposes the moving wheel.

**Hints, one at a time:**

1. Friction opposes relative sliding. It can be useful in braking or unwanted in a rubbing bearing.
2. This is a fair test: keep the contact load at the reference setting.
3. Choose the textured contact at normal load and predict more model resistance.

**Another way to picture it:** Keep the contact load fixed before comparing the two surfaces. This is a qualitative model, not actual equipment or maintenance advice.

### Quiet bearing bay

Problem-solving mission (stage 5). Skill: Control the contact. ID: `ss-bearing`.

**TOMY says:** A virtual bearing rubs on its housing. Compare the station’s lubricated contact with its textured reference.

**Player instruction:** Choose the lubricated bearing, keep contact load unchanged and predict the resistance.

- **Fit the contact:** Smooth contact / Textured contact / Lubricated bearing
- **Contact load:** Low contact load / Reference contact load / High contact load
- **Predict model resistance:** More / Less / Same

**Starting setup:** Fit the contact: Smooth contact; Contact load: High contact load; Predict model resistance: Same

**A correct setup:** Fit the contact: Lubricated bearing; Contact load: Reference contact load; Predict model resistance: Less

**When it works:** Less model rubbing helps a bearing move freely. Lubrication is useful where friction is unwanted.

**Hints, one at a time:**

1. Friction opposes relative sliding. It can be useful in braking or unwanted in a rubbing bearing.
2. This is a fair test: keep the contact load at the reference setting.
3. Choose the lubricated bearing at normal load and predict less model resistance.

**Another way to picture it:** Keep the contact load fixed before comparing the two surfaces. This is a qualitative model, not actual equipment or maintenance advice.

### Wet-tile grip laboratory

Problem-solving mission (stage 5). Skill: Control the contact. ID: `ss-grip`.

**TOMY says:** Rescue crew footwear is compared on the same model wet tile. A grooved tread gives water a route away from the contact area.

**Player instruction:** Choose a grooved tread and the same wet tile as the plain-sole reference. Predict how the model grip compares.

- **Fit the sole:** Plain sole / Worn tread / Grooved tread
- **Test tile:** Dry test tile / Wet test tile
- **Predict model grip:** More / Less / Same

**Starting setup:** Fit the sole: Worn tread; Test tile: Dry test tile; Predict model grip: Less

**A correct setup:** Fit the sole: Grooved tread; Test tile: Wet test tile; Predict model grip: More

**When it works:** The comparison demonstrates how tread can improve grip on the specified wet model surface.

**Hints, one at a time:**

1. Grip depends on the contact between surfaces. This test is about the specified wet tile, not every real shoe.
2. The grooves give water paths out of the contact area. Do not compare a dry tile with a wet tile.
3. Choose grooved tread, wet tile, and more model grip.

**Another way to picture it:** Keep both tiles wet. Change only the tread. A tread may help in a particular wet condition, but no design guarantees real safety.

### Wind tunnel trials

Advanced mission (stage 6). Skill: Compare fluid resistance. ID: `ss-air`.

**TOMY says:** The wind tunnel compares body shapes at the same imposed speed and frontal width. The body faces the incoming flow.

**Player instruction:** Choose either streamlined body, keep the same medium and speed as the blunt reference, and predict its resistance.

- **Fit the test body:** Blunt test body / Rounded streamlined body / Tapered streamlined body
- **Tunnel medium:** Air / Water
- **Relative flow speed:** Low matched speed / Medium matched speed / High matched speed
- **Predict model resistance:** More / Less / Same

**Starting setup:** Fit the test body: Blunt test body; Tunnel medium: Water; Relative flow speed: High matched speed; Predict model resistance: Same

**A correct setup:** Fit the test body: Rounded streamlined body; Tunnel medium: Air; Relative flow speed: Medium matched speed; Predict model resistance: Less

**When it works:** The observation isolates the changed variable. Resistance acts against the relative movement; the model compares direction of change, not real forces or speeds.

**Hints, one at a time:**

1. A fluid exerts resistance on an object moving relative to it. This tunnel holds the relative speed at a chosen setting.
2. Keep the medium and speed fixed. A smoother outline that tapers lets fluid pass more readily in this model.
3. Choose either streamlined shape, air, the medium matched speed, and predict less resistance.

**Another way to picture it:** Compare the labels on both test bays. Flow arrows show incoming fluid, force arrows show resistance on the body. Their direction alone does not measure actual drag.

### Harbour channel finale

Final challenge (stage 7). Skill: Compare fluid resistance. ID: `ss-water`.

**TOMY says:** The water tunnel compares body shapes at the same imposed speed and frontal width. The body faces the incoming flow.

**Player instruction:** Choose either streamlined body, keep the same medium and speed as the blunt reference, and predict its resistance.

- **Fit the test body:** Blunt test body / Rounded streamlined body / Tapered streamlined body
- **Tunnel medium:** Air / Water
- **Relative flow speed:** Low matched speed / Medium matched speed / High matched speed
- **Predict model resistance:** More / Less / Same

**Starting setup:** Fit the test body: Blunt test body; Tunnel medium: Air; Relative flow speed: High matched speed; Predict model resistance: Same

**A correct setup:** Fit the test body: Rounded streamlined body; Tunnel medium: Water; Relative flow speed: Medium matched speed; Predict model resistance: Less

**When it works:** The observation isolates the changed variable. Resistance acts against the relative movement; the model compares direction of change, not real forces or speeds.

**Hints, one at a time:**

1. A fluid exerts resistance on an object moving relative to it. This tunnel holds the relative speed at a chosen setting.
2. Keep the medium and speed fixed. A smoother outline that tapers lets fluid pass more readily in this model.
3. Choose either streamlined shape, water, the medium matched speed, and predict less resistance.

**Another way to picture it:** Compare the labels on both test bays. Flow arrows show incoming fluid, force arrows show resistance on the body. Their direction alone does not measure actual drag.

## Review levels

One is added before the final challenge when a learner needs more practice with a skill.

### Recheck the arrow sum

Challenge (stage 4). Skill: Force instruments. ID: `ss-force-review`.

**TOMY says:** The service trolley is already rolling to the right. Opposed winches now exert two horizontal pulls. Vertical forces are balanced.

**Player instruction:** Keep both winches pulling and make the horizontal forces give a resultant of 2 N to the right. Predict the immediate effect on the moving trolley.

- **Left pull:** 0 to 6N in steps of 2
- **Right pull:** 0 to 6N in steps of 2
- **Predict immediate motion:** Motion stays the same / Speeds up to the right / Slows down first

**Starting setup:** Left pull: 0N; Right pull: 6N; Predict immediate motion: Motion stays the same

**A correct setup:** Left pull: 2N; Right pull: 4N; Predict immediate motion: Speeds up to the right

**When it works:** The arrow lengths and predicted change agree. Zero resultant force does not mean a moving object must stop.

**Hints, one at a time:**

1. Arrow length shows the size of a force; arrows point in the direction of the pull.
2. Subtract the smaller opposing pull from the larger one. Equal pulls give a zero resultant.
3. Try a left pull of 2 N and a right pull of 4 N. Speeds up to the right.

**Another way to picture it:** Imagine the trolley already moving right. A leftward resultant slows it first; a rightward resultant speeds it up. Two equal opposite pulls do not change its velocity.

### Wet-tile grip laboratory

Problem-solving mission (stage 5). Skill: Control the contact. ID: `ss-grip-review`.

**TOMY says:** Rescue crew footwear is compared on the same model wet tile. A grooved tread gives water a route away from the contact area.

**Player instruction:** Choose a grooved tread and the same wet tile as the plain-sole reference. Predict how the model grip compares.

- **Fit the sole:** Plain sole / Worn tread / Grooved tread
- **Test tile:** Dry test tile / Wet test tile
- **Predict model grip:** More / Less / Same

**Starting setup:** Fit the sole: Worn tread; Test tile: Dry test tile; Predict model grip: Less

**A correct setup:** Fit the sole: Grooved tread; Test tile: Wet test tile; Predict model grip: More

**When it works:** The comparison demonstrates how tread can improve grip on the specified wet model surface.

**Hints, one at a time:**

1. Grip depends on the contact between surfaces. This test is about the specified wet tile, not every real shoe.
2. The grooves give water paths out of the contact area. Do not compare a dry tile with a wet tile.
3. Choose grooved tread, wet tile, and more model grip.

**Another way to picture it:** Keep both tiles wet. Change only the tread. A tread may help in a particular wet condition, but no design guarantees real safety.

### Controlled wind comparison

Advanced mission (stage 6). Skill: Compare fluid resistance. ID: `ss-drag-review`.

**TOMY says:** The wind tunnel compares body shapes at the same imposed speed and frontal width. The body faces the incoming flow.

**Player instruction:** Choose either streamlined body, keep the same medium and speed as the blunt reference, and predict its resistance.

- **Fit the test body:** Blunt test body / Rounded streamlined body / Tapered streamlined body
- **Tunnel medium:** Air / Water
- **Relative flow speed:** Low matched speed / Medium matched speed / High matched speed
- **Predict model resistance:** More / Less / Same

**Starting setup:** Fit the test body: Blunt test body; Tunnel medium: Water; Relative flow speed: High matched speed; Predict model resistance: Same

**A correct setup:** Fit the test body: Rounded streamlined body; Tunnel medium: Air; Relative flow speed: Medium matched speed; Predict model resistance: Less

**When it works:** The observation isolates the changed variable. Resistance acts against the relative movement; the model compares direction of change, not real forces or speeds.

**Hints, one at a time:**

1. A fluid exerts resistance on an object moving relative to it. This tunnel holds the relative speed at a chosen setting.
2. Keep the medium and speed fixed. A smoother outline that tapers lets fluid pass more readily in this model.
3. Choose either streamlined shape, air, the medium matched speed, and predict less resistance.

**Another way to picture it:** Compare the labels on both test bays. Flow arrows show incoming fluid, force arrows show resistance on the body. Their direction alone does not measure actual drag.

## Bonus mission

Unlocked when every skill is secure.

### Air and water comparison

Bonus mission (stage 8). Skill: Compare fluid resistance. ID: `ss-medium-bonus`.

**TOMY says:** An identical virtual body is tested in the air chamber and in the water chamber at matched speed.

**Player instruction:** Use the same blunt body and speed in water. Predict its model resistance compared with the air reference.

- **Fit the test body:** Blunt test body / Rounded streamlined body / Tapered streamlined body
- **Tunnel medium:** Air / Water
- **Relative flow speed:** Low matched speed / Medium matched speed / High matched speed
- **Predict model resistance:** More / Less / Same

**Starting setup:** Fit the test body: Blunt test body; Tunnel medium: Air; Relative flow speed: High matched speed; Predict model resistance: Same

**A correct setup:** Fit the test body: Blunt test body; Tunnel medium: Water; Relative flow speed: Medium matched speed; Predict model resistance: More

**When it works:** The observation isolates the changed variable. Resistance acts against the relative movement; the model compares direction of change, not real forces or speeds.

**Hints, one at a time:**

1. A fluid exerts resistance on an object moving relative to it. This tunnel holds the relative speed at a chosen setting.
2. Keep shape and speed fixed; change only the fluid.
3. Choose water, the blunt body and the medium speed setting. Predict more resistance in this model.

**Another way to picture it:** Compare the labels on both test bays. Flow arrows show incoming fluid, force arrows show resistance on the body. Their direction alone does not measure actual drag.

## Compare endings

**Test another streamlined body** · Find the other streamlined body that reduces model drag at the same medium and speed.

Why does keeping speed and medium fixed help us compare the effect of shape?

## Design your own

This experiment and the ending comparison keep the original result and award no XP.

### Independent streamlining lab

Unscored design challenge. Skill: Compare fluid resistance. ID: `ss-lab`.

**TOMY says:** The water tunnel compares body shapes at the same imposed speed and frontal width. The body faces the incoming flow.

**Player instruction:** Choose either streamlined body, keep the same medium and speed as the blunt reference, and predict its resistance.

- **Fit the test body:** Blunt test body / Rounded streamlined body / Tapered streamlined body
- **Tunnel medium:** Air / Water
- **Relative flow speed:** Low matched speed / Medium matched speed / High matched speed
- **Predict model resistance:** More / Less / Same

**Starting setup:** Fit the test body: Blunt test body; Tunnel medium: Air; Relative flow speed: High matched speed; Predict model resistance: Same

**A correct setup:** Fit the test body: Rounded streamlined body; Tunnel medium: Water; Relative flow speed: Medium matched speed; Predict model resistance: Less

**When it works:** The observation isolates the changed variable. Resistance acts against the relative movement; the model compares direction of change, not real forces or speeds.

**Hints, one at a time:**

1. A fluid exerts resistance on an object moving relative to it. This tunnel holds the relative speed at a chosen setting.
2. Keep the medium and speed fixed. A smoother outline that tapers lets fluid pass more readily in this model.
3. Choose either streamlined shape, water, the medium matched speed, and predict less resistance.

**Another way to picture it:** Compare the labels on both test bays. Flow arrows show incoming fluid, force arrows show resistance on the body. Their direction alone does not measure actual drag.

## Feedback for each misconception

- `load`: The scale does not read the requested weight. Compare the pointer with the graduated markings.
- `gravity`: Gravity pulls the unsupported payload towards Earth. The proposed arrow must point down, not up or sideways.
- `unit`: Weight is a force, measured in newtons (N). Kilograms and grams measure mass.
- `resultant`: Both winches must pull. Compare their opposing arrow lengths and make the requested resultant.
- `motion`: The trolley already moves right. A zero resultant keeps its velocity; an opposing resultant slows it first.
- `controlled`: Keep the specified conditions matched to the reference so one deliberate change is tested.
- `surface`: Fit the requested contact. Textured pads increase model braking resistance; a lubricated bearing reduces rubbing.
- `tread`: Fit the grooved tread for this wet-tile comparison. The plain or worn sole is not the requested design.
- `body`: Choose the requested body or medium. The streamlined shape comparison is at matched frontal width, medium and speed.
- `prediction`: The setup fits the comparison but the prediction does not match the model. Look at the observation, then revise the prediction.

## Rewards and recap

- **Harbour Test Engineer:** finish the mission.
- **Trial Recovery:** solve a level after a test that did not work.
- **Force Investigator:** make every skill secure.
- One calibrated trial stamp is collected for each level.

- Gravity pulls objects towards Earth; weight is a force in newtons.
- Use arrow lengths and direction to compare forces. A balanced moving object need not stop.
- Contact friction, tread and fluid resistance depend on conditions. Streamlining can reduce drag; use controlled tests and avoid real performance claims.
