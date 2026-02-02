import AxiosInstance from '..';
import {
    ApiResponse,
} from '../../types/response.types';
import { ENDPOINTS } from '../endpoints';

export const getUser = async (): Promise<
    ApiResponse<any>
> => {
    try {
        const response = await AxiosInstance.get<ApiResponse<any>>(
            ENDPOINTS.USER,
        );
        return response.data;
    } catch (error) {
        throw error;
    }
};