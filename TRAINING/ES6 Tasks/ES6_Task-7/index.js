const restParameter = { one: 1, two: 2, three: 3, four: 4, five: 5 };

const restParameterFunction = (restParameter) => {
    const { three, ...remaining } = restParameter;
    return remaining;
}

const result = restParameterFunction(restParameter)

console.log(result);

const user = {
    Name: 'kumar',
    age: 25,
    address: 2317,
    city: 'kovilpatti',
    personalInfo: [{ nickName: 'GK', email: 'kumar@mitrahsoft.com', phone: 123456 }]
};

const restParameterUser = (user) => {
    const { personalInfo: [{ phone, ...remaining }], ...remainingall } = user;
    console.log(remaining)
}

restParameterUser(user);

const car = {
    manufacturer: {
        toyota: [
            {
                vitz: {
                    color: 'Blue',
                    bodyType: 'Hatchback'
                },
                corolla: {
                    color: 'Silver',
                    bodyType: 'Sedan'
                }
            }
        ],
        Honda: [
            {
                civic: {
                    color: 'White',
                    bodyType: 'Hatchback'
                },
                city: {
                    color: 'Black',
                    bodyType: 'Sedan'
                }
            }
        ],
        Maruthi: [
            {
                Brezza: {
                    color: 'White',
                    bodyType: 'SUV'
                },
                Ciaz: {
                    color: 'Black',
                    bodyType: 'Sedan'
                }
            }
        ]
    }
};

const restParameterCar = (car) => {
    const { manufacturer: { Honda: [{ civic, ...city }], Maruthi: [{ Brezza, ...Ciaz }] } } = car;
    console.log(city, Ciaz)
}

restParameterCar(car);