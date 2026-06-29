import { SensorStatus, SensorType } from '../enums/sensor.enum';

export interface Sensor {
  id: string;
  name: string;
  type: SensorType;
  location: string;
  zone: string;
  value: number;
  unit: string;
  status: SensorStatus;
  battery: number;
  last_updated: Date;
  signal_strength: number;
}

export interface PaginatedSensors {
  items: Sensor[];
  total: number;
  page: number;
  size: number;
}

export interface SensorStats {
  active_count: number;
  warning_count: number;
  offline_count: number;
  total_data_points: number;
  gateway_health: number;
  avg_battery: number;
}
