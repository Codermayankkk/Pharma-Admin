import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosService } from "../service";
import { base_url, endpoints } from "../constants";
import { normalizeListResponse } from "../utils/normalizeListResponse";

export type WalletEntryItem = {
  id: number;
  prescriber_id: number;
  prescriber_name: string;
  commission_amount: string;
  upload_date: string;
};

export type WalletEntryCreatePayload = {
  prescriber_id: number;
  commission_amount: number;
  upload_date: string;
};

export type WalletEntryCreateResult = WalletEntryItem;

type WalletEntriesState = {
  items: WalletEntryItem[];
  isLoading: boolean;
  error: string;
};

const initialState: WalletEntriesState = {
  items: [],
  isLoading: false,
  error: "",
};

export const fetchWalletEntriesList = createAsyncThunk<
  WalletEntryItem[],
  void,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("walletEntriesSlice/fetchWalletEntriesList", async (_, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "get",
      base_url,
      endPoint: endpoints.walletGet,
      isAuth: true,
      accessToken,
    });

    return normalizeListResponse<WalletEntryItem>(response.data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch wallet list";
    return rejectWithValue(message);
  }
});

export const createWalletEntry = createAsyncThunk<
  WalletEntryCreateResult,
  WalletEntryCreatePayload,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("walletEntriesSlice/createWalletEntry", async (payload, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: endpoints.walletGet,
      payload,
      isAuth: true,
      accessToken,
    });

    return (response.data?.data ?? response.data) as WalletEntryCreateResult;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create wallet entry";
    return rejectWithValue(message);
  }
});

const walletEntriesSlice = createSlice({
  name: "walletEntriesSlice",
  initialState,
  reducers: {
    clearWalletEntriesState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWalletEntriesList.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(fetchWalletEntriesList.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchWalletEntriesList.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to fetch wallet list";
      });
  },
});

export const { clearWalletEntriesState } = walletEntriesSlice.actions;
export default walletEntriesSlice.reducer;
