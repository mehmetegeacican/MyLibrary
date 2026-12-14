const configuredGatewayUrl = import.meta.env.VITE_API_GATEWAY_URL;

export const API_GATEWAY_URL = (
    configuredGatewayUrl || 'http://localhost:3000'
).replace(/\/+$/, '');
