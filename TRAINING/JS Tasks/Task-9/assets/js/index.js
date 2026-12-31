var now;
var year = document.getElementById("year");
var month = document.getElementById("month");
var date = document.getElementById("date");
var day = document.getElementById("day");
var hours = document.getElementById("hours");
var mins = document.getElementById("mins");
var seconds = document.getElementById("seconds");
var milliseconds = document.getElementById("milliseconds");
var local = document.getElementById("local");
var utcstring = document.getElementById("utcstring");
var getUTCMilliseconds = document.getElementById("getUTCMilliseconds");
function currentDateTime() {
    now = new Date();
    year.innerHTML = now.getFullYear()
    month.innerHTML = now.getMonth()
    date.innerHTML = now.getDate()
    day.innerHTML = now.getDay()
    hours.innerHTML = now.getHours()
    mins.innerHTML = now.getMinutes()
    seconds.innerHTML = now.getSeconds()
    milliseconds.innerHTML = now.getMilliseconds()
    local.innerHTML = now.toLocaleString()
    utcstring.innerHTML = now.toUTCString()
    getUTCMilliseconds.innerHTML = now.getTime()
}
function reset() {
    year.innerHTML = ''
    month.innerHTML = ''
    date.innerHTML = ''
    day.innerHTML = ''
    hours.innerHTML = ''
    mins.innerHTML = ''
    seconds.innerHTML = ''
    milliseconds.innerHTML = ''
    local.innerHTML = ''
    utcstring.innerHTML = ''
    getUTCMilliseconds.innerHTML = ''
}