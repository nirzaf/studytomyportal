// Keep the 480 × 260 coordinates and pointer targets intact. A taller
// viewport has its origin 299 units below its top (858 − 260, halved).
export const stackPanels = `
@supports selector(svg:has(.chem-upper)){
  @media (max-width:420px) {
    svg.ls-game-scene:has(>.chem-upper) {
      aspect-ratio:480/858;
      max-block-size:none;
      background:linear-gradient(#192545,#392439);
    }
    svg.ls-game-scene:has(>.chem-upper) .chem-wide { display:none }
    svg.ls-game-scene>.chem-upper { transform:translate(42px,-299px) scale(1.65) }
    svg.ls-game-scene>.chem-lower { transform:translate(-354px,130px) scale(1.65) }
  }
}`;
