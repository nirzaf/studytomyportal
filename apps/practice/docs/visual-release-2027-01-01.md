# Optional 3D views for 25 existing games

This release adds a new way to explore **existing games**. It does not add 25 new catalogue entries or change their questions, scoring, or curriculum coverage.

| Pull request | Games                                                                               |
| ------------ | ----------------------------------------------------------------------------------- |
| #31          | Plank Bridge, Droplet Journey, Beam Keeper, Greenhouse Rescue, Sliding Lab          |
| #33          | Key Keepers, Bone Workshop, Sunny Patch, Meadow Web, Weather Workshop               |
| #36          | Sound Studio, Bloom Valley, Life Nursery, Salvage Lab, Undo Machine                 |
| #37          | Sky Sea Rescue, Orbit Station, Circuit Town, The Growing-Up Hollow, Microbe Commons |
| #38          | Tens Harbour, Market Change, Array Orchard, Picnic Sharing, The Quilt Quarters      |

## What changes for learners

- Start in the usual flat scene. On a WebGL2-capable device, choose **3D model**, then drag or use the arrow keys to turn the model. The learning controls and feedback remain available. Switch back to the flat view at any time.
- In Array Orchard, the near-double sign matches each mission: the regular level shows 8 + 9 and the bonus shows 9 + 8, both totalling 17.
- Closed opaque solids draw their outer faces only; transparent and sheet-like geometry still renders both sides. Symbols are sized for smaller screens. Devices without WebGL2 still use the flat picture.
- The Quilt Quarters has new catalogue art: TOMY and Rosa show a red quarter in a four-part quilt. Both 480×270 and 960×540 WebP sizes use the existing byte-versioned cache URLs. The other 24 games retain their distinct TOMY illustrations.
- The public game catalogue, signed-out play and the existing TOMY movement and contrast changes are preserved. These are visual enhancements, not new educator approvals.

## How to verify

1. From the public catalogue, search for a game above. Open it as a guest, select **Play**, then **Start the game**.
2. On a WebGL2-capable browser, choose **3D model**, move a learning control and rotate the scene. Switch to the flat view and confirm that the same setting is retained. Repeat on a narrow screen and with reduced motion enabled.
3. Without WebGL2, confirm that the flat picture and controls remain playable. No optional 3D download is required to learn.
4. Search for **The Quilt Quarters**. Check that TOMY and the four panels are visible on both mobile and desktop catalogue cards.
5. The regression suite exercises the registered models for all 25 games at each lesson, review and bonus level. It checks legal coordinates, positive dimensions and the renderer’s scene and lamp budgets.
