import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosService } from "../service";
import { base_url, endpoints } from "../constants";

type SendOtpArgs = {
  payload: {
    phone: string;
  };
};

type SendOtpResponse = {
  message: string;
  expires_in_minutes: number;
};

type SendOtpState = {
  isLoading: boolean;
  message: string;
  error: string;
  expiresInMinutes: number | null;
};

const initialState: SendOtpState = {
  isLoading: false,
  message: "",
  error: "",
  expiresInMinutes: null,
};

export const sendOtpThunk = createAsyncThunk<
  SendOtpResponse,
  SendOtpArgs,
  { rejectValue: string }
>("sendOtp/sendOtpThunk", async ({ payload }, { rejectWithValue }) => {
  try {
    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: endpoints.sendOtp,
      payload,
      isAuth: false,
    });

    return response.data as SendOtpResponse;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to send OTP";
    return rejectWithValue(message);
  }
});

const sendOtpSlice = createSlice({
  name: "sendOtpSlice",
  initialState,
  reducers: {
    clearSendOtpState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendOtpThunk.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(sendOtpThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.message = action.payload.message;
        state.expiresInMinutes = action.payload.expires_in_minutes;
      })
      .addCase(sendOtpThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to send OTP";
      });
  },
});

export const { clearSendOtpState } = sendOtpSlice.actions;
export default sendOtpSlice.reducer;
