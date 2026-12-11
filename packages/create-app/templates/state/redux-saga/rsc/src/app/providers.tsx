"use client";

import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { store } from "@/utils/redux/store";

export const Providers = ({ children }: { children: ReactNode }) => {
    return <Provider store={store}>{children}</Provider>;
};
