function check(action) {
    var checkboxes = document.querySelectorAll('.check');
    for (var i = 0; i < checkboxes.length; i++) {
        if (action === "checkAll") {
            checkboxes[i].checked = true;
        } else if (action === "uncheckAll") {
            checkboxes[i].checked = false;
        } else {
            checkboxes[i].checked = !checkboxes[i].checked;
        }
    }
}