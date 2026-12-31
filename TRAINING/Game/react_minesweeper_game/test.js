import { useSelector, useDispatch } from "react-redux";
import { useState } from "react";
import {
    removeSkill,
    addSkill
} from "./features/company/companySlice";
const App = () => {
    const dispatch = useDispatch();
    const { data } = useSelector(
        state => state.company
    );
    const [search, setSearch] = useState("");
    const [department, setDepartment] = useState("all");
    const [team, setTeam] = useState("all");
    const [city, setCity] = useState("all");
    const [active, setActive] = useState(false);
    const [sort, setSort] = useState("name");
    const [order, setOrder] = useState("asc");
    const handleRemove = (id, index) => {
        dispatch(
            removeSkill({
                id,
                index
            })
        )
    }
    const handleAdd = (id) => {
        const skill = prompt("Enter skill");
        if (!skill) return;
        dispatch(
            addSkill({
                id,
                skill
            })
        )
    }
    // flatten data for search/filter/sort
    let employees = [];
    data.forEach(company => {
        company.departments.forEach(dep => {
            dep.teams.forEach(team => {
                team.employees.forEach(emp => {
                    employees.push({
                        ...emp,
                        company: company.company,
                        department: dep.departmentName,
                        team: team.teamName
                    })
                })
            })
        })
    })

    // Search
    employees = employees.filter(emp => {
        return (
            emp.name
                .toLowerCase()
                .includes(search.toLowerCase())
            ||
            emp.city
                .toLowerCase()
                .includes(search.toLowerCase())
            ||
            emp.skills.some(skill =>
                skill.toLowerCase()
                    .includes(search.toLowerCase())
            )
        )
    })
// filters
employees = employees.filter(emp =>
    department === "all"
    ||
    emp.department === department
)
    .filter(emp =>
        team === "all"
        ||
        emp.team === team
    )
    .filter(emp =>
        city === "all"
        ||
        emp.city === city
    )
    // active
    .filter(emp =>
        active ? emp.active : true
    )
// sorting
employees.sort((a, b) => {
    if (order === "asc")
        return a[sort] > b[sort] ? 1 : -1;
    return a[sort] < b[sort] ? 1 : -1;
})
return (
    <div className="container">
        <h1>
            JSON Task
        </h1>
        <input
            className="form-control my-3"
            placeholder="Search name/city/skill"
            value={search}
            onChange={(e) =>
                setSearch(e.target.value)
            }
        />
        <select
            onChange={e => setSort(e.target.value)}
        >
            <option value="name">
                Name
            </option>
            <option value="age">
                Age
            </option>
            <option value="salary">
                Salary
            </option>
        </select>
        <select
            onChange={e => setOrder(e.target.value)}
        >
            <option value="asc">
                Ascending
            </option>
            <option value="desc">
                Descending
            </option>
        </select>
        <table className="table table-bordered mt-3">
            <thead className="table-dark">
                <tr>
                    <th>Company</th>
                    <th>Department</th>
                    <th>Team</th>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Age</th>
                    <th>City</th>
                    <th>Salary</th>
                    <th>Skills</th>
                </tr>
            </thead>
            <tbody>
                {
                    employees.map(emp => (
                        <tr key={emp.empId}>
                            <td>
                                {emp.company}
                            </td>
                            <td>
                                {emp.department}
                            </td>
                            <td>
                                {emp.team}
                            </td>
                            <td>
                                {emp.empId}
                            </td>
                            <td>
                                {emp.name}
                            </td>
                            <td>
                                {emp.age}
                            </td>
                            <td>
                                {emp.city}
                            </td>
                            <td>
                                {emp.salary}
                            </td>
                            <td>
                                {
                                    emp.skills.map((skill, index) => (
                                        <span
                                            key={skill}
                                            className="badge bg-dark me-1"
                                        >
                                            {skill}
                                            <button
                                                onClick={() =>
                                                    handleRemove(emp.empId, index)
                                                }
                                            >
                                                x
                                            </button>
                                        </span>
                                    ))
                                }
                                <button
                                    onClick={() =>
                                        handleAdd(emp.empId)
                                    }
                                >
                                    +
                                </button>
                            </td>
                        </tr>
                    ))
                }
            </tbody>
        </table>
    </div>
)
}
export default App;

