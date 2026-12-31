let numberArray = [1, 2, 3, 4, 5];

const addNumber = (a, b, c, d, e) => a + b + c + d + e

const result = addNumber(...numberArray)

console.log(result)

const markGrade = {
    mark: [67, 34, 54, 72, 56],
    grade: 'II'
};

const user = {
    name: 'karthick',
    age: 12,
    standard: 7,
    ...markGrade
};

console.log(user)

const employee = {
    name: 'ajay',
    age: 26,
    designation: 'software engineer',
    email: 'sr@gmail.com'
};

const updateEmail = {
    ...employee,
    email: 'sr@mitrahsoft.com'
};

console.log(updateEmail)

const stock = {
    pencil: {
        name: 'natraj',
        type: ['HB', '2H', 'H'],
        rate: [3, 5, 5],
        available_stock: 250
    },
    note_book: {
        name: 'class mate',
        type: ['long size', 'king size'],
        rate: [35, 20],
        available_stock: 500
    },
};

const newStock = {
    ...stock,
    pencil: {
        ...stock.pencil,
        rate: [...stock.pencil.rate, 6, 10]
    },
    note_book: {
        ...stock.note_book,
        type: [...stock.note_book.type, 'small size', 'ruled', 'un ruled']
    }
}

console.log(newStock)