import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosService } from "../service";
import { base_url, endpoints } from "../constants";

export type WalletUploadResult = {
  message?: string;
};

type WalletState = {
  isUploading: boolean;
  error: string;
  message: string;
};

const initialState: WalletState = {
  isUploading: false,
  error: "",
  message: "",
};

export const uploadWalletFile = createAsyncThunk<
  WalletUploadResult,
  File,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("walletSlice/uploadWalletFile", async (file, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const formData = new FormData();
    formData.append("file", file);

    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: endpoints.wallet,
      payload: formData,
      isAuth: true,
      accessToken,
      ContentType: "multipart/form-data",
    });

    return response.data as WalletUploadResult;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to upload wallet file";
    return rejectWithValue(message);
  }
});

const walletSlice = createSlice({
  name: "walletSlice",
  initialState,
  reducers: {
    clearWalletState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(uploadWalletFile.pending, (state) => {
        state.isUploading = true;
        state.error = "";
        state.message = "";
      })
      .addCase(uploadWalletFile.fulfilled, (state, action) => {
        state.isUploading = false;
        state.message = action.payload.message ?? "Wallet file uploaded successfully";
      })
      .addCase(uploadWalletFile.rejected, (state, action) => {
        state.isUploading = false;
        state.error = action.payload ?? "Failed to upload wallet file";
      });
  },
});

export const { clearWalletState } = walletSlice.actions;
export default walletSlice.reducer;
