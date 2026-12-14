import axios from "axios";
import { API_GATEWAY_URL } from "./apiBase";

/**
 * The UI Function to Upload Images
 * @param reqBody 
 * @param token 
 * @returns 
 */
export const postNewImage = async (reqBody:FormData,token:string) => {
    try{
        const config = {
            headers: { 'Authorization': 'Bearer ' + token },
            'Content-Type': 'multipart/form-data',
        };
        const res = await axios.post(API_GATEWAY_URL + '/api/v2/uploadimg', reqBody,config);
        return res.data;

    } catch(e) {   
        return e;
    }
}