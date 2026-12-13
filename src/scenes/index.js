// Scene modules in journey order. Each default-exports { id, build(ctx) }.
import doorstep from './doorstep.js';
import city from './city.js';
import hub from './hub.js';

export const scenes = [doorstep, city, hub];
