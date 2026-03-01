import { useState, useEffect, useCallback } from 'react';
import { generateOrder } from './data';

const STATUSES = ['new', 'preparing', 'ready', 'delivered'];
const STATUS_LABELS = { new: 'New', preparing: 'Preparing', ready: 'Ready', delivered: 'Delivered' };
const STATUS_COLORS = {
  new: 'bg-amber-500',
  preparing: 'bg-orange-500',
  ready: 'bg-green-500',
  delivered: 'bg-gray-500',
};
const STATUS_BORDERS = {
  new: 'border-amber-500/30',
  preparing: 'border-orange-500/30',
  ready: 'border-green-500/30',
  delivered: 'border-gray-500/30',
};

function App() {
  const [orders, setOrders] = useState(() => {
    const initial = [];
    for (let i = 1; i <= 8; i++) {
      const o = generateOrder(i);
      o.status = STATUSES[Math.floor(Math.random() * 3)];
      initial.push(o);
    }
    return initial;
  });
  const [nextId, setNextId] = useState(9);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [filter, setFilter] = useState('all');
  const [showNotif, setShowNotif] = useState(false);
  const [view, setView] = useState('queue');
  const [draggedId, setDraggedId] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setOrders(prev => {
        const newOrder = generateOrder(nextId);
        setNextId(n => n + 1);
        setShowNotif(true);
        setTimeout(() => setShowNotif(false), 2000);
        return [...prev, newOrder];
      });
    }, 10000 + Math.random() * 5000);
    return () => clearInterval(interval);
  }, [nextId]);

  const moveOrder = useCallback((id, newStatus) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: newStatus } : o));
  }, []);

  const advanceOrder = useCallback((id) => {
    setOrders(prev => prev.map(o => {
      if (o.id !== id) return o;
      const idx = STATUSES.indexOf(o.status);
      if (idx < STATUSES.length - 1) return { ...o, status: STATUSES[idx + 1] };
      return o;
    }));
  }, []);

  const stats = {
    total: orders.length,
    revenue: orders.filter(o => o.status === 'delivered').reduce((s, o) => s + o.total, 0),
    avg: orders.length ? orders.reduce((s, o) => s + o.total, 0) / orders.length : 0,
    active: orders.filter(o => o.status !== 'delivered').length,
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  const handleDragStart = (id) => setDraggedId(id);
  const handleDrop = (status) => {
    if (draggedId) { moveOrder(draggedId, status); setDraggedId(null); }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🍽️</span>
            <div>
              <h1 className="text-xl font-bold text-amber-400">OrderFlow</h1>
              <p className="text-xs text-gray-500">Kitchen Management System</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {showNotif && (
              <div className="flex items-center gap-2 bg-amber-500/20 text-amber-400 px-3 py-1.5 rounded-full text-sm animate-pulse">
                <span>🔔</span> New Order!
              </div>
            )}
            <div className="flex bg-gray-800 rounded-lg p-1">
              <button onClick={() => setView('queue')} className={`px-3 py-1 rounded text-sm ${view === 'queue' ? 'bg-amber-500 text-gray-950 font-medium' : 'text-gray-400 hover:text-gray-200'}`}>Queue</button>
              <button onClick={() => setView('kitchen')} className={`px-3 py-1 rounded text-sm ${view === 'kitchen' ? 'bg-amber-500 text-gray-950 font-medium' : 'text-gray-400 hover:text-gray-200'}`}>Kitchen</button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: 'Orders Today', value: stats.total, icon: '📋' },
            { label: 'Revenue', value: '$' + stats.revenue.toFixed(2), icon: '💰' },
            { label: 'Avg Order', value: '$' + stats.avg.toFixed(2), icon: '📊' },
            { label: 'Active Orders', value: stats.active, icon: '🔥' },
          ].map(s => (
            <div key={s.label} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">{s.label}</p>
                  <p className="text-2xl font-bold text-amber-400 mt-1">{s.value}</p>
                </div>
                <span className="text-2xl">{s.icon}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-4">
        <div className="flex gap-2">
          {['all', ...STATUSES].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${filter === s ? 'bg-amber-500 text-gray-950' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
              {s === 'all' ? 'All' : STATUS_LABELS[s]} ({s === 'all' ? orders.length : orders.filter(o => o.status === s).length})
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pb-8">
        {view === 'kitchen' ? (
          <div className="grid grid-cols-3 gap-4">
            {STATUSES.filter(s => s !== 'delivered').map(status => (
              <div key={status}
                onDragOver={e => e.preventDefault()}
                onDrop={() => handleDrop(status)}
                className="bg-gray-900 rounded-xl border border-gray-800 p-4">
                <div className="flex items-center gap-2 mb-4">
                  <div className={`w-3 h-3 rounded-full ${STATUS_COLORS[status]}`}></div>
                  <h2 className="font-semibold text-lg">{STATUS_LABELS[status]}</h2>
                  <span className="ml-auto bg-gray-800 text-gray-400 text-xs px-2 py-0.5 rounded-full">
                    {orders.filter(o => o.status === status).length}
                  </span>
                </div>
                <div className="space-y-3">
                  {orders.filter(o => o.status === status).map(order => (
                    <div key={order.id}
                      draggable
                      onDragStart={() => handleDragStart(order.id)}
                      onClick={() => setSelectedOrder(order)}
                      className={`bg-gray-800/50 border ${STATUS_BORDERS[status]} rounded-lg p-3 cursor-pointer hover:bg-gray-800 transition-colors`}>
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-mono text-amber-400 font-bold">#{order.id}</span>
                        <span className="text-xs text-gray-500">{order.time}</span>
                      </div>
                      <p className="text-sm text-gray-300 mb-1">{order.customer} · Table {order.table}</p>
                      <p className="text-xs text-gray-500">{order.items.length} items · ${order.total.toFixed(2)}</p>
                      <button onClick={(e) => { e.stopPropagation(); advanceOrder(order.id); }}
                        className="mt-2 w-full text-xs bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 py-1 rounded transition-colors">
                        {status === 'new' ? 'Start Preparing →' : status === 'preparing' ? 'Mark Ready →' : 'Deliver →'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex gap-6">
            <div className="flex-1 grid grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map(order => (
                <div key={order.id}
                  draggable
                  onDragStart={() => handleDragStart(order.id)}
                  onClick={() => setSelectedOrder(order)}
                  className={`bg-gray-900 border ${STATUS_BORDERS[order.status]} rounded-xl p-4 cursor-pointer hover:bg-gray-900/80 transition-all ${showNotif && order.status === 'new' && order.id === nextId - 1 ? 'animate-pulse ring-2 ring-amber-500/50' : ''}`}>
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-amber-400 font-bold text-lg">#{order.id}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium text-white ${STATUS_COLORS[order.status]}`}>
                        {STATUS_LABELS[order.status]}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">{order.time}</span>
                  </div>
                  <p className="text-sm text-gray-300 mb-1">{order.customer}</p>
                  <p className="text-xs text-gray-500 mb-3">Table {order.table} · {order.items.length} items</p>
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-amber-400">${order.total.toFixed(2)}</span>
                    {order.status !== 'delivered' && (
                      <button onClick={(e) => { e.stopPropagation(); advanceOrder(order.id); }}
                        className="text-xs bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 px-3 py-1 rounded transition-colors">
                        Next →
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {selectedOrder && (
              <div className="w-80 bg-gray-900 border border-gray-800 rounded-xl p-5 h-fit sticky top-4">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-amber-400">Order #{selectedOrder.id}</h3>
                    <p className="text-sm text-gray-400">{selectedOrder.customer} · Table {selectedOrder.table}</p>
                  </div>
                  <button onClick={() => setSelectedOrder(null)} className="text-gray-500 hover:text-gray-300">✕</button>
                </div>
                <div className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium text-white mb-4 ${STATUS_COLORS[selectedOrder.status]}`}>
                  {STATUS_LABELS[selectedOrder.status]}
                </div>
                <div className="space-y-3 mb-4">
                  {selectedOrder.items.map((item, i) => (
                    <div key={i} className="bg-gray-800/50 rounded-lg p-3">
                      <div className="flex justify-between">
                        <span className="text-sm font-medium">{item.name}</span>
                        <span className="text-sm text-amber-400">x{item.quantity}</span>
                      </div>
                      <div className="flex justify-between mt-1">
                        <span className="text-xs text-gray-500">${item.price} each</span>
                        <span className="text-xs text-gray-400">${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                      {item.instructions && (
                        <p className="text-xs text-orange-400 mt-1">⚠ {item.instructions}</p>
                      )}
                    </div>
                  ))}
                </div>
                <div className="border-t border-gray-800 pt-3 flex justify-between">
                  <span className="font-medium">Total</span>
                  <span className="text-xl font-bold text-amber-400">${selectedOrder.total.toFixed(2)}</span>
                </div>
                {selectedOrder.status !== 'delivered' && (
                  <div className="mt-4 flex gap-2">
                    {STATUSES.map(s => (
                      <button key={s} onClick={() => { moveOrder(selectedOrder.id, s); setSelectedOrder({...selectedOrder, status: s}); }}
                        className={`flex-1 text-xs py-2 rounded-lg transition-colors ${selectedOrder.status === s ? STATUS_COLORS[s] + ' text-white font-medium' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
                        {STATUS_LABELS[s]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
