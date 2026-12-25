import registryText from '../data/registry.toml?raw';
import { loadFromEnvironment } from './wire';

// The cards and warnings the page is built from; how they are read is in wire.ts.
export const { cards, warnings } = await loadFromEnvironment(process.env, registryText);
