// The only file that knows the brand. Swap the client in here: name, colours, copy, services, sample data.
export const theme = {
  name: 'All Ways Logistics & Cargo Services',
  logoText: 'ALL WAYS',
  tagline: 'Integrity. Reliability. Trust.',
  colors: { brand: '#ff5a1f', ink: '#18225a', paper: '#ffffff', ok: '#22c55e' },
  // Headline, intro and service names are the client's own copy.
  hero: {
    title: 'Your trusted partner in logistics, cargo and', highlight: 'supply chain management',
    text: 'Our comprehensive logistics solutions are designed to deliver reliable, efficient and cost-effective transportation, distribution, manpower and supply chain services across India.',
    strip: 'Logistics, cargo and supply chain services across India',
  },
  servicesSub: 'Integrated logistics and supply chain solutions',
  services: [
    { id: 'surface', icon: 'truck', title: 'Surface Logistics', text: 'Daily Local Delivery · PTL · FTL · LTL · Reverse Logistics', items: [
      'Daily service and last mile delivery in Pune local and Ahmednagar local',
      'PTL: part load service, all Maharashtra',
      'FTL: full truck load service, all Maharashtra',
      'LTL: less than truck load service, all Maharashtra',
      'Reverse logistics services',
    ] },
    { id: 'modern-trade', icon: 'store', title: 'Modern Trade Logistics', text: 'Appointment-Based Delivery · Retail Distribution · Store Replenishment', items: [
      'Appointment-based delivery, all Maharashtra',
      'D Mart, Reliance Retail, Blinkit, Zepto and similar deliveries',
      'Retail distribution',
      'Store replenishment',
    ] },
    { id: 'air', icon: 'plane', title: 'Air Cargo Services', text: 'Domestic Air Cargo · International Air Cargo · Air Express Cargo', items: [
      'Domestic air cargo',
      'International air cargo',
      'Air express cargo',
    ] },
    { id: 'manpower', icon: 'people', title: 'Manpower Supply', text: 'Delivery Staff · Warehouse Staff · Drivers · Loading & Unloading · Operations Staff', items: [
      'Delivery boys', 'Delivery riders', 'Last mile delivery staff', 'Loaders and unloaders', 'Drivers', 'Pickers and packers',
      'Dock supervisors', 'Data entry supervisors', 'Security guards', 'Forklift operators', 'Hamali workers',
    ] },
    { id: 'contract', icon: 'box', title: '3PL & Contract Logistics', text: 'Warehousing · Transportation Management · Distribution · End-to-End Logistics', items: [
      'Warehousing',
      'Transportation management',
      'Distribution',
      'End-to-end logistics',
    ] },
  ],
  // Facts taken from the service list above. No invented figures.
  coverage: [
    { value: 'Pune and Ahmednagar', label: 'Daily local and last mile delivery' },
    { value: 'All Maharashtra', label: 'PTL, FTL and LTL by road' },
    { value: 'India and abroad', label: 'Domestic and international air cargo' },
    { value: '11 roles', label: 'Manpower supplied on demand' },
  ],
  // Lead and body use the client's wording; the four points are drawn from the service list.
  about: {
    title: 'About All Ways',
    lead: 'Your trusted partner in logistics, cargo and supply chain management.',
    body: 'Our comprehensive logistics solutions are designed to deliver reliable, efficient and cost-effective transportation, distribution, manpower and supply chain services across India. From daily local delivery in Pune and Ahmednagar to air cargo, trained manpower and end-to-end contract logistics, one team handles it.',
    points: ['Integrity', 'Reliability', 'Trust', 'Surface, air, manpower and 3PL under one roof'],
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
