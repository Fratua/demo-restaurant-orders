const MENU_ITEMS = [
  { name: 'Classic Burger', price: 12.99 },
  { name: 'Margherita Pizza', price: 14.99 },
  { name: 'Caesar Salad', price: 9.99 },
  { name: 'Fish and Chips', price: 15.99 },
  { name: 'Pasta Carbonara', price: 13.99 },
  { name: 'Grilled Salmon', price: 18.99 },
  { name: 'Chicken Wings', price: 10.99 },
  { name: 'Steak Frites', price: 22.99 },
  { name: 'Pad Thai', price: 13.49 },
  { name: 'Mushroom Risotto', price: 14.49 },
  { name: 'Tacos Al Pastor', price: 11.99 },
  { name: 'Ramen Bowl', price: 13.99 },
];
const SPECIAL = [
  'No onions', 'Extra cheese', 'Gluten free bun', 'Well done',
  'No nuts', 'Extra spicy', 'Sauce on the side', 'No tomato',
  'Add avocado', 'Dairy free', '', '', '', '',
];
const NAMES = [
  'Emma S.', 'Liam W.', 'Olivia J.', 'Noah B.', 'Ava D.',
  'Ethan M.', 'Sophia R.', 'Mason T.', 'Isabella C.', 'James K.',
  'Mia L.', 'Logan P.', 'Charlotte H.', 'Aiden G.', 'Harper F.',
];
export function generateOrder(id) {
  const numItems = 1 + Math.floor(Math.random() * 4);
  const items = [];
  for (let i = 0; i < numItems; i++) {
    const item = MENU_ITEMS[Math.floor(Math.random() * MENU_ITEMS.length)];
    const qty = 1 + Math.floor(Math.random() * 3);
    const instr = SPECIAL[Math.floor(Math.random() * SPECIAL.length)];
    items.push({ ...item, quantity: qty, instructions: instr });
  }
  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
  return {
    id,
    customer: NAMES[Math.floor(Math.random() * NAMES.length)],
    items,
    total: Math.round(total * 100) / 100,
    status: 'new',
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    table: Math.floor(Math.random() * 20) + 1,
  };
}
