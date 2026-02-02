import { Dimensions, Platform } from 'react-native';

export const constants = {
  platform: Platform.OS,
  version: Platform.Version,
  height: Dimensions.get('window').height,
  width: Dimensions.get('window').width,
  baseWidth: 375,
  API_BASE_URL: 'https://kygai.co/api',
};