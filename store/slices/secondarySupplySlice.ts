import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosService } from "../service";
import { base_url, endpoints } from "../constants";

export type SecondarySupplyUploadResult = {
  message?: string;
};

type SecondarySupplyState = {
  isUploading: boolean;
  error: string;
  message: string;
};

const initialState: SecondarySupplyState = {
  isUploading: false,
  error: "",
  message: "",
};

export const uploadSecondarySupplyFile = createAsyncThunk<
  SecondarySupplyUploadResult,
  File,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>(
  "secondarySupplySlice/uploadSecondarySupplyFile",
  async (file, { getState, rejectWithValue }) => {
    try {
      const accessToken = getState().sessionSlice.accessToken;
      const formData = new FormData();
      formData.append("file", file);

      const response = await AxiosService({
        method: "post",
        base_url,
        endPoint: endpoints.secondarySupply,
        payload: formData,
        isAuth: true,
        accessToken,
        ContentType: "multipart/form-data",
      });

      return response.data as SecondarySupplyUploadResult;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to upload secondary supply file";
      return rejectWithValue(message);
    }
  },
);

const secondarySupplySlice = createSlice({
  name: "secondarySupplySlice",
  initialState,
  reducers: {
    clearSecondarySupplyState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(uploadSecondarySupplyFile.pending, (state) => {
        state.isUploading = true;
        state.error = "";
        state.message = "";
      })
      .addCase(uploadSecondarySupplyFile.fulfilled, (state, action) => {
        state.isUploading = false;
        state.message = action.payload.message ?? "Secondary supply file uploaded successfully";
      })
      .addCase(uploadSecondarySupplyFile.rejected, (state, action) => {
        state.isUploading = false;
        state.error = action.payload ?? "Failed to upload secondary supply file";
      });
  },
});

export const { clearSecondarySupplyState } = secondarySupplySlice.actions;
export default secondarySupplySlice.reducer;
