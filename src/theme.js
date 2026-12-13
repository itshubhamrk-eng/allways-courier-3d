// The only file that knows the brand. Swap the client in here: name, colours, copy, demo data.
export const theme = {
  name: 'All Ways Courier and Logistics',
  logoText: 'ALL WAYS',            // short form painted on vehicles, signs and the top bar
  tagline: 'Courier and logistics, every way it can travel',
  currency: '₹',
  colors: { brand: '#ff5a1f', ink: '#18225a', paper: '#ffffff', ok: '#22c55e' },
  captions: [
    { id: 'doorstep', step: '01 · Doorstep pickup', title: 'We come to your door.', body: 'Book in a minute. A rider is at your gate, parcel scanned and on its way before your tea gets cold.' },
    { id: 'city', step: '02 · City courier', title: 'Handed over. Never lost.', body: 'Every handover is scanned, so you always know who has your parcel. Our vans run while the city sleeps.' },
    { id: 'hub', step: '03 · Sorting hub', title: 'Sorted in minutes.', body: 'Belts, scanners and people who care. Your parcel finds its route among thousands without a pause.' },
    { id: 'highway', step: '04 · Surface transport', title: 'All night, every highway.', body: 'Our trucks cover the long miles after dark, from a single carton to a full load.' },
    { id: 'rail', step: '05 · Rail freight', title: 'Heavy loads, light footprint.', body: 'When weight matters more than hours, rail moves it steadily and for less.' },
    { id: 'airport', step: '06 · Air cargo', title: 'When it cannot wait.', body: 'Express shipments fly out before sunrise and land the same morning.' },
    { id: 'port', step: '07 · Sea freight', title: 'Across oceans, door to door.', body: 'Containers, customs and paperwork handled, to and from ports around the world.' },
    { id: 'network', step: '08 · One network', title: 'However it needs to travel.', body: 'Road, rail, air and sea, joined into one journey you can follow from start to finish.' },
    { id: 'delivered', step: '09 · Delivered', title: 'Right hands. Right on time.', body: 'Proof of delivery reaches you the moment the door opens.' },
  ],
  // Placeholder figures for the pitch. Replace with the client's real numbers before anything goes public.
  numbers: [
    { value: 19000, suffix: '+', label: 'PIN codes served' },
    { value: 220, suffix: '+', label: 'Countries and territories' },
    { value: 98, suffix: '%', label: 'Delivered on time' },
    { value: 12, suffix: ' M', label: 'Parcels a year' },
  ],
  // Placeholder story for the pitch. Replace with the client's own words.
  about: {
    title: 'About All Ways Courier and Logistics',
    lead: 'Courier moves a parcel. Logistics moves a business. We do both, by every route there is.',
    body: 'A courier collects one shipment from one door and gets it to another, quickly and with proof. Logistics is the bigger picture behind it: storing goods, planning routes, choosing road, rail, air or sea, clearing paperwork and keeping every handover on record. All Ways brings the two together under one roof and one tracking number, so a single envelope and a forty-foot container get the same care.',
    points: [
      { title: 'One company, every mode', text: 'Riders, vans, trucks, freight trains, cargo flights and container ships, planned as one network instead of five vendors.' },
      { title: 'Scanned at every handover', text: 'Each time your parcel changes hands it is scanned, so you always know where it is and who has it.' },
      { title: 'Built for people and for business', text: 'Send a gift across town or run a whole supply chain: same team, same tracking, pricing that fits the load.' },
      { title: 'People who pick up the phone', text: 'A named contact for business accounts and real support for everyone, from booking to proof of delivery.' },
    ],
  },
  services: [
    { title: 'Doorstep Courier', sceneId: 'doorstep', text: 'Documents and parcels collected from your door and delivered across the city or the country.' },
    { title: 'Surface Transport', sceneId: 'highway', text: 'Part loads and full truck loads on fixed overnight routes between major cities.' },
    { title: 'Rail Freight', sceneId: 'rail', text: 'Heavy and bulk consignments by container train, at lower cost and lower emissions.' },
    { title: 'Air Cargo', sceneId: 'airport', text: 'Next-morning express for urgent, high-value and time-critical shipments.' },
    { title: 'Sea Freight', sceneId: 'port', text: 'Full and shared containers worldwide, with customs clearance handled for you.' },
    { title: 'Warehousing', sceneId: 'hub', text: 'Storage, pick and pack, and order fulfilment from hubs close to your customers.' },
  ],
  // Demo data only. Nothing here talks to a server.
  demo: {
    tracking: {
      AWC1001: { status: 'in_transit', sceneId: 'highway', eta: 'Tomorrow, by 6 pm', events: [
        { time: 'Today, 9:42 pm', place: 'NH 48, near Vadodara', text: 'On the road to Delhi hub' },
        { time: 'Today, 6:15 pm', place: 'Pune sorting hub', text: 'Sorted and loaded on line-haul truck' },
        { time: 'Today, 4:30 pm', place: 'Pune city', text: 'Picked up by rider' },
        { time: 'Today, 4:02 pm', place: 'Online', text: 'Pickup booked' },
      ] },
      AWC1002: { status: 'out_for_delivery', sceneId: 'delivered', eta: 'Today, by 1 pm', events: [
        { time: 'Today, 8:10 am', place: 'Delhi, Karol Bagh', text: 'Out for delivery' },
        { time: 'Today, 5:25 am', place: 'Delhi hub', text: 'Arrived at delivery hub' },
        { time: 'Yesterday, 11:50 pm', place: 'Delhi airport', text: 'Landed, cleared cargo terminal' },
        { time: 'Yesterday, 9:20 pm', place: 'Pune airport', text: 'Departed on express flight' },
        { time: 'Yesterday, 6:05 pm', place: 'Pune sorting hub', text: 'Sorted for air' },
        { time: 'Yesterday, 3:40 pm', place: 'Pune city', text: 'Picked up by rider' },
      ] },
      AWC1003: { status: 'delivered', sceneId: 'delivered', eta: 'Delivered, Monday 11:24 am', events: [
        { time: 'Mon, 11:24 am', place: 'Kochi, Fort Kochi', text: 'Delivered. Signed by receiver' },
        { time: 'Mon, 8:45 am', place: 'Kochi', text: 'Out for delivery' },
        { time: 'Sun, 7:30 pm', place: 'Kochi port', text: 'Container unloaded, customs cleared' },
        { time: 'Thu, 6:00 am', place: 'Mumbai port', text: 'Sailed on coastal vessel' },
        { time: 'Wed, 2:15 pm', place: 'Mumbai port', text: 'Container loaded' },
        { time: 'Tue, 10:40 pm', place: 'Mumbai rail yard', text: 'Arrived by rail' },
        { time: 'Mon, 9:10 pm', place: 'Pune rail yard', text: 'Loaded on freight train' },
        { time: 'Mon, 3:00 pm', place: 'Pune warehouse', text: 'Collected from sender' },
      ] },
    },
    rates: [
      { service: 'Surface', base: 60, perKg: 18, days: '4 to 6 days' },
      { service: 'Rail Saver', base: 50, perKg: 14, days: '5 to 7 days' },
      { service: 'Express Air', base: 120, perKg: 45, days: '1 to 2 days' },
      { service: 'Same Day', base: 150, perKg: 30, days: 'Today', sameCityOnly: true },
    ],
  },
};

/** Push the brand into CSS variables and the page title. */
export function applyTheme(t, rootEl) {
  rootEl.style.setProperty('--brand', t.colors.brand);
  rootEl.style.setProperty('--ink', t.colors.ink);
  rootEl.style.setProperty('--paper', t.colors.paper);
  rootEl.style.setProperty('--ok', t.colors.ok);
  document.title = `${t.name} · ${t.tagline}`;
}
