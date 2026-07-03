import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosService } from "../service";
import { base_url, endpoints } from "../constants";
import { normalizeListResponse } from "../utils/normalizeListResponse";

export type PrimarySupplyItem = {
  id: number;
  stockiest_id: number;
  stockiest_name: string;
  product_id: number;
  product_name: string;
  batch_number: string;
  qty_supplied: number;
  supply_date: string;
};

export type PrimarySupplyCreatePayload = {
  stockiest_id: number;
  product_id: number;
  batch_number: string;
  qty_supplied: number;
  supply_date: string;
};

export type PrimarySupplyUpdatePayload = PrimarySupplyCreatePayload & {
  id: number;
};

export type PrimarySupplyDeleteResult = {
  id: number;
  message: string;
};

type PrimarySuppliesState = {
  items: PrimarySupplyItem[];
  isLoading: boolean;
  error: string;
};

const initialState: PrimarySuppliesState = {
  items: [],
  isLoading: false,
  error: "",
};

export const fetchPrimarySuppliesList = createAsyncThunk<
  PrimarySupplyItem[],
  void,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("primarySuppliesSlice/fetchPrimarySuppliesList", async (_, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "get",
      base_url,
      endPoint: endpoints.primarySuppliesGet,
      isAuth: true,
      accessToken,
    });

    return normalizeListResponse<PrimarySupplyItem>(response.data);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch primary supplies list";
    return rejectWithValue(message);
  }
});

export const createPrimarySupply = createAsyncThunk<
  PrimarySupplyItem,
  PrimarySupplyCreatePayload,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("primarySuppliesSlice/createPrimarySupply", async (payload, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: endpoints.primarySuppliesGet,
      payload,
      isAuth: true,
      accessToken,
    });

    return (response.data?.data ?? response.data) as PrimarySupplyItem;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create primary supply";
    return rejectWithValue(message);
  }
});

export const updatePrimarySupply = createAsyncThunk<
  PrimarySupplyItem,
  PrimarySupplyUpdatePayload,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("primarySuppliesSlice/updatePrimarySupply", async ({ id, ...payload }, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "patch",
      base_url,
      endPoint: `${endpoints.primarySuppliesGet}/${id}`,
      payload,
      isAuth: true,
      accessToken,
    });

    return (response.data?.data ?? response.data) as PrimarySupplyItem;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update primary supply";
    return rejectWithValue(message);
  }
});

export const deletePrimarySupply = createAsyncThunk<
  PrimarySupplyDeleteResult,
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("primarySuppliesSlice/deletePrimarySupply", async (id, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "delete",
      base_url,
      endPoint: `${endpoints.primarySuppliesGet}/${id}`,
      isAuth: true,
      accessToken,
    });

    return {
      id,
      message: response.data?.message ?? "Primary supply row deleted",
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete primary supply";
    return rejectWithValue(message);
  }
});

const primarySuppliesSlice = createSlice({
  name: "primarySuppliesSlice",
  initialState,
  reducers: {
    clearPrimarySuppliesState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPrimarySuppliesList.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(fetchPrimarySuppliesList.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchPrimarySuppliesList.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to fetch primary supplies list";
      });
  },
});

export const { clearPrimarySuppliesState } = primarySuppliesSlice.actions;
export default primarySuppliesSlice.reducer;