// reducers: {
//     removeSkill: (state, action) => {
//         const { id, index } = action.payload;
//         state.data.forEach(company => {
//             company.departments.forEach(dep => {
//                 dep.teams.forEach(team => {
//                     team.employees.forEach(emp => {
//                         if (emp.empId === id) {
//                             emp.skills.splice(index, 1)
//                         }
//                     })
//                 })
//             })
//         })
//     },
//         addSkill: (state, action) => {
//             const { id, skill } = action.payload;
//             state.data.forEach(company => {
//                 company.departments.forEach(dep => {
//                     dep.teams.forEach(team => {
//                         team.employees.forEach(emp => {
//                             if (emp.empId === id) {
//                                 if (!emp.skills.includes(skill))
//                                     emp.skills.push(skill)
//                             }
//                         })
//                     })
//                 })
//             })
//         }
// }
import { useSelector, useDispatch } from "react-redux";
import { setSearch, setSort, setOrder, addSkill, removeSkill } from "./features/company/companySlice";
const App = () => {

  const dispatch = useDispatch();
  const { data, search, sortBy, order } = useSelector(state => state.company);

  let employees = []
  data.forEach(company => {
    company.departments.forEach(dep => {
      dep.teams.forEach(team => {
        team.employees.forEach(emp => {
          employees.push({
            ...emp,
            company: company.company,
            department: dep.departmentName,
            team: team.teamName
          })
        })
      })
    })
  })

  employees = employees.filter(emp => {
    return (
      emp.name.toLowerCase().includes(search.toLowerCase()) || emp.city.toLowerCase().includes(search.toLowerCase()) ||
      emp.skills.some(skill =>
        skill.toLowerCase().includes(search.toLowerCase())
      )
    )
  })

  employees.sort((a, b) => {
    if (order === "asc") {
      return a[sortBy] > b[sortBy] ? 1 : -1
    } else {
      return a[sortBy] < b[sortBy] ? 1 : -1
    }
  })
  const handleSort = (field) => {
    if (sortBy === field) {
      dispatch(setOrder(order === "asc" ? "desc" : "asc"))
    } else {
      dispatch(setSort(field));
      dispatch(setOrder("asc"));
    }
  }
  const handleAdd = (id) => {
    const skill = prompt("Enter Skill");
    if (skill) {
      dispatch(addSkill({ id, skill }))
    }
  }
  return (
    <div className="container mt-4">
      <h2>
        Employee Data
      </h2>
      <input

        className="form-control my-3"

        placeholder="Search name / city / skill"


        value={search}


        onChange={(e) =>

          dispatch(

            setSearch(e.target.value)

          )

        }



      />





      <table className="table table-bordered">



        <thead className="table-dark">


          <tr>


            <th>
              Company
            </th>


            <th>
              Department
            </th>


            <th>
              Team
            </th>


            <th>
              ID
            </th>



            <th

              style={{ cursor: "pointer" }}

              onClick={() => handleSort("name")}

            >

              Name

              {

                sortBy === "name"

                  ?

                  (order === "asc" ? " ↑" : " ↓")

                  : ""

              }


            </th>




            <th

              style={{ cursor: "pointer" }}

              onClick={() => handleSort("age")}

            >

              Age


              {

                sortBy === "age"

                  ?

                  (order === "asc" ? " ↑" : " ↓")

                  : ""

              }


            </th>





            <th>
              City
            </th>





            <th

              style={{ cursor: "pointer" }}

              onClick={() => handleSort("salary")}

            >


              Salary


              {

                sortBy === "salary"

                  ?

                  (order === "asc" ? " ↑" : " ↓")

                  : ""

              }


            </th>




            <th>
              Skills
            </th>



          </tr>


        </thead>






        <tbody>



          {

            employees.map(emp => (


              <tr key={emp.empId}>


                <td>
                  {emp.company}
                </td>


                <td>
                  {emp.department}
                </td>


                <td>
                  {emp.team}
                </td>



                <td>
                  {emp.empId}
                </td>



                <td>
                  {emp.name}
                </td>



                <td>
                  {emp.age}
                </td>



                <td>
                  {emp.city}
                </td>



                <td>
                  {emp.salary}
                </td>




                <td>


                  {

                    emp.skills.map((skill, index) => (


                      <span

                        key={skill}

                        className="badge bg-dark me-1"

                      >


                        {skill}


                        <button


                          onClick={() =>


                            dispatch(

                              removeSkill({

                                id: emp.empId,

                                index

                              })

                            )


                          }

                        >

                          x

                        </button>


                      </span>


                    ))


                  }




                  <button


                    onClick={() => handleAdd(emp.empId)}

                    className="btn btn-sm btn-primary ms-2"


                  >

                    +

                  </button>




                </td>



              </tr>



            ))


          }



        </tbody>



      </table>




    </div>


  )


}



export default App;