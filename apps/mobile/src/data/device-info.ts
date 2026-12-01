// Thông tin máy con tự báo cho Owner (D-83, mục 6). Chỉ tên MẪU máy (modelName, ví dụ "Pixel 7"), KHÔNG dùng deviceName
// (tên do người dùng đặt, hay chứa tên thật của trẻ như "iPhone của Bin").
import * as Application from 'expo-application';
import * as Device from 'expo-device';

import type { DeviceInfo } from './types';

export function readDeviceInfo(): DeviceInfo {
  return {
    model: Device.modelName ?? null,
    osName: Device.osName ?? null,
    osVersion: Device.osVersion ?? null,
    appVersion: Application.nativeApplicationVersion ?? null,
  };
}
