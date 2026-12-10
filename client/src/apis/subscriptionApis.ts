import axios from "axios";

const PORT = import.meta.env.VITE_SUBSCRIPTIONSERVICE_PORT;
const ADDRESS = `http://localhost:${PORT}/api/v1/subscriptions`;

// The server identifies the user from the token, so no user id or price is sent.
const requestStripeUrl = async (path: 'checkout' | 'portal', token: string): Promise<string> => {
    const res = await axios.post(`${ADDRESS}/${path}`, {}, {
        headers: { 'Authorization': 'Bearer ' + token }
    });
    return res.data.url;
}

export const createCheckoutSession = (token: string) => requestStripeUrl('checkout', token);

export const createPortalSession = (token: string) => requestStripeUrl('portal', token);
