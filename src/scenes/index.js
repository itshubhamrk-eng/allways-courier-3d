// Scene modules in journey order. Each default-exports { id, build(ctx) }.
import doorstep from './doorstep.js';
import city from './city.js';
import hub from './hub.js';
import highway from './highway.js';
import rail from './rail.js';
import airport from './airport.js';
import port from './port.js';

export const scenes = [doorstep, city, hub, highway, rail, airport, port];
