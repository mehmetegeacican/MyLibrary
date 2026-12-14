import axios from "axios";
import { API_GATEWAY_URL } from "./apiBase";

/**
 * API Function to Login As a User
 */
export const login = async (username: string, password: string) => {
    try {
        const res = await axios.post(API_GATEWAY_URL + '/api/v1/auth/login', {
            email: username,
            password: password
        });
        //Local Storage can be moved to the useAuthForm Hook later
        localStorage.setItem('user', JSON.stringify(res.data));
        return res.data ?? null;
    } catch (e: any) {
        if (e.response) {
            return {
                error: e.response.data.message || "An error occurred",
                status: e.response.status
            };
        }
        return { error: "Network error. Is the server running?", status: 500 };
    }
}
/**
 * API Function to Sign Up as a User
 */
export const signup = async (username: string, password: string) => {
    try {
        const res = await axios.post(API_GATEWAY_URL + '/api/v1/auth/signup', {
            email: username,
            password: password
        });
        return res.data ?? null;
    } catch (e) {
        console.log(e)
        return null;
    }
}

interface changePasswordInterface {
    oldPassword: string,
    newPassword: string
}

export const changePasswordByAPI = async (userId: string | number, token: string, {
    oldPassword,
    newPassword
}: changePasswordInterface) => {
    try {
        const res = await axios.put(API_GATEWAY_URL + `/api/v1/auth/change-password/${userId}`, {
            oldPassword: oldPassword,
            newPassword: newPassword
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return res.data ?? null;
    } catch (e:any) {
        const errorMsg = e.response.data.message;
        const errorArr = e.response.data.errors;
        return {
            status:e.response.status,
            message:errorMsg,
            errors:errorArr
        };
    }
}
