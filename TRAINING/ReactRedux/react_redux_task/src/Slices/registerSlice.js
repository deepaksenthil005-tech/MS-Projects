import { createSlice } from "@reduxjs/toolkit"

const registerInitialState = {
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmpassword: ""
}

const registerSlice = createSlice({
    name: "register",
    initialState: registerInitialState,
    reducers: {
        registerUser: (state, action) => {
            state.firstName = action.payload.firstName
            state.lastName = action.payload.lastName
            state.email = action.payload.email
            state.password = action.payload.password
            state.confirmpassword = action.payload.confirmpassword
        }
    }
})

export const { registerUser } = registerSlice.actions;

export const registerRegucer = registerSlice.reducer;