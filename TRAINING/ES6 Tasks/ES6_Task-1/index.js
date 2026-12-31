const add = (a, b) => a + b;

const sum = () => {
    let a = 5;
    let b = 6;
    let c = add(a, b);
    return c;
}
const result = sum()

console.log("Arrow Function Addition : ", result)

const numberSeries = (a, b, c) => {
    let numSeries = [];
    for (let i = a; i <= b; i += c) {
        numSeries.push(i)
    }
    return numSeries;
}

const resultTwo = numberSeries(4, 14, 2);

console.log("Arrow Function Number Series:", resultTwo);


let now = new Date();

const dateTime = () => `${now.getDate()}-${now.getMonth()}-${now.getFullYear()} ${now.getHours()}:${now.getMinutes()} ${now.getHours() <= 12 ? 'AM' : 'PM'}`;

const resultDateTime = dateTime()

console.log("Current Date and Time :", resultDateTime);