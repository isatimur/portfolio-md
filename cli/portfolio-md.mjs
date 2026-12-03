#!/usr/bin/env node
// Entry point for `npx portfolio-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/portfolio-md/scripts/portfolio-md.mjs';

main();
