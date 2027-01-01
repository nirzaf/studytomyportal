# Runtime Character Animation, Skeleton Retargeting & IK

Verified against `three@0.187.0` (`three/webgpu` and `three/addons/utils/SkeletonUtils.js`). Author
source rigs and NLA clips in Blender via `vitrine-blender` (`characters-fauna-and-animation.md`).

## 1. Deterministic `AnimationMixer` & Stage Protocol `reset()`

Advance animation by the simulation time actually consumed. A separate wall clock or a
second delta clamp can put a gait out of phase with the ground. In this example,
`mixer.update(0)` evaluates the initial pose immediately after reset.

```ts
export function resetMixer(
  mixer: THREE.AnimationMixer,
  actions: Map<string, THREE.AnimationAction>,
  initial: string,
) {
  mixer.stopAllAction();
  mixer.setTime(0);
  for (const a of actions.values()) a.reset().setEffectiveWeight(0).setEffectiveTimeScale(1);
  const start = actions.get(initial);
  if (start) {
    start.reset().setEffectiveWeight(1).play();
    mixer.update(0);
  }
}
```

## 2. Locomotion FSM, Cross-Fading & Additive Layers

- **Cross-fade + hysteresis (stop speed-jitter thrash):** transition `Idle ↔ Walk ↔ Run` with
  deadbands (`Idle→Walk >= 0.30 m/s`, `Walk→Idle < 0.08 m/s`, `Walk→Run >= 2.75 m/s`,
  `Run→Walk < 2.45 m/s`) via `next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1); next.play(); prev.crossFadeTo(next, fadeSec, isCycleSwap);`.
- **Critical Three.js warping trap:** `setEffectiveTimeScale()` internally calls `stopWarping()`!
  Track `warpRemaining = Math.max(0, warpRemaining - dt)` during `Walk ↔ Run` cycle swaps (`warp = true`)
  and **skip** `setEffectiveTimeScale()` until `warpRemaining === 0`. Afterward scale playback speed
  to match ground speed (`clamp(speed / walkClipSpeed, 0.55, 1.5)` for `1.45 m/s` walk;
  `clamp(speed / runClipSpeed, 0.70, 1.45)` for `4.2 m/s` run).
- **Translation** — Give translation one owner. With a capsule in control,
  `hipInfluence = Vector3(0, 1, 0)` strips horizontal hip drift. For root motion,
  pass the world-rotated hip delta to the controller and account for loop wrap and
  blocked travel. Check the loaded foot against its support in both cases.
- **Additive upper-body layers (`AnimationUtils.makeClipAdditive`):** mutates its first argument in
  place and sets `AdditiveAnimationBlendMode`, so always `.clone()` reusable clips first:

```ts
// Verified r187 signature: makeClipAdditive(targetClip, referenceFrame = 0, referenceClip = targetClip, fps = 30)
const additive = THREE.AnimationUtils.makeClipAdditive(gestureClip.clone(), 0, refPoseClip, 30);
const action = mixer.clipAction(additive, undefined, THREE.AdditiveAnimationBlendMode);
action.setLoop(THREE.LoopRepeat, Infinity).reset().setEffectiveWeight(0.75).play();
// One-shots (jump land / stagger): setLoop(THREE.LoopOnce, 1); action.clampWhenFinished = true;
```

## 3. Multi-Instance Cloning & Runtime Retargeting (`SkeletonUtils`)

Standard `gltf.scene.clone()` leaves cloned `SkinnedMesh`es bound to the **original** skeleton.
For independent poses, `SkeletonUtils.clone(gltf.scene)` shares geometry and materials,
clones bones and skeletons, and rebinds the meshes. Include the bones under the cloned
root. Move one instance and verify the original pose stays put.

### `SkeletonUtils.retargetClip` (`three@0.187.0` exact contract)

