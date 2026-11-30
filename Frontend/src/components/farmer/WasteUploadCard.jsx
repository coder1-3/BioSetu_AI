import React, { useState, useRef, useEffect } from 'react';
import { useAppState, useAppDispatch } from '../../context/AppContext';
import { estimateWaste } from '../../services/api';
import { ShieldCheckBadge } from '../ui/Icons';

export default function WasteUploadCard() {
  const { farmerEstimate, currentFarmer } = useAppState();
  const dispatch = useAppDispatch();

  const fileRef = useRef(null);
  const videoRef = useRef(null);
  const overlayRef = useRef(null);
  const captureCanvasRef = useRef(null);
  const streamRef = useRef(null);
  const liveTimerRef = useRef(null);
  const liveBusyRef = useRef(false);

  const [mode, setMode] = useState('live'); // 'live' | 'upload'
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [preview, setPreview] = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [listed, setListed] = useState(false);

  const [cameraDistanceM, setCameraDistanceM] = useState(2.5);
  const [manualTonnes, setManualTonnes] = useState(null);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  function stopCamera() {
    if (liveTimerRef.current) {
      clearInterval(liveTimerRef.current);
      liveTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (overlayRef.current) {
      const ctx = overlayRef.current.getContext('2d');
      ctx?.clearRect(0, 0, overlayRef.current.width, overlayRef.current.height);
    }
    setCameraActive(false);
  }

  async function startCamera() {
    setCameraError(null);
    setListed(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 800 }, height: { ideal: 600 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
      liveTimerRef.current = setInterval(processLiveFrame, 450);
    } catch (err) {
      setCameraError(err?.message || 'Camera permission denied or no webcam found.');
    }
  }

  async function processLiveFrame() {
    const video = videoRef.current;
    if (!streamRef.current || liveBusyRef.current || !video || video.readyState < 2) return;
    liveBusyRef.current = true;
    try {
      if (!captureCanvasRef.current) {
        captureCanvasRef.current = document.createElement('canvas');
      }
      const c = captureCanvasRef.current;
      c.width = video.videoWidth || 640;
      c.height = video.videoHeight || 480;
      c.getContext('2d').drawImage(video, 0, 0, c.width, c.height);
      const frameB64 = c.toDataURL('image/jpeg', 0.72);

      const result = await estimateWaste({
        image_b64: frameB64,
        source_mode: 'live_camera',
        camera_distance_m: cameraDistanceM,
        manual_tonnes: manualTonnes,
        include_annotated: false,
      });
      dispatch({ type: 'SET_ESTIMATE', payload: result });
      drawLiveOverlay(result);
    } catch (err) {
      console.error('Live frame estimation failed:', err);
    } finally {
      liveBusyRef.current = false;
    }
  }

  function drawLiveOverlay(data) {
    const video = videoRef.current;
    const overlay = overlayRef.current;
    if (!video || !overlay) return;
    const rect = video.getBoundingClientRect();
    overlay.width = rect.width;
    overlay.height = rect.height;
    const ctx = overlay.getContext('2d');
    ctx.clearRect(0, 0, overlay.width, overlay.height);

    if (!data?.waste_detected || !data?.bbox || !data?.frame_size) {
      ctx.font = 'bold 13px sans-serif';
      const msg = 'Scanning... Point camera at Cow Dung or Crop Residue pile';
      const tw = ctx.measureText(msg).width;
      ctx.fillStyle = 'rgba(15, 23, 18, 0.75)';
      ctx.fillRect(10, overlay.height - 36, tw + 16, 24);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(msg, 18, overlay.height - 19);
      return;
    }

    const sx = overlay.width / data.frame_size.w;
    const sy = overlay.height / data.frame_size.h;
    const x = data.bbox.x * sx;
    const y = data.bbox.y * sy;
    const w = data.bbox.w * sx;
    const h = data.bbox.h * sy;

    const color = data.sun_dry_flagged ? '#f59e0b' : '#22c55e';
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);

    const label = `${data.type} | ${Number(data.weight).toFixed(2)} T | ${data.moisture_pct ?? ''}% | ₹${data.payout}`;
    ctx.font = 'bold 13px sans-serif';
    const tw = ctx.measureText(label).width;
    const ly = Math.max(24, y - 6);
    ctx.fillStyle = color;
    ctx.fillRect(x, ly - 20, tw + 14, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, x + 7, ly - 3);
  }

  async function runUploadAnalysis(file, dist = cameraDistanceM, overrideTonnes = manualTonnes) {
    if (!file) return;
    setAnalyzing(true);
    try {
      const result = await estimateWaste(file, {
        source_mode: 'upload',
        camera_distance_m: dist,
        manual_tonnes: overrideTonnes,
      });
      dispatch({ type: 'SET_ESTIMATE', payload: result });
    } catch (err) {
      console.error('Estimation failed:', err);
    } finally {
      setAnalyzing(false);
    }
  }

  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFile(file);
    setPreview(URL.createObjectURL(file));
    setListed(false);
    setManualTonnes(null);
    runUploadAnalysis(file, cameraDistanceM, null);
  }

  const isPhotoBlocked = Boolean(
    farmerEstimate?.fraud_flagged ||
    farmerEstimate?.waste_detected === false ||
    Number(farmerEstimate?.weight ?? farmerEstimate?.tonnes ?? 0) <= 0 ||
    String(farmerEstimate?.moisture || '').toLowerCase().includes('blocked')
  );

  function handleList() {
    if (!farmerEstimate || isPhotoBlocked) return;

    const farm = {
      id: `farm-${Date.now()}`,
      farmerId: currentFarmer?.id || 'farmer-patel',
      name: `${currentFarmer?.name || 'Patel'} Farm`,
      farmer: currentFarmer?.name || 'Rameshbhai Patel',
      village: currentFarmer?.village || 'Anand',
      lat: currentFarmer?.lat || 22.5645,
      lng: currentFarmer?.lng || 72.9289,
      wasteTonnes: farmerEstimate.weight,
      wasteType: farmerEstimate.type || (farmerEstimate.moisture === 'Good' ? 'Crop Residue' : 'Cow Dung'),
      moisture: farmerEstimate.moisture,
      payout: farmerEstimate.payout,
      status: 'waiting',
      date: 'Today',
    };

    stopCamera();
    dispatch({ type: 'ADD_FARM', payload: farm });
    dispatch({ type: 'CLEAR_ESTIMATE' });
    setListed(true);
  }

  function handleReset() {
    stopCamera();
    dispatch({ type: 'CLEAR_ESTIMATE' });
    setPreview(null);
    setUploadedFile(null);
    setListed(false);
    setManualTonnes(null);
    if (fileRef.current) fileRef.current.value = '';
  }

  const blockedByFraud = Boolean(farmerEstimate?.fraud_flagged);

  return (
    <div className="bg-white rounded-xl border border-stone-200 shadow-sm p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-charcoal">
          OpenCV Waste Scanner &amp; Anti-Fake Check
        </h2>
        <div className="flex rounded-lg bg-stone-100 p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => { setMode('live'); setPreview(null); setUploadedFile(null); }}
            className={`px-3 py-1.5 rounded-md transition ${mode === 'live' ? 'bg-forest text-white' : 'text-stone-600'}`}
          >
            Live Camera
          </button>
          <button
            type="button"
            onClick={() => { stopCamera(); setMode('upload'); }}
            className={`px-3 py-1.5 rounded-md transition ${mode === 'upload' ? 'bg-forest text-white' : 'text-stone-600'}`}
          >
            Upload Photo
          </button>
        </div>
      </div>

      {listed && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5 text-center space-y-2">
          <div className="w-10 h-10 rounded-full bg-forest text-white mx-auto flex items-center justify-center">
            <ShieldCheckBadge className="w-6 h-6 text-white" />
          </div>
          <p className="font-bold text-forest text-base">Waste Listed for Truck Pooling!</p>
          <p className="text-xs text-stone-500">
            Recorded in your contributions. You&apos;ll receive ₹1,000/T via UPI upon pickup verification.
          </p>
          <button
            onClick={handleReset}
            className="mt-2 text-xs text-forest font-semibold underline hover:no-underline"
          >
            Scan another waste lot
          </button>
        </div>
      )}

      {/* LIVE CAMERA MODE */}
      {!listed && mode === 'live' && (
        <div className="space-y-3">
          <div className="relative rounded-xl overflow-hidden bg-stone-900 border border-stone-200 min-h-[220px] flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full max-h-72 object-contain ${cameraActive ? 'block' : 'hidden'}`}
            />
            <canvas
              ref={overlayRef}
              className="absolute inset-0 w-full h-full pointer-events-none"
            />
            {!cameraActive && (
              <div className="p-6 text-center text-stone-300 text-sm">
                {cameraError ? (
                  <span className="text-red-300">{cameraError}</span>
                ) : (
                  'Start Live Camera to weigh cow dung or crop residue in real time.'
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {!cameraActive ? (
              <button
                type="button"
                onClick={startCamera}
                className="flex-1 bg-forest text-white py-2.5 px-4 rounded-xl font-bold text-sm hover:bg-forest-light"
              >
                Start Live Camera
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={async () => { await processLiveFrame(); stopCamera(); }}
                  className="flex-1 bg-forest text-white py-2.5 px-4 rounded-xl font-bold text-sm"
                >
                  Freeze &amp; Lock Weight
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 text-sm font-semibold"
                >
                  Stop
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* UPLOAD MODE */}
      {!listed && mode === 'upload' && !preview && (
        <button
          onClick={() => fileRef.current?.click()}
          className="w-full min-h-[140px] border-2 border-dashed border-stone-300 rounded-xl py-8 px-4
                     flex flex-col items-center justify-center gap-2.5 text-stone-500
                     hover:border-forest hover:text-forest transition-colors active:bg-stone-50"
        >
          <span className="font-bold text-base text-charcoal">Upload Waste Photo</span>
          <span className="text-xs text-stone-400">
            Real camera EXIF required — AI-generated / synthetic photos are caught openly
          </span>
        </button>
      )}

      {!listed && mode === 'upload' && preview && (
        <div className="space-y-3">
          <img
            src={farmerEstimate?.annotated_image || preview}
            alt="Analyzed waste"
            className="w-full max-h-64 object-contain rounded-xl border border-stone-200 bg-stone-900"
          />
          {analyzing && (
            <div className="text-center py-3">
              <div className="inline-block w-6 h-6 border-2 border-forest border-t-transparent rounded-full animate-spin" />
              <p className="mt-1 text-stone-500 text-sm">Running OpenCV &amp; AI-Photo Forensics…</p>
            </div>
          )}
        </div>
      )}

      {/* CALIBRATION SLIDERS */}
      {!listed && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-stone-50 p-3 rounded-xl border border-stone-200">
          <div>
            <div className="flex justify-between text-xs font-semibold text-stone-700 mb-1">
              <span>Camera Distance</span>
              <span>{cameraDistanceM.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min="1.0"
              max="8.0"
              step="0.5"
              value={cameraDistanceM}
              onChange={(e) => {
                const dist = parseFloat(e.target.value);
                setCameraDistanceM(dist);
                if (mode === 'upload' && uploadedFile) runUploadAnalysis(uploadedFile, dist, manualTonnes);
              }}
              className="w-full accent-forest"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs font-semibold text-stone-700 mb-1">
              <span>Manual Weight Backup</span>
              <span>{manualTonnes !== null ? `${manualTonnes.toFixed(1)} T` : 'Auto (CV)'}</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="3.0"
              step="0.1"
              value={manualTonnes ?? (farmerEstimate?.weight || 1.0)}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setManualTonnes(val);
                if (mode === 'upload' && uploadedFile) runUploadAnalysis(uploadedFile, cameraDistanceM, val);
              }}
              className="w-full accent-forest"
            />
          </div>
        </div>
      )}

      {/* FRAUD / AI-GENERATED PHOTO CATCHER ALERT */}
      {!listed && !analyzing && blockedByFraud && (
        <div className="bg-red-50 border-2 border-red-400 rounded-xl p-4 text-red-900 space-y-1.5">
          <p className="font-bold text-sm">
            FAKE / AI-GENERATED PHOTO CAUGHT — PAYOUT BLOCKED
          </p>
          <p className="text-xs">
            Use the Live Camera tab or upload a genuine camera photo.
          </p>
          <ul className="list-disc pl-5 text-xs space-y-0.5">
            {(farmerEstimate?.authenticity?.reasons || []).map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      {/* RESULTS & LIST BUTTON */}
      {!listed && !analyzing && farmerEstimate && (
        <div className="space-y-3">
          {/* Estimation result tiles */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <ResultTile
              value={`${farmerEstimate.weight} T`}
              label="Est. Weight"
              good={!isPhotoBlocked && Number(farmerEstimate.weight) > 0}
            />
            <ResultTile
              value={farmerEstimate.moisture}
              label="Moisture"
              good={!isPhotoBlocked && farmerEstimate.moisture === 'Good'}
            />
            <ResultTile
              value={`₹${farmerEstimate.payout.toLocaleString('en-IN')}`}
              label="Your Payout"
              good={!isPhotoBlocked && Number(farmerEstimate.payout) > 0}
            />
          </div>

          {isPhotoBlocked ? (
            <div className="space-y-2">
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm font-semibold text-center">
                Fake, AI-generated, or invalid waste photo detected. Please upload a real photo of your farm waste pile.
              </div>
              <button
                type="button"
                disabled
                className="w-full min-h-[48px] bg-stone-300 text-stone-500 py-3.5 px-4 rounded-xl font-bold text-base cursor-not-allowed"
              >
                Pickup Blocked — Upload Real Photo
              </button>
            </div>
          ) : (
            <button
              onClick={handleList}
              className="w-full min-h-[48px] bg-forest text-white py-3.5 px-4 rounded-xl font-bold text-base
                         hover:bg-forest-light transition-all active:scale-[0.99] shadow-sm"
            >
              ✓ List This Waste for Pickup
            </button>
          )}

          <button
            onClick={handleReset}
            className="w-full min-h-[44px] text-stone-500 py-2.5 text-sm hover:text-stone-700"
          >
            {isPhotoBlocked ? 'Try Another Photo' : 'Cancel'}
          </button>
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

function ResultTile({ value, label, good }) {
  return (
    <div className={`rounded-lg p-3 text-center ${good ? 'bg-green-50' : 'bg-amber-50'}`}>
      <p className={`text-sm sm:text-base font-bold leading-tight ${good ? 'text-forest' : 'text-amber-700'}`}>
        {value}
      </p>
      <p className="text-xs text-stone-500 mt-1">{label}</p>
    </div>
  );
}