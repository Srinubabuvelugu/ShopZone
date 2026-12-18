import { createContext, useContext } from "react";

export const ShopContext = createContext(null);

// const { user, cartCount, ... } = useShop();
export function useShop() {
    return useContext(ShopContext);
}
