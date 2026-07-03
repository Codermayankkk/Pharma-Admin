import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { base_url, endpoints } from "../constants";
import { AxiosService } from "../service";
import { normalizeListResponse } from "../utils/normalizeListResponse";

export type HqItem = {
  id: number;
  name: string;
  is_active: boolean;
  created_at: string;
};

type HqState = {
  items: HqItem[];
  isLoading: boolean;
  error: string;
};

const initialState: HqState = {
  items: [],
  isLoading: false,
  error: "",
};

export const fetchHqList = createAsyncThunk<
  HqItem[],
  void,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("hq/fetchHqList", async (_, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;

    const response = await AxiosService({
      method: "get",
      base_url,
      endPoint: `${endpoints.HqCrud}?status=all`,
      isAuth: true,
      accessToken,
    });

    return normalizeListResponse<HqItem>(response.data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch HQ list";
    return rejectWithValue(message);
  }
});

export const deleteHq = createAsyncThunk<
  { message: string; id: number },
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("hq/deleteHq", async (id, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;

    const response = await AxiosService({
      method: "delete",
      base_url,
      endPoint: `${endpoints.HqCrud}/${id}`,
      isAuth: true,
      accessToken,
    });

    return {
      message: response.data?.message ?? "HQ deactivated successfully",
      id,
    };
  } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to delete HQ";
    return rejectWithValue(message);
  }
});

export const restoreHq = createAsyncThunk<
  { message: string; id: number },
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("hq/restoreHq", async (id, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;

    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: `${endpoints.HqCrud}/${id}/restore`,
      isAuth: true,
      accessToken,
    });

    return {
      message: response.data?.message ?? "HQ restored successfully",
      id,
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to restore HQ";
    return rejectWithValue(message);
  }
});

export const createHq = createAsyncThunk<
  { message: string },
  { name: string },
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("hq/createHq", async (payload, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;

    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: endpoints.HqCrud,
      payload,
      isAuth: true,
      accessToken,
    });

    return {
      message: response.data?.message ?? "Headquartor added",
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create HQ";
    return rejectWithValue(message);
  }
});

const hqSlice = createSlice({
  name: "hqSlice",
  initialState,
  reducers: {
    clearHqState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchHqList.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(fetchHqList.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(createHq.fulfilled, (state) => {
        state.error = "";
      })
      .addCase(deleteHq.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload.id);
      })
      .addCase(restoreHq.fulfilled, (state) => {
        state.error = "";
      })
      .addCase(fetchHqList.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to fetch HQ list";
      });
  },
});

export const { clearHqState } = hqSlice.actions;
export default hqSlice.reducer;
