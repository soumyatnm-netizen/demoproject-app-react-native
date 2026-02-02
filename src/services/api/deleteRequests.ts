import AxiosInstance from '..';
import { ApiResponse, LoginPayload } from '../../types/response.types';
import { ENDPOINTS } from '../endpoints';

export const deleteAccount = async (): Promise<ApiResponse<LoginPayload>> => {
  try {
    const response = await AxiosInstance.delete<ApiResponse<LoginPayload>>(
      ENDPOINTS.DELETE_ACCOUNT,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

// export const cancelSubscription = async (): Promise<
//   ApiResponse<LoginPayload>
// > => {
//   try {
//     const response = await AxiosInstance.delete<ApiResponse<LoginPayload>>(
//       ENDPOINTS.CANCEL_SUBSCRIPTION,
//     );
//     return response.data;
//   } catch (error) {
//     throw error;
//   }
// };
