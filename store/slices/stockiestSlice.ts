import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { base_url, endpoints } from "../constants";
import { AxiosService } from "../service";
import { normalizeListResponse } from "../utils/normalizeListResponse";

export type StockiestItem = {
  id: number;
  name: string;
  drug_license: string;
  gst_no: string;
  bank_details: string | null;
  address: string;
  city: string | null;
  state: string | null;
  pincode: string | null;
  country: string | null;
  contact_person: string | null;
  contact_number: string | null;
  hq_id: number;
  is_active: boolean;
};

export type StockiestCreatePayload = {
  name: string;
  drug_license: string;
  gst_no: string;
  bank_details: string;
  address: string;
  contact_person: string;
  contact_number: string;
  pincode: string;
  hq_id: number;
};

type StockiestState = {
  items: StockiestItem[];
  isLoading: boolean;
  error: string;
};

const initialState: StockiestState = {
  items: [],
  isLoading: false,
  error: "",
};

export const fetchStockiestList = createAsyncThunk<
  StockiestItem[],
  void,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("stockiest/fetchStockiestList", async (_, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "get",
      base_url,
      endPoint: endpoints.stockiests,
      isAuth: true,
      accessToken,
    });

    return normalizeListResponse<StockiestItem>(response.data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch stockiest list";
    return rejectWithValue(message);
  }
});

export const fetchStockiestById = createAsyncThunk<
  StockiestItem,
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("stockiest/fetchStockiestById", async (id, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "get",
      base_url,
      endPoint: `${endpoints.stockiests}/${id}`,
      isAuth: true,
      accessToken,
    });

    return (response.data?.data ?? response.data) as StockiestItem;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch stockiest details";
    return rejectWithValue(message);
  }
});

export const updateStockiest = createAsyncThunk<
  StockiestItem,
  {
    id: number;
    name: string;
    drug_license: string;
    gst_no: string;
    bank_details: string | null;
    address: string;
    contact_person: string | null;
    contact_number: string;
    pincode: string;
    hq_id: number;
    is_active: boolean;
  },
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("stockiest/updateStockiest", async (payload, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "patch",
      base_url,
      endPoint: `${endpoints.stockiests}/${payload.id}`,
      payload,
      isAuth: true,
      accessToken,
    });

    return response.data as StockiestItem;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update stockiest";
    return rejectWithValue(message);
  }
});

export const deleteStockiest = createAsyncThunk<
  { message: string; id: number },
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("stockiest/deleteStockiest", async (id, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "delete",
      base_url,
      endPoint: `${endpoints.stockiests}/${id}`,
      isAuth: true,
      accessToken,
    });

    return {
      message: response.data?.message ?? "Stockiest deactivated successfully",
      id,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete stockiest";
    return rejectWithValue(message);
  }
});

export const restoreStockiest = createAsyncThunk<
  { message: string; id: number },
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("stockiest/restoreStockiest", async (id, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: `${endpoints.stockiests}/${id}/restore`,
      isAuth: true,
      accessToken,
    });

    return {
      message: response.data?.message ?? "Stockiest restored successfully",
      id,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to restore stockiest";
    return rejectWithValue(message);
  }
});

export const createStockiest = createAsyncThunk<
  StockiestItem,
  StockiestCreatePayload,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("stockiest/createStockiest", async (payload, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: endpoints.stockiests,
      payload,
      isAuth: true,
      accessToken,
    });

    return response.data as StockiestItem;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create stockiest";
    return rejectWithValue(message);
  }
});

const stockiestSlice = createSlice({
  name: "stockiestSlice",
  initialState,
  reducers: {
    clearStockiestState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStockiestList.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(fetchStockiestList.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchStockiestList.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to fetch stockiest list";
      });
  },
});

export const { clearStockiestState } = stockiestSlice.actions;
export default stockiestSlice.reducer;
