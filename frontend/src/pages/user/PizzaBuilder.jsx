import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { Stepper } from '../../components/Stepper';
import { Check, ArrowRight, ArrowLeft, AlertTriangle, Sparkles, ChefHat } from 'lucide-react';

export const PizzaBuilder = ({ onAddToCart }) => {
  const navigate = useNavigate();

  // Wizard state
  const [currentStep, setCurrentStep] = useState(1);
  const [options, setOptions] = useState({ bases: [], sauces: [], cheeses: [], vegetables: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Selected Custom Pizza configuration
  const [selectedBase, setSelectedBase] = useState(null);
  const [selectedSauce, setSelectedSauce] = useState(null);
  const [selectedCheese, setSelectedCheese] = useState(null);
  const [selectedVegetables, setSelectedVegetables] = useState([]);
  const [pizzaName, setPizzaName] = useState('My Custom Masterpiece');

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const res = await API.get('/pizzas/options');
        setOptions(res.data);

        // Pre-select defaults if available
        if (res.data.bases.length > 0) setSelectedBase(res.data.bases[0]);
        if (res.data.sauces.length > 0) setSelectedSauce(res.data.sauces[0]);
        if (res.data.cheeses.length > 0) setSelectedCheese(res.data.cheeses[0]);
      } catch (err) {
        setError('Failed to load pizza builder options. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchOptions();
  }, []);

  // Calculate live total price
  const calculatePrice = () => {
    let price = 0;
    if (selectedBase) price += selectedBase.price;
    if (selectedSauce) price += selectedSauce.price;
    if (selectedCheese) price += selectedCheese.price;
    selectedVegetables.forEach((veg) => {
      price += veg.price;
    });
    return price;
  };

  const handleToggleVegetable = (veg) => {
    if (selectedVegetables.some((v) => v._id === veg._id)) {
      setSelectedVegetables(selectedVegetables.filter((v) => v._id !== veg._id));
    } else {
      setSelectedVegetables([...selectedVegetables, veg]);
    }
  };

  const handleFinishCustomPizza = () => {
    if (!selectedBase || !selectedSauce || !selectedCheese) {
      setError('Please select a base, sauce, and cheese to complete your custom pizza.');
      return;
    }

    const customItem = {
      isCustom: true,
      pizzaName: pizzaName || 'My Custom Masterpiece',
      base: selectedBase.name,
      sauce: selectedSauce.name,
      cheese: selectedCheese.name,
      vegetables: selectedVegetables.map((v) => v.name),
      price: calculatePrice(),
      quantity: 1,
      image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
    };

    onAddToCart(customItem);
    navigate('/summary');
  };

  const steps = ['Pizza Base (5)', 'Choice Sauce (5)', 'Cheese Type', 'Vegetables (Select)'];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: '#94a3b8' }}>
        Loading Custom Pizza Builder options...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'white' }}>
          Custom Pizza Builder 🍕
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '1rem' }}>
          Craft your pizza exactly how you like it with live stock & price calculation
        </p>
      </div>

      <Stepper currentStep={currentStep} steps={steps} />

      {error && (
        <div style={{
          background: 'rgba(239, 68, 68, 0.15)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: '#f87171',
          padding: '0.75rem 1rem',
          borderRadius: '8px',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
        }}>
          <AlertTriangle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem' }}>
        {/* Left Column: Current Step Selection Options */}
        <div className="glass-card" style={{ padding: '2rem' }}>
          {/* STEP 1: CHOOSE BASE */}
          {currentStep === 1 && (
            <div>
              <h2 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '0.5rem' }}>
                Step 1: Select Your Pizza Dough Base
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                Choose from 5 freshly kneaded crust variations
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {options.bases.map((base) => {
                  const isSelected = selectedBase?._id === base._id;
                  const isOutOfStock = base.stock <= 0;

                  return (
                    <div
                      key={base._id}
                      onClick={() => !isOutOfStock && setSelectedBase(base)}
                      style={{
                        padding: '1.25rem',
                        borderRadius: '12px',
                        border: isSelected ? '2px solid #e63946' : '1px solid rgba(255,255,255,0.08)',
                        background: isSelected ? 'rgba(230, 57, 70, 0.12)' : 'rgba(15, 23, 42, 0.6)',
                        cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                        opacity: isOutOfStock ? 0.5 : 1,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>
                          {base.name}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                          {base.description}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#06d6a0' }}>
                          +₹{base.price}
                        </div>
                        {isOutOfStock ? (
                          <span style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 700 }}>Out of Stock</span>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Stock: {base.stock}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 2: CHOOSE SAUCE */}
          {currentStep === 2 && (
            <div>
              <h2 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '0.5rem' }}>
                Step 2: Choose Your Pizza Sauce
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                Select from 5 artisan simmered sauces
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {options.sauces.map((sauce) => {
                  const isSelected = selectedSauce?._id === sauce._id;
                  const isOutOfStock = sauce.stock <= 0;

                  return (
                    <div
                      key={sauce._id}
                      onClick={() => !isOutOfStock && setSelectedSauce(sauce)}
                      style={{
                        padding: '1.25rem',
                        borderRadius: '12px',
                        border: isSelected ? '2px solid #e63946' : '1px solid rgba(255,255,255,0.08)',
                        background: isSelected ? 'rgba(230, 57, 70, 0.12)' : 'rgba(15, 23, 42, 0.6)',
                        cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                        opacity: isOutOfStock ? 0.5 : 1,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>
                          {sauce.name}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                          {sauce.description}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#06d6a0' }}>
                          +₹{sauce.price}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: CHOOSE CHEESE */}
          {currentStep === 3 && (
            <div>
              <h2 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '0.5rem' }}>
                Step 3: Select Cheese Type
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                Choose your melted cheese layer
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {options.cheeses.map((cheese) => {
                  const isSelected = selectedCheese?._id === cheese._id;
                  const isOutOfStock = cheese.stock <= 0;

                  return (
                    <div
                      key={cheese._id}
                      onClick={() => !isOutOfStock && setSelectedCheese(cheese)}
                      style={{
                        padding: '1.25rem',
                        borderRadius: '12px',
                        border: isSelected ? '2px solid #e63946' : '1px solid rgba(255,255,255,0.08)',
                        background: isSelected ? 'rgba(230, 57, 70, 0.12)' : 'rgba(15, 23, 42, 0.6)',
                        cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                        opacity: isOutOfStock ? 0.5 : 1,
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white' }}>
                          {cheese.name}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: '#94a3b8', marginTop: '0.2rem' }}>
                          {cheese.description}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#06d6a0' }}>
                          +₹{cheese.price}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 4: CHOOSE VEGETABLES (MULTIPLE SELECT) */}
          {currentStep === 4 && (
            <div>
              <h2 style={{ fontSize: '1.4rem', color: 'white', marginBottom: '0.5rem' }}>
                Step 4: Select Vegetables (Multiple Choice)
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
                Click to add or remove any fresh toppings
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem' }}>
                {options.vegetables.map((veg) => {
                  const isSelected = selectedVegetables.some((v) => v._id === veg._id);
                  const isOutOfStock = veg.stock <= 0;

                  return (
                    <div
                      key={veg._id}
                      onClick={() => !isOutOfStock && handleToggleVegetable(veg)}
                      style={{
                        padding: '1rem',
                        borderRadius: '12px',
                        border: isSelected ? '2px solid #06d6a0' : '1px solid rgba(255,255,255,0.08)',
                        background: isSelected ? 'rgba(6, 214, 160, 0.12)' : 'rgba(15, 23, 42, 0.6)',
                        cursor: isOutOfStock ? 'not-allowed' : 'pointer',
                        opacity: isOutOfStock ? 0.5 : 1,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        height: '110px',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <span style={{ fontSize: '1rem', fontWeight: 700, color: 'white' }}>{veg.name}</span>
                        {isSelected && <Check size={18} color="#06d6a0" />}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.9rem', color: '#06d6a0', fontWeight: 700 }}>+₹{veg.price}</span>
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Stock: {veg.stock}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Stepper Navigation Buttons */}
          <div style={{
            display: 'flex',
            justify: 'space-between',
            alignItems: 'center',
            marginTop: '2rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          }}>
            <button
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1}
              className="btn-secondary"
            >
              <ArrowLeft size={16} /> Back
            </button>

            {currentStep < 4 ? (
              <button
                onClick={() => setCurrentStep(currentStep + 1)}
                className="btn-primary"
              >
                Next Step <ArrowRight size={16} />
              </button>
            ) : (
              <button
                onClick={handleFinishCustomPizza}
                className="btn-primary"
                style={{ background: 'linear-gradient(135deg, #06d6a0 0%, #05b083 100%)' }}
              >
                Complete Pizza & Order <Check size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Right Column: Live Custom Pizza Summary Box */}
        <div className="glass-card" style={{ padding: '1.5rem', height: 'fit-content' }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'white', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={18} color="#f77f00" /> Live Recipe Card
          </h3>

          <div style={{ marginBottom: '1.25rem' }}>
            <label className="form-label" style={{ fontSize: '0.8rem' }}>Name Your Pizza</label>
            <input
              type="text"
              className="form-input"
              style={{ width: '100%', padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
              value={pizzaName}
              onChange={(e) => setPizzaName(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem', color: '#cbd5e1', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Base:</span>
              <span style={{ fontWeight: 600, color: 'white' }}>{selectedBase?.name || 'None'} (+₹{selectedBase?.price || 0})</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Sauce:</span>
              <span style={{ fontWeight: 600, color: 'white' }}>{selectedSauce?.name || 'None'} (+₹{selectedSauce?.price || 0})</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#94a3b8' }}>Cheese:</span>
              <span style={{ fontWeight: 600, color: 'white' }}>{selectedCheese?.name || 'None'} (+₹{selectedCheese?.price || 0})</span>
            </div>

            <div>
              <div style={{ color: '#94a3b8', marginBottom: '0.3rem' }}>Veggies ({selectedVegetables.length}):</div>
              {selectedVegetables.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem' }}>
                  {selectedVegetables.map((v) => (
                    <span key={v._id} style={{ background: 'rgba(6, 214, 160, 0.15)', color: '#06d6a0', padding: '0.15rem 0.4rem', borderRadius: '4px', fontSize: '0.75rem' }}>
                      {v.name} (+₹{v.price})
                    </span>
                  ))}
                </div>
              ) : (
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>No vegetables added</span>
              )}
            </div>
          </div>

          <div style={{
            borderTop: '1px solid rgba(255, 255, 255, 0.1)',
            paddingTop: '1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <span style={{ fontSize: '1rem', fontWeight: 600, color: 'white' }}>Calculated Total:</span>
            <span style={{ fontSize: '1.5rem', fontWeight: 800, color: '#06d6a0' }}>₹{calculatePrice()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
