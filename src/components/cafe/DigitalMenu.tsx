import React, { useState, useMemo } from 'react';
import { MenuItem } from '../../types';
import { getStoredMenu } from '../../lib/storage';
import { Search, Utensils, ShoppingBag } from 'lucide-react';

interface DigitalMenuProps {
  onReserveTable: () => void;
}

export const DigitalMenu: React.FC<DigitalMenuProps> = ({ onReserveTable }) => {
  const [menuItems] = useState<MenuItem[]>(() => getStoredMenu());
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [vegOnly, setVegOnly] = useState<boolean>(false);
  const [orderBasket, setOrderBasket] = useState<{ [id: string]: number }>({});
  const [orderModalOpen, setOrderModalOpen] = useState<boolean>(false);

  const categories = ['All', 'Starters', 'Burgers', 'Pizzas', 'Beverages', 'Desserts'];

  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesVeg = vegOnly ? item.isVeg : true;
      return matchesCat && matchesSearch && matchesVeg;
    });
  }, [menuItems, selectedCategory, searchQuery, vegOnly]);

  const handleAddToBasket = (id: string) => {
    setOrderBasket((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const handleRemoveFromBasket = (id: string) => {
    setOrderBasket((prev) => {
      const copy = { ...prev };
      if (copy[id] > 1) copy[id] -= 1;
      else delete copy[id];
      return copy;
    });
  };

  const totalBasketCount = Object.values(orderBasket).reduce((a, b) => a + b, 0);
  const totalBasketAmount = Object.entries(orderBasket).reduce((sum, [id, qty]) => {
    const item = menuItems.find((m) => m.id === id);
    return sum + (item?.priceInr || 0) * qty;
  }, 0);

  return (
    <section id="menu" className="py-20 bg-[#15151E] text-white border-b border-white/10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-5 h-[2px] bg-[#E10600]" />
              <span className="font-telemetry text-xs font-bold uppercase tracking-widest text-[#E10600]">
                PIT STOP CAFÉ CUISINE
              </span>
            </div>
            <h2 className="font-display text-4xl sm:text-6xl font-black italic tracking-tight uppercase text-white">
              DIGITAL <span className="text-[#E10600]">MENU.</span>
            </h2>
          </div>

          <div className="mt-4 md:mt-0 flex items-center gap-3">
            <button
              onClick={onReserveTable}
              className="px-4 py-2.5 bg-white hover:bg-neutral-200 text-[#15151E] font-bold uppercase tracking-wider text-xs rounded shadow transition-colors cursor-pointer"
            >
              Reserve Dining Table
            </button>

            {totalBasketCount > 0 && (
              <button
                onClick={() => setOrderModalOpen(true)}
                className="px-4 py-2.5 bg-[#E10600] hover:bg-[#B00000] text-white font-bold uppercase tracking-wider text-xs rounded shadow flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Order ({totalBasketCount} · ₹{totalBasketAmount})</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="bg-[#0B0B0F] p-4 rounded-xl border border-white/10 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#E10600] text-white'
                    : 'bg-[#15151E] text-neutral-300 hover:text-white border border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            <label className="flex items-center gap-2 text-xs font-telemetry cursor-pointer select-none text-neutral-300 shrink-0">
              <input
                type="checkbox"
                checked={vegOnly}
                onChange={(e) => setVegOnly(e.target.checked)}
                className="rounded text-[#E10600] focus:ring-[#E10600] w-4 h-4 cursor-pointer"
              />
              <span className="font-semibold">Pure Veg Only</span>
            </label>

            <div className="relative flex-1 sm:flex-initial min-w-[160px]">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search food & drinks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-1.5 text-xs bg-[#15151E] text-white border border-white/15 rounded-lg focus:outline-none focus:border-[#E10600] w-full sm:w-56"
              />
            </div>
          </div>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const countInBasket = orderBasket[item.id] || 0;
            return (
              <div
                key={item.id}
                className="bg-white text-[#15151E] f1-card-frame p-5 flex flex-col justify-between shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-4 h-4 border flex items-center justify-center rounded-sm ${
                          item.isVeg ? 'border-emerald-600' : 'border-[#E10600]'
                        }`}
                      >
                        <div
                          className={`w-2 h-2 rounded-full ${
                            item.isVeg ? 'bg-emerald-600' : 'bg-[#E10600]'
                          }`}
                        />
                      </div>
                      <span className="text-[11px] font-telemetry text-neutral-500 uppercase font-semibold">
                        {item.category}
                      </span>
                    </div>

                    <span className="font-telemetry font-bold text-base text-[#15151E]">
                      ₹{item.priceInr}
                    </span>
                  </div>

                  <h3 className="font-display text-2xl font-bold uppercase text-[#15151E]">
                    {item.name}
                  </h3>

                  <p className="mt-1.5 text-xs text-neutral-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-neutral-200 flex items-center justify-between">
                  <span className="text-[11px] font-telemetry text-neutral-500 font-semibold">
                    {item.isAvailable ? 'Available Now' : 'Currently Unavailable'}
                  </span>

                  {countInBasket === 0 ? (
                    <button
                      onClick={() => handleAddToBasket(item.id)}
                      disabled={!item.isAvailable}
                      className="px-3.5 py-1.5 bg-[#15151E] hover:bg-[#E10600] disabled:opacity-40 text-white text-xs uppercase tracking-wider font-bold rounded transition-colors cursor-pointer"
                    >
                      + Add Item
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 bg-neutral-100 rounded px-2 py-0.5 border border-neutral-300">
                      <button
                        onClick={() => handleRemoveFromBasket(item.id)}
                        className="text-xs font-bold px-1.5 py-0.5 text-neutral-800 hover:text-[#E10600] cursor-pointer"
                      >
                        -
                      </button>
                      <span className="text-xs font-telemetry font-bold text-[#15151E]">
                        {countInBasket}
                      </span>
                      <button
                        onClick={() => handleAddToBasket(item.id)}
                        className="text-xs font-bold px-1.5 py-0.5 text-neutral-800 hover:text-[#E10600] cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12 bg-[#0B0B0F] rounded-xl border border-white/10">
            <Utensils className="w-8 h-8 text-neutral-500 mx-auto mb-2" />
            <h4 className="font-display text-2xl font-bold uppercase text-white">
              No Dishes Found
            </h4>
            <p className="text-xs text-neutral-400 mt-1">
              Try adjusting your search or category filter.
            </p>
          </div>
        )}
      </div>

      {orderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="bg-white text-[#15151E] rounded-2xl max-w-md w-full p-6 shadow-2xl border-2 border-[#E10600]">
            <div className="flex items-center justify-between pb-4 border-b border-neutral-200">
              <div>
                <span className="font-telemetry text-xs text-[#E10600] font-bold uppercase">
                  PIT STOP ORDER SUMMARY
                </span>
                <h3 className="font-display text-2xl font-black uppercase italic text-[#15151E]">
                  Your Food Selections
                </h3>
              </div>
              <button
                onClick={() => setOrderModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-800 text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="divide-y divide-neutral-200 max-h-60 overflow-y-auto my-4 py-1">
              {Object.entries(orderBasket).map(([id, qty]) => {
                const item = menuItems.find((m) => m.id === id);
                if (!item) return null;
                return (
                  <div key={id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-[#15151E]">{item.name}</span>
                      <span className="text-neutral-500 block">
                        ₹{item.priceInr} × {qty}
                      </span>
                    </div>
                    <span className="font-telemetry font-bold text-sm text-[#15151E]">
                      ₹{(item.priceInr || 0) * qty}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-neutral-200 flex items-center justify-between font-telemetry mb-5">
              <span className="text-sm font-semibold text-neutral-600 uppercase">Estimated Total:</span>
              <span className="text-xl font-bold text-[#E10600]">₹{totalBasketAmount}</span>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => {
                  setOrderModalOpen(false);
                  onReserveTable();
                }}
                className="w-full py-3 bg-[#E10600] hover:bg-[#B00000] text-white font-bold text-xs tracking-wider uppercase rounded shadow transition-all cursor-pointer"
              >
                Combine with Table Reservation
              </button>
              <button
                onClick={() => {
                  setOrderBasket({});
                  setOrderModalOpen(false);
                }}
                className="w-full py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-bold text-xs uppercase rounded transition-colors cursor-pointer"
              >
                Clear Basket
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
