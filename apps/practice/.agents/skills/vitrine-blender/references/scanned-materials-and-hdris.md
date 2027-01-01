# Scanned surfaces and HDRIs

Start with the shot that puts the most pressure on the asset. A low tracking view tests
grazing reflections and repeating seams. A polished handle can reveal a missing window
behind the camera even when the backdrop looks convincing.

## Choose a source for the delivery

- For a film, check permission to publish the render. For a browser scene, also check the
  files someone can retrieve from the deployed build. A GLB can contain extractable images.
  Check the model and its included textures separately when their sources differ.
- [Poly Haven](https://polyhaven.com/license) releases its downloadable assets under CC0.
  They allow redistribution and commercial use without a required credit. The site's
  example renders, logos and text have separate terms. [ambientCG](https://docs.ambientcg.com/license/)
  is another source of CC0 assets. Check the item page before choosing a different library.
- For a single asset use the original download. For scripted selection use the
  [Poly Haven API](https://polyhaven.com/our-api) at `https://api.polyhaven.com`.
  Identify the project in the client's User-Agent. Take the ID from the asset page
  at `polyhaven.com/a/{id}`. Inspect `/info/{id}` for metadata and `/files/{id}` for
  formats, resolutions, URLs and sizes. Preserve paths for dependencies under `include`.
  A product serving results from the live API must visibly identify the source under
  the [API terms](https://github.com/Poly-Haven/Public-API/blob/master/ToS.md).
- Keep the source URL, creator, license, chosen variants, physical coverage and conversions
  with the build notes. Keep originals outside the public asset directory. Inspect the
  delivered files for unused variants and source-sized images embedded in exports.

## Calibrate a patch

1. Recover the width and height of **one repeat** from the listing or a measured feature.
   For a 2 m × 1 m repeat on a 5 m × 3 m panel, the UV span is 2.5 × 3. Check the width
   of a single board, course or stitch against a modeled feature. Keep all maps registered.
   If a scan includes joints, align them to the construction or use a continuous patch
   on each piece. A second set of painted joints can survive even a perfect UV unwrap.
2. Inspect the [map definitions](https://docs.polyhaven.com/en/technical-standards/textures).
   Decode an sRGB albedo (`diff`) as color. Load roughness (`rough`), height (`disp`),
   ambient occlusion and normals as Non-Color data. For a packed `arm` map, route red
   to occlusion, green to roughness and blue to metallic. Avoid applying occlusion
   twice. For Blender's [tangent Normal Map node](https://docs.blender.org/manual/en/5.2/render/shader_nodes/displacement/normal_map.html)
   use the matching UV set and OpenGL normal (`nor_gl`). Check a known ridge under
   light from opposite sides. If it reads as a dent, inspect the green channel and
   any importer conversion before flipping it.
3. Establish the height range in metres and the neutral level before displacement.
   A normalized height map alone gives neither. Compare normal alone, height alone and
   the combination. If both maps describe the same grooves, keep one contribution or
   separate coarse displacement from fine normal detail. Use geometry for edges that
   affect silhouette, parallax or contact.
4. Estimate texel demand in the closest crop. If a quarter of a repeat spans 700 pixels
   along one axis, 2,800 source texels along that axis give about one texel per pixel.
   Check both axes, the reflection and motion through mip transitions. Compare a smaller
   variant of each map in the final view. Choose detail by the first visible loss.

## Decide what the panorama lights

Use a linear high-dynamic-range source for lighting. Label the roles it serves in the
build, including camera background, glossy reflection and diffuse illumination. Check
horizon, orientation and the brightest opening with a mirror ball, a matte patch and a
shadow receiver under fixed exposure. A background can look right while light arrives
from the opposite side.

If a separate key reproduces a sun already in the panorama, switch each source off in
turn. Check the shadow direction, highlight count and illuminated patch. Remove the
duplicated contribution from the affected path or use an environment with softer light.
For an interior, a probe rendered at the subject position can include the actual walls,
openings and floor. Move the subject to its travel limits and inspect the reflected
opening before deciding that one probe is sufficient.
