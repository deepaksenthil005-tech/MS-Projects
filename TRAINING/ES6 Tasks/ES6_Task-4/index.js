const remove = () => {
    let input = document.getElementById("input").value.trim();
    input = input.split(',');
    let position = document.getElementById("position").value.trim();
    let removedElement = (position <= input.length) ? input[position - 1] : 'List';
    if (input, position) {
        document.getElementById("result").innerText = `Successfully Removed the ${removedElement} Element from ${position} Index Value`;
    } else {
        document.getElementById("result").innerText = ``;
    }
}
const submit = () => {
    let name = document.getElementById('name').value.trim();
    let record = document.getElementById('record').value.trim();
    let status = document.getElementById('status');
    let sender = document.getElementById('sender').value.trim();
    let receiver = document.getElementById('receiver').value.trim();
    let ccmail = document.getElementById('ccmail').value.trim();
    let comments = document.getElementById('comments').value.trim();
    let result = document.getElementById('result');
    status = (status.checked) ? 'Completed' : 'Failed';
    if (name, record, status, sender, receiver, ccmail, comments) {
        result.innerText =
            `This is an automatically generated notification to inform you about the following:
            Greeting,
            User ${name} Changed status of ${record} to ${status} with below comments
            From : ${sender}
            To : ${receiver}
            CC : ${ccmail}
            Comments : ${comments}
                            
            Best Regards,
            Mitrahsoft.`;
    }
    else {
        result.innerText = ``;
    }
}