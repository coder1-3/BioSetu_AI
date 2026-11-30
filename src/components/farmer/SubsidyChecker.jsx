import React, { useState } from 'react';
import { checkSubsidy } from '../../services/api';
import { VILLAGES, WASTE_TYPES } from '../../data/mockData';
import { ShieldCheckBadge, AlertBadge } from '../ui/Icons';

export default function SubsidyChecker() {
  const [step, setStep] = useState(0);     // 0 = start, 1-3 = steps, 4 = result
  const [wasteType, setWasteType] = useState('');
  const [village, setVillage] = useState('');
  const [quantity, setQuantity] = useState('1.0');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleCheck() {
    setLoading(true);
    try {
      const res = await checkSubsidy({
        wasteType,
        village,
        quantity: parseFloat(quantity),
      });
      setResult(res);
      setStep(4);
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setStep(0);
    setWasteType('');
    setVillage('');
    setQuantity('1.0');
    setResult(null);
  }

  return (
    <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-5">
      <h2 className="text-lg font-semibold text-charcoal mb-1">
        Govt Subsidy Check
      </h2>
      <p className="text-sm text-stone-500 mb-4">
        GOBARdhan · Swachh Bharat Gramin
      </p>

      {/* ---------- NOT STARTED ---------- */}
      {step === 0 && (
        <button
          onClick={() => setStep(1)}
          className="w-full border-2 border-dashed border-stone-300 rounded-lg py-6
                     text-stone-500 hover:border-forest hover:text-forest
                     font-medium transition-colors"
        >
          Check Your Eligibility →
        </button>
      )}

      {/* ---------- STEPS 1–3 ---------- */}
      {step >= 1 && step <= 3 && (
        <div className="space-y-4">
          {/* progress bar */}
          <div className="flex gap-1">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`flex-1 h-1.5 rounded-full transition-colors ${
                  s <= step ? 'bg-forest' : 'bg-stone-200'
                }`}
              />
            ))}
          </div>

          {/* Step 1 — Waste type */}
          {step === 1 && (
            <div>
              <p className="text-sm font-medium text-charcoal mb-2">
                Step 1: What type of waste?
              </p>
              <div className="space-y-2">
                {WASTE_TYPES.map((wt) => (
                  <button
                    key={wt}
                    onClick={() => { setWasteType(wt); setStep(2); }}
                    className="w-full min-h-[44px] text-left px-4 py-3 rounded-xl border text-sm font-medium
                               transition-colors border-stone-200 hover:border-forest
                               hover:bg-green-50 active:bg-green-100"
                  >
                    {wt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 2 — Village */}
          {step === 2 && (
            <div>
              <p className="text-sm font-medium text-charcoal mb-2">
                Step 2: Your village / cluster
              </p>
              <div className="grid grid-cols-2 gap-2">
                {VILLAGES.map((v) => (
                  <button
                    key={v}
                    onClick={() => { setVillage(v); setStep(3); }}
                    className="min-h-[44px] px-3 py-2.5 rounded-xl border text-sm font-medium
                               transition-colors border-stone-200 hover:border-forest
                               hover:bg-green-50 active:bg-green-100 text-center"
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3 — Quantity */}
          {step === 3 && (
            <div>
              <p className="text-sm font-medium text-charcoal mb-2">
                Step 3: Approximate quantity (Tonnes)
              </p>
              <input
                type="number"
                inputMode="decimal"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                min="0.1"
                step="0.1"
                className="w-full min-h-[48px] px-4 py-3 border border-stone-300 rounded-xl text-base font-bold focus:outline-none focus:ring-2 focus:ring-forest"
              />
              <button
                onClick={handleCheck}
                disabled={loading}
                className="w-full min-h-[48px] mt-3 bg-forest text-white py-3 px-4 rounded-xl font-bold text-base hover:bg-forest-light transition-all disabled:opacity-50 shadow-sm"
              >
                {loading ? 'Checking…' : 'Check Eligibility →'}
              </button>
            </div>
          )}

          {/* Back button */}
          {step > 1 && (
            <button
              onClick={() => setStep(step - 1)}
              className="min-h-[44px] text-sm text-stone-500 hover:text-stone-800 font-medium inline-flex items-center gap-1"
            >
              ← Back
            </button>
          )}
        </div>
      )}

      {/* ---------- RESULT ---------- */}
      {step === 4 && result && (
        <div
          className={`rounded-lg p-4 ${
            result.eligible
              ? 'bg-green-50 border border-green-200'
              : 'bg-stone-50 border border-stone-200'
          }`}
        >
          <div className="flex items-start gap-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
              result.eligible ? 'bg-forest/10 text-forest' : 'bg-amber-100 text-amber-700'
            }`}>
              {result.eligible ? (
                <ShieldCheckBadge className="w-5 h-5 text-forest" />
              ) : (
                <AlertBadge className="w-5 h-5 text-amber-700" />
              )}
            </div>
            <div className="flex-1">
              <p className="font-semibold text-charcoal">
                {result.eligible ? 'Likely Eligible!' : 'Not Eligible Yet'}
              </p>
              <p className="text-sm text-stone-600 mt-1">{result.details}</p>

              {result.eligible && (
                <div className="mt-2 text-sm">
                  {result.schemes.map((s) => (
                    <p key={s.id} className="text-forest font-medium">
                      • {s.name} — {s.maxSubsidy}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={reset}
            className="mt-3 text-sm text-stone-400 hover:text-stone-600"
          >
            Check again
          </button>
        </div>
      )}
    </div>
  );
}
