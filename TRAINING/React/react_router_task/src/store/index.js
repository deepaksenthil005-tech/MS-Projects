// import { configureStore } from "@reduxjs/toolkit";
// import { reducer } from "./reducers";
// import { thunk } from "redux-thunk";
// import { initialStore } from "./initialStore";

// export const store = configureStore({
//     reducer: reducer ,
//     middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(thunk),
//     preloadedState: initialStore
// }) 


import { configureStore } from "@reduxjs/toolkit";
import { countReducer } from "../components/ComponentOne.jsx";
import { userReducer } from "../components/ComponentTwo.jsx";

export const store = configureStore({
    reducer: {
        count: countReducer,
        user: userReducer
    },
        // reducer: userReducer
    })