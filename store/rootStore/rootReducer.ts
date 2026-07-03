import { combineReducers } from "redux";
import { persistReducer, type PersistConfig } from "redux-persist";
import autoMergeLevel2 from "redux-persist/es/stateReconciler/autoMergeLevel2";
import persistStorage from "../persistStorage";
import sessionSlice from "../slices/sessionSlice";
import sendOtpSlice from "../slices/sendOtp";
import verifyOtpSlice from "../slices/verifyOtp";
import hqSlice from "../slices/hqSlice";
import stockiestSlice from "../slices/stockiestSlice";
import usersSlice from "../slices/usersSlice";
import productSlice from "../slices/productSlice";
import schemeSlice from "../slices/schemeSlice";
import mappingSlice from "../slices/mappingSlice";
import walletSlice from "../slices/walletSlice";
import primarySupplySlice from "../slices/primarySupplySlice";
import secondarySupplySlice from "../slices/secondarySupplySlice";
import primarySuppliesSlice from "../slices/primarySuppliesSlice";
import secondarySuppliesSlice from "../slices/secondarySuppliesSlice";
import walletEntriesSlice from "../slices/walletEntriesSlice";

export type RootState = ReturnType<typeof rootReducer>;
const persistConfig: PersistConfig<RootState> = {
  key: "root",
  storage: persistStorage,
  stateReconciler: autoMergeLevel2,
  whitelist: ["sessionSlice"],
};

const rootReducer = combineReducers({
  sessionSlice,
  sendOtpSlice,
  verifyOtpSlice,
  hqSlice,
  stockiestSlice,
  usersSlice,
  productSlice,
  schemeSlice,
  mappingSlice,
  walletSlice,
  primarySupplySlice,
  secondarySupplySlice,
  primarySuppliesSlice,
  secondarySuppliesSlice,
  walletEntriesSlice,
});

export default persistReducer(persistConfig, rootReducer);
