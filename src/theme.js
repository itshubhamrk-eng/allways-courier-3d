// The only file that knows the brand. Swap the client in here: name, colours, copy and services.
export const theme = {
  name: "All Way's Logistics & Cargo",
  logoText: "All Way's",
  logoSub: 'Logistics & Cargo',
  tagline: 'Integrity. Reliability. Trust.',
  colors: { brand: '#ff5a1f', ink: '#18225a', paper: '#ffffff', ok: '#22c55e' },
  // Headline, intro and service names are the client's own copy.
  hero: {
    title: 'Your trusted partner in logistics, cargo and', highlight: 'supply chain management',
    text: 'Our comprehensive logistics solutions are designed to deliver reliable, efficient and cost-effective transportation, distribution, manpower and supply chain services across India.',
    strip: 'Logistics, cargo and supply chain services across India',
  },
  // Retail and quick-commerce names from the client's service list.
  clients: ['D-Mart', 'Reliance Retail', 'Blinkit', 'Zepto'],
  servicesSub: 'Complete Logistics & Supply Chain Solutions',
  servicesIntro: 'We provide integrated logistics, transportation, distribution, air cargo and manpower solutions with reliable connectivity, efficient operations and customer-focused services across India.',
  // Service copy is the client's own wording.
  services: [
    { id: 'surface', short: 'Surface', icon: 'truck', title: 'Surface Logistics', text: 'Reliable surface transportation and distribution solutions connecting cities, towns and destinations through an efficient logistics network.', items: [
      { label: 'Daily Local Service', text: 'Daily cargo transportation and last-mile delivery services across Pune Local and Ahmednagar Local.' },
      { label: 'PTL – Part Truck Load', text: 'Cost-effective part-load transportation services across Maharashtra.' },
      { label: 'FTL – Full Truck Load', text: 'Dedicated vehicle transportation for bulk cargo and full-truck shipments across Maharashtra.' },
      { label: 'LTL – Less Than Truckload', text: 'Flexible shared transportation solutions for smaller shipments, optimizing vehicle capacity and freight costs.' },
      { label: 'Reverse Logistics', text: 'Efficient return pickups, shipment retrieval, product returns and reverse distribution management.' },
    ] },
    { id: 'modern-trade', short: 'Modern Trade', icon: 'store', title: 'Modern Trade & Appointment Delivery', text: 'Specialized retail distribution and appointment-based delivery solutions for organized retail chains, e-commerce and quick-commerce businesses.', items: [
      { label: 'Appointment-Based Delivery', text: 'Scheduled and time-slot-based delivery services across Maharashtra.' },
      { label: 'D-Mart Delivery', text: 'Dedicated distribution and appointment-based delivery support for D-Mart stores.' },
      { label: 'Reliance Retail Delivery', text: 'Retail cargo transportation and scheduled store replenishment services.' },
      { label: 'Blinkit Delivery', text: 'Logistics and distribution support for quick-commerce operations.' },
      { label: 'Zepto Delivery', text: 'Dedicated delivery and distribution solutions for quick-commerce networks.' },
      { label: 'Retail Distribution', text: 'Store-wise shipment handling, dispatch coordination and delivery management.' },
    ] },
    { id: 'air', short: 'Air Cargo', icon: 'plane', title: 'Air Cargo Logistics', text: 'Fast, secure and efficient air freight solutions for domestic and international shipments, supporting urgent and time-sensitive cargo movements.', items: [
      { label: 'Domestic Air Cargo', text: 'Airport-to-airport and door-to-door cargo transportation across India.' },
      { label: 'International Air Cargo', text: 'Import and export freight solutions connecting global destinations.' },
      { label: 'Air Express Cargo', text: 'Priority air transportation for urgent parcels, documents and time-critical shipments.' },
    ] },
    { id: 'manpower', short: 'Manpower', icon: 'people', title: 'Manpower Supply Solutions', text: 'Reliable and skilled workforce solutions for logistics companies, warehouses, distribution centres, transportation hubs and retail operations.', items: [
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
    { id: 'contract', short: '3PL', icon: 'box', title: '3PL & Contract Logistics', text: 'End-to-end third-party logistics and contract logistics solutions designed to streamline supply chain operations, reduce operational complexity and improve distribution efficiency.', items: [
      { label: 'Warehousing & Storage', text: 'Inventory storage and warehouse management.' },
      { label: 'Transportation Management', text: 'Dedicated and shared transportation solutions.' },
      { label: 'Distribution Management', text: 'Efficient movement of goods across distribution networks.' },
      { label: 'Inventory Management', text: 'Stock monitoring, tracking and reconciliation.' },
      { label: 'Order Fulfilment', text: 'Picking, packing, processing and dispatch operations.' },
      { label: 'Dedicated Logistics Operations', text: 'Customized logistics solutions under long-term business contracts.' },
      { label: 'Supply Chain Management', text: 'Integrated logistics planning and operational management.' },
    ] },
    { id: 'vehicles', short: 'Vehicles', icon: 'truck', title: 'Contract-Based Vehicle Placement Services', text: "ALL WAY'S LOGISTICS & CARGO offers dedicated commercial vehicles on monthly and long-term contracts for transportation, distribution and logistics operations.", slogan: 'Dedicated Vehicles. Flexible Contracts. Reliable Logistics.', items: [
      { label: 'Vehicle Options', text: 'Three-Wheelers, Tata Ace, Pickup, 14–17 Ft, 19–22 Ft Containers.' },
      { label: 'Flexible Packages', text: 'Monthly Rental, Vehicle with Driver, Vehicle + Driver + Fuel, Fixed Route and Per-KM Contracts.' },
      { label: 'Serving', text: 'Retail, E-commerce, Warehousing, Manufacturing and FMCG sectors.' },
    ] },
  ],
  // Facts taken from the service list. No invented figures.
  coverage: [
    { value: 'Pune and Ahmednagar', label: 'Daily local and last mile delivery' },
    { value: 'All Maharashtra', label: 'PTL, FTL and LTL by road' },
    { value: 'India and abroad', label: 'Domestic and international air cargo' },
    { value: '11 roles', label: 'Manpower supplied on demand' },
  ],
  // The client's commitment statement.
  about: {
    title: "About All Way's",
    lead: 'Your trusted partner in logistics, cargo and supply chain management.',
    body: "At All Way's Logistics & Cargo we are committed to delivering reliable, efficient and scalable logistics solutions through a strong transportation network, professional manpower and customer-focused operations.",
  },
  // Titles come from the client's tagline and commitment statement; the one-line explanations are draft copy.
  whyUs: [
    { title: 'Integrity', text: 'Straight dealing on rates, timelines and paperwork.' },
    { title: 'Reliability', text: 'Scheduled services that run every day.' },
    { title: 'Trust', text: 'Your cargo handled as carefully as our own.' },
    { title: 'Strong transportation network', text: 'Surface routes across Maharashtra and air cargo beyond.' },
    { title: 'Professional manpower', text: 'Trained delivery, warehouse and operations staff.' },
    { title: 'Customer-focused operations', text: 'One point of contact from enquiry to delivery.' },
  ],
  // Draft copy: a generic description of how an enquiry becomes a delivery. Confirm with the client.
  steps: [
    { title: 'Tell us what you need', text: 'Share your cargo, route and timeline.' },
    { title: 'We plan and quote', text: 'The right service and vehicle, with a clear price.' },
    { title: 'Pickup and movement', text: 'We collect and move your shipment as scheduled.' },
    { title: 'Delivered', text: 'Delivery completed and confirmed to you.' },
  ],
  nav: [
    { label: 'Home', href: 'index.html', page: 'home' },
    { label: 'About', href: 'about.html', page: 'about' },
    { label: 'Services', href: 'services.html', page: 'services' },
    { label: 'Contact', href: 'contact.html', page: 'contact' },
  ],
  // Client-supplied pictures, except contact.jpg (Unsplash stock, see public/photos/CREDITS.md).
  photos: {
    'home-banner': { src: 'photos/home-banner.jpg', alt: "All Way's Logistics & Cargo truck at a warehouse beside a cargo plane being loaded" },
    surface: { src: 'photos/surface.jpg', alt: 'Loaded truck on the highway and a team moving pallets into a warehouse' },
    'modern-trade': { src: 'photos/modern-trade.jpg', alt: 'Delivery partner handing a parcel to a customer outside a store' },
    air: { src: 'photos/air.jpg', alt: 'Cargo pallets being loaded into an aircraft on the apron' },
    manpower: { src: 'photos/manpower.jpg', alt: 'Team of drivers, loaders, supervisors and security staff' },
    contract: { src: 'photos/contract.jpg', alt: '3PL team at a warehouse: warehousing, transportation and distribution' },
    vehicles: { src: 'photos/vehicles.jpg', alt: 'Fleet of branded vans and trucks ready for placement' },
    about: { src: 'photos/about.jpg', alt: "All Way's Logistics & Cargo: surface, 3PL, air cargo, manpower, vehicle placement and modern trade delivery" },
    contact: { src: 'photos/contact.jpg', alt: 'Parcel being handed over to a customer' },
  },
  // Fill these in when the client sends them. Blank values are simply not shown.
  contact: { phone: '+91 85297 18529', email: 'info@allwayslac.in', address: 'Fursungi, Pune, Maharashtra', whatsapp: '' },
};

/** Push the brand into CSS variables and the page title. */
export function applyTheme(t, rootEl) {
  rootEl.style.setProperty('--brand', t.colors.brand);
  rootEl.style.setProperty('--ink', t.colors.ink);
  rootEl.style.setProperty('--paper', t.colors.paper);
  rootEl.style.setProperty('--ok', t.colors.ok);
  document.title = `${t.name} · ${t.tagline}`;
}
