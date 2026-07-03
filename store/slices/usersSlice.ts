import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosService } from "../service";
import { base_url, endpoints } from "../constants";
import { normalizeListResponse } from "../utils/normalizeListResponse";

export type UserItem = {
  id: number;
  first_name: string;
  last_name: string;
  phone: string;
  email: string | null;
  role: string;
  address: string | null;
  bank_details: string | null;
  photo_url: string | null;
  hq_id: number | null;
  is_active: boolean;
};

export type UserCreatePayload = {
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  role: string;
  address: string;
  bank_details: string;
  pincode: string;
  hq_id: number;
};

export type UserUpdatePayload = {
  id: number;
  first_name: string;
  last_name: string;
  phone: string;
  email: string | null;
  role: string;
  address: string;
  bank_details: string | null;
  pincode: string | null;
  hq_id: number | null;
};

export type UserDeleteResult = {
  id: number;
  message: string;
};

type UsersState = {
  items: UserItem[];
  isLoading: boolean;
  error: string;
};

const initialState: UsersState = {
  items: [],
  isLoading: false,
  error: "",
};

export const fetchUsersList = createAsyncThunk<
  UserItem[],
  void,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("users/fetchUsersList", async (_, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "get",
      base_url,
      endPoint: endpoints.users,
      isAuth: true,
      accessToken,
    });

    return normalizeListResponse<UserItem>(response.data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch users list";
    return rejectWithValue(message);
  }
});

export const createUser = createAsyncThunk<
  UserItem,
  UserCreatePayload,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("users/createUser", async (payload, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: endpoints.users,
      payload,
      isAuth: true,
      accessToken,
    });

    return response.data as UserItem;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create user";
    return rejectWithValue(message);
  }
});

export const fetchUserById = createAsyncThunk<
  UserItem,
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("users/fetchUserById", async (id, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "get",
      base_url,
      endPoint: `${endpoints.users}/${id}`,
      isAuth: true,
      accessToken,
    });

    return (response.data?.data ?? response.data) as UserItem;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch user details";
    return rejectWithValue(message);
  }
});

export const updateUser = createAsyncThunk<
  UserItem,
  UserUpdatePayload,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("users/updateUser", async ({ id, ...payload }, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "patch",
      base_url,
      endPoint: `${endpoints.users}/${id}`,
      payload,
      isAuth: true,
      accessToken,
    });

    return response.data as UserItem;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update user";
    return rejectWithValue(message);
  }
});

export const deleteUser = createAsyncThunk<
  UserDeleteResult,
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("users/deleteUser", async (id, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "delete",
      base_url,
      endPoint: `${endpoints.users}/${id}`,
      isAuth: true,
      accessToken,
    });

    return {
      id,
      message: response.data?.message ?? "User deleted successfully",
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete user";
    return rejectWithValue(message);
  }
});

export const restoreUser = createAsyncThunk<
  UserDeleteResult,
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("users/restoreUser", async (id, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: `${endpoints.users}/${id}/restore`,
      isAuth: true,
      accessToken,
    });

    return {
      id,
      message: response.data?.message ?? "User restored successfully",
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to restore user";
    return rejectWithValue(message);
  }
});

const usersSlice = createSlice({
  name: "usersSlice",
  initialState,
  reducers: {
    clearUsersState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsersList.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(fetchUsersList.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchUsersList.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to fetch users list";
      });
  },
});

export const { clearUsersState } = usersSlice.actions;
export default usersSlice.reducer;
