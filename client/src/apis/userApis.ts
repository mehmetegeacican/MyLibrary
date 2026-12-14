
import axios from "axios";
import { API_GATEWAY_URL } from "./apiBase";

export const getUserById = async (id:string,token:string) => {
    try{
        const config = {
            headers: { 'Authorization': 'Bearer ' + token }
        };
        const res = await axios.get(API_GATEWAY_URL + `/api/v2/users/${id}`,config);
        return res.data[0] || {};
    } catch(e){

    }
}

export const updateUser = async (id:string,reqBody:object,token:string) => {
    try {
        const config = {
            headers: { 'Authorization': 'Bearer ' + token }
        };
        const res = await axios.patch(API_GATEWAY_URL + `/api/v2/users/${id}`, reqBody,config);
        return res.data;

    } catch(e){
        return e;
    }
}