/**
 * BioSetu AI — Live Django REST API Service Layer
 */

const API_BASE_URL = '/api';

async function apiRequest(endpoint, options = {}) {
  const isFormData = options.body instanceof FormData;
  const headers = isFormData
    ? { ...(options.headers || {}) }
    : { 'Content-Type': 'application/json', ...(options.headers || {}) };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || data.message || `Request failed (${response.status})`);
  }
  return data;
}

// === 1. FARMER AUTH & PROFILE ENDPOINTS =================================

export async function loginFarmer({ mobile, password, pin }) {
  return apiRequest('/farmer/login', {
    method: 'POST',
    body: JSON.stringify({ mobile, password, pin }),
  });
}

export async function registerFarmer({ name, village, mobile, password, pin }) {
  return apiRequest('/farmer/register', {
    method: 'POST',
    body: JSON.stringify({ name, village, mobile, password, pin }),
  });
}

export async function getFarmerHistory(farmerId) {
  return apiRequest(`/farmer/${encodeURIComponent(farmerId)}/history`);
}

// === 2. FARMER OPERATIONS ENDPOINTS =====================================

export async function estimateWaste(imageOrPayload, options = {}) {
  const isFile = typeof File !== 'undefined' && imageOrPayload instanceof File;

  if (!isFile && imageOrPayload && typeof imageOrPayload === 'object') {
    return apiRequest('/estimate-waste', {
      method: 'POST',
      body: JSON.stringify(imageOrPayload),
    });
  }

  const formData = new FormData();
  if (imageOrPayload) {
    formData.append('image', imageOrPayload);
  }
  if (options.camera_distance_m !== undefined) {
    formData.append('camera_distance_m', String(options.camera_distance_m));
  }
  if (options.manual_tonnes !== undefined && options.manual_tonnes !== null) {
    formData.append('manual_tonnes', String(options.manual_tonnes));
  }
  formData.append('source_mode', options.source_mode || 'upload');

  const data = await apiRequest('/estimate-waste', {
    method: 'POST',
    body: formData,
  });
  return {
    ...data,
    imagePreview: isFile ? URL.createObjectURL(imageOrPayload) : data.imagePreview || null,
  };
}

export async function detectAiPhoto(imageFile) {
  const formData = new FormData();
  formData.append('image', imageFile);
  return apiRequest('/detect-ai', { method: 'POST', body: formData });
}

export async function reconstruct3D(frames, cameraDistanceM = 2.5) {
  return apiRequest('/reconstruct-3d', {
    method: 'POST',
    body: JSON.stringify({ frames, camera_distance_m: cameraDistanceM }),
  });
}

export async function measureVideo(videoFile, options = {}) {
  const formData = new FormData();
  formData.append('video', videoFile);
  Object.entries(options).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') formData.append(k, String(v));
  });
  return apiRequest('/measure-video', { method: 'POST', body: formData });
}

export async function checkSubsidy({ wasteType, village, quantity }) {
  return apiRequest('/check-subsidy', {
    method: 'POST',
    body: JSON.stringify({ wasteType, village, quantity }),
  });
}

export async function orderBioSlurry({ farmId, farmerId, bags }) {
  return apiRequest('/order-slurry', {
    method: 'POST',
    body: JSON.stringify({ farmId, farmerId, bags }),
  });
}

// === 3. ROUTE & TRIP ENDPOINTS ==========================================

export async function optimizeRoute(farms, plant) {
  return apiRequest('/optimize-route', {
    method: 'POST',
    body: JSON.stringify({ farms, plant }),
  });
}

export async function createTrip(farms) {
  return apiRequest('/create-trip', {
    method: 'POST',
    body: JSON.stringify({ farms }),
  });
}

// === 4. DRIVER ENDPOINTS ================================================

export async function loginDriver({ identifier, mobile, vehicleId, password, pin }) {
  return apiRequest('/driver/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, mobile, vehicleId, password, pin }),
  });
}

export async function registerDriver(payload) {
  return apiRequest('/driver/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function requestPasswordReset({ mobile, role }) {
  return apiRequest('/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ mobile, role }),
  });
}

export async function confirmPasswordReset({ mobile, otp, newPassword, newPin, role }) {
  return apiRequest('/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify({ mobile, otp, newPassword, newPin, role }),
  });
}

export async function acceptTrip(tripId) {
  return apiRequest(`/trips/${encodeURIComponent(tripId)}/accept`, {
    method: 'POST',
  });
}

export async function updatePickupStatus(tripId, farmId) {
  return apiRequest(`/trips/${encodeURIComponent(tripId)}/pickup/${encodeURIComponent(farmId)}`, {
    method: 'POST',
  });
}

export async function verifyPickupOtp(tripId, farmId, otp) {
  return apiRequest(
    `/trips/${encodeURIComponent(tripId)}/pickup/${encodeURIComponent(farmId)}/verify-otp`,
    {
      method: 'POST',
      body: JSON.stringify({ otp }),
    }
  );
}

export async function confirmDelivery(tripId) {
  return apiRequest(`/trips/${encodeURIComponent(tripId)}/deliver`, {
    method: 'POST',
  });
}

// === 5. ADMIN & COMMON AUTH ENDPOINTS ===================================

export async function loginAdmin({ adminId, password }) {
  return apiRequest('/admin/login', {
    method: 'POST',
    body: JSON.stringify({ adminId, password }),
  });
}

export async function logout() {
  return apiRequest('/auth/logout', { method: 'POST' });
}

// === 6. DRIVER & PLANT TELEMETRY / HISTORY ENDPOINTS ====================

export async function getDriverHistory(driverId) {
  return apiRequest(`/driver/${encodeURIComponent(driverId)}/history`);
}

export async function getPlantDailyOperations() {
  return apiRequest('/plant/daily-operations');
}

export async function getPlantDateHistory(dateStr) {
  return apiRequest(`/plant/history?date=${encodeURIComponent(dateStr)}`);
}

export async function getLiveTruckTelemetry(tripId = null) {
  const query = tripId ? `?tripId=${encodeURIComponent(tripId)}` : '';
  return apiRequest(`/telemetry/trucks${query}`);
}

export async function getMonthlyArchive() {
  return apiRequest('/plant/monthly-archive');
}