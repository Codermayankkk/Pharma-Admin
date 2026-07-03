import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosService } from "../service";
import { base_url, endpoints } from "../constants";

export type PrimarySupplyUploadResult = {
  message?: string;
};

type PrimarySupplyState = {
  isUploading: boolean;
  error: string;
  message: string;
};

const initialState: PrimarySupplyState = {
  isUploading: false,
  error: "",
  message: "",
};

export const uploadPrimarySupplyFile = createAsyncThunk<
  PrimarySupplyUploadResult,
  File,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("primarySupplySlice/uploadPrimarySupplyFile", async (file, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const formData = new FormData();
    formData.append("file", file);

    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: endpoints.primarySupply,
      payload: formData,
      isAuth: true,
      accessToken,
      ContentType: "multipart/form-data",
    });

    return response.data as PrimarySupplyUploadResult;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to upload primary supply file";
    return rejectWithValue(message);
  }
});

const primarySupplySlice = createSlice({
  name: "primarySupplySlice",
  initialState,
  reducers: {
    clearPrimarySupplyState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(uploadPrimarySupplyFile.pending, (state) => {
        state.isUploading = true;
        state.error = "";
        state.message = "";
      })
      .addCase(uploadPrimarySupplyFile.fulfilled, (state, action) => {
        state.isUploading = false;
        state.message = action.payload.message ?? "Primary supply file uploaded successfully";
      })
      .addCase(uploadPrimarySupplyFile.rejected, (state, action) => {
        state.isUploading = false;
        state.error = action.payload ?? "Failed to upload primary supply file";
      });
  },
});

export const { clearPrimarySupplyState } = primarySupplySlice.actions;
export default primarySupplySlice.reducer;
