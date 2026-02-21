import { useStore } from "@/hooks/useStore";
import { Layout } from "@/components/Layout";

export default function Inventory() {
  const store = useStore();

  const handleDeleteItem = (index: number) => {
    if (window.confirm("Remove this item from the system?")) {
      store.deleteMenuItem(index);
    }
  };

  return (
    <Layout>
      <div className="mb-6">
        <h2 className="text-3xl font-bold">Inventory Management</h2>
      </div>

      <div className="card-grid mb-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {store.menu.map((item, index) => (
          <div key={index} className="session-card flex items-center gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={item.name}
                onChange={(e) =>
                  store.updateMenuItem(index, "name", e.target.value)
                }
                className="input mb-3"
                placeholder="Item name"
              />
              <input
                type="number"
                value={item.price}
                onChange={(e) =>
                  store.updateMenuItem(index, "price", e.target.value)
                }
                className="input"
                placeholder="Price"
              />
            </div>
            <button
              onClick={() => handleDeleteItem(index)}
              className="btn btn-ghost border border-red-200 px-4 py-3 text-red-600 hover:bg-red-50"
              title="Delete Item"
            >
              🗑️
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={() => store.addMenuItem()}
        className="btn btn-primary px-6 py-3"
      >
        + Add New Item
      </button>
    </Layout>
  );
}
