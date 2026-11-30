import React, { useState, useRef } from 'react';
import { useAppState, useAppDispatch } from '../../context/AppContext';
import {
  loginFarmer,
  registerFarmer,
  loginDriver,
  registerDriver,
  loginAdmin,
  requestPasswordReset,
  confirmPasswordReset,
} from '../../services/api';
import {
  DEMO_FARMERS,
  DEMO_DRIVERS,
  ADMIN_CREDENTIALS,
  VILLAGES,
} from '../../data/mockData';
import {
  BioSetuLogoMark,
  LeafBadge,
  FarmerBadge,
  TruckBadge,
  FactoryBadge,
  AlertBadge,
  SparkBadge,
  MapPinBadge,
  LockBadge,
  CheckBadge,
  ShieldCheckBadge,
  EyeBadge,
  EyeOffBadge,
  UploadCloudBadge,
  FileDocBadge,
  TrashBadge,
} from '../ui/Icons';

/**
 * Reusable password input with eye show/hide toggle
 */
function PasswordInput({
  value,
  onChange,
  placeholder = 'Enter password',
  required = true,
  minLength = 6,
  name,
  id,
}) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <input
        type={show ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        minLength={minLength}
        name={name}
        id={id}
        className="w-full min-h-[48px] px-4 py-3 pr-12 border border-stone-300 rounded-xl text-base text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest"
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        className="absolute right-1 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-stone-400 hover:text-stone-700 focus:outline-none"
        tabIndex={-1}
        title={show ? 'Hide password' : 'Show password'}
      >
        {show ? <EyeOffBadge className="w-5 h-5" /> : <EyeBadge className="w-5 h-5" />}
      </button>
    </div>
  );
}

/**
 * Custom Styled File Upload Card (replaces default browser "Choose File" button)
 */
