import React, { useState } from 'react';
import { useAppState, useAppDispatch } from '../../context/AppContext';
import { verifyPickupOtp, confirmDelivery } from '../../services/api';
import {
  ShieldCheckBadge,
  CheckBadge,
  FactoryBadge,
  LockBadge,
  SparkBadge,
  AlertBadge,
} from '../ui/Icons';

export default function PickupChecklist() {
  const { currentTrip } = useAppState();
  const dispatch = useAppDispatch();

  // Track which farm has the inline OTP prompt open
  const [activeOtpFarmId, setActiveOtpFarmId] = useState(null);
  const [otpValue, setOtpValue] = useState('');
  const [otpError, setOtpError] = useState('');
  const [verifying, setVerifying] = useState(false);

  if (!currentTrip || currentTrip.status === 'pending') return null;

  function openOtpPrompt(farmId) {
    setActiveOtpFarmId(farmId);
    setOtpValue('');
    setOtpError('');
  }

  function handleAutofillOtp() {
    setOtpValue('1234');
    setOtpError('');
  }

  async function handleVerifyOtp(farmId) {
    setOtpError('');
    setVerifying(true);
    try {
      await verifyPickupOtp(currentTrip.id, farmId, otpValue);
      dispatch({ type: 'UPDATE_PICKUP', payload: farmId });
      setActiveOtpFarmId(null);
      setOtpValue('');
    } catch (err) {
      setOtpError(err.message || 'Invalid OTP. Demo OTP is 1234');
    } finally {
      setVerifying(false);
    }
  }

  async function handleDelivery() {
    await confirmDelivery(currentTrip.id);
    dispatch({ type: 'CONFIRM_DELIVERY' });
  }

  const verifiedCount = (currentTrip.farms || []).filter((f) => Boolean(f.verified)).length;
  const totalCount = (currentTrip.farms || []).length;
  const allPickedUp = totalCount > 0 && verifiedCount === totalCount;
  const progressPercent = totalCount > 0 ? Math.round((verifiedCount / totalCount) * 100) : 0;

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 sm:p-6 space-y-4">
      {/* Header & Progress */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-forest/10 flex items-center justify-center text-forest">
              <LockBadge className="w-4 h-4 text-forest" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-charcoal leading-none">
                Farm Pickup &amp; OTP Verification
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Each farmer provides an OTP to release waste &amp; authorize ₹1,000 payout
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-forest bg-green-50 border border-green-200 px-2.5 py-1 rounded-full">
            {verifiedCount}/{totalCount} Verified
          </span>
        </div>

        {/* Progress bar */}
        <div className="w-full bg-stone-100 h-2 rounded-full overflow-hidden mt-3">
          <div
            className="bg-forest h-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Farm Stop List */}
      <div className="space-y-3 pt-1">
        {currentTrip.farms.map((farm, i) => {
          const isDone = Boolean(farm.verified);
          const isPromptOpen = activeOtpFarmId === farm.id;

          return (
            <div
              key={farm.id}
              className={`rounded-xl border transition-all overflow-hidden ${
                isDone
                  ? 'bg-green-50/40 border-green-200'
                  : isPromptOpen
                  ? 'border-forest bg-white shadow-sm ring-1 ring-forest/20'
                  : 'border-stone-200 hover:border-stone-300 bg-white'
              }`}
            >
              {/* Row summary */}
              <div className="p-4 flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                      isDone
                        ? 'bg-forest text-white'
                        : 'bg-stone-100 text-stone-600 border border-stone-200'
                    }`}
                  >
                    {isDone ? <CheckBadge className="w-4 h-4 text-white" /> : String.fromCharCode(65 + i)}
                  </div>
                  <div>
                    <p className="font-bold text-charcoal text-sm leading-tight">
                      Farm {String.fromCharCode(65 + i)} · {farm.village}
                      {farm.farmer && (
                        <span className="text-stone-500 font-normal ml-1">
                          ({farm.farmer})
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {farm.wasteTonnes} T · {farm.wasteType || 'Crop Residue'} · Locked Payout: <strong className="text-charcoal font-semibold">₹1,000</strong>
                    </p>
                  </div>
                </div>

                {/* Action / Status */}
                <div>
                  {isDone ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-green-100 text-forest border border-green-200">
                      <ShieldCheckBadge className="w-3.5 h-3.5 text-forest flex-shrink-0" />
                      <span>Verified &amp; Paid (₹1,000)</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openOtpPrompt(farm.id)}
                      className="min-h-[44px] px-3.5 py-2 bg-forest hover:bg-forest-light text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 active:scale-[0.98] shadow-sm"
                    >
                      <LockBadge className="w-3.5 h-3.5 text-white flex-shrink-0" />
                      <span>Enter Pickup OTP →</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Inline OTP Verification Prompt */}
              {!isDone && isPromptOpen && (
                <div className="px-4 pb-4 pt-2 border-t border-stone-100 bg-stone-50/70 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <p className="text-xs font-bold text-charcoal">
                      Enter 4-Digit Pickup OTP from Farmer:
                    </p>
                    {/* Demo Autofill helper */}
                    <button
                      type="button"
                      onClick={handleAutofillOtp}
                      className="min-h-[36px] text-[11px] font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <SparkBadge className="w-3.5 h-3.5 text-amber-800 flex-shrink-0" />
                      <span>Demo OTP: 1234 (Tap to Fill)</span>
                    </button>
                  </div>

                  {otpError && (
                    <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
                      <AlertBadge className="w-3.5 h-3.5 text-amber-700 flex-shrink-0" />
                      <span>{otpError}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                    <input
                      type="password"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={4}
                      autoFocus
                      placeholder="••••"
                      value={otpValue}
                      onChange={(e) => setOtpValue(e.target.value)}
                      className="w-32 min-h-[44px] px-3 py-2 text-center text-lg font-mono tracking-widest border border-stone-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-forest"
                    />

                    <button
                      type="button"
                      disabled={verifying || otpValue.length < 4}
                      onClick={() => handleVerifyOtp(farm.id)}
                      className="flex-1 min-h-[44px] px-4 py-2 bg-forest hover:bg-forest-light text-white text-xs sm:text-sm font-bold rounded-xl transition-all disabled:opacity-50"
                    >
                      {verifying ? 'Verifying…' : '✓ Confirm Pickup & Lock ₹1,000'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setActiveOtpFarmId(null);
                        setOtpError('');
                      }}
                      className="min-h-[44px] px-3 py-2 text-xs text-stone-500 hover:text-stone-800 hover:bg-stone-200 rounded-xl transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Delivery Confirmation */}
      <div className="pt-3 border-t border-stone-200">
        {currentTrip.status === 'delivered' ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center space-y-1">
            <div className="w-10 h-10 rounded-full bg-forest text-white mx-auto flex items-center justify-center">
              <ShieldCheckBadge className="w-6 h-6 text-white" />
            </div>
            <p className="font-bold text-forest text-base">Delivered at Biogas Plant</p>
            <p className="text-xs text-stone-500">
              Trip payout of ₹{currentTrip.driverEarnings.toLocaleString('en-IN')}{' '}
              (helper included) credited to your registered bank account.
            </p>
          </div>
        ) : (
          <button
            onClick={handleDelivery}
            disabled={!allPickedUp}
            className={`w-full min-h-[50px] py-3.5 px-4 rounded-xl font-bold text-sm sm:text-base transition-all flex items-center justify-center gap-2 ${
              allPickedUp
                ? 'bg-forest text-white hover:bg-forest-light active:scale-[0.99] shadow-sm'
                : 'bg-stone-200 text-stone-400 cursor-not-allowed'
            }`}
          >
            <FactoryBadge className={`w-5 h-5 flex-shrink-0 ${allPickedUp ? 'text-white' : 'text-stone-400'}`} />
            <span className="truncate">
              {allPickedUp
                ? 'Confirm Delivered at Plant'
                : `Verify All ${totalCount} Stops to Unlock Delivery (${verifiedCount}/${totalCount})`}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}
