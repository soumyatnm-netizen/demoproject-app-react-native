import AxiosInstance from '..';
import {
    loginArgs,
    changePasswordArgs,
    updateProfileArgs,
} from '../../types/apiParams';
import {
    ApiResponse,
    LoginPayload,
} from '../../types/response.types';
import { ENDPOINTS } from '../endpoints';
// import { ENDPOINTS } from '../endpoints';
// import { ENDPOINTS } from '../endpoints';

export const registerApi = async (
    params: loginArgs,
): Promise<ApiResponse<LoginPayload>> => {
    try {
        const response = await AxiosInstance.post<ApiResponse<LoginPayload>>(
            ENDPOINTS.REGISTER,
            params,
        );
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const loginApi = async (
    params: loginArgs,
): Promise<ApiResponse<LoginPayload>> => {
    try {
        const response = await AxiosInstance.post<ApiResponse<LoginPayload>>(
            ENDPOINTS.LOGIN,
            params,
        );
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const logoutApi = async (): Promise<ApiResponse<LoginPayload>> => {
    try {
        const response = await AxiosInstance.post<ApiResponse<LoginPayload>>(
            ENDPOINTS.LOGOUT,
        );
        return response.data;
    } catch (error) {
        throw error;
    }
};
export const createGenerationApi = async (params: { type: string; fileName: string; prompt: string; imageBase64: string }): Promise<ApiResponse<any>> => {
    try {
        const response = await AxiosInstance.post<ApiResponse<any>>(
            ENDPOINTS.PRODUCT_GENERATIONS, params
        );
        console.log("Create Generation API Response in axios Post call:", response.data);
        return response.data;
    } catch (error) {
        throw error;
    }
};


export const createGenerationApiViaCreate = async (params: { type: string; fileName: string; prompt: string; imageBase64: string }): Promise<ApiResponse<any>> => {
    try {
        const response = await AxiosInstance.post<ApiResponse<any>>(
            ENDPOINTS.CREATE, params
        );
        console.log("Create Generation API Response in axios Post call Create Wala===:", response.data);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const changePasswordApi = async (
    params: changePasswordArgs,
): Promise<ApiResponse<any>> => {
    try {
        const response = await AxiosInstance.post<ApiResponse<any>>(
            ENDPOINTS.CHANGE_PASSWORD,
            params,
        );
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const updateProfileApi = async (
    params: updateProfileArgs,
): Promise<ApiResponse<LoginPayload>> => {
    try {
        const response = await AxiosInstance.post<ApiResponse<LoginPayload>>(
            ENDPOINTS.UPDATE_PROFILE,
            params,
        );
        return response.data;
    } catch (error) {
        throw error;
    }
};