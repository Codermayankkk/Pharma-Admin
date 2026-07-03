import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosService } from "../service";
import { base_url, endpoints } from "../constants";

export type MappingItem = {
  id: number;
  prescriber_id: number;
  product_id: number;
  scheme_id: number;
  is_active: boolean;
};

export type MappingCreatePayload = {
  prescriber_id: number;
  product_id: number;
  scheme_id: number;
};

export type MappingDeleteResult = {
  id: number;
  message: string;
};

type MappingState = {
  items: MappingItem[];
  isLoading: boolean;
  error: string;
};

const initialState: MappingState = {
  items: [],
  isLoading: false,
  error: "",
};

export const fetchMappingsList = createAsyncThunk<
  MappingItem[],
  void,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("mappingSlice/fetchMappingsList", async (_, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "get",
      base_url,
      endPoint: endpoints.mapping,
      isAuth: true,
      accessToken,
    });

    return response.data as MappingItem[];
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch mappings list";
    return rejectWithValue(message);
  }
});

export const createMapping = createAsyncThunk<
  MappingItem,
  MappingCreatePayload,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("mappingSlice/createMapping", async (payload, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: endpoints.mapping,
      payload,
      isAuth: true,
      accessToken,
    });

    return response.data as MappingItem;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create mapping";
    return rejectWithValue(message);
  }
});

export const deleteMapping = createAsyncThunk<
  MappingDeleteResult,
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("mappingSlice/deleteMapping", async (id, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "delete",
      base_url,
      endPoint: `${endpoints.mapping}/${id}`,
      isAuth: true,
      accessToken,
    });

    return {
      id,
      message: response.data?.message ?? "Mapping deleted successfully",
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete mapping";
    return rejectWithValue(message);
  }
});

const mappingSlice = createSlice({
  name: "mappingSlice",
  initialState,
  reducers: {
    clearMappingState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMappingsList.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(fetchMappingsList.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchMappingsList.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to fetch mappings list";
      });
  },
});

export const { clearMappingState } = mappingSlice.actions;
export default mappingSlice.reducer;
