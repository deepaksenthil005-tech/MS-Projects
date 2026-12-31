var errorContainer = document.getElementById("error");
var output = document.getElementById("output");
function clearError() {
    if (errorContainer.innerHTML) {
        errorContainer.innerHTML = '';
    }
    if (output.value) {
        output.value = '';
    }
}
function calculate(action) {
    var input = document.getElementById("number").value.trim();
    var modifiedInput = input.replace(/\s+|^,+|\,+$/g, '');
    var numArray = modifiedInput.split(",");
    var specialRegexOne = /^[^a-zA-Z0-9]{1,}$/g;
    var specialRegexTwo = /[^a-zA-Z0-9,.+-]|^(\+|\-){1,}$|[^a-zA-Z0-9,]+[a-zA-Z]+/g;
    var lettersRegex = /[A-Za-z]/g;
    var plusOrMinusRegex = /^[+-]+$/g;
    var invalidNumberRegex = /[+-][+-]+\d+|[+-]+\d+[+-]+|[0-9]+[+-]+/g;
    var invalidPointNumbersRegex = /(\.){2,}\d+|\d+(\.){2,}|\d+(\.){1,}\d(\.){1,}/g;
    var total = (action === 'add' ? 0 : 1);
    if (!input) {
        errorContainer.innerHTML = "Please enter a number";
    } else if (specialRegexOne.test(input) || specialRegexTwo.test(numArray)) {
        errorContainer.innerHTML = "Special Character(s) not allowed";
    } else if (invalidNumberRegex.test(numArray) || invalidPointNumbersRegex.test(numArray)) {
        errorContainer.innerHTML = "Invalid Number(s) are Not Allowed";
    } else if (lettersRegex.test(numArray)) {
        errorContainer.innerHTML = "letter(s) not allowed";
    } else if (numArray.length <= 1) {
        errorContainer.innerHTML = "Please Enter more then One Number";
    } else {
        for (var i = 0; i < numArray.length; i++) {
            if (plusOrMinusRegex.test(numArray[i])) {
                errorContainer.innerHTML = "Special Character(s) not allowed";
                return;
            }
            if (numArray[i]) {
                if (action === "add") {
                    total = total + Number(numArray[i]);
                } else {
                    total = total * Number(numArray[i]);
                }
            }
        }
        document.getElementById("output").value = total;
    }
}
function reset() {
    document.getElementById("number").value = "";
    output.value = '';
    clearError()
}