- [`retargetClip`](https://threejs.org/docs/pages/module-SkeletonUtils.html) needs a target
  `Object3D` with a compatible `.skeleton`. A `SkinnedMesh` supplies it. A group with that
  property and the intended bones can work too. A plain group containing a skinned child
  lacks the property on the group itself.
- The emitted `.bones[name]` tracks resolve on the mixer root or the optional root passed to
  `mixer.clipAction(clip, target)`. Verify a known pose on the actual bound bones. In r187
  supply the target-to-source mapping even for identical names (e.g. `names: { hip: 'hip' }`).
  A track can exist while sampling an unchanged bone. Check a non-rest frame.

| Option (`RetargetOptions`) | Default             | Exact behavior in `three@0.187.0`                                                      |
| -------------------------- | ------------------- | -------------------------------------------------------------------------------------- |
| `names` / `getBoneName`    | `{}` / `undef`      | Maps **`target` bone name → `source` bone name** (`getBoneName` overrides `names`)     |
| `hip` / `hipInfluence`     | `'hip'` / `(1,1,1)` | **Source** hip bone name; `Vector3(0, 1, 0)` strips XZ drift for capsule walkers       |
| `scale` / `hipPosition`    | `1` / `undef`       | Try a rest hip-height ratio in matching frames. Measure residual planted-foot drift    |
| `preserveBonePositions`    | `true`              | Keeps target rig's bone lengths for every bone except `hip`                            |
| `preserveBoneMatrix`       | `true`              | Resets target world matrix during retargeting, then restores it                        |
| `localOffsets`             | `undefined`         | `Record<targetBone, Matrix4>` — rest-pose rotation delta (e.g. Mixamo T-pose → A-pose) |
| `useFirstFramePosition`    | `false`             | Subtracts frame-0 hip offset; `fps` & `trim: [start, end]` control sampling            |

```ts
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

// Map target GLB bone -> Mixamo source bone (Hips, Spine..2, Neck, Head, Left/Right UpLeg/Leg/Foot/Shoulder/Arm/ForeArm)
targetMesh.skeleton.pose();
sourceMesh.skeleton.pose();
targetRoot.updateMatrixWorld(true);
sourceRoot.updateMatrixWorld(true);
const hipScale = targetHipWorldY / Math.max(1e-4, sourceHipWorldY);

const clip = SkeletonUtils.retargetClip(targetMesh, sourceMesh, sourceClip, {
  names: TARGET_TO_MIXAMO,
  hip: 'mixamorigHips',
  scale: hipScale,
  hipInfluence: stripXZ ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 1, 1),
  preserveBonePositions: true,
  preserveBoneMatrix: true,
  localOffsets,
  fps: 60,
});
targetMesh.skeleton.pose(); // restore bind pose after sampling
```

## 4. Analytical 2-Bone Foot IK (Law of Cosines + Pole Vector)

Evaluate the animated pose and its world transforms before the solve. Distinguish a
planted contact from a swinging foot. On touchdown, record the loaded part of the sole
relative to its support. Carry it with that support until transfer or roll-off. A fresh
ray under the animated ankle each frame can slide down a slope or select the next step.
Check the sole offset and orientation against the actual support surface.

Compare hip-to-target distance against the reach of each leg. Adjust the pelvis, stance
or planned foothold if the constraints disagree. A reach clamp protects the solver but
can leave a foot visibly floating. For the free foot, check heel and toe clearance over
the whole swing. A straight interpolation between valid endpoints can cross an obstacle.
Inspect both travel directions, a turn and a change of gradient. Track drift in the
support frame while loaded and compare the final skinned pose with the target.

```ts
// Reuse module-level scratch Vector3 / Quaternion instances in production to avoid GC.
export function solveTwoBoneIK(
  hip: THREE.Bone,
  knee: THREE.Bone,
  ankle: THREE.Bone,
  targetWorld: THREE.Vector3,
  poleWorld: THREE.Vector3,
  weight = 1.0,
) {
  if (weight <= 1e-4) return;
  hip.getWorldPosition(_H);
  knee.getWorldPosition(_K);
  ankle.getWorldPosition(_A);
  const a = _H.distanceTo(_K),
    b = _K.distanceTo(_A);
  if (a < 1e-5 || b < 1e-5) return;

  _aNew.copy(_A).lerp(targetWorld, THREE.MathUtils.clamp(weight, 0, 1));
  _dir.subVectors(_aNew, _H);
  const rawDist = _dir.length();
  if (rawDist < 1e-5) return;
  const c = THREE.MathUtils.clamp(rawDist, Math.abs(a - b) + 1e-4, a + b - 1e-4);
  _dir.divideScalar(rawDist);

  // Orthonormal bend axis in plane (H->Target, H->Pole), falling back to current knee bend
  _bend.subVectors(poleWorld, _H).addScaledVector(_dir, -_bend.dot(_dir));
  if (_bend.lengthSq() < 1e-8) _bend.subVectors(_K, _H).addScaledVector(_dir, -_bend.dot(_dir));
  if (_bend.lengthSq() < 1e-8) return;
  _bend.normalize();

  const cosA = THREE.MathUtils.clamp((a * a + c * c - b * b) / (2 * a * c), -1, 1);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  _kNew
    .copy(_H)
    .addScaledVector(_dir, a * cosA)
    .addScaledVector(_bend, a * sinA);
  _aNew.copy(_H).addScaledVector(_dir, c);

  const alignBone = (bone: THREE.Bone, curEnd: THREE.Vector3, desEnd: THREE.Vector3) => {
    bone.getWorldPosition(_H);
    _uCur.subVectors(curEnd, _H).normalize();
    _uDes.subVectors(desEnd, _H).normalize();
    _qDelta.setFromUnitVectors(_uCur, _uDes);
    bone.getWorldQuaternion(_qWorld).premultiply(_qDelta);
    if (bone.parent) {
      bone.parent.getWorldQuaternion(_qParentInv).invert();
      bone.quaternion.copy(_qParentInv).multiply(_qWorld);
    } else bone.quaternion.copy(_qWorld);
    bone.updateMatrixWorld(true);
  };
  alignBone(hip, _K, _kNew);
  ankle.getWorldPosition(_A);
  alignBone(knee, _A, _aNew);
}
```

## 5. Damped head and neck gaze

This example assumes a particular range of motion and local axes. Fit the limits and
distribution to the rig. Evaluate the base pose before applying the gaze.

1. **Prevent unbounded drift on clips missing Neck/Head tracks:** cache `baseNeck` / `baseHead`
   quaternions and update them only when `!hasApplied || bone.quaternion.angleTo(appliedQuat) > 1e-5`.
2. Transform `lookTargetWorld` and `headPos` into `chestBone` local space (`scratch.copy(chestBone.matrixWorld).invert()`),
   compute `rawYaw = atan2(dx, dz)` and `rawPitch = atan2(dy, max(1e-4, hypot(dx, dz)))`.
3. Fade gaze back to forward when target moves behind shoulders:
   `behindWeight = 1 - smoothstep(|rawYaw|, 65°, 105°)`. Clamp yaw `±45°`, pitch `±30°` (negate pitch
   sign if rig's local `+X` pitches up), multiply by `behindWeight`.
4. Exponentially damp (`k = 1 - exp(-dt / tau)`, `tau = 0.14 s`) and split **`35%` neck / `65%` head**
   (`Euler(pitch * share, yaw * share, 0, 'YXZ')`), writing `bone.quaternion.copy(base).multiply(deltaQuat)`
   and saving `appliedQuat`, then `neckBone.updateMatrixWorld(true)`. Restore `baseNeck`/`baseHead` in `reset()`.

## 6. Disposal Checklist (`3×` Remount Clean)

`AnimationMixer` caches `PropertyBinding` graphs keyed by both `root` and `clip`:

1. `mixer.stopAllAction()` → `for (const c of clips) mixer.uncacheClip(c)` → `mixer.uncacheRoot(mixer.getRoot())`.
2. Dispose each owned skeleton once after its last user (frees `boneTexture` /
   `previousBoneTexture` `DataTexture`s under WebGL2 and under WebGPU rigs exceeding the UBO bone
   limit `bones * 64 > getUniformBufferLimit()`, ~256 bones WebGL2 / ~1024 WebGPU; standard UBO-backed
   WebGPU rigs upload `boneMatrices` via UBOs, so don't expect bone entries in `renderer.info.memory.textures`).
3. Release owned resources after their last use, including geometry, materials and textures.
   Check repeated remounts for growth. Keep assets used by other instances alive.
