import { createSlice } from "@reduxjs/toolkit";
import { initializeAuth } from "./authThunk";
import {
    login,
    logout,
    register
} from "./authThunk";

const initialState = {
  user: null,
  isAuthenticated: false,
  isInitializing: true,
  isLoggingIn: false,
  isRegistering: false,
  error: null,
};

const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setCredentials: (state, action) => {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isLoading = false;
        },

        clearCredentials: (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        },

        setAuthLoading: (state, action) => {
        state.isLoading = action.payload;
        },
    },
    extraReducers: (builder) => {
        builder
        .addCase(initializeAuth.pending, (state) => {
            state.isLoading = true;
        })
        .addCase(initializeAuth.fulfilled, (state, action) => {
            state.user = action.payload;
            state.isAuthenticated = true;
            state.isLoading = false;
        })
        .addCase(initializeAuth.rejected, (state) => {
            state.user = null;
            state.isAuthenticated = false;
            state.isLoading = false;
        })
        .addCase(login.fulfilled, (state, action) => {
            state.user = action.payload;
            state.isAuthenticated = true;
            state.isLoading = false;
        })
        .addCase(login.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        })
        .addCase(register.fulfilled, (state, action) => {
            state.user = action.payload;
            state.isAuthenticated = true;
            state.isLoading = false;
        })
        .addCase(register.rejected, (state, action) => {
            state.isLoading = false;
            state.error = action.payload;
        })
        .addCase(logout.fulfilled, (state) => {
            state.user = null;
            state.isAuthenticated = false;
            state.isLoading = false;
        })
        .addCase(logout.rejected, (state, action) => {
            state.error = action.payload;
        })
        .addCase(login.pending , (state) => {
            state.isLoading = true;
            state.error = null;
        })
        .addCase(register.pending , (state) => {
            state.isLoading = true;
            state.error = null;
        })
    },
});

export const {
  setCredentials,
  clearCredentials,
} = authSlice.actions;

export default authSlice.reducer;