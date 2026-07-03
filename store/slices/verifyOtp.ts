import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { base_url, endpoints } from "../constants";
import { AxiosService } from "../service";
import { setAccessToken } from "./sessionSlice";

type VerifyOtpArgs = {
  payload: {
    phone: string;
    otp: string;
  };
};

type VerifyOtpResponse = {
  access_token: string;
  token_type: string;
  role: string;
  user_id: number;
};

type VerifyOtpApiResponse = {
  success: boolean;
  message: string;
  data: VerifyOtpResponse;
};

type VerifyOtpState = {
  isLoading: boolean;
  error: string;
};

const initialState: VerifyOtpState = {
  isLoading: false,
  error: "",
};

export const verifyOtpThunk = createAsyncThunk<
  VerifyOtpResponse,
  VerifyOtpArgs,
  { rejectValue: string }
>("verifyOtp/verifyOtpThunk", async ({ payload }, { dispatch, rejectWithValue }) => {
  try {
    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: endpoints.verifyOtp,
      payload,
      isAuth: false,
    });

    const responseData = response.data as VerifyOtpApiResponse;

    if (responseData?.data?.access_token) {
      dispatch(setAccessToken(responseData.data.access_token));
      window.localStorage.setItem("accessToken", responseData.data.access_token);
      window.localStorage.setItem("tokenType", responseData.data.token_type ?? "bearer");
    }

    return responseData.data;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to verify OTP";
    return rejectWithValue(message);
  }
});

const verifyOtpSlice = createSlice({
  name: "verifyOtpSlice",
  initialState,
  reducers: {
    clearVerifyOtpState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(verifyOtpThunk.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(verifyOtpThunk.fulfilled, (state) => {
        state.isLoading = false;
      })
      .addCase(verifyOtpThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to verify OTP";
      });
  },
});

export const { clearVerifyOtpState } = verifyOtpSlice.actions;
export default verifyOtpSlice.reducer;
