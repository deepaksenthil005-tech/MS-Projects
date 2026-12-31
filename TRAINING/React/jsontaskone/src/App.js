import { useState } from 'react';
import data from './util/data.js';
import './App.css';

const App = () => {
  const [isChecked, setIsChecked] = useState({});
  const [user, setUser] = useState(data);

  const handleActiveEmployees = (dept) => {
    setIsChecked((previous) => (
      {
        ...previous,
        [dept]: !isChecked[dept],
      }));
    const userData = user.map((item) => {
      if (item.dept === dept) {
        if (!isChecked[dept]) {
          return {
            ...item,
            members: item.members.filter((member) => member.is_active === true)
          };
        } else {
          return data.find((department) => department.dept === dept);
        }
      }
      return item;
    })
    setUser(userData)
  }

  const handleOrder = (action) => {
    const order = user.map((data) => {
      return {
        ...data,
        members: data.members.sort((a, b) => (action === 'ascending') ? (a.level - b.level) : (b.level - a.level))
      }
    })
    setUser(order)
  }

  return (
    <div className='container-fluid vh-100 d-flex algin-item-center flex-column justify-content-center bg-light'>
      <div className='container border border-1 border-primary py-3 rounded h-100 my-2'>
        <h1 className='container bg-primary text-white p-3 text-center rounded w-100'>Json Task One</h1>
        <div className='d-flex algin-item-center gap-5 w-100 my-3'>
          <div className='d-flex algin-item-center gap-2'>
            <input id='ascOrder' type='radio' name='sort' onChange={() => handleOrder('ascending')} /><label htmlFor='ascOrder' className='text-success'>Ascending</label>
          </div>
          <div className='d-flex algin-item-center gap-2'>
            <input id='descOrder' type='radio' name='sort' onChange={() => handleOrder('descending')} /><label htmlFor='descOrder' className='text-danger'>Descending</label>
          </div>
        </div>
        <div className='overflow-auto'>
          <table className='table table-striped table-bordered'>
            <thead>
              <tr className='table-primary'>
                <th className='text-center fs-5'>Department</th>
                <th className='text-center fs-5'>ID</th>
                <th className='text-center fs-5'>Name</th>
                <th className='text-center fs-5'>City</th>
                <th className='text-center fs-5'>Email</th>
                <th className='text-center fs-5'>Active Status</th>
                <th className='text-center fs-5'>Level</th>
                
              </tr>
            </thead>
            <tbody>
              {user.map((datas) => {
                return (
                  datas.members.map((member, index) => {
                    return (
                      <tr key={index}>
                        {!index && (
                          <td className='bg-info' rowSpan={datas.members.length}>
                            <div className='d-flex justify-content-center gap-2'>
                              <label htmlFor={datas.dept} className='text-white h4 fs-5'>{datas.dept}</label>
                              <input
                                id={datas.dept}
                                type="checkbox"
                                onChange={() => (handleActiveEmployees(datas.dept))}
                              />
                            </div>
                          </td>
                        )}
                        <td className='text-center'>{member.id}</td>
                        <td className='text-center'>{member.name}</td>
                        <td className='text-center'>{member.city}</td>
                        <td className='text-center'>{member.email}</td>
                        <td className='text-center'>{member.is_active ? 'Active' : 'In-active'}</td>
                        <td className='text-center'>{member.level === 1 ? 'Trainee' : member.level === 2 ? 'Associative Engineer' : 'Engineer'}</td>

                      </tr>
                    )
                  })
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div >
  );
}
export default App;