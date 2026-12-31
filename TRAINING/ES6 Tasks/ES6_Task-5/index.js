const user = {
    data: [
        {
            name: 'kamaraj',
            age: '23',
            native: 'KVP'
        },
        {
            name: 'KumarSTR',
            age: '45',
            native: 'TVL'
        },
        {
            name: 'Inbaraj',
            age: '32',
            native: 'MDU'
        }
    ]
};

const [{ name: firstUserName, age: firstUserAge }, { name: secondUserName, age: secondUserAge }, { name: thirdUserName, age: thirdUserAge }] = user.data;
console.log(`Name : ${firstUserName}, Age : ${firstUserAge}`);
console.log(`Name : ${secondUserName}, Age : ${secondUserAge}`);
console.log(`Name : ${thirdUserName}, Age : ${thirdUserAge}`);

const student = {
    data: [
        {
            name: 'Ajay',
            personal: {
                age: '25',
                native: 'nellai',
                education: {
                    rank: '2',
                    grade: 'B'
                },
                interest: {
                    hobby: 'book reading'
                }
            }
        },
        {
            name: 'vicky',
            personal: {
                age: '26',
                native: 'chennai',
                education: {
                    rank: '3',
                    grade: 'D'
                },
                interest: {
                    hobby: 'playing'
                }
            }
        },
        {
            name: 'muthu',
            personal: {
                age: '35',
                native: 'madurai',
                education: {
                    rank: '5',
                    grade: 'F'
                },
                interest: {
                    hobby: 'writing'
                }
            }
        }
    ]
};

const [
    { name: firstStudentName, personal: { education: { rank: firstStudentRank, grade: firstStudentGrade } } },
    { name: secondStudentName, personal: { education: { rank: secondStudentRank, grade: secondStudentGrade } } },
    { name: thirdStudentName, personal: { education: { rank: thirdStudentRank, grade: thirdStudentGrade } } }
] = student.data;

console.log(`Name : ${firstStudentName}, Rank :${firstStudentRank}, Grade :${firstStudentGrade}`);
console.log(`Name : ${secondStudentName}, Rank :${secondStudentRank}, Grade :${secondStudentGrade}`);
console.log(`Name : ${thirdStudentName}, Rank :${thirdStudentRank}, Grade :${thirdStudentGrade}`);

const userOne = {
    data: [
        {
            gender: 'Male',
            requestSource: 'Student',
            requestStatus: 'Pending',
            requestData: {
                educationInfo: [
                    {
                        userEmail: 'Doaulas@rrigg.com',
                        qualification: 'College'
                    }
                ],
                personalInfo: [
                    {
                        userFirstName: 'Doaul',
                        userLastName: 'Doaulas',
                        designation: 'Developer',
                        location: {
                            doorNumber: '2323',
                            streetName: 'indra nager',
                            city: 'kovilaptti'
                        }
                    }
                ]
            }
        },
        {
            gender: 'Female',
            requestSource: 'Student',
            requestStatus: 'Success',
            requestData: {
                educationInfo: [
                    {
                        userEmail: 'pooja@rrigg.com',
                        qualification: 'College'
                    }
                ],
                personalInfo: [
                    {
                        userFirstName: 'pooja',
                        userLastName: 'kekar',
                        designation: 'Tester',
                        location: {
                            doorNumber: '1236',
                            streetName: 'gandhi gram',
                            city: 'rajasthan'
                        }
                    }
                ]
            }
        }
    ]
}

const [{ requestData: { personalInfo: [{ location: { streetName: firstUserStreetName, city: firstUserCity } }] } },
    { requestData: { personalInfo: [{ location: { streetName: secondUserStreetName, city: secondUserCity } }] } }] = userOne.data;

console.log(`streetName : ${firstUserStreetName}, city :${firstUserCity}`);
console.log(`streetName : ${secondUserStreetName}, city :${secondUserCity}`);

const userTwo = [
    { firstName: 'suresh' },
    'lname',
    23,
    {
        cityCode: 'KVP',
        location: {
            doorNumber: '1236',
            streetName: 'gandhi gram'
        }
    },
    'tamilnadu',
    'india',
    '628502'
];

const [{ firstName }, , , { location: { doorNumber, streetName } }, , , pinCode] = userTwo
console.log(`FirstName : ${firstName}`);
console.log(`DoorNumber : ${doorNumber}`);
console.log(`StreetName : ${streetName}`);
console.log(`Pincode : ${pinCode}`);