var errorContainer = document.getElementById("error");
var resultContainer = document.getElementById("result");
function clearError() {
    if (errorContainer.innerHTML) {
        errorContainer.innerHTML = '';
    }
    if (resultContainer.innerHTML) {
        resultContainer.innerHTML = '';
    }
}
function findNumber() {
    var input = document.getElementById("numbers").value.trim();
    var modifiedInput = input.replace(/\s+|^,+|\,+$/g, '');
    var numArray = modifiedInput.split(",");
    var specialRegexOne = /^[^a-zA-Z0-9]{1,}$/g;
    var specialRegexTwo = /[^a-zA-Z0-9,.+-]|^(\+|\-){1,}$|[^a-zA-Z0-9]+[a-zA-Z]+/g;
    var lettersRegex = /[A-Za-z]/g;
    var plusOrMinusRegex = /^[+-]+$/g;
    var invalidNumberRegex = /[+-][+-]+\d+|[+-]+\d+[+-]+|[0-9]+[+-]+/g;
    var invalidPointNumbersRegex = /(\.){2,}\d+|\d+(\.){2,}|\d+(\.){1,}\d(\.){1,}/g;
    var largestNum = Number(numArray[0]);
    var smallestNum = Number(numArray[0]);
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
            if (numArray[i] !== '') {
                if (Number(numArray[i]) < smallestNum) {
                    smallestNum = numArray[i];
                }
                if (Number(numArray[i]) > largestNum) {
                    largestNum = numArray[i];
                }
            }
        }
        if (smallestNum === largestNum) {
            resultContainer.innerHTML = "both numbers are same";
        } else {
            resultContainer.innerText = "Smallest Number is: " + smallestNum + "\n" + "Largest Number is: " + largestNum;
        }
    }
}
function reset() {
    document.getElementById("numbers").value = "";
    clearError()
}