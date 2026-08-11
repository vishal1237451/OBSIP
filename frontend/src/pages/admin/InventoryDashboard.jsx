import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import { ChefHat, AlertTriangle, Edit3, Plus, Save, RefreshCw, CheckCircle2 } from 'lucide-react';

export const InventoryDashboard = () => {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({ stock: 0, threshold: 20, price: 0 });

  const [showAddModal, setShowAddModal] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '',
    category: 'base',
    stock: 50,
    threshold: 20,
    price: 50,
    description: '',
  });

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await API.get('/inventory');
      setInventory(res.data);
    } catch (err) {
      setError('Failed to load inventory levels.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleStartEdit = (item) => {
    setEditingId(item._id);
    setEditValues({
      stock: item.stock,
      threshold: item.threshold,
      price: item.price,
    });
  };

  const handleSaveEdit = async (id) => {
    try {
      await API.put(`/inventory/${id}`, editValues);
      setEditingId(null);
      fetchInventory();
    } catch (err) {
      alert('Failed to update stock: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      await API.post('/inventory', newItem);
      setShowAddModal(false);
      setNewItem({ name: '', category: 'base', stock: 50, threshold: 20, price: 50, description: '' });
      fetchInventory();
    } catch (err) {
      alert('Failed to add item: ' + (err.response?.data?.message || err.message));
    }
  };

  // Group inventory by category
  const categories = ['base', 'sauce', 'cheese', 'vegetable'];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'white', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ChefHat size={28} color="#e63946" /> Inventory Control Panel
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
            Monitor and manually adjust stock levels for bases, sauces, cheeses & vegetables
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={fetchInventory} className="btn-secondary" style={{ fontSize: '0.85rem' }}>
            <RefreshCw size={16} /> Refresh Stock
          </button>
          <button onClick={() => setShowAddModal(true)} className="btn-primary" style={{ fontSize: '0.85rem' }}>
            <Plus size={16} /> Add Ingredient Item
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>
          Loading inventory status...
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {categories.map((cat) => {
            const items = inventory.filter((i) => i.category === cat);
            const categoryLabels = {
              base: 'Pizza Dough Bases (5 Options)',
              sauce: 'Simmered Sauces (5 Options)',
              cheese: 'Cheeses & Melts',
              vegetable: 'Fresh Farm Vegetables',
            };

            return (
              <div key={cat} className="glass-card" style={{ padding: '1.5rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'white', textTransform: 'capitalize', marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '0.5rem' }}>
                  {categoryLabels[cat] || cat}
                </h3>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                    <thead>
                      <tr style={{ color: '#94a3b8', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                        <th style={{ padding: '0.75rem 1rem' }}>Ingredient Name</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Current Stock</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Alert Threshold</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Unit Price (₹)</th>
                        <th style={{ padding: '0.75rem 1rem' }}>Stock Status</th>
                        <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item) => {
                        const isEditing = editingId === item._id;
                        const isLowStock = item.stock < item.threshold;

                        return (
                          <tr key={item._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                            <td style={{ padding: '0.85rem 1rem', fontWeight: 700, color: 'white' }}>
                              {item.name}
                              <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 400 }}>{item.description}</div>
                            </td>

                            {/* Current Stock */}
                            <td style={{ padding: '0.85rem 1rem' }}>
                              {isEditing ? (
                                <input
                                  type="number"
                                  className="form-input"
                                  style={{ width: '90px', padding: '0.3rem 0.5rem' }}
                                  value={editValues.stock}
                                  onChange={(e) => setEditValues({ ...editValues, stock: e.target.value })}
                                />
                              ) : (
                                <span style={{ fontWeight: 700, fontSize: '1rem', color: isLowStock ? '#ef4444' : 'white' }}>
                                  {item.stock} units
                                </span>
                              )}
                            </td>

                            {/* Threshold */}
                            <td style={{ padding: '0.85rem 1rem' }}>
                              {isEditing ? (
                                <input
                                  type="number"
                                  className="form-input"
                                  style={{ width: '90px', padding: '0.3rem 0.5rem' }}
                                  value={editValues.threshold}
                                  onChange={(e) => setEditValues({ ...editValues, threshold: e.target.value })}
                                />
                              ) : (
                                <span style={{ color: '#94a3b8' }}>&lt; {item.threshold} units</span>
                              )}
                            </td>

                            {/* Price */}
                            <td style={{ padding: '0.85rem 1rem' }}>
                              {isEditing ? (
                                <input
                                  type="number"
                                  className="form-input"
                                  style={{ width: '90px', padding: '0.3rem 0.5rem' }}
                                  value={editValues.price}
                                  onChange={(e) => setEditValues({ ...editValues, price: e.target.value })}
                                />
                              ) : (
                                <span style={{ color: '#06d6a0', fontWeight: 600 }}>₹{item.price}</span>
                              )}
                            </td>

                            {/* Status Indicator */}
                            <td style={{ padding: '0.85rem 1rem' }}>
                              {isLowStock ? (
                                <span className="badge badge-warning">
                                  <AlertTriangle size={14} /> Low Stock Alert
                                </span>
                              ) : (
                                <span className="badge badge-success">
                                  <CheckCircle2 size={14} /> Healthy Stock
                                </span>
                              )}
                            </td>

                            {/* Actions */}
                            <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                              {isEditing ? (
                                <button onClick={() => handleSaveEdit(item._id)} className="btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
                                  <Save size={14} /> Save
                                </button>
                              ) : (
                                <button onClick={() => handleStartEdit(item)} className="btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
                                  <Edit3 size={14} /> Edit Stock
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Item Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
        }}>
          <div className="glass-card" style={{ maxWidth: '450px', width: '90%', padding: '2rem' }}>
            <h3 style={{ fontSize: '1.25rem', color: 'white', marginBottom: '1.5rem' }}>Add New Ingredient</h3>

            <form onSubmit={handleAddItem}>
              <div className="form-group">
                <label className="form-label">Ingredient Name</label>
                <input
                  type="text"
                  required
                  className="form-input"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-input"
                  value={newItem.category}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                >
                  <option value="base">Pizza Base</option>
                  <option value="sauce">Sauce</option>
                  <option value="cheese">Cheese</option>
                  <option value="vegetable">Vegetable</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Initial Stock</label>
                  <input
                    type="number"
                    required
                    className="form-input"
                    value={newItem.stock}
                    onChange={(e) => setNewItem({ ...newItem, stock: Number(e.target.value) })}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Alert Threshold</label>
                  <input
                    type="number"
                    required
                    className="form-input"
                    value={newItem.threshold}
                    onChange={(e) => setNewItem({ ...newItem, threshold: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Price (₹)</label>
                <input
                  type="number"
                  required
                  className="form-input"
                  value={newItem.price}
                  onChange={(e) => setNewItem({ ...newItem, price: Number(e.target.value) })}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary" style={{ flex: 1 }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>
                  Save Ingredient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
