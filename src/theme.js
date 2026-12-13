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
  services: [],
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
