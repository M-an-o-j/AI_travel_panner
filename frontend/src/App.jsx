import React, { useState } from 'react';

export default function TravelPlannerUI() {
  const [formData, setFormData] = useState({
    budget: '',
    likes_beach: false,
    likes_food: false,
    continent: 'Asia'
  });
  
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('http://localhost:8000/plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          budget: parseInt(formData.budget),
          likes_beach: formData.likes_beach,
          likes_food: formData.likes_food,
          continent: formData.continent
        })
      });

      if (!response.ok) {
        throw new Error('Failed to generate travel plan');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-xl p-8 mb-6">
          <h1 className="text-4xl font-bold text-indigo-600 mb-2">
            ✈️ AI Travel Planner
          </h1>
          <p className="text-gray-600 mb-8">
            Let AI create your perfect travel itinerary
          </p>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Budget (USD)
              </label>
              <input
                type="number"
                name="budget"
                value={formData.budget}
                onChange={handleChange}
                min="100"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                placeholder="e.g., 800"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Continent
              </label>
              <select
                name="continent"
                value={formData.continent}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="Asia">Asia</option>
                <option value="Europe">Europe</option>
                <option value="Africa">Africa</option>
                <option value="North America">North America</option>
                <option value="South America">South America</option>
                <option value="Oceania">Oceania</option>
              </select>
            </div>

            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Preferences
              </label>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="likes_beach"
                  checked={formData.likes_beach}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label className="ml-2 text-gray-700">
                  🏖️ I like beaches
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="likes_food"
                  checked={formData.likes_food}
                  onChange={handleChange}
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label className="ml-2 text-gray-700">
                  🍜 I like food experiences
                </label>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading || !formData.budget}
              className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Generating Your Plan...' : 'Generate Travel Plan'}
            </button>
          </div>

          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600">❌ {error}</p>
            </div>
          )}
        </div>

        {result && (
          <div className="bg-white rounded-lg shadow-xl p-8 space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Your Travel Plan</h2>
            
            {result.destination && result.destination.length > 0 && (
              <div>
                <h3 className="text-xl font-semibold text-indigo-600 mb-3">
                  📍 Recommended Destinations
                </h3>
                <ul className="list-disc list-inside space-y-1">
                  {result.destination.map((dest, idx) => (
                    <li key={idx} className="text-gray-700">{dest}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.itinerary && (
              <div>
                <h3 className="text-xl font-semibold text-indigo-600 mb-3">
                  📅 Itinerary
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg whitespace-pre-line text-gray-700">
                  {result.itinerary}
                </div>
              </div>
            )}

            {result.summary && (
              <div>
                <h3 className="text-xl font-semibold text-indigo-600 mb-3">
                  ✨ Summary
                </h3>
                <div className="bg-indigo-50 p-4 rounded-lg whitespace-pre-line text-gray-700">
                  {result.summary}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}