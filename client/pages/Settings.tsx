import { useState } from "react";
import { useStore } from "@/hooks/useStore";
import { Layout } from "@/components/Layout";

export default function Settings() {
  const store = useStore();
  const [editedAssets, setEditedAssets] = useState(
    store.assets.map((a) => ({ ...a }))
  );

  const handleSave = () => {
    editedAssets.forEach((asset) => {
      store.updateAsset(asset.id, asset.name, asset.rate);
    });
    alert("Configurations Saved Successfully!");
  };

  return (
    <Layout>
      <div className="mb-6">
        <h2 className="text-3xl font-bold">Arena Configuration</h2>
        <p className="mt-2 text-gray-600">
          Modify asset names and hourly rates here.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-border shadow-sm">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-slate-50">
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                Asset Name
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                Type
              </th>
              <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                Rate (₹/hr)
              </th>
            </tr>
          </thead>
          <tbody>
            {editedAssets.map((asset) => (
              <tr key={asset.id} className="border-b border-border">
                <td className="px-6 py-4">
                  <input
                    type="text"
                    value={asset.name}
                    onChange={(e) => {
                      const updated = [...editedAssets];
                      const idx = updated.findIndex((a) => a.id === asset.id);
                      if (idx !== -1) {
                        updated[idx].name = e.target.value;
                        setEditedAssets(updated);
                      }
                    }}
                    className="input py-2"
                    style={{ marginBottom: 0 }}
                  />
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs font-semibold uppercase text-gray-600">
                    {asset.type}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <input
                    type="number"
                    value={asset.rate}
                    onChange={(e) => {
                      const updated = [...editedAssets];
                      const idx = updated.findIndex((a) => a.id === asset.id);
                      if (idx !== -1) {
                        updated[idx].rate = parseFloat(e.target.value) || 0;
                        setEditedAssets(updated);
                      }
                    }}
                    className="input w-32 py-2"
                    style={{ marginBottom: 0 }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button
        onClick={handleSave}
        className="btn btn-success mt-8 px-6 py-3 text-base font-bold"
      >
        Save Configurations
      </button>
    </Layout>
  );
}
