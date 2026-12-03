import { useEffect, useRef, useState, useCallback } from 'react';

/**
 * Adaptive Quality System
 * 5 tiers: ULTRA, HIGH, MEDIUM, LOW, FALLBACK
 * Driven by FPS samples reported from QualityManager's single R3F useFrame loop (no duplicate RAF loop)
 * Uses consecutive-sample hysteresis + cooldown to avoid tier oscillation
 */

export const QUALITY_TIERS = {
  ultra: {
    name: 'ULTRA',
    dpr: [1, 2],
    shadows: true,
    postProcessing: true,
    bloom: true,
    vignette: true,
    noise: true,
    particleMultiplier: 1.25,
    geometryDetail: 'high',
    textureQuality: 'high',
    antialias: true,
    fpsTarget: 55,
  },
  high: {
    name: 'HIGH',
    dpr: [1, 1.5],
    shadows: true,
    postProcessing: true,
    bloom: true,
    vignette: true,
    noise: false,
    particleMultiplier: 1.0,
    geometryDetail: 'high',
    textureQuality: 'medium',
    antialias: true,
    fpsTarget: 50,
  },
  medium: {
    name: 'MEDIUM',
    dpr: [1, 1.25],
    shadows: false,
    postProcessing: false,
    bloom: false,
    vignette: false,
    noise: false,
    particleMultiplier: 0.55,
    geometryDetail: 'medium',
    textureQuality: 'medium',
    antialias: true,
    fpsTarget: 38,
  },
  low: {
    name: 'LOW',
    dpr: [1, 1],
    shadows: false,
    postProcessing: false,
    bloom: false,
    vignette: false,
    noise: false,
    particleMultiplier: 0.25,
    geometryDetail: 'low',
    textureQuality: 'low',
    antialias: false,
    fpsTarget: 24,
  },
  fallback: {
    name: 'FALLBACK',
    dpr: [1, 1],
    shadows: false,
    postProcessing: false,
    bloom: false,
    vignette: false,
    noise: false,
    particleMultiplier: 0,
    geometryDetail: 'low',
    textureQuality: 'low',
    antialias: false,
    fpsTarget: 0,
  },
};

const TIER_ORDER = ['ultra', 'high', 'medium', 'low', 'fallback'];

let fpsHistory = [];
let currentTierIndex = 1; // Default HIGH
let autoEnabled = true;
let lowStreak = 0;
let highStreak = 0;
let lastSwitchTime = 0;
const COOLDOWN_MS = 6000;
const subscribers = new Set();

function notifySubscribers() {
  const tierKey = TIER_ORDER[currentTierIndex];
  const tierConfig = QUALITY_TIERS[tierKey];
  subscribers.forEach((cb) => cb(tierConfig, tierKey));
}

