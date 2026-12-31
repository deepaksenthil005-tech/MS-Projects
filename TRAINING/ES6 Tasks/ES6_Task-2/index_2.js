const user = {
    name: 'ajay',
    age: 23,
    qualification: 'B.E.Csc'
}

const addNewKeyValue = (user) => {
    user.city = 'Madurai';
    return user;
}

const updatedUserDetail = addNewKeyValue(user);

console.log(updatedUserDetail)