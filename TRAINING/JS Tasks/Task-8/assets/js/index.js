var errorContainer = document.getElementById("error");
function clearError() {
    if (errorContainer.innerHTML) {
        errorContainer.innerHTML = '';
    }
}
function reset() {
    document.getElementById("array").value = "";
    document.getElementById("position").value = "";
    document.getElementById("value").value = "";
    clearError()
}
function addAndRemoveElements() {
    var input = document.getElementById("array").value.trim();
    var modifiedInput = input.replace(/\s+|^\,+|\,+$|\.+$/g, '');
    var modifiedInputTwo = modifiedInput.replace(/\,+/g, ',');
    var arrayElements = modifiedInputTwo.split(",");
    var position = document.getElementById("position").value.trim();
    var modifiedPosition = position.replace(/\s+/g, '');
    var value = document.getElementById("value").value.trim();
    var modifiedValue = value.replace(/\s+/, '')
    var replacedArrayElements = [];
    var specialRegex = /[^a-zA-Z0-9,\s]|^[+,-]+$/g
    var specialRegexTwo = /[^a-zA-Z0-9]/g
    var specialRegexThree = /[^a-zA-Z0-9+-]|^[+,-]+$/g
    var plusOrMinusRegex = /^[+-]+/g
    var nagativeValuesrRegex = /[-][1-9]+/g
    var letterRegex = /[a-zA-Z]/g
    var invalidNumberRegex = /[+-][+-]+\d+|[+-]+\d+[+-]+|[0-9]+[+-]+/g;
    if (!input) {
        errorContainer.innerHTML = "Please Enter a Array Elements";
    } else if (specialRegex.test(arrayElements) || specialRegexTwo.test(modifiedValue) || specialRegexThree.test(modifiedPosition) || specialRegex.test(input)) {
        errorContainer.innerHTML = "Special Character(s) not allowed";
    } else if (arrayElements.length <= 1) {
        errorContainer.innerHTML = "Please Enter more then One Array Elements";
    } else if (!modifiedPosition) {
        errorContainer.innerHTML = "Please Enter the Position";
    } else if (/[+-][0]|[0]/.test(modifiedPosition)) {
        errorContainer.innerHTML = "Position Start With One"
    } else if (invalidNumberRegex.test(modifiedPosition)) {
        errorContainer.innerHTML = "Invalid Number(s) Not Allowed"
    } else if (nagativeValuesrRegex.test(modifiedPosition)) {
        errorContainer.innerHTML = "positive number only allowed";
    } else if (letterRegex.test(modifiedPosition)) {
        errorContainer.innerHTML = "Letter(s) are Not Allowed";
    } else if (modifiedPosition > arrayElements.length) {
        errorContainer.innerHTML = "Enter position between 1 to " + arrayElements.length;
    } else if (!modifiedValue) {
        errorContainer.innerHTML = "Please Enter the Replaced Value";
    } else {
        for (var i = 0; i < arrayElements.length; i++) {
            if (plusOrMinusRegex.test(arrayElements[i])) {
                errorContainer.innerHTML = "Special Character(s) not allowed";
                return;
            }
            arrayElements.splice(modifiedPosition - 1, 1, modifiedValue);
            if (arrayElements[i]) {
                replacedArrayElements[i] = arrayElements[i];
                console.log(replacedArrayElements[i]);
            }
        }
        document.getElementById("array").value = replacedArrayElements;
    }
}