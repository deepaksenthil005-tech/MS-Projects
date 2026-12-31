function clearMsg() {
    document.getElementById("error").innerHTML = "";
    document.getElementById("result").innerHTML = "";
    document.getElementById("result").classList.remove('overflow-scroll');
}
function findLargestAndSmallestWords() {
    var sentence = document.getElementById("sentence").value.trim();
    var errorContainer = document.getElementById("error");
    var resultContainer = document.getElementById("result");
    var words = sentence.split(/\s+/);
    var newSentence = sentence.replace(/\s+/g, ' ');
    var smallest = words[0];
    var largest = words[0];
    var specialCharacterRegex = /[^a-zA-Z0-9\s]/gm;
    if (!newSentence) {
        errorContainer.innerHTML = "Please enter a sentence";
    } else if (specialCharacterRegex.test(newSentence)) {
        errorContainer.innerHTML = "Special Character(s) not allowed";
    } else if (words.length <= 1) {
        errorContainer.innerHTML = "Please enter a sentence which has more than one word";
    } else {
        for (var i = 1; i < words.length; i++) {
            if (words[i].length < smallest.length) {
                smallest = words[i];
            }
            if (words[i].length > largest.length) {
                largest = words[i];
            }
        }
        if (smallest.length === largest.length) {
            resultContainer.innerHTML = "All words are equal in length";
        } else {
            resultContainer.classList.add('overflow-scroll');
            resultContainer.innerText =
                "Smallest Word: " + smallest + "\n" + "Largest Word: " + largest;
        }
    }
}
function reset() {
    document.getElementById("sentence").value = "";
    clearMsg()
}