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

// import { configureStore, createSlice } from "@reduxjs/toolkit"
import { createSlice } from "@reduxjs/toolkit"


const userInitialState = {
    name: "Deepak",
    dob: "5/2/2003"
}

const userSlice = createSlice({
    name: "user",
    initialState: userInitialState,
    reducers: {
        updateUser: (state, action) => {
            console.log("state",state.name)
            console.log("action",action.payload.name)
            state.name = action.payload.name
            state.dob = action.payload.dob
        }
    }
})

export const { updateUser } = userSlice.actions;

export const userReducer = userSlice.reducer;