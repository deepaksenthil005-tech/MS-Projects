import { useDispatch } from "react-redux";
import { decrement, increment, reset } from "../ComponentOne";

export const SecondChild = () => {
    const dispatch = useDispatch();
    return (
        <div className="">
            <div className="">Second Child</div>
            <button onClick={() => dispatch(increment())}>Increment</button>
            <button onClick={() => dispatch(decrement())}>Decrement</button>
            <button onClick={() => dispatch(reset())}>Reset</button>
        </div>
    )
}