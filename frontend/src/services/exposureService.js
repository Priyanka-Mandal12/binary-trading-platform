import api from './api';
import { API_ENDPOINTS } from '../constants/backendContract';

const exposureService = {
  getSnapshot: async () => {
    const response = await api.get(API_ENDPOINTS.exposure.snapshot);
    return response.data;
  },
};

export default exposureService;
