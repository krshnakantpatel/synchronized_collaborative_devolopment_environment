import { createAsyncThunk } from "@reduxjs/toolkit";
import { 
    getCurrentUser,
    loginUser,
    registerUser,
    logoutUser
} from "../../services/authService";

export const initializeAuth = createAsyncThunk(
  "auth/initialize",
  async (_, { rejectWithValue }) => {
    try {
      const response = await getCurrentUser();
      return response.user;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message
      );
    }
  }
);

export const login = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const response = await loginUser(credentials);
      return response.user;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message
      );
    }
  }
);

export const register = createAsyncThunk(
  "auth/register",
  async (userData, { rejectWithValue }) => {
    try {
      const response = await registerUser(userData);
      return response.user;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message
      );
    }
  }
);

export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await logoutUser();
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message
      );
    }
  }
);