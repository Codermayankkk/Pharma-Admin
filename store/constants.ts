export const base_url = "http://80.225.255.46";

export const endpoints = {
    sendOtp: "/api/v1/auth/send-otp",
    verifyOtp: "/api/v1/auth/verify-otp",
    HqCrud: "/api/v1/hq",
    stockiests: "/api/v1/stockiests",
    users: "/api/v1/users",
    products: "/api/v1/products",
    scheme: "/api/v1/schemes",
    mapping: "/api/v1/mappings",
    wallet: "/api/v1/uploads/wallet",
    primarySupply: "/api/v1/uploads/primary-supply",
    secondarySupply: "/api/v1/uploads/secondary-supply",
    secSupply: "/api/v1/uploads/secondary-supply",
    // get csv API's
    inventory: (stockiestId: string | number) => `/api/v1/stockiests/${stockiestId}/inventory`,
    primarySuppliesGet: "/api/v1/supplies/primary",
    secondarySuppliesGet: "/api/v1/supplies/secondary",
    walletGet: "/api/v1/wallet",
    // logout API
    logout: "/api/v1/auth/logout",
    // New API's
    dropdown: (entity: string) => `/api/v1/${entity}/dropdown`,
};
