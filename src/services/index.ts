'use strict';
import { constants } from '../utils/constants';
import axios from 'axios';
// import store from '../store';

const AxiosInstance = axios.create({
    headers: {
        Accept: 'application/json',
        // 'X-API-TOKEN': 'dgWpK93qKPPAqG8dVD4xreteLMfjjr',
        'Content-Type': 'application/json',
    },
    baseURL: constants.API_BASE_URL,
});

AxiosInstance.interceptors.request.use(request => {
    const access_token = '';
    // console.log('Access Token=> ', access_token);
    if (access_token !== '') {
        request.headers.Authorization = `Bearer ${access_token}`;
    }
    return request;
});

AxiosInstance.interceptors.response.use(
    res => res,
    error => {
        let errorObj;
        if (error.response) {
            errorObj = JSON.parse(JSON.stringify(error.response));
        } else {
            errorObj = JSON.parse(JSON.stringify(error));
        }
        if (errorObj.status === 401) {
            //   store.dispatch(logoutUser());
            //   resetToLogin();
            throw errorObj;
        } else {
            throw errorObj;
        }
    },
);

export default AxiosInstance;
