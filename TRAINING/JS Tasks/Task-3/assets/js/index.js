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
function findFirstAndLastChar() {
    var word = document.getElementById("sentence").value.trim();
    var numberRegex = /[0-9]+/g;
    var splCharRegex = /[~`.*!@#%&_=:;"',.<>\/?^${}()|[\]\\]|[+-][+-]+[a-zA-Z0-9]+|[+-][a-zA-Z]|[+-]+(\s|$)/g;
    if (!word) {
        errorContainer.innerHTML = "Please enter a sentence";
    } else if (splCharRegex.test(word)) {
        errorContainer.innerHTML = "Special Character(s) not allowed ";
    } else if (numberRegex.test(word)) {
        errorContainer.innerHTML = "Numbers are Not Allowed";
    } else if (word.length <= 1) {
        errorContainer.innerHTML = "Please enter a sentence which has more than one Character(s)";
    } else {
        var i = 0;
        var firstLetter = word[i].toLowerCase();
        var lastLetter = word[word.length - 1].toLowerCase();
        if (firstLetter === lastLetter) {
            resultContainer.innerHTML = " First and Last Character is same ";
        }
        else {
            errorContainer.innerText = "First and Last Character are not same ";
        }
    }
}
function reset() {
    document.getElementById("sentence").value = "";
    clearError()
}