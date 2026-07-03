import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosService } from "../service";
import { base_url, endpoints } from "../constants";
import { normalizeListResponse } from "../utils/normalizeListResponse";

export type SecondarySupplyItem = {
  id: number;
  stockiest_id: number;
  stockiest_name: string;
  retailer_name: string;
  product_id: number;
  product_name: string;
  purchased_qty: number;
  scheme_id: number | null;
  scheme_name: string | null;
  scheme_qty: number;
  invoice_date: string;
};

export type SecondarySupplyCreatePayload = {
  stockiest_id: number;
  retailer_name: string;
  product_id: number;
  purchased_qty: number;
  scheme_id: number | null;
  scheme_qty: number;
  invoice_date: string;
};

export type SecondarySupplyUpdatePayload = SecondarySupplyCreatePayload & {
  id: number;
};

export type SecondarySupplyDeleteResult = {
  id: number;
  message: string;
};

type SecondarySuppliesState = {
  items: SecondarySupplyItem[];
  isLoading: boolean;
  error: string;
};

const initialState: SecondarySuppliesState = {
  items: [],
  isLoading: false,
  error: "",
};

export const fetchSecondarySuppliesList = createAsyncThunk<
  SecondarySupplyItem[],
  void,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>(
  "secondarySuppliesSlice/fetchSecondarySuppliesList",
  async (_, { getState, rejectWithValue }) => {
    try {
      const accessToken = getState().sessionSlice.accessToken;
      const response = await AxiosService({
        method: "get",
        base_url,
        endPoint: endpoints.secondarySuppliesGet,
        isAuth: true,
        accessToken,
      });

      return normalizeListResponse<SecondarySupplyItem>(response.data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch secondary supplies list";
      return rejectWithValue(message);
    }
  },
);

export const createSecondarySupply = createAsyncThunk<
  SecondarySupplyItem,
  SecondarySupplyCreatePayload,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>(
  "secondarySuppliesSlice/createSecondarySupply",
  async (payload, { getState, rejectWithValue }) => {
    try {
      const accessToken = getState().sessionSlice.accessToken;
      const response = await AxiosService({
        method: "post",
        base_url,
        endPoint: endpoints.secondarySuppliesGet,
        payload,
        isAuth: true,
        accessToken,
      });

      return (response.data?.data ?? response.data) as SecondarySupplyItem;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to create secondary supply";
      return rejectWithValue(message);
    }
  },
);

export const updateSecondarySupply = createAsyncThunk<
  SecondarySupplyItem,
  SecondarySupplyUpdatePayload,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>(
  "secondarySuppliesSlice/updateSecondarySupply",
  async ({ id, ...payload }, { getState, rejectWithValue }) => {
    try {
      const accessToken = getState().sessionSlice.accessToken;
      const response = await AxiosService({
        method: "patch",
        base_url,
        endPoint: `${endpoints.secondarySuppliesGet}/${id}`,
        payload,
        isAuth: true,
        accessToken,
      });

      return (response.data?.data ?? response.data) as SecondarySupplyItem;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to update secondary supply";
      return rejectWithValue(message);
    }
  },
);

export const deleteSecondarySupply = createAsyncThunk<
  SecondarySupplyDeleteResult,
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>(
  "secondarySuppliesSlice/deleteSecondarySupply",
  async (id, { getState, rejectWithValue }) => {
    try {
      const accessToken = getState().sessionSlice.accessToken;
      const response = await AxiosService({
        method: "delete",
        base_url,
        endPoint: `${endpoints.secondarySuppliesGet}/${id}`,
        isAuth: true,
        accessToken,
      });

      return {
        id,
        message: response.data?.message ?? "Secondary supply row deleted",
      };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to delete secondary supply";
      return rejectWithValue(message);
    }
  },
);

const secondarySuppliesSlice = createSlice({
  name: "secondarySuppliesSlice",
  initialState,
  reducers: {
    clearSecondarySuppliesState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSecondarySuppliesList.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(fetchSecondarySuppliesList.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchSecondarySuppliesList.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to fetch secondary supplies list";
      });
  },
});

export const { clearSecondarySuppliesState } = secondarySuppliesSlice.actions;
export default secondarySuppliesSlice.reducer;