export function isWebGLAvailable() {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

/**
 * Called once per second by QualityManager inside R3F's useFrame
 */
export function reportFPS(fps) {
  fpsHistory.push(fps);
  if (fpsHistory.length > 60) fpsHistory.shift();

  if (!autoEnabled) return;

  const now = performance.now();
  if (now - lastSwitchTime < COOLDOWN_MS) return;

  const currentTier = QUALITY_TIERS[TIER_ORDER[currentTierIndex]];
  const recent = fpsHistory.slice(-3);
  if (recent.length < 3) return;
  const avg = recent.reduce((a, b) => a + b, 0) / recent.length;

  // Hysteresis: require 3 consecutive samples below/above threshold
  // Never automatically downgrade a WebGL-capable device to 'fallback' ('low' is the floor)
  const lowestAutoIndex = TIER_ORDER.indexOf('low');
  if (avg < currentTier.fpsTarget * 0.72 && currentTierIndex < lowestAutoIndex) {
    lowStreak++;
    highStreak = 0;
    if (lowStreak >= 3) {
      currentTierIndex++;
      lowStreak = 0;
      lastSwitchTime = now;
      notifySubscribers();
    }
  } else if (avg > currentTier.fpsTarget * 1.12 && currentTierIndex > 0 && currentTierIndex <= lowestAutoIndex) {
    highStreak++;
    lowStreak = 0;
    if (highStreak >= 5) {
      currentTierIndex--;
      highStreak = 0;
      lastSwitchTime = now;
      notifySubscribers();
    }
  } else {
    lowStreak = 0;
    highStreak = 0;
  }
}

export function useAdaptiveQuality(options = {}) {
  const {
    initialTier = 'high',
    enableAuto = true,
    respectUserPreference = true,
    minTier = 'low',
    maxTier = 'ultra',
  } = options;

  const [tierName, setTierName] = useState(() => {
    if (!isWebGLAvailable()) {
      currentTierIndex = TIER_ORDER.indexOf('fallback');
      return 'fallback';
    }
    if (respectUserPreference && typeof window !== 'undefined') {
      const saved = localStorage.getItem('portfolio-quality-tier');
      if (saved && TIER_ORDER.includes(saved)) {
        const idx = TIER_ORDER.indexOf(saved);
        const minIdx = TIER_ORDER.indexOf(maxTier);
        const maxIdx = TIER_ORDER.indexOf(minTier);
        currentTierIndex = Math.max(minIdx, Math.min(maxIdx, idx));
        return TIER_ORDER[currentTierIndex];
      }
    }
    if (typeof navigator !== 'undefined') {
      const cores = navigator.hardwareConcurrency || 4;
      const mem = navigator.deviceMemory || 4;
      const isMobile = /Mobi|Android/i.test(navigator.userAgent);
      if (isMobile || cores <= 2 || mem <= 2) {
        currentTierIndex = TIER_ORDER.indexOf('medium');
        return 'medium';
      }
    }
    const idx = TIER_ORDER.indexOf(initialTier);
    currentTierIndex = idx >= 0 ? idx : 1;
    return TIER_ORDER[currentTierIndex];
  });

  const [quality, setQuality] = useState(() => QUALITY_TIERS[tierName]);
  const [isAuto, setIsAuto] = useState(enableAuto);
  autoEnabled = isAuto;

  const qualityRef = useRef(quality);
  qualityRef.current = quality;

  useEffect(() => {
    const callback = (newQuality, newTierName) => {
      setQuality(newQuality);
      setTierName(newTierName);
    };
    subscribers.add(callback);
    return () => {
      subscribers.delete(callback);
    };
  }, []);

  const setQualityTier = useCallback((tier) => {
    if (!TIER_ORDER.includes(tier)) return;
    currentTierIndex = TIER_ORDER.indexOf(tier);
    if (respectUserPreference && typeof window !== 'undefined') {
      localStorage.setItem('portfolio-quality-tier', tier);
    }
    autoEnabled = false;
    setIsAuto(false);
    notifySubscribers();
  }, [respectUserPreference]);

  const setAutoMode = useCallback((enabled) => {
    autoEnabled = enabled;
    setIsAuto(enabled);
  }, []);

  const getThreeConfig = useCallback(() => {
    const q = qualityRef.current;
    return { dpr: q.dpr, shadows: q.shadows, antialias: q.antialias };
  }, []);

  const getPostProcessingConfig = useCallback(() => {
    const q = qualityRef.current;
    return {
      enabled: q.postProcessing,
      bloom: q.bloom,
      vignette: q.vignette,
      noise: q.noise,
    };
  }, []);

  return {
    quality,
    tier: tierName,
    tierIndex: currentTierIndex,
    isAuto,
    setQualityTier,
    setAutoMode,
    getThreeConfig,
    getPostProcessingConfig,
    QUALITY_TIERS,
    TIER_ORDER,
  };
}

if (typeof window !== 'undefined') {
  window.__PORTFOLIO_QUALITY__ = {
    getCurrentTier: () => TIER_ORDER[currentTierIndex],
    setTier: (tier) => {
      if (TIER_ORDER.includes(tier)) {
        currentTierIndex = TIER_ORDER.indexOf(tier);
        autoEnabled = false;
        notifySubscribers();
      }
    },
    getFPSHistory: () => fpsHistory,
  };
}

export default useAdaptiveQuality;
