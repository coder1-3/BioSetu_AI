import React from 'react';
import { useAppState } from '../../context/AppContext';
import { TruckBadge, CheckBadge } from '../ui/Icons';

const STEPS = [
  { key: 'pending', label: 'Pending Pool' },
  { key: 'accepted', label: 'Accepted by Driver' },
  { key: 'inProgress', label: 'In Progress (Farm OTPs)' },
  { key: 'delivered', label: 'Delivered at Plant' },
];

export default function TripStatus() {
  const { currentTrip, activeTrucks, selectedTruckId } = useAppState();

  const selectedTruck =
    activeTrucks?.find((t) => t.id === selectedTruckId) ||
    activeTrucks?.[0] || {
      plate: 'GJ-06-AX-4412',
      driverName: 'Kiranbhai Rathod',
      status: 'In Transit',
      tripStage: 'in_progress',
      currentLoad: '2.0 / 3.0 Tonnes',
    };

  // Determine stage based on selected truck
  let currentStageKey = 'inProgress';

  if (selectedTruck.status === 'Delivered' || selectedTruck.tripStage === 'delivered') {
    currentStageKey = 'delivered';
  } else if (selectedTruck.status === 'In Transit' || selectedTruck.tripStage === 'in_progress') {
    currentStageKey = 'inProgress';
  } else if (selectedTruck.tripStage === 'accepted') {
    currentStageKey = 'accepted';
  } else if (selectedTruck.tripStage === 'pending') {
    currentStageKey = 'pending';
  }

  // If inspecting Kiranbhai's truck and currentTrip has an active state, honor live transitions
  if (selectedTruck.driverId === 'driver-kiran' && currentTrip?.status) {
    if (currentTrip.status === 'delivered') currentStageKey = 'delivered';
    else if (currentTrip.status === 'in_progress' || currentTrip.status === 'accepted') {
      currentStageKey = currentTrip.status === 'in_progress' ? 'inProgress' : 'accepted';
    } else if (currentTrip.status === 'pending') {
      currentStageKey = 'pending';
    }
  }

  const currentIdx = STEPS.findIndex((s) => s.key === currentStageKey);

  return (
    <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-4 sm:p-5 space-y-4 max-w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
        <div>
          <h2 className="text-base font-bold text-charcoal flex items-center gap-2">
            <TruckBadge className="w-4 h-4 text-forest" />
            <span>
              Trip Status &bull; <strong className="text-forest font-black">{selectedTruck.driverName}</strong>
            </span>
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Vehicle: <span className="font-mono font-bold text-stone-800">{selectedTruck.plate}</span> &bull; {selectedTruck.currentLoad}
          </p>
        </div>

        <span
          className={`self-start sm:self-auto px-2.5 py-1 rounded-full text-xs font-bold ${
            currentStageKey === 'delivered'
              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
              : 'bg-amber-100 text-amber-800 border border-amber-300'
          }`}
        >
          {selectedTruck.status}
        </span>
      </div>

      {/* Stepper */}
      <div className="flex items-start pt-1 max-w-full overflow-x-auto pb-1">
        {STEPS.map((step, i) => {
          const reached = i <= currentIdx;
          const isCurrent = i === currentIdx;
          const isLast = i === STEPS.length - 1;

          return (
            <React.Fragment key={step.key}>
              {/* Step dot + label */}
              <div className="flex flex-col items-center flex-shrink-0">
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all
                    ${
                      reached
                        ? 'bg-forest text-white ring-2 ring-forest/20'
                        : 'bg-stone-100 text-stone-400 border border-stone-300'
                    }`}
                >
                  {reached ? (
                    <CheckBadge className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                  ) : (
                    <span>{i + 1}</span>
                  )}
                </div>
                <p
                  className={`text-[10px] sm:text-[11px] mt-1.5 text-center max-w-[4.2rem] sm:max-w-[4.8rem] leading-tight font-medium
                    ${
                      isCurrent
                        ? 'text-forest font-bold'
                        : reached
                        ? 'text-stone-800'
                        : 'text-stone-400'
                    }`}
                >
                  {step.label}
                </p>
              </div>

              {/* Connector line */}
              {!isLast && (
                <div
                  className={`flex-1 h-0.5 mt-3.5 sm:mt-4 mx-1 rounded transition-colors min-w-[12px] ${
                    i < currentIdx ? 'bg-forest' : 'bg-stone-200'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Live dispatch note */}
      <div className="text-xs bg-stone-50 rounded-lg p-2.5 text-stone-600 border border-stone-200/80 flex items-center justify-between">
        <span>
          <strong className="text-stone-800">Next Action:</strong> {selectedTruck.nextDestination}
        </span>
        <span className="text-[11px] text-stone-500 font-mono">
          {currentStageKey === 'delivered' ? 'Weighbridge Recorded' : 'Live In-Corridor'}
        </span>
      </div>
    </div>
  );
}
