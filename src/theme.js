// The only file that knows the brand. Swap the client in here: name, colours, copy, services, sample data.
export const theme = {
  name: 'All Ways Courier and Logistics',
  logoText: 'ALL WAYS',
  tagline: 'Surface, air, manpower and 3PL logistics across Maharashtra',
  colors: { brand: '#ff5a1f', ink: '#18225a', paper: '#ffffff', ok: '#22c55e' },
  hero: {
    title: 'Courier and logistics you can', highlight: 'count on',
    text: 'Daily delivery in Pune and Ahmednagar, part and full truck loads across Maharashtra, air cargo, manpower supply and 3PL, from one company.',
    strip: 'Pune · Ahmednagar · All Maharashtra',
  },
  // Service list as given by the client.
  services: [
    { id: 'surface', icon: 'truck', title: 'Surface', text: 'Road transport and last mile delivery, every day.', items: [
      'Daily service and last mile delivery in Pune local and Ahmednagar local',
      'PTL: part load service, all Maharashtra',
      'FTL: full truck load service, all Maharashtra',
      'LTL: less than truck load service, all Maharashtra',
      'Reverse logistics services',
    ] },
    { id: 'modern-trade', icon: 'store', title: 'Modern Trade Delivery', text: 'Appointment deliveries to modern trade and quick commerce.', items: [
      'Appointment delivery service, all Maharashtra',
      'D Mart, Reliance Retail, Blinkit, Zepto and similar delivery services',
    ] },
    { id: 'air', icon: 'plane', title: 'Air', text: 'Cargo by air when time matters.', items: [
      'Domestic cargo services',
      'International cargo services',
      'Air express cargo services',
    ] },
    { id: 'manpower', icon: 'people', title: 'Manpower Supply', text: 'Trained staff for warehouses, docks and delivery.', items: [
      'Delivery boys', 'Delivery riders', 'Last mile delivery staff', 'Loaders and unloaders', 'Drivers', 'Pickers and packers',
      'Dock supervisors', 'Data entry supervisors', 'Security guards', 'Forklift operators', 'Hamali workers',
    ] },
    { id: 'contract', icon: 'box', title: '3PL and Contract Logistics', text: 'Your logistics run by us, end to end.', items: [
      '3PL services',
      'Contract logistics services',
    ] },
  ],
  // Facts taken from the service list above. No invented figures.
  coverage: [
    { value: 'Pune and Ahmednagar', label: 'Daily local and last mile delivery' },
    { value: 'All Maharashtra', label: 'PTL, FTL and LTL by road' },
    { value: 'India and abroad', label: 'Domestic and international air cargo' },
    { value: '11 roles', label: 'Manpower supplied on demand' },
  ],
  // Draft copy written from the service list. Replace with the client's own words.
  about: {
    title: 'About All Ways',
    lead: 'One company for moving goods and for the people who move them.',
    body: 'All Ways Courier and Logistics runs daily deliveries in Pune and Ahmednagar and carries part and full truck loads across Maharashtra. We deliver by appointment to modern trade and quick commerce, send cargo by air within India and abroad, supply trained logistics staff, and run 3PL and contract logistics for businesses.',
    points: ['Surface, air, manpower and 3PL under one roof', 'Appointment deliveries to modern trade and quick commerce', 'Reverse logistics handled', 'One point of contact'],
  },
  // Sample data only. Nothing here talks to a server.
  demo: {
    tracking: {
      AWC1001: { status: 'in_transit', eta: 'Tomorrow, by 6 pm', events: [
        { time: 'Today, 9:42 pm', place: 'Pune to Nagpur line-haul', text: 'On the road' },
        { time: 'Today, 6:15 pm', place: 'Pune hub', text: 'Sorted and loaded on truck' },
        { time: 'Today, 4:30 pm', place: 'Pune city', text: 'Picked up' },
        { time: 'Today, 4:02 pm', place: 'Online', text: 'Pickup booked' },
      ] },
      AWC1002: { status: 'out_for_delivery', eta: 'Today, by 1 pm', events: [
        { time: 'Today, 8:10 am', place: 'Ahmednagar', text: 'Out for delivery' },
        { time: 'Today, 5:25 am', place: 'Ahmednagar hub', text: 'Arrived at delivery hub' },
        { time: 'Yesterday, 9:20 pm', place: 'Pune hub', text: 'Departed' },
        { time: 'Yesterday, 3:40 pm', place: 'Pune city', text: 'Picked up' },
      ] },
      AWC1003: { status: 'delivered', eta: 'Delivered, Monday 11:24 am', events: [
        { time: 'Mon, 11:24 am', place: 'Pune, Hadapsar', text: 'Delivered. Signed by receiver' },
        { time: 'Mon, 8:45 am', place: 'Pune', text: 'Out for delivery' },
        { time: 'Sun, 7:30 pm', place: 'Pune hub', text: 'Arrived at delivery hub' },
        { time: 'Sat, 3:00 pm', place: 'Nashik', text: 'Collected from sender' },
      ] },
    },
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
