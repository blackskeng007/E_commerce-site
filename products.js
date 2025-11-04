// Simple demo catalog
const PRODUCTS = [
  { id: 'p-101', title: 'Wireless Headphones', price: 89.99, category: 'Audio', image: 'https://picsum.photos/seed/audio1/800/600', rating: 4.6, description: 'Comfortable over-ear wireless headphones with 30h battery life.' },
  { id: 'p-102', title: 'Smart Watch', price: 149.00, category: 'Wearables', image: 'https://picsum.photos/seed/watch1/800/600', rating: 4.4, description: 'Fitness tracking, heart rate, GPS, and notifications on your wrist.' },
  { id: 'p-103', title: 'Bluetooth Speaker', price: 59.50, category: 'Audio', image: 'https://picsum.photos/seed/speaker1/800/600', rating: 4.3, description: 'Portable speaker with punchy bass and IPX7 water resistance.' },
  { id: 'p-104', title: '4K Action Camera', price: 199.99, category: 'Cameras', image: 'https://picsum.photos/seed/cam1/800/600', rating: 4.5, description: 'Capture adventures in crisp 4K with EIS stabilization.' },
  { id: 'p-105', title: 'Mechanical Keyboard', price: 99.00, category: 'Accessories', image: 'https://picsum.photos/seed/kb1/800/600', rating: 4.7, description: 'Hot‑swappable switches, RGB lighting, and sturdy aluminum frame.' },
  { id: 'p-106', title: 'USB‑C Hub', price: 39.99, category: 'Accessories', image: 'https://picsum.photos/seed/hub1/800/600', rating: 4.2, description: '7‑in‑1 hub with HDMI, SD, and 100W PD pass‑through.' },
  { id: 'p-107', title: 'Noise‑Canceling Earbuds', price: 129.00, category: 'Audio', image: 'https://picsum.photos/seed/earbuds1/800/600', rating: 4.4, description: 'Active noise cancelation, wireless charging case, all‑day comfort.' },
  { id: 'p-108', title: 'Portable SSD 1TB', price: 119.00, category: 'Storage', image: 'https://picsum.photos/seed/ssd1/800/600', rating: 4.8, description: 'Blazing fast NVMe external SSD with USB 3.2 Gen 2.' }
];

function getAllCategories(){
  return ['All', ...Array.from(new Set(PRODUCTS.map(p => p.category)))];
}


