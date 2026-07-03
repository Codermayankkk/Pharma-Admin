import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosService } from "../service";
import { base_url, endpoints } from "../constants";
import { normalizeListResponse } from "../utils/normalizeListResponse";

export type SchemeItem = {
  id: number;
  name: string;
  scheme_type: string;
  commission_percent: string;
  discount_percent: string;
  product_id: number;
  is_active: boolean;
};

export type SchemeCreatePayload = {
  name: string;
  scheme_type: string;
  commission_percent: number;
  discount_percent: number;
  product_id: number;
};

export type SchemeDeleteResult = {
  id: number;
  message: string;
};

type SchemeState = {
  items: SchemeItem[];
  isLoading: boolean;
  error: string;
};

const initialState: SchemeState = {
  items: [],
  isLoading: false,
  error: "",
};

export const fetchSchemesList = createAsyncThunk<
  SchemeItem[],
  void,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("schemeSlice/fetchSchemesList", async (_, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "get",
      base_url,
      endPoint: endpoints.scheme,
      isAuth: true,
      accessToken,
    });

    return normalizeListResponse<SchemeItem>(response.data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch schemes list";
    return rejectWithValue(message);
  }
});

export const createScheme = createAsyncThunk<
  SchemeItem,
  SchemeCreatePayload,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("schemeSlice/createScheme", async (payload, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: endpoints.scheme,
      payload,
      isAuth: true,
      accessToken,
    });

    return response.data as SchemeItem;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create scheme";
    return rejectWithValue(message);
  }
});

export const deleteScheme = createAsyncThunk<
  SchemeDeleteResult,
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("schemeSlice/deleteScheme", async (id, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "delete",
      base_url,
      endPoint: `${endpoints.scheme}/${id}`,
      isAuth: true,
      accessToken,
    });

    return {
      id,
      message: response.data?.message ?? "Scheme deleted successfully",
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete scheme";
    return rejectWithValue(message);
  }
});

export const restoreScheme = createAsyncThunk<
  SchemeDeleteResult,
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("schemeSlice/restoreScheme", async (id, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: `${endpoints.scheme}/${id}/restore`,
      isAuth: true,
      accessToken,
    });

    return {
      id,
      message: response.data?.message ?? "Scheme restored successfully",
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to restore scheme";
    return rejectWithValue(message);
  }
});

const schemeSlice = createSlice({
  name: "schemeSlice",
  initialState,
  reducers: {
    clearSchemeState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSchemesList.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(fetchSchemesList.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchSchemesList.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to fetch schemes list";
      });
  },
});

export const { clearSchemeState } = schemeSlice.actions;
export default schemeSlice.reducer;
