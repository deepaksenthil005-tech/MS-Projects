const country = {
    "IE": "Ireland",
    "IM": "Isle of Man",
    "IL": "Israel",
    "IT": "Italy",
    "JM": "Jamaica",
    "JP": "Japan",
    "JE": "Jersey",
    "JO": "Jordan",
    "KZ": "Kazakhstan"
};
const selectBox = document.getElementById("countrySelect");

for (let code in country) {
    let option = document.createElement("option");
    option.innerText = code;
    selectBox.appendChild(option);
}
const showCountry = () => {
    let selectedCode = selectBox.value;
    console.log(country[selectedCode])
    return document.getElementById("result").innerText = country[selectedCode] || '';
}

const objEnhancement = (key) => {
    const colors = {
        Red: false,
        Green: false,
        Blue: false
    }
    colors[key] = true;
    let text = '';
    for (let key in colors) {
        console.log(`${key} : ${colors[key]}`)
        text += ` ${key} : ${colors[key]} `;
    }
    return document.getElementById('resultTwo').innerText = text
}