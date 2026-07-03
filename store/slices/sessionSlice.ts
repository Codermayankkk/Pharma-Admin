import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { AxiosService } from "../service";
import { base_url, endpoints } from "../constants";

const initialState = {
  sessionToken: '',
  accessToken: '',
}

export const logoutUser = createAsyncThunk<
  { message: string },
  void,
  { state: { sessionSlice: typeof initialState }; rejectValue: string }
>("sessionSlice/logoutUser", async (_, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: endpoints.logout,
      isAuth: true,
      accessToken,
    });

    return {
      message: response.data?.message ?? "Logged out successfully",
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to logout";
    return rejectWithValue(message);
  }
});

export const sessionSlice = createSlice({
  name: 'sessionSlice',
  initialState,
  reducers: {
    setSessionToken: (state: typeof initialState, action: PayloadAction<string>) => {
      state.sessionToken = action.payload;
    },
    setAccessToken: (state: typeof initialState, action: PayloadAction<string>) => {
      state.accessToken = action.payload;
    },
    clearSession: () => initialState,
  },
  extraReducers: (builder) => {
    builder.addCase(logoutUser.fulfilled, () => initialState);
  },
});

export const { setSessionToken, setAccessToken, clearSession } = sessionSlice.actions;
export default sessionSlice.reducer;
