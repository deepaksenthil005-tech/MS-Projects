let arr = [1, 2, 3, 4, 5];

const getLength = (data = []) => {
    console.log('length', data.length);
};

getLength();
getLength(arr);

const getString = (str = '', position) => {
    console.log('new string:', str.slice(0, position));
};

getString();
getString('DeepakSundaram', 6);