function FileUploadCard({
  label,
  helperText = 'JPG, PNG, or PDF up to 5 MB',
  accept = '.jpg,.jpeg,.png,.pdf',
  fileInfo,
  onFileSelect,
  onFileClear,
}) {
  const inputRef = useRef(null);

  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-bold text-stone-700 uppercase tracking-wider">
        {label}
      </label>

      {/* Hidden native input */}
      <input
        type="file"
        ref={inputRef}
        accept={accept}
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            const sizeStr =
              file.size > 1024 * 1024
                ? (file.size / (1024 * 1024)).toFixed(1) + ' MB'
                : Math.round(file.size / 1024) + ' KB';
            onFileSelect({ name: file.name, size: sizeStr, file });
          }
        }}
      />

      {!fileInfo ? (
        /* Empty Dropzone / Upload Trigger */
        <div
          onClick={() => inputRef.current?.click()}
          className="border-2 border-dashed border-stone-300 hover:border-forest rounded-xl p-4 bg-stone-50/70 hover:bg-forest/5 cursor-pointer text-center transition-all flex flex-col items-center justify-center gap-1.5 group"
        >
          <div className="w-9 h-9 rounded-full bg-stone-100 group-hover:bg-forest/10 flex items-center justify-center text-stone-500 group-hover:text-forest transition-colors">
            <UploadCloudBadge className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-stone-800 group-hover:text-forest transition-colors">
              Click to browse document photo/PDF
            </p>
            <p className="text-[10px] text-stone-400 mt-0.5">{helperText}</p>
          </div>
        </div>
      ) : (
        /* File Selected Card */
        <div className="p-3 bg-emerald-50/70 border border-emerald-300 rounded-xl flex items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center flex-shrink-0">
              <FileDocBadge className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-stone-900 truncate">
                {fileInfo.name}
              </p>
              <p className="text-[10px] text-emerald-700 font-medium flex items-center gap-1">
                <CheckBadge className="w-3 h-3 text-emerald-600 inline" />
                <span>{fileInfo.size} &bull; Attached for verification</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="text-[11px] font-semibold text-forest hover:underline px-2 py-1"
            >
              Change
            </button>
            <button
              type="button"
              onClick={() => {
                onFileClear();
                if (inputRef.current) inputRef.current.value = '';
              }}
              className="p-1 text-stone-400 hover:text-red-700 rounded transition-colors"
              title="Remove file"
            >
              <TrashBadge className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function UnifiedLogin() {
  const dispatch = useAppDispatch();
  const { currentTrip } = useAppState();

  const [activeRole, setActiveRole] = useState('farmer'); // 'farmer' | 'driver' | 'admin'

  // Farmer state
  const [farmerIsRegister, setFarmerIsRegister] = useState(false);
  const [farmerMobile, setFarmerMobile] = useState('');
  const [farmerPassword, setFarmerPassword] = useState('');
  const [farmerName, setFarmerName] = useState('');
  const [farmerVillage, setFarmerVillage] = useState(VILLAGES[0]);

  // Driver Login state (Supports Mobile OR Plate Number + Required Password)
  const [driverIsRegister, setDriverIsRegister] = useState(false);
  const [driverIdentifier, setDriverIdentifier] = useState(''); // Mobile OR Plate
  const [driverPassword, setDriverPassword] = useState('');
  const [autoPreloadTrip, setAutoPreloadTrip] = useState(!currentTrip);

  // Driver Registration Form state
  const [driverRegName, setDriverRegName] = useState('');
  const [driverRegMobile, setDriverRegMobile] = useState('');
  const [driverRegPassword, setDriverRegPassword] = useState('');
  const [driverVehicleType, setDriverVehicleType] = useState('GJ-06 Mini-Truck');
  const [driverPlateNo, setDriverPlateNo] = useState('');
  const [driverHub, setDriverHub] = useState('Anand APMC Aggregation Hub');
  const [driverLicenceNo, setDriverLicenceNo] = useState('');
  const [driverRcFile, setDriverRcFile] = useState(null);
  const [driverLicenceFile, setDriverLicenceFile] = useState(null);

  // Admin state
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  // Forgot Password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotRole, setForgotRole] = useState('farmer'); // 'farmer' | 'driver'
  const [forgotStep, setForgotStep] = useState(1); // 1 = mobile, 2 = otp + new password, 3 = success
  const [forgotMobile, setForgotMobile] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');
  const [forgotError, setForgotError] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // ----------------- HANDLERS -----------------

  // Farmer submit
  async function handleFarmerSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (farmerIsRegister) {
        if (!farmerName.trim()) throw new Error('Please enter your full name');
        if (!farmerMobile.trim() || farmerMobile.replace(/\D/g, '').length < 10) {
          throw new Error('Please enter a valid 10-digit mobile number');
        }
        if (!farmerPassword || farmerPassword.length < 6) {
          throw new Error('Please set a password of at least 6 characters');
        }
        const res = await registerFarmer({
          name: farmerName,
          village: farmerVillage,
          mobile: farmerMobile,
          password: farmerPassword,
        });
        dispatch({ type: 'LOGIN_SUCCESS', payload: { role: 'farmer', user: res.farmer } });
      } else {
        if (!farmerMobile.trim()) throw new Error('Please enter your mobile number');
        if (!farmerPassword.trim()) throw new Error('Please enter your password');
        const res = await loginFarmer({ mobile: farmerMobile, password: farmerPassword });
        dispatch({ type: 'LOGIN_SUCCESS', payload: { role: 'farmer', user: res.farmer } });
      }
    } catch (err) {
      setError(err.message || 'Farmer authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  // 1-Click Demo Farmer
  async function handleDemoFarmerClick(farmer) {
    setError('');
    setFarmerMobile(farmer.mobile);
    setFarmerPassword('farmer123');
    setLoading(true);
    try {
      const res = await loginFarmer({ mobile: farmer.mobile, password: 'farmer123' });
      dispatch({ type: 'LOGIN_SUCCESS', payload: { role: 'farmer', user: res.farmer } });
    } catch {
      dispatch({ type: 'LOGIN_SUCCESS', payload: { role: 'farmer', user: farmer } });
    } finally {
      setLoading(false);
    }
  }

  // Driver Login submit (Accepts Mobile OR Plate + Required Password)
  async function handleDriverSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (!driverIdentifier.trim()) {
        throw new Error('Please enter your Mobile Number OR Vehicle Number Plate');
      }
      if (!driverPassword.trim()) {
        throw new Error('Password is required for driver login');
      }

      const res = await loginDriver({
        identifier: driverIdentifier,
        password: driverPassword,
      });

      if (autoPreloadTrip) {
        dispatch({ type: 'PRELOAD_DRIVER_TRIP' });
      }

      dispatch({ type: 'LOGIN_SUCCESS', payload: { role: 'driver', user: res.driver } });
    } catch (err) {
      setError(err.message || 'Driver authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  // Driver Registration submit
  async function handleDriverRegisterSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (!driverRegName.trim()) throw new Error('Please enter driver full name');
      if (!driverRegMobile.trim() || driverRegMobile.replace(/\D/g, '').length < 10) {
        throw new Error('Please enter a valid 10-digit mobile number');
      }
      if (!driverRegPassword || driverRegPassword.length < 6) {
        throw new Error('Please set a password of at least 6 characters');
      }
      if (!driverPlateNo.trim()) {
        throw new Error('Please enter vehicle registration number plate (e.g. GJ-06-AX-4412)');
      }

      const res = await registerDriver({
        name: driverRegName,
        mobile: driverRegMobile,
        password: driverRegPassword,
        vehicleNo: driverPlateNo,
        vehicleType: driverVehicleType,
        hub: driverHub,
        licenceNo: driverLicenceNo,
        rcFileName: driverRcFile?.name || 'rc_document.pdf',
        licenceFileName: driverLicenceFile?.name || 'licence.jpg',
      });

      if (autoPreloadTrip) {
        dispatch({ type: 'PRELOAD_DRIVER_TRIP' });
      }

      dispatch({ type: 'LOGIN_SUCCESS', payload: { role: 'driver', user: res.driver } });
    } catch (err) {
      setError(err.message || 'Driver registration failed.');
    } finally {
      setLoading(false);
    }
  }

  // 1-Click Demo Driver
  async function handleDemoDriverClick(driver) {
    setError('');
    setDriverIdentifier(driver.vehicleNo || driver.plate || driver.mobile);
    setDriverPassword('driver123');
    setLoading(true);
    try {
      const res = await loginDriver({
        identifier: driver.vehicleNo || driver.plate || driver.mobile,
        password: 'driver123',
      });
      if (autoPreloadTrip) {
        dispatch({ type: 'PRELOAD_DRIVER_TRIP' });
      }
      dispatch({ type: 'LOGIN_SUCCESS', payload: { role: 'driver', user: res.driver } });
    } catch {
      if (autoPreloadTrip) {
        dispatch({ type: 'PRELOAD_DRIVER_TRIP' });
      }
      dispatch({ type: 'LOGIN_SUCCESS', payload: { role: 'driver', user: driver } });
    } finally {
      setLoading(false);
    }
  }

  // Admin submit
  async function handleAdminSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await loginAdmin({ adminId, password: adminPassword });
      dispatch({ type: 'LOGIN_SUCCESS', payload: { role: 'admin', user: res.admin } });
    } catch (err) {
      setError(err.message || 'Admin authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  // Demo Admin autofill
  async function handleAdminAutofill() {
    setAdminId(ADMIN_CREDENTIALS.adminId);
    setAdminPassword(ADMIN_CREDENTIALS.password);
    setError('');
    setLoading(true);
    try {
      const res = await loginAdmin({
        adminId: ADMIN_CREDENTIALS.adminId,
        password: ADMIN_CREDENTIALS.password,
      });
      dispatch({ type: 'LOGIN_SUCCESS', payload: { role: 'admin', user: res.admin } });
    } catch (err) {
      setError(err.message || 'Admin login failed');
    } finally {
      setLoading(false);
    }
  }

  // Forgot password triggers
  function openForgotPassword(role) {
    setForgotRole(role);
    setForgotStep(1);
    setForgotMobile(role === 'farmer' ? farmerMobile : (driverIdentifier.replace(/\D/g, '').length === 10 ? driverIdentifier : ''));
    setForgotOtp('');
    setForgotNewPassword('');
    setForgotMsg('');
    setForgotError('');
    setShowForgotModal(true);
  }

  async function handleForgotRequestOtp(e) {
    e.preventDefault();
    setForgotError('');
    setLoading(true);
    try {
      const res = await requestPasswordReset({ mobile: forgotMobile, role: forgotRole });
      setForgotMsg(res.message);
      setForgotStep(2);
    } catch (err) {
      setForgotError(err.message || 'Could not send reset OTP.');
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotConfirm(e) {
    e.preventDefault();
    setForgotError('');
    setLoading(true);
    try {
      const res = await confirmPasswordReset({
        mobile: forgotMobile,
        otp: forgotOtp,
        newPassword: forgotNewPassword,
        role: forgotRole,
      });
      setForgotMsg(res.message);
      setForgotStep(3);
    } catch (err) {
      setForgotError(err.message || 'Reset failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-xl mx-auto py-4">
      {/* Brand Header */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center mb-2.5">
          <BioSetuLogoMark className="w-14 h-14" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-charcoal tracking-tight">
          BioSetu <span className="text-forest font-black">AI</span>
        </h1>
        <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
          Agricultural Circular Waste Collection &amp; Enriched Bio-Fertilizer Backhaul Platform &bull;{' '}
          <span className="font-semibold text-stone-700">
            Vadodara–Anand District Network
          </span>
        </p>
      </div>

      {/* Role Switcher Tabs */}
      <div className="bg-stone-200/80 p-1.5 rounded-2xl flex gap-1 mb-6 shadow-inner">
        <button
          type="button"
          onClick={() => {
            setActiveRole('farmer');
            setError('');
          }}
          className={`flex-1 min-h-[44px] py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all text-center flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 ${
            activeRole === 'farmer'
              ? 'bg-white text-forest shadow-sm'
              : 'text-stone-600 hover:text-charcoal hover:bg-white/40'
          }`}
        >
          <FarmerBadge className={`w-4 h-4 ${activeRole === 'farmer' ? 'text-forest' : 'text-stone-500'}`} />
          <span>Farmer</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveRole('driver');
            setError('');
          }}
          className={`flex-1 min-h-[44px] py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all text-center flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 ${
            activeRole === 'driver'
              ? 'bg-white text-forest shadow-sm'
              : 'text-stone-600 hover:text-charcoal hover:bg-white/40'
          }`}
        >
          <TruckBadge className={`w-4 h-4 ${activeRole === 'driver' ? 'text-forest' : 'text-stone-500'}`} />
          <span>Driver</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveRole('admin');
            setError('');
          }}
          className={`flex-1 min-h-[44px] py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all text-center flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 ${
            activeRole === 'admin'
              ? 'bg-white text-forest shadow-sm'
              : 'text-stone-600 hover:text-charcoal hover:bg-white/40'
          }`}
        >
          <FactoryBadge className={`w-4 h-4 ${activeRole === 'admin' ? 'text-forest' : 'text-stone-500'}`} />
          <span>Admin / Plant</span>
        </button>
      </div>

      {/* Main Card Container */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-4 sm:p-8 max-w-full">
        {error && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 text-sm px-4 py-3 rounded-xl mb-5 flex items-start gap-2">
            <AlertBadge className="w-4 h-4 text-amber-700 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* ---------------- 1. FARMER LOGIN / REGISTER ---------------- */}
        {activeRole === 'farmer' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-charcoal">
                {farmerIsRegister ? 'Register as Farmer' : 'Farmer Portal Login'}
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Upload crop residue or cow dung, view guaranteed ₹1,000/T payout
              </p>
            </div>

            <form onSubmit={handleFarmerSubmit} className="space-y-4">
              {farmerIsRegister && (
                <>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1">
                      Full Name (નામ) *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rameshbhai Patel"
                      value={farmerName}
                      onChange={(e) => setFarmerName(e.target.value)}
                      className="w-full px-4 py-3 border border-stone-300 rounded-xl text-base text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1">
                      Village / Cluster (ગામ / ક્લસ્ટર) *
                    </label>
                    <select
                      value={farmerVillage}
                      onChange={(e) => setFarmerVillage(e.target.value)}
                      className="w-full px-4 py-3 border border-stone-300 rounded-xl text-base text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest"
                    >
                      {VILLAGES.map((v) => (
                        <option key={v} value={v}>
                          {v} (Vadodara–Anand Belt)
                        </option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1">
                  Mobile Number (મોબાઇલ નંબર) *
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  placeholder="e.g. 98250 12345"
                  value={farmerMobile}
                  onChange={(e) => setFarmerMobile(e.target.value)}
                  className="w-full min-h-[48px] px-4 py-3 border border-stone-300 rounded-xl text-base text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest font-medium"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-charcoal">
                    {farmerIsRegister ? 'Create Password (પાસવર્ડ બનાવો) *' : 'Password (પાસવર્ડ) *'}
                  </label>
                  {!farmerIsRegister && (
                    <button
                      type="button"
                      onClick={() => openForgotPassword('farmer')}
                      className="text-xs text-forest hover:underline font-semibold"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <PasswordInput
                  value={farmerPassword}
                  onChange={(e) => setFarmerPassword(e.target.value)}
                  placeholder={farmerIsRegister ? 'Minimum 6 characters' : 'Enter your password'}
                  required
                  minLength={6}
                />
                {!farmerIsRegister && (
                  <p className="text-[11px] text-stone-400 mt-1">
                    Demo Password: <span className="font-mono font-bold text-stone-600">farmer123</span>
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-forest text-white py-3.5 rounded-xl font-bold text-base hover:bg-forest-light transition-colors active:scale-[0.99] disabled:opacity-60 shadow-sm"
              >
                {loading
                  ? 'Connecting…'
                  : farmerIsRegister
                  ? 'Register & Open Farm →'
                  : 'Log In to My Farm →'}
              </button>
            </form>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setFarmerIsRegister(!farmerIsRegister);
                  setError('');
                }}
                className="text-xs font-medium text-forest hover:underline"
              >
                {farmerIsRegister
                  ? 'Already registered? Log In here'
                  : 'New Farmer? Register New Account'}
              </button>
            </div>

            {/* 1-Click Demo Farmers */}
            <div className="pt-4 border-t border-stone-100">
              <div className="flex items-center gap-1.5 text-stone-400 mb-2.5">
                <SparkBadge className="w-3.5 h-3.5 text-amber-700" />
                <p className="text-xs font-bold uppercase tracking-wide">
                  1-Tap Demo Farmer Login:
                </p>
              </div>
              <div className="grid gap-2 grid-cols-1 sm:grid-cols-3">
                {DEMO_FARMERS.map((farmer) => (
                  <button
                    key={farmer.id}
                    type="button"
                    onClick={() => handleDemoFarmerClick(farmer)}
                    className="min-h-[48px] p-3 bg-stone-50 border border-stone-200 rounded-xl text-left hover:border-forest hover:bg-green-50/40 transition-all text-xs active:scale-[0.99]"
                  >
                    <p className="font-bold text-charcoal">{farmer.name}</p>
                    <p className="text-stone-500 mt-0.5 flex items-center gap-1">
                      <MapPinBadge className="w-3.5 h-3.5 text-stone-400 inline flex-shrink-0" />
                      <span>{farmer.village}</span>
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ---------------- 2. DRIVER LOGIN / REGISTER ---------------- */}
        {activeRole === 'driver' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-charcoal">
                {driverIsRegister ? 'New Driver Onboarding & Registration' : 'Driver Dispatch Cockpit Login'}
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                {driverIsRegister
                  ? 'Register your commercial mini-truck or tractor-trolley for ₹1,650/trip dispatches'
                  : 'Sign in with your registered Mobile Number OR Vehicle Number Plate'}
              </p>
            </div>

            {!driverIsRegister ? (
              /* Standard Driver Login (Mobile OR Plate + Password) */
              <form onSubmit={handleDriverSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1">
                    Mobile Number OR Vehicle Number Plate *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 98980 11223 or GJ-06-AX-4412"
                    value={driverIdentifier}
                    onChange={(e) => setDriverIdentifier(e.target.value)}
                    className="w-full px-4 py-3 border border-stone-300 rounded-xl text-base text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest font-medium"
                  />
                  <p className="text-[11px] text-stone-400 mt-1">
                    You can enter your 10-digit mobile number or vehicle plate (e.g. GJ-06-AX-4412)
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-charcoal">
                      Password *
                    </label>
                    <button
                      type="button"
                      onClick={() => openForgotPassword('driver')}
                      className="text-xs text-forest hover:underline font-semibold"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <PasswordInput
                    value={driverPassword}
                    onChange={(e) => setDriverPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    minLength={4}
                  />
                  <p className="text-[11px] text-stone-400 mt-1">
                    Demo Password: <span className="font-mono font-bold text-stone-600">driver123</span>
                  </p>
                </div>

                {/* Trip Preload helper */}
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoPreloadTrip}
                    onChange={(e) => setAutoPreloadTrip(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded accent-forest flex-shrink-0"
                  />
                  <div className="text-xs">
                    <span className="font-bold text-amber-900 block">
                      Auto-load ready ₹1,650 pooled trip (3.0 Tonnes)
                    </span>
                    <span className="text-amber-700">
                      Pushes a fresh 3-farm pickup sequence ready for unverified live OTP testing
                    </span>
                  </div>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-forest text-white py-3.5 rounded-xl font-bold text-base hover:bg-forest-light transition-colors active:scale-[0.99] disabled:opacity-60 shadow-sm"
                >
                  {loading ? 'Accessing Cockpit…' : 'Log In to Driver Cockpit →'}
                </button>
              </form>
            ) : (
              /* Driver Registration Form with Custom Styled File Uploads & Passwords */
              <form onSubmit={handleDriverRegisterSubmit} className="space-y-4">
                {/* 1. Personal & Auth */}
                <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    1. Driver &amp; Security Credentials
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                        Driver Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dilipbhai Rathod"
                        value={driverRegName}
                        onChange={(e) => setDriverRegName(e.target.value)}
                        className="w-full px-3 py-2.5 border border-stone-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-forest"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. 98251 99887"
                        value={driverRegMobile}
                        onChange={(e) => setDriverRegMobile(e.target.value)}
                        className="w-full px-3 py-2.5 border border-stone-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-forest"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">
                      Create Password (Minimum 6 characters) *
                    </label>
                    <PasswordInput
                      value={driverRegPassword}
                      onChange={(e) => setDriverRegPassword(e.target.value)}
                      placeholder="Create driver account password"
                      required
                      minLength={6}
                    />
                  </div>
                </div>

                {/* 2. Vehicle Details */}
                <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                    2. Vehicle &amp; Operating Hub
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                        Vehicle Type *
                      </label>
                      <select
                        value={driverVehicleType}
                        onChange={(e) => setDriverVehicleType(e.target.value)}
                        className="w-full px-3 py-2.5 border border-stone-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-forest"
                      >
                        <option value="GJ-06 Mini-Truck">GJ-06 Mini-Truck (3.0 Tonne Capacity)</option>
                        <option value="GJ-23 Tractor-Trolley">GJ-23 Tractor-Trolley (3.0 Tonne Capacity)</option>
                        <option value="GJ-06 Light Commercial Vehicle">GJ-06 LCV (4.0 Tonne Capacity)</option>
                        <option value="GJ-23 Pickup Van">GJ-23 Heavy Pickup (2.5 Tonne Capacity)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-stone-700 mb-1">
                        Vehicle Plate Number *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. GJ-06-BZ-9012"
                        value={driverPlateNo}
                        onChange={(e) => setDriverPlateNo(e.target.value)}
                        className="w-full px-3 py-2.5 border border-stone-300 rounded-lg text-sm bg-white font-mono uppercase focus:outline-none focus:ring-2 focus:ring-forest"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">
                      Base Operating Hub *
                    </label>
                    <select
                      value={driverHub}
                      onChange={(e) => setDriverHub(e.target.value)}
                      className="w-full px-3 py-2.5 border border-stone-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-forest"
                    >
                      <option value="Anand APMC Aggregation Hub">Anand APMC Aggregation Hub</option>
                      <option value="Vadodara Hub (Padra Corridor)">Vadodara Hub (Padra Corridor)</option>
                      <option value="Borsad APMC Yard">Borsad APMC Yard</option>
                      <option value="Vitthal Udyognagar Biogas Depot">Vitthal Udyognagar Biogas Depot</option>
                    </select>
                  </div>
                </div>

                {/* 3. Document Uploads (Custom Styled Cards) */}
                <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                      3. Vehicle RC &amp; Driving Licence
                    </h4>
                    <span className="text-[10px] text-emerald-800 bg-emerald-100 font-bold px-2 py-0.5 rounded">
                      Fast-Track Verification
                    </span>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-stone-700 mb-1">
                      Commercial Driving Licence Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. GJ-0620220019283"
                      value={driverLicenceNo}
                      onChange={(e) => setDriverLicenceNo(e.target.value)}
                      className="w-full px-3 py-2.5 border border-stone-300 rounded-lg text-sm bg-white font-mono uppercase focus:outline-none focus:ring-2 focus:ring-forest"
                    />
                  </div>

                  {/* Custom Upload Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <FileUploadCard
                      label="Vehicle RC / Fitness (Photo/PDF)"
                      helperText="RC Book copy or Fitness Certificate (up to 5 MB)"
                      fileInfo={driverRcFile}
                      onFileSelect={(f) => setDriverRcFile(f)}
                      onFileClear={() => setDriverRcFile(null)}
                    />

                    <FileUploadCard
                      label="Driving Licence (Photo/PDF)"
                      helperText="Front & back licence photo or PDF (up to 5 MB)"
                      fileInfo={driverLicenceFile}
                      onFileSelect={(f) => setDriverLicenceFile(f)}
                      onFileClear={() => setDriverLicenceFile(null)}
                    />
                  </div>

                  <p className="text-[11px] text-stone-500 leading-tight">
                    * Document verification is handled by the cooperative coordinator desk within 2 hours. Your dispatch cockpit demo session is activated immediately.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-forest text-white py-3.5 rounded-xl font-bold text-base hover:bg-forest-light transition-colors active:scale-[0.99] disabled:opacity-60 shadow-sm"
                >
                  {loading ? 'Creating Driver Account…' : 'Complete Registration & Open Cockpit →'}
                </button>
              </form>
            )}

            {/* Toggle Login / Register */}
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => {
                  setDriverIsRegister(!driverIsRegister);
                  setError('');
                }}
                className="text-xs font-semibold text-forest hover:underline"
              >
                {driverIsRegister
                  ? 'Already have an onboarded vehicle? Log In here'
                  : 'New driver? Create account (Register Vehicle)'}
              </button>
            </div>

            {/* 1-Click Demo Drivers (Shown when on Login mode) */}
            {!driverIsRegister && (
              <div className="pt-4 border-t border-stone-100">
                <div className="flex items-center gap-1.5 text-stone-400 mb-2.5">
                  <SparkBadge className="w-3.5 h-3.5 text-amber-700" />
                  <p className="text-xs font-bold uppercase tracking-wide">
                    1-Tap Demo Driver Login:
                  </p>
                </div>
                <div className="grid gap-2 grid-cols-1 sm:grid-cols-2">
                  {DEMO_DRIVERS.map((driver) => (
                    <button
                      key={driver.id}
                      type="button"
                      onClick={() => handleDemoDriverClick(driver)}
                      className="min-h-[48px] p-3 bg-stone-50 border border-stone-200 rounded-xl text-left hover:border-forest hover:bg-green-50/40 transition-all text-xs active:scale-[0.99]"
                    >
                      <p className="font-bold text-charcoal">{driver.name}</p>
                      <p className="text-stone-600 font-medium mt-0.5 flex items-center gap-1">
                        <TruckBadge className="w-3.5 h-3.5 text-stone-500 inline flex-shrink-0" />
                        <span>{driver.vehicleType}</span>
                      </p>
                      <p className="text-stone-400 text-[11px] mt-0.5 font-mono">
                        {driver.vehicleNo || driver.plate} &bull; {driver.mobile}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ---------------- 3. ADMIN / PLANT LOGIN ---------------- */}
        {activeRole === 'admin' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-bold text-charcoal">
                Biogas / Compost Plant Operations
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                ISRO Bhuvan satellite route map, trip monitoring &amp; ₹5,400 payout split
              </p>
            </div>

            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1">
                  Special Admin ID
                </label>
                <input
                  type="text"
                  required
                  placeholder="admin_anand"
                  value={adminId}
                  onChange={(e) => setAdminId(e.target.value)}
                  className="w-full min-h-[48px] px-4 py-3 border border-stone-300 rounded-xl text-base text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-charcoal mb-1">
                  Password
                </label>
                <PasswordInput
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  placeholder="biosetu123"
                  required
                  minLength={4}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-forest text-white py-3.5 rounded-xl font-bold text-base hover:bg-forest-light transition-colors active:scale-[0.99] disabled:opacity-60 shadow-sm"
              >
                {loading ? 'Verifying Plant Authorization…' : 'Access Plant Console →'}
              </button>
            </form>

            {/* Quick Demo Autofill */}
            <div className="pt-4 border-t border-stone-100 text-center">
              <button
                type="button"
                onClick={handleAdminAutofill}
                disabled={loading}
                className="w-full py-2.5 px-4 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 rounded-xl font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <SparkBadge className="w-3.5 h-3.5 text-amber-800" />
                <span>Demo Admin Autofill &amp; Instant Login (admin_anand / biosetu123)</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ================= FORGOT PASSWORD MODAL ================= */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl border border-stone-200 max-w-md w-full p-4 sm:p-6 shadow-xl space-y-4 relative my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-forest/10 flex items-center justify-center text-forest flex-shrink-0">
                  <LockBadge className="w-4 h-4 text-forest" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900 text-base leading-tight">
                    Reset Password ({forgotRole === 'farmer' ? 'Farmer' : 'Driver'})
                  </h3>
                  <p className="text-[11px] text-stone-500">
                    2-step mobile OTP verification
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="w-8 h-8 flex items-center justify-center text-stone-400 hover:text-stone-700 text-xl font-bold"
              >
                &times;
              </button>
            </div>

            {forgotError && (
              <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs p-3 rounded-xl flex items-center gap-2">
                <AlertBadge className="w-4 h-4 text-amber-700 flex-shrink-0" />
                <span>{forgotError}</span>
              </div>
            )}

            {forgotMsg && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3 rounded-xl flex items-center gap-2">
                <CheckBadge className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>{forgotMsg}</span>
              </div>
            )}

            {/* STEP 1: ENTER REGISTERED MOBILE */}
            {forgotStep === 1 && (
              <form onSubmit={handleForgotRequestOtp} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Registered Mobile Number
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    placeholder="e.g. 98250 12345"
                    value={forgotMobile}
                    onChange={(e) => setForgotMobile(e.target.value)}
                    className="w-full min-h-[48px] px-3.5 py-2.5 border border-stone-300 rounded-xl text-base focus:outline-none focus:ring-2 focus:ring-forest"
                  />
                  <p className="text-[11px] text-stone-400 mt-1">
                    We'll send a 4-digit verification code to this mobile.
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={loading || !forgotMobile}
                    className="flex-1 min-h-[44px] py-2.5 bg-forest text-white rounded-xl text-xs font-bold hover:bg-forest-light transition-all disabled:opacity-50"
                  >
                    {loading ? 'Sending OTP…' : 'Send Reset OTP →'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="min-h-[44px] px-4 py-2.5 border border-stone-300 text-stone-600 rounded-xl text-xs font-medium hover:bg-stone-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: VERIFY OTP & ENTER NEW PASSWORD */}
            {forgotStep === 2 && (
              <form onSubmit={handleForgotConfirm} className="space-y-3.5">
                <div className="bg-amber-50 p-2.5 rounded-xl border border-amber-200 flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs text-amber-900 font-medium">
                    Demo OTP Hint:
                  </span>
                  <button
                    type="button"
                    onClick={() => setForgotOtp('1234')}
                    className="min-h-[36px] text-xs font-bold text-amber-900 bg-amber-200/80 hover:bg-amber-200 px-3 py-1 rounded-lg transition-colors"
                  >
                    Tap to fill 1234
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    4-Digit Verification OTP
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={4}
                    required
                    placeholder="••••"
                    value={forgotOtp}
                    onChange={(e) => setForgotOtp(e.target.value)}
                    className="w-36 min-h-[44px] px-3 py-2 border border-stone-300 rounded-lg text-lg tracking-widest text-center font-mono focus:outline-none focus:ring-2 focus:ring-forest"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Enter New Password (Minimum 6 characters)
                  </label>
                  <PasswordInput
                    value={forgotNewPassword}
                    onChange={(e) => setForgotNewPassword(e.target.value)}
                    placeholder="Enter new account password"
                    required
                    minLength={6}
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="submit"
                    disabled={loading || forgotOtp.length < 4 || forgotNewPassword.length < 6}
                    className="flex-1 min-h-[44px] py-2.5 bg-forest text-white rounded-xl text-xs font-bold hover:bg-forest-light transition-all disabled:opacity-50"
                  >
                    {loading ? 'Updating Password…' : 'Verify & Set New Password →'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    className="min-h-[44px] px-3 py-2.5 text-xs text-stone-500 hover:text-stone-800"
                  >
                    Back
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: SUCCESS CONFIRMATION */}
            {forgotStep === 3 && (
              <div className="text-center py-4 space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckBadge className="w-6 h-6 text-emerald-600" />
                </div>
                <h4 className="font-bold text-stone-900 text-base">
                  Password Updated Successfully!
                </h4>
                <p className="text-xs text-stone-500 max-w-xs mx-auto">
                  Your new account password has been updated. You can now log into your account.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowForgotModal(false);
                    if (forgotRole === 'farmer') {
                      setFarmerPassword(forgotNewPassword);
                    } else {
                      setDriverPassword(forgotNewPassword);
                    }
                  }}
                  className="min-h-[44px] px-6 py-2.5 bg-forest text-white rounded-xl text-xs sm:text-sm font-bold hover:bg-forest-light transition-all shadow-sm"
                >
                  Return to Login
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
