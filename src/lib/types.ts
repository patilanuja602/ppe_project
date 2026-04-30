export type Role = 'manager' | 'supervisor';

export interface User {
  user_id: string;
  company_id: string;
  role: Role;
  email: string;
}

export interface Camera {
  cam_id: string;
  company_id: string;
  video_path: string;
  zone_polygon: string;
  location_name: string;
  active: boolean;
}

export interface Detection {
  bbox: [number, number, number, number];
  class_id: number;
  confidence: number;
  track_id?: number;
  has_helmet: boolean;
  has_vest: boolean;
  has_shoes: boolean;
}

export interface Alert {
  alert_id: string;
  event_id: string;
  company_id: string;
  camera_id: string;
  zone_id: string;
  violation_type: string;
  track_id: number;
  snapshot_path: string;
  status: 'PENDING' | 'ACKNOWLEDGED' | 'DISMISSED' | 'ESCALATED' | 'RESOLVED';
  created_at: string;
  manager_notified_at: string;
  manager_action?: string;
  manager_action_at?: string;
  escalated: boolean;
  escalated_at?: string;
  resolved: boolean;
  resolved_by?: string;
  resolved_at?: string;
}
