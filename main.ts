// Midnight Toast Recipe Contest — u-carbon-forge-the-midnight-toast-recipe-contest-561c0226.
//
// The program writes one toast recipe to <MAKEFUN_OUTPUT_DIR>/entry.txt.
// The gate requires UTF-8 text of 1 to 600 characters, not only white space.
//
// The recipe: one thick slice of sourdough plus exactly four ordinary pantry
// ingredients (butter, honey, chilli flakes, flaky sea salt). The twist is
// brown butter — butter cooked until it smells like toasted hazelnuts — paired
// with hot honey (honey + chilli flakes), so the toast is nutty, sticky-sweet,
// warmly spiced and salty-crunchy at once. Three minutes, toaster + one small
// pan, quantities and order given so a first-time cook gets it right.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const RECIPE = `Midnight Brown-Butter Hot-Honey Toast — eaten standing in the dark.

One thick slice of sourdough, 1 tbsp butter, 1 tbsp honey, a pinch each of chilli flakes and flaky sea salt.

Toast the bread until the edges are deep gold and the middle stays soft. Melt the butter in a small pan until it foams, smells like toasted hazelnuts and turns amber, then brush it over the hot crumb. Drizzle the honey so it melts into the butter and pools in the holes. Scatter the chilli flakes and salt on top.

Crackling crust, nutty butter, sticky honey, a slow warm heat, a salty crunch. Three minutes, one pan.
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
if (RECIPE.length > 600 || RECIPE.trim().length === 0) {
  throw new Error(
    `recipe is ${RECIPE.length} chars, outside the gate's 1-600 range`,
  );
}
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), RECIPE, "utf8");
console.log(`wrote entry.txt (${RECIPE.length} chars) to ${outDir}`);
