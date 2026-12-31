// import { onCountUpdate } from "../../store/actions";
import { updateUser } from "../ComponentTwo";
// import { FirstChild } from "./firstChild"
// import { SecondChild } from "./secondChild"
import { useDispatch, useSelector } from "react-redux"
import axios from 'axios';
import { useEffect, useState } from "react";


const ParentComponent = () => {
    const dispatch = useDispatch();

    const { name, dob } = useSelector((state) => state?.user)
    const hadnleUpdate = () => {
        dispatch(updateUser({ name: 'Balaji', dob: '1/1/2002' }))
        // dispatch(onCountUpdate({ name: 'Balaji', dob: '12/5/2002' }))
    }

    const [data, setData] = useState(null);
    useEffect(() => {
        const username = "deepasundaram";
        const password = "deepak@123";

        const credentials = btoa(`${username}:${password}`);

        fetch('http://node.mitrahsoft.co.in/users', {
            method: 'GET',
            headers: {
                'Authorization': `Basic ${credentials}`,
                'Content-Type': 'application/json'
            }
        })
            .then(response => response.json())
            .then(data => {
                console.log('Success:', data)
                return setData(data)
            }).catch(error => console.error('Request failed:', error));
    }, []);
    console.log(data)
    return (
        <>
            <div className="">
                Parent Component
                Name: {name} DOB: {dob}
                <button onClick={hadnleUpdate}>UPDATE</button>
                {/* <FirstChild />
            <SecondChild /> */}
            </div>
        </>
    )
}

export default ParentComponent