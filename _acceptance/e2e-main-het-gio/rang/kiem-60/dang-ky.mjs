// Registers hooks.mjs after tsx, so its resolve and load run first.
import { register } from "node:module";

register(new URL("./hooks.mjs", import.meta.url));
