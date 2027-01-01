# Shared animation

The pose, response, travel, reaction and antic clocks belong to the shared
runtime. Dragging and user requests take priority. Visible journeys preserve
rendered frame continuity; viewport resizing or pointer cancellation must not
create a saved pin. Browser visibility suspends rendering and audio; reduced
motion and save-data retain a still SVG. Keep the light-grey tape attached to
the mouth during all supported poses and context loss. Do not introduce a
second animation loop for a host or recreate the renderer for normal updates.

Use deterministic clock/unit tests plus real animation-enabled Chromium
captures and fallback tests. A screenshot alone does not prove continuity.
