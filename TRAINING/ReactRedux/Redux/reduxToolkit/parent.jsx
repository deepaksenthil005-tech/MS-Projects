import { onCountUpdate } from "../../store/actions";
import { updateUser } from "../ComponentTwo";
import { FirstChild } from "./firstChild"
import { SecondChild } from "./secondChild"
import { useDispatch, useSelector } from "react-redux"


const ParentComponent = () => {
    const dispatch = useDispatch();

    const { name, dob } = useSelector((state) => state?.user)
    
    const hadnleUpdate = () => {
        // dispatch(updateUser({name: 'Balaji', dob: 'adfasdfasdf'}))
        dispatch(onCountUpdate({name: 'Balaji', dob: 'adfasdfasdf'}))
    }

    return (
        <div className="">
            Parent Component
           Name: {name} DOB: {dob}
           <button onClick={hadnleUpdate}>UPDATE</button>
            <FirstChild />
            <SecondChild />
        </div>
    )
}

export default ParentComponent