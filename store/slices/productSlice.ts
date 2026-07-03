import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { AxiosService } from "../service";
import { base_url, endpoints } from "../constants";
import { normalizeListResponse } from "../utils/normalizeListResponse";

export type ProductItem = {
  id: number;
  name: string;
  packing: string;
  pts: string;
  ptr: string;
  mrp: string;
  owner_id: number;
  is_active: boolean;
};

export type ProductDeleteResult = {
  id: number;
  message: string;
};

export type ProductUpdatePayload = {
  id: number;
  name: string;
  packing: string;
  pts: string;
  ptr: string;
  mrp: string;
  owner_id: number;
};

export type ProductCreatePayload = {
  name: string;
  packing: string;
  pts: number;
  ptr: number;
  mrp: number;
  owner_id: number;
};

type ProductState = {
  items: ProductItem[];
  isLoading: boolean;
  error: string;
};

const initialState: ProductState = {
  items: [],
  isLoading: false,
  error: "",
};

export const fetchProductsList = createAsyncThunk<
  ProductItem[],
  void,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("productSlice/fetchProductsList", async (_, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "get",
      base_url,
      endPoint: endpoints.products,
      isAuth: true,
      accessToken,
    });

    return normalizeListResponse<ProductItem>(response.data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch products list";
    return rejectWithValue(message);
  }
});

export const fetchProductById = createAsyncThunk<
  ProductItem,
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("productSlice/fetchProductById", async (id, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "get",
      base_url,
      endPoint: `${endpoints.products}/${id}`,
      isAuth: true,
      accessToken,
    });

    return (response.data?.data ?? response.data) as ProductItem;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch product details";
    return rejectWithValue(message);
  }
});

export const createProduct = createAsyncThunk<
  ProductItem,
  ProductCreatePayload,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("productSlice/createProduct", async (payload, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: endpoints.products,
      payload,
      isAuth: true,
      accessToken,
    });

    return (response.data?.data ?? response.data) as ProductItem;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create product";
    return rejectWithValue(message);
  }
});

export const updateProduct = createAsyncThunk<
  ProductItem,
  ProductUpdatePayload,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("productSlice/updateProduct", async ({ id, ...payload }, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "patch",
      base_url,
      endPoint: `${endpoints.products}/${id}`,
      payload: { id, ...payload },
      isAuth: true,
      accessToken,
    });

    return (response.data?.data ?? response.data) as ProductItem;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update product";
    return rejectWithValue(message);
  }
});

export const deleteProduct = createAsyncThunk<
  ProductDeleteResult,
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("productSlice/deleteProduct", async (id, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "delete",
      base_url,
      endPoint: `${endpoints.products}/${id}`,
      isAuth: true,
      accessToken,
    });

    return {
      id,
      message: response.data?.message ?? "Product deleted successfully",
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to delete product";
    return rejectWithValue(message);
  }
});

export const restoreProduct = createAsyncThunk<
  ProductDeleteResult,
  number,
  { state: { sessionSlice: { accessToken: string } }; rejectValue: string }
>("productSlice/restoreProduct", async (id, { getState, rejectWithValue }) => {
  try {
    const accessToken = getState().sessionSlice.accessToken;
    const response = await AxiosService({
      method: "post",
      base_url,
      endPoint: `${endpoints.products}/${id}/restore`,
      isAuth: true,
      accessToken,
    });

    return {
      id,
      message: response.data?.message ?? "Product restored successfully",
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to restore product";
    return rejectWithValue(message);
  }
});

const productSlice = createSlice({
  name: "productSlice",
  initialState,
  reducers: {
    clearProductState: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProductsList.pending, (state) => {
        state.isLoading = true;
        state.error = "";
      })
      .addCase(fetchProductsList.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchProductsList.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Failed to fetch products list";
      });
  },
});

export const { clearProductState } = productSlice.actions;
export default productSlice.reducer;
