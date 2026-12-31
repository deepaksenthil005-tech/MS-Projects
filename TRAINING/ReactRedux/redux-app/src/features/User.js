import React, { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { registerUser } from './userSlice'

const User = () => {
    const { firstname, lastname, email, password } = useSelector((state) => state?.user)
    const dispatch = useDispatch()

    const [data, setData] = useState({
        first_name: firstname,
        last_name: lastname,
        email: email,
        password: password
    })

    const handleChange = (e) => {
        const { name, value } = e.target;
        setData((prev) => ({
            ...prev,
            [name]: value,
        }))
    }
    const hadnleUpdate = () => {
        dispatch(registerUser(data))
    }
    return (
        <>
            <div className='container-fluid vw-100 vh-100'>
                <div className='d-flex flex-column justify-content-center h-100 v-100'>
                    <div>
                        <label>First Name :
                            <input
                                className="form-control"
                                name='first_name'
                                type='text'
                                onChange={handleChange}
                            />
                        </label>
                    </div>
                    <div>
                        <label>Last Name :
                            <input
                                className="form-control"
                                name='last_name'
                                type='text'
                                onChange={handleChange}
                            />
                        </label>
                    </div>
                    <div>
                        <label>Email :
                            <input
                                className="form-control"
                                name='email'
                                type='email'
                                onChange={handleChange}
                            />
                        </label>
                    </div>
                    <div>
                        <label>Password :
                            <input
                                className="form-control"
                                name='password'
                                type='password'
                                onChange={handleChange}
                            />
                        </label>
                    </div>
                    <div>
                        <label>Confirm Password :
                            <input
                                className="form-control"
                                name='confirmpassword'
                                type='password'
                                onChange={handleChange}
                            />
                        </label>
                    </div>
                    <div>
                        <button className='btn btn-primary' onClick={hadnleUpdate}>Update Data</button>
                    </div>
                </div>

            </div>
        </>
    )
}
export default User;