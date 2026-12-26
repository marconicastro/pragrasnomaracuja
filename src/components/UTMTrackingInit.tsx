'use client';

import { useEffect } from 'react';
import { initUTMTracking } from '@/lib/utmTracking';

/** Captura e persiste UTMs na entrada do site (first/last touch). */
export default function UTMTrackingInit() {
  useEffect(() => {
    initUTMTracking();
  }, []);
  return null;
}
