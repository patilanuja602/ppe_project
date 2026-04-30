import { Detection, Camera } from './types.js';
import { CONFIG } from './config.js';

// Global state for live streaming
export const latestFrameData: Record<string, {
  timestamp: number;
  detections: Detection[];
}> = {};

// Violation Timers structure
// violationTimers[cam_id][track_id][violation_type] = { first_seen, alert_sent }
export const violationTimers: Record<string, Record<number, Record<string, {
  first_seen: number;
  alert_sent: boolean;
}>>> = {};

/**
 * Mock ByteTracker to simulate person tracking
 */
class MockTracker {
  private lastId = 0;
  private activeTracks: Record<number, { lastSeen: number; pos: [number, number, number, number] }> = {};

  getTracks(points: any[]) {
    // In a real system, this would correlate boxes based on IoU/embeddings
    // For the mock, we'll just assign stable IDs to our simulated persons
    return points.map(p => ({
      ...p,
      track_id: p.track_id || ++this.lastId
    }));
  }
}

const trackers: Record<string, MockTracker> = {};

/**
 * Mock YOLO to simulate object detection
 * In production, this would call a real model (e.g. via onnxruntime-node or a python subprocess)
 */
export async function runInference(camId: string, frame: Buffer | null) {
  // Simulate some detections
  // In a real app, this would be the results of the YOLO model
  const detections: Detection[] = [];
  
  // Create 1-2 simulated persons
  const now = Date.now();
  const seed = parseInt(camId.replace(/\D/g, '') || '0') + Math.floor(now / 10000);
  
  // Person 1: Moving slightly
  const p1_id = seed % 1000;
  const p1_missing = (seed % 3 === 0); // Sometimes missing PPE
  
  detections.push({
    bbox: [100 + (now % 50), 200, 300 + (now % 50), 600],
    class_id: 0,
    confidence: 0.95,
    track_id: p1_id,
    has_helmet: !p1_missing,
    has_vest: true,
    has_shoes: true
  });

  // Maybe person 2
  if (seed % 2 === 0) {
    detections.push({
      bbox: [600, 300, 800, 700],
      class_id: 0,
      confidence: 0.92,
      track_id: p1_id + 1,
      has_helmet: true,
      has_vest: false, // Missing vest
      has_shoes: true
    });
  }

  latestFrameData[camId] = {
    timestamp: now,
    detections
  };

  return detections;
}

export function updateViolationTimers(camId: string, detections: Detection[], monitoredClasses: string[], onViolation: (trackId: number, type: string) => void) {
  if (!violationTimers[camId]) {
    violationTimers[camId] = {};
  }

  const activeTrackIds = new Set(detections.map(d => d.track_id!));

  // Clean up dropped tracks
  for (const tid in violationTimers[camId]) {
    if (!activeTrackIds.has(parseInt(tid))) {
      delete violationTimers[camId][tid];
    }
  }

  for (const det of detections) {
    const tid = det.track_id!;
    if (!violationTimers[camId][tid]) {
      violationTimers[camId][tid] = {};
    }

    const timerObj = violationTimers[camId][tid];

    for (const ppeClass of monitoredClasses) {
      const isMissing = (ppeClass === 'helmet' && !det.has_helmet) ||
                        (ppeClass === 'vest' && !det.has_vest) ||
                        (ppeClass === 'shoes' && !det.has_shoes);
      
      const violationKey = `no_${ppeClass}`;

      if (isMissing) {
        if (!timerObj[violationKey]) {
          timerObj[violationKey] = {
            first_seen: Date.now(),
            alert_sent: false
          };
        } else if (!timerObj[violationKey].alert_sent) {
          const elapsed = (Date.now() - timerObj[violationKey].first_seen) / 1000;
          if (elapsed >= CONFIG.VIOLATION_THRESHOLD_SEC) {
            onViolation(tid, violationKey);
            timerObj[violationKey].alert_sent = true;
          }
        }
      } else {
        // Reset if compliant
        delete timerObj[violationKey];
      }
    }
  }
}
