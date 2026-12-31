// import React,{Component,useState} from 'react';
// import ComponentTwo from './ComponentTwo';

// // class AdminPP extends Component{
// //     constructor(){
// //       super()
// //       this.state={
// //         count:1
// //       }
// //       this.funcIncr=this.funcIncr.bind(this)
// //     }
// //     funcIncr(){
// //       this.setState({ count: this.state.count + 1 });
// //     }
  
// //     render(){
// //         localStorage.setItem('count', 'blue');
// //         localStorage.getItem('color', 'blue');

// //         let value =this.state.count
// //       return(
// //         <>
// //         <p>count:{this.state.count}</p>
// //         <p>value:{value}</p>
// //         <ComponentTwo name="React" />
// //         <button onClick={this.funcIncr}>click me</button>
// //         </>
// //       )
  
// //     }
// //   }


// const AdminPP=()=>{
//     const [stateValue,setStateValue]=useState(1)
//     const [stateValue1,setStateValue1]=useState({})
//     const [count, setCount] = useState(0);
//     const funcIncr=(value)=>{
//         console.log("value1",value);
        
//         setStateValue(stateValue+1)
//     }
    

//     const incrementCount = () => {

//       setCount(prev => {
//         console.log("prev",prev);
        
//         return prev+1
//       });
//     };
//     return (
//         <>
//          <p>count:{count}</p>
//           <ComponentTwo name="React" count={stateValue} increment={funcIncr} />
//          <button onClick={incrementCount}>click me</button>
//         </>
//     )
// }
  
//   export default AdminPP;

import { createSlice } from "@reduxjs/toolkit"

const initalState = {
    initialCount: 0
}

const countSlice =  createSlice({
    name: "count",
    initialState: initalState,
    reducers: {
        increment: (state) => {
            state.initialCount = state.initialCount + 1;
        },
        decrement: (state) => {
            state.initialCount = state.initialCount - 1;
        },
        reset: (state) => {
            state.initialCount = 0
        }
    }
})
export const { increment, decrement, reset } = countSlice.actions;

export const countReducer = countSlice.reducer;