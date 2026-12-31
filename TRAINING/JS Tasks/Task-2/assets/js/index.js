function clearMsg() {
    document.getElementById("error").innerHTML = "";
    document.getElementById("result").innerHTML = "";
}
function findVowelOrNot() {
    var character = document.getElementById("character").value.trim();
    var errorContainer = document.getElementById("error");
    var resultContainer = document.getElementById("result");
    var words = character.split("");
    var numberRegex = /[0-9]+|[+-][0-9]+/gm;
    var splCharRegex = /[^a-zA-Z0-9-+\s]|[+-][+-]+\s/gm;
    var splCharRegexTwo = /[+-]\s|[a-zA-Z]+[+-]|[+-][a-zA-Z]+|^(?:\+)$|^(?:\-)$/gm;
    var invalidNumberRegex = /[+-][+-]+\d+|[+-]+\d+[+-]+|[0-9]+[+-]/gm;
    var vowelsChecker = /[a|e|i|o|u|A|E|I|O|U]/gm;
    if (!character) {
        errorContainer.innerHTML = "Please enter a sentence";
    } else if (splCharRegex.test(character) || splCharRegexTwo.test(character)) {
        errorContainer.innerHTML = "Special Character(s) not allowed";
    } else if (invalidNumberRegex.test(character)) {
        errorContainer.innerHTML = "Invalid Number(s) are Not Allowed";
    } else if (numberRegex.test(character)) {
        errorContainer.innerHTML = "Numbers are Not Allowed";
    } else if (words.length > 1) {
        errorContainer.innerHTML = "Please enter only one Character";
    } else {
        if (vowelsChecker.test(words)) {
            resultContainer.innerHTML = "Entered character " + words + " is a Vowel";
        }
        else {
            errorContainer.innerHTML = "Entered character " + words + " is Not a Vowel";
        }
    }
}
function reset() {
    document.getElementById("character").value = "";
    clearMsg()
}