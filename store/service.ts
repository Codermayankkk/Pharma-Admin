import axios, { type AxiosRequestConfig } from "axios";
import { toast } from "react-toastify";

type AxiosServiceArgs = {
  method: AxiosRequestConfig["method"];
  base_url: string;
  endPoint: string;
  payload?: unknown;
  isAuth?: boolean;
  responseType?: AxiosRequestConfig["responseType"];
  ContentType?: string;
  accessToken?: string;
};

export const AxiosService = async ({
  method,
  base_url,
  endPoint,
  payload,
  isAuth,
  responseType,
  ContentType,
  accessToken,
}: AxiosServiceArgs) => {
  const normalizedMethod = method?.toLowerCase();
  const shouldShowToast =
    normalizedMethod === "post" ||
    normalizedMethod === "patch" ||
    normalizedMethod === "delete";

  const headers = isAuth
    ? {
        "Content-Type": ContentType ?? "application/json",
        Authorization: `Bearer ${accessToken ?? ""}`,
      }
    : {
        "Content-Type": ContentType ?? "application/json",
      };

  console.log("calling AxiosService:", {
    method,
    url: base_url + endPoint,
    body: payload,
    ContentType: ContentType ?? "application/json",
    isAuth,
    token: accessToken,
  });

  try {
    const response = await axios({
      method,
      url: base_url + endPoint,
      data: method === "get" ? undefined : payload,
      headers,
      responseType,
    });

    if (shouldShowToast) {
      const successMessage =
        typeof response.data === "object" &&
        response.data !== null &&
        "message" in response.data &&
        typeof (response.data as { message?: unknown }).message === "string"
          ? (response.data as { message: string }).message
          : `${String(method).toUpperCase()} request completed successfully`;

      toast.success(successMessage);
    }

    return response;
  } catch (error) {
    const errorData = axios.isAxiosError(error) ? error.response?.data : undefined;
    const fallbackMessage = error instanceof Error ? error.message : "Request failed";
    const message =
      typeof errorData === "string"
        ? errorData
        : typeof errorData === "object" && errorData !== null
          ? (errorData as { message?: string; detail?: string }).message ??
            (errorData as { message?: string; detail?: string }).detail ??
            fallbackMessage
          : fallbackMessage;

    if (shouldShowToast) {
      toast.error(message);
    }
    throw error;
  }
};
