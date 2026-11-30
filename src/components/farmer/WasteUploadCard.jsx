import React, { useState, useRef } from 'react';
import { useAppState, useAppDispatch } from '../../context/AppContext';
import { estimateWaste } from '../../services/api';
import { ShieldCheckBadge } from '../ui/Icons';
import { DEMO_THIRD_FARM } from '../../data/mockData';

export default function WasteUploadCard() {
  const { farmerEstimate, currentFarmer } = useAppState();
  const dispatch = useAppDispatch();
  const fileRef = useRef(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [preview, setPreview] = useState(null);
  const [listed, setListed] = useState(false);

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));
    setAnalyzing(true);
    setListed(false);

    try {
      // TODO [Member 1]: estimateWaste currently returns a mock.
      // Wire to the real estimate_waste(image) Python endpoint here.
      const result = await estimateWaste(file);
      dispatch({ type: 'SET_ESTIMATE', payload: result });
    } catch (err) {
      console.error('Estimation failed:', err);
    } finally {
      setAnalyzing(false);
    }
  }

  function handleList() {
    if (!farmerEstimate) return;

    const farm = {
      id: `farm-${Date.now()}`,
      farmerId: currentFarmer?.id || 'farmer-patel',
      name: `${currentFarmer?.name || 'Patel'} Farm`,
      farmer: currentFarmer?.name || 'Rameshbhai Patel',
      village: currentFarmer?.village || 'Anand',
      lat: currentFarmer?.lat || 22.5645,
      lng: currentFarmer?.lng || 72.9289,
      wasteTonnes: farmerEstimate.weight,
      wasteType: farmerEstimate.moisture === 'Good' ? 'Crop Residue' : 'Cow Dung',
      moisture: farmerEstimate.moisture,
      payout: farmerEstimate.payout,
      status: 'waiting',
      date: 'Today',
    };

    dispatch({ type: 'ADD_FARM', payload: farm });
    dispatch({ type: 'CLEAR_ESTIMATE' });
    setListed(true);
  }

  function handleReset() {
    dispatch({ type: 'CLEAR_ESTIMATE' });
    setPreview(null);
    setListed(false);
    if (fileRef.current) fileRef.current.value = '';
  }

  return (
    <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-5">
      <h2 className="text-lg font-semibold text-charcoal mb-4">
        Upload Waste Photo
      </h2>

      {/* Listed success state */}
      {listed && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5 text-center space-y-2">
          <div className="w-10 h-10 rounded-full bg-forest text-white mx-auto flex items-center justify-center">
            <ShieldCheckBadge className="w-6 h-6 text-white" />
          </div>
          <p className="font-bold text-forest text-base">Waste Listed for Truck Pooling!</p>
          <p className="text-xs text-stone-500">
            Recorded in your personal contributions. You'll receive ₹1,000 via UPI upon pickup verification.
          </p>
          <button
            onClick={handleReset}
            className="mt-2 text-xs text-forest font-semibold underline hover:no-underline"
          >
            Upload another waste lot
          </button>
        </div>
      )}

      {/* Upload trigger */}
      {!preview && !listed && (
        <button
          onClick={() => fileRef.current?.click()}
          className="w-full min-h-[140px] border-2 border-dashed border-stone-300 rounded-xl py-8 px-4
                     flex flex-col items-center justify-center gap-2.5 text-stone-500
                     hover:border-forest hover:text-forest transition-colors active:bg-stone-50"
        >
          {/* camera icon */}
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
            />
            <path
              strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          <span className="font-bold text-base text-charcoal">Upload / Take Waste Photo</span>
          <span className="text-xs text-stone-400">Crop residue or cow dung pile</span>
        </button>
      )}

      {/* Preview + result */}
      {preview && !listed && (
        <div className="space-y-4">
          <img
            src={preview}
            alt="Uploaded waste"
            className="w-full h-48 object-cover rounded-xl border border-stone-200"
          />

          {analyzing && (
            <div className="text-center py-4">
              <div className="inline-block w-6 h-6 border-2 border-forest border-t-transparent rounded-full animate-spin" />
              <p className="mt-2 text-stone-500 text-sm">Analysing waste…</p>
            </div>
          )}

          {!analyzing && farmerEstimate && (
            <div className="space-y-3">
              {/* Estimation result tiles */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <ResultTile
                  value={`${farmerEstimate.weight} T`}
                  label="Est. Weight"
                  good
                />
                <ResultTile
                  value={farmerEstimate.moisture}
                  label="Moisture"
                  good={farmerEstimate.moisture === 'Good'}
                />
                <ResultTile
                  value={`₹${farmerEstimate.payout.toLocaleString('en-IN')}`}
                  label="Your Payout"
                  good
                />
              </div>

              <button
                onClick={handleList}
                className="w-full min-h-[48px] bg-forest text-white py-3.5 px-4 rounded-xl font-bold text-base
                           hover:bg-forest-light transition-all active:scale-[0.99] shadow-sm"
              >
                ✓ List This Waste for Pickup
              </button>

              <button
                onClick={handleReset}
                className="w-full min-h-[44px] text-stone-500 py-2.5 text-sm hover:text-stone-700"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}

/* Small result tile used inside the estimation card */
function ResultTile({ value, label, good }) {
  return (
    <div className={`rounded-lg p-3 text-center ${good ? 'bg-green-50' : 'bg-amber-50'}`}>
      <p className={`text-lg font-bold leading-tight ${good ? 'text-forest' : 'text-amber-700'}`}>
        {value}
      </p>
      <p className="text-xs text-stone-500 mt-1">{label}</p>
    </div>
  );
}
