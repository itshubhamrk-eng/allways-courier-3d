// Scene modules in journey order. Each default-exports { id, build(ctx) }.
import doorstep from './doorstep.js';
import city from './city.js';

export const scenes = [doorstep, city];
