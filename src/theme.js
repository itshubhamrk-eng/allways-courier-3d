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
  servicesSub: 'Complete Logistics & Supply Chain Solutions',
  servicesIntro: 'We provide integrated logistics, transportation, distribution, air cargo and manpower solutions with reliable connectivity, efficient operations and customer-focused services across India.',
  // Service copy is the client's own wording.
  services: [
    { id: 'surface', icon: 'truck', title: 'Surface Logistics', text: 'Reliable surface transportation and distribution solutions connecting cities, towns and destinations through an efficient logistics network.', items: [
      { label: 'Daily Local Service', text: 'Daily cargo transportation and last-mile delivery services across Pune Local and Ahmednagar Local.' },
      { label: 'PTL – Part Truck Load', text: 'Cost-effective part-load transportation services across Maharashtra.' },
      { label: 'FTL – Full Truck Load', text: 'Dedicated vehicle transportation for bulk cargo and full-truck shipments across Maharashtra.' },
      { label: 'LTL – Less Than Truckload', text: 'Flexible shared transportation solutions for smaller shipments, optimizing vehicle capacity and freight costs.' },
      { label: 'Reverse Logistics', text: 'Efficient return pickups, shipment retrieval, product returns and reverse distribution management.' },
    ] },
    { id: 'modern-trade', icon: 'store', title: 'Modern Trade & Appointment Delivery', text: 'Specialized retail distribution and appointment-based delivery solutions for organized retail chains, e-commerce and quick-commerce businesses.', items: [
      { label: 'Appointment-Based Delivery', text: 'Scheduled and time-slot-based delivery services across Maharashtra.' },
      { label: 'D-Mart Delivery', text: 'Dedicated distribution and appointment-based delivery support for D-Mart stores.' },
      { label: 'Reliance Retail Delivery', text: 'Retail cargo transportation and scheduled store replenishment services.' },
      { label: 'Blinkit Delivery', text: 'Logistics and distribution support for quick-commerce operations.' },
      { label: 'Zepto Delivery', text: 'Dedicated delivery and distribution solutions for quick-commerce networks.' },
      { label: 'Retail Distribution', text: 'Store-wise shipment handling, dispatch coordination and delivery management.' },
    ] },
    { id: 'air', icon: 'plane', title: 'Air Cargo Logistics', text: 'Fast, secure and efficient air freight solutions for domestic and international shipments, supporting urgent and time-sensitive cargo movements.', items: [
      { label: 'Domestic Air Cargo', text: 'Airport-to-airport and door-to-door cargo transportation across India.' },
      { label: 'International Air Cargo', text: 'Import and export freight solutions connecting global destinations.' },
      { label: 'Air Express Cargo', text: 'Priority air transportation for urgent parcels, documents and time-critical shipments.' },
    ] },
    { id: 'manpower', icon: 'people', title: 'Manpower Supply Solutions', text: 'Reliable and skilled workforce solutions for logistics companies, warehouses, distribution centres, transportation hubs and retail operations.', items: [
      { label: 'Delivery Boys' },
      { label: 'Delivery Riders' },
      { label: 'Loading & Unloading Staff' },
      { label: 'Commercial Vehicle Drivers' },
      { label: 'Pickers & Packers' },
      { label: 'Dock Supervisors' },
      { label: 'Data Entry Operators' },
      { label: 'Security Guards' },
      { label: 'Last-Mile Delivery Staff' },
      { label: 'Forklift Operators' },
      { label: 'Hamali Workers' },
    ] },
    { id: 'contract', icon: 'box', title: '3PL & Contract Logistics', text: 'End-to-end third-party logistics and contract logistics solutions designed to streamline supply chain operations, reduce operational complexity and improve distribution efficiency.', items: [
      { label: 'Warehousing & Storage', text: 'Inventory storage and warehouse management.' },
      { label: 'Transportation Management', text: 'Dedicated and shared transportation solutions.' },
      { label: 'Distribution Management', text: 'Efficient movement of goods across distribution networks.' },
      { label: 'Inventory Management', text: 'Stock monitoring, tracking and reconciliation.' },
      { label: 'Order Fulfilment', text: 'Picking, packing, processing and dispatch operations.' },
      { label: 'Dedicated Logistics Operations', text: 'Customized logistics solutions under long-term business contracts.' },
      { label: 'Supply Chain Management', text: 'Integrated logistics planning and operational management.' },
    ] },
  ],
  // Facts taken from the service list above. No invented figures.
  coverage: [
    { value: 'Pune and Ahmednagar', label: 'Daily local and last mile delivery' },
    { value: 'All Maharashtra', label: 'PTL, FTL and LTL by road' },
    { value: 'India and abroad', label: 'Domestic and international air cargo' },
    { value: '11 roles', label: 'Manpower supplied on demand' },
  ],
  // The client's commitment statement.
  about: {
    title: 'Our commitment',
    lead: 'Integrity. Reliability. Trust.',
    body: 'At All Ways Logistics & Cargo we are committed to delivering reliable, efficient and scalable logistics solutions through a strong transportation network, professional manpower and customer-focused operations.',
    points: ['Integrity', 'Reliability', 'Trust'],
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
