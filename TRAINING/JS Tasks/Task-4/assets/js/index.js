function clearError() {
    document.getElementById("error").innerHTML = "";
    document.getElementById("result").innerHTML = "";
    document.getElementById("result").classList.remove('overflow-auto','h-75');
}
function findReveseString() {
    var sentence = document.getElementById("sentence").value.trim();
    var errorContainer = document.getElementById("error");
    var resultContainer = document.getElementById("result");
    var numberRegex = /[0-9]+|[+-][0-9]+/gm;
    var splCharRegex = /[^a-zA-Z0-9\s]/gm;
    var spaceRegex = /\s+/g;
    var words = sentence.replace(spaceRegex, ' ')
    var reversed = "";
    if (!sentence) {
        errorContainer.innerHTML = "Please enter a sentence";
    } else if (splCharRegex.test(sentence)) {
        errorContainer.innerHTML = "Special Character(s) not allowed";
    } else if (sentence.length <= 1) {
        errorContainer.innerHTML = "Please enter more than one Character";
    } else {
        for (var i = words.length - 1; i >= 0; i--) {
            reversed += words[i];
        }
        resultContainer.classList.add('overflow-auto','h-75');
        resultContainer.innerHTML = reversed;
    }
}
function reset() {
    document.getElementById("sentence").value = "";
    clearError()
}