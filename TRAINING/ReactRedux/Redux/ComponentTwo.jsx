// import React,{Component} from 'react';

// // class ComponentTwo extends Component{
// //     constructor(props){
// //       super(props)
// //       this.state={
// //         count:1,
// //         msgTxt:this.props.name
// //       }
// //     }
// //     render(){
// //       return(
// //         <>
// //         <p>msgTxt:{this.state.msgTxt}</p>
// //         </>
// //       )
  
// //     }
// //   }

// const ComponentTwo=({name,count, increment})=>{

// console.log("props",count);

// const onHandleInc = () => {
//     increment('value5')
// }


//     return(
//         <>
//         {/* <p>{props.name}</p> */}
//         <p>Received Count: {count}</p>
//         <button onClick={()=>{
//             onHandleInc('value5')
//             }}>Increment from Child</button>
//         </>
//     )
// }
  
//   export default ComponentTwo;

import { configureStore, createSlice } from "@reduxjs/toolkit"

const userInitialState = {
    name: "",
    dob: ""
}

const userSlice = createSlice({
    name: "user",
    initialState: userInitialState,
    reducers: {
        updateUser: (state, action) => {
            state.name = action.payload.name
            state.dob = action.payload.dob
        }
    }
})

export const { updateUser } = userSlice.actions;

export const userReducer = userSlice.reducer;

import { actionTypes } from "../actionTypes";

//old
// export const onCountUpdate = ( data ) => (dispatch) => {
// try{
//     dispatch({
//         type: actionTypes.COMMON,
//         payload: data
//     });
// } catch(err) {
//     console.log("onCountUpdate => error =>", err);
// } finally {
//     console.log("onCountUpdate => final =>", 'process Complete');
// }

// }

export const onCountUpdate = (data) => (dispatch) => {
    try {
        dispatch(updateUser(data))

    } catch (err) {
        console.log("onCountUpdate => error =>", err);
    } finally {
        console.log("onCountUpdate => final =>", 'process Complete');
    }

